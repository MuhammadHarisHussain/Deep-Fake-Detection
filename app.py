from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager, create_access_token, jwt_required, get_jwt_identity, decode_token
from image import load_image_model, predict_image, FaceNotDetectedError
from text import load_text_model, predict_text
import os, uuid, io, socket
import numpy as np
from PIL import Image, ImageFilter
import qrcode
import base64
import sqlite3
import bcrypt
from datetime import timedelta

app = Flask(__name__)
CORS(app, resources={r"/*": {"origins": "*"}})

app.config["JWT_SECRET_KEY"] = "deepfake-detector-secret-key-2025"
app.config["JWT_ACCESS_TOKEN_EXPIRES"] = timedelta(hours=24)
jwt = JWTManager(app)

UPLOAD_FOLDER = "uploads"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

# ================================================================
# DATABASE
# ================================================================

def init_db():
    conn = sqlite3.connect("database.db")
    c = conn.cursor()
    c.execute('''CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        is_admin INTEGER DEFAULT 0,
        created_at TEXT DEFAULT (datetime('now'))
    )''')
    c.execute('''CREATE TABLE IF NOT EXISTS detections (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        type TEXT,
        label TEXT,
        result TEXT,
        confidence REAL,
        content TEXT,
        timestamp TEXT DEFAULT (datetime('now')),
        FOREIGN KEY (user_id) REFERENCES users(id)
    )''')
    conn.commit()
    conn.close()
    print("Database initialized.")

def get_db():
    conn = sqlite3.connect("database.db")
    conn.row_factory = sqlite3.Row
    return conn

def save_detection(user_id, type_, label, result, confidence, content=""):
    conn = get_db()
    c = conn.cursor()
    c.execute(
        "INSERT INTO detections (user_id, type, label, result, confidence, content) VALUES (?, ?, ?, ?, ?, ?)",
        (user_id, type_, label, result, confidence, content)
    )
    conn.commit()
    conn.close()

init_db()

# ================================================================
# MODELS
# ================================================================

img_model, img_processor = load_image_model()
txt_model, txt_tokenizer = load_text_model()

# ================================================================
# HELPERS
# ================================================================

def get_local_ip():
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(('8.8.8.8', 80))
        ip = s.getsockname()[0]
    except:
        ip = '127.0.0.1'
    finally:
        s.close()
    return ip

def is_admin(user_id):
    conn = get_db()
    c = conn.cursor()
    c.execute("SELECT is_admin FROM users WHERE id = ?", (user_id,))
    user = c.fetchone()
    conn.close()
    return user and bool(user["is_admin"])

# ================================================================
# AUTH ROUTES
# ================================================================

@app.route("/register", methods=["POST"])
def register():
    data = request.get_json()
    if not data or "email" not in data or "password" not in data:
        return jsonify({"error": "Email and password required"}), 400
    email = data["email"].strip().lower()
    password = data["password"]
    if len(password) < 6:
        return jsonify({"error": "Password must be at least 6 characters"}), 400
    hashed = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
    try:
        conn = get_db()
        c = conn.cursor()
        c.execute("INSERT INTO users (email, password) VALUES (?, ?)", (email, hashed))
        conn.commit()
        user_id = c.lastrowid
        conn.close()
        token = create_access_token(identity=str(user_id))
        return jsonify({"token": token, "email": email, "is_admin": False}), 201
    except sqlite3.IntegrityError:
        return jsonify({"error": "Email already registered"}), 409

@app.route("/login", methods=["POST"])
def login():
    data = request.get_json()
    if not data or "email" not in data or "password" not in data:
        return jsonify({"error": "Email and password required"}), 400
    email = data["email"].strip().lower()
    password = data["password"]
    conn = get_db()
    c = conn.cursor()
    c.execute("SELECT * FROM users WHERE email = ?", (email,))
    user = c.fetchone()
    conn.close()
    if not user:
        return jsonify({"error": "Invalid email or password"}), 401
    if not bcrypt.checkpw(password.encode('utf-8'), user["password"].encode('utf-8')):
        return jsonify({"error": "Invalid email or password"}), 401
    token = create_access_token(identity=str(user["id"]))
    return jsonify({
        "token": token,
        "email": user["email"],
        "is_admin": bool(user["is_admin"])
    })

@app.route("/me", methods=["GET"])
@jwt_required()
def me():
    user_id = get_jwt_identity()
    conn = get_db()
    c = conn.cursor()
    c.execute("SELECT id, email, is_admin, created_at FROM users WHERE id = ?", (user_id,))
    user = c.fetchone()
    conn.close()
    if not user:
        return jsonify({"error": "User not found"}), 404
    return jsonify({
        "id": user["id"],
        "email": user["email"],
        "is_admin": bool(user["is_admin"]),
        "created_at": user["created_at"]
    })

# ================================================================
# DETECTION ROUTES
# ================================================================

@app.route("/analyze-image", methods=["POST"])
@jwt_required()
def analyze_image():
    user_id = get_jwt_identity()
    if "image" not in request.files:
        return jsonify({"error": "No image uploaded"}), 400
    file = request.files["image"]
    ext = file.filename.rsplit(".", 1)[-1] if '.' in file.filename else 'jpg'
    filename = f"{uuid.uuid4()}.{ext}"
    filepath = os.path.join(UPLOAD_FOLDER, filename)
    file.save(filepath)
    try:
        result = predict_image(filepath, img_model, img_processor)
        with open(filepath, "rb") as f:
            img_b64 = base64.b64encode(f.read()).decode('utf-8')
    except FaceNotDetectedError as e:
        return jsonify({"error": str(e)}), 400
    finally:
        if os.path.exists(filepath):
            os.remove(filepath)
    verdict = "Fake" if result["is_fake"] else "Real"
    save_detection(user_id, "image", result["label"], verdict, result["confidence"], img_b64)
    return jsonify(result)

@app.route("/analyze-text", methods=["POST"])
@jwt_required()
def analyze_text():
    user_id = get_jwt_identity()
    data = request.get_json()
    if not data or "text" not in data:
        return jsonify({"error": "No text provided"}), 400
    result = predict_text(data["text"], txt_model, txt_tokenizer)
    verdict = "Fake" if result["is_fake"] else "Real"
    save_detection(user_id, "text", result["label"], verdict, result["confidence"], data["text"])
    return jsonify(result)

@app.route("/simulate-fake", methods=["POST"])
@jwt_required()
def simulate_fake():
    if "image" not in request.files:
        return jsonify({"error": "No image uploaded"}), 400
    file = request.files["image"]
    ext = file.filename.rsplit(".", 1)[-1] if '.' in file.filename else 'jpg'
    filename = f"{uuid.uuid4()}.{ext}"
    filepath = os.path.join(UPLOAD_FOLDER, filename)
    sim_path = os.path.join(UPLOAD_FOLDER, f"sim_{filename}")
    file.save(filepath)
    try:
        img = Image.open(filepath).convert("RGB")
        blurred = img.filter(ImageFilter.GaussianBlur(radius=3))
        blurred = blurred.filter(ImageFilter.GaussianBlur(radius=2))
        img_array = np.array(blurred).astype(np.float32)
        img_array[:, :, 0] = np.clip(img_array[:, :, 0] * 0.82, 0, 255)
        img_array[:, :, 1] = np.clip(img_array[:, :, 1] * 1.15, 0, 255)
        img_array[:, :, 2] = np.clip(img_array[:, :, 2] * 0.78, 0, 255)
        noise = np.random.normal(0, 12, img_array.shape)
        img_array = np.clip(img_array + noise, 0, 255).astype(np.uint8)
        for i in range(0, img_array.shape[0], 8):
            img_array[i, :, :] = np.clip(img_array[i, :, :].astype(np.int32) - 8, 0, 255).astype(np.uint8)
        for j in range(0, img_array.shape[1], 8):
            img_array[:, j, :] = np.clip(img_array[:, j, :].astype(np.int32) - 8, 0, 255).astype(np.uint8)
        buffer_temp = io.BytesIO()
        Image.fromarray(img_array).save(buffer_temp, format='JPEG', quality=45)
        buffer_temp.seek(0)
        img_array = np.array(Image.open(buffer_temp)).astype(np.float32)
        for i in range(0, img_array.shape[0], 4):
            img_array[i, :, :] = np.clip(img_array[i, :, :] * 0.96, 0, 255)
        for j in range(0, img_array.shape[1], 4):
            img_array[:, j, :] = np.clip(img_array[:, j, :] * 0.96, 0, 255)
        img_array = img_array.astype(np.uint8)
        manipulated_img = Image.fromarray(img_array)
        manipulated_img.save(sim_path)
        buffer = io.BytesIO()
        manipulated_img.save(buffer, format='JPEG')
        manipulated_b64 = base64.b64encode(buffer.getvalue()).decode('utf-8')
        result = predict_image(sim_path, img_model, img_processor, simulated=True)
        result["manipulated_image"] = manipulated_b64
        result["simulation"] = True
    except FaceNotDetectedError as e:
        return jsonify({"error": str(e)}), 400
    finally:
        if os.path.exists(filepath):
            os.remove(filepath)
        if os.path.exists(sim_path):
            os.remove(sim_path)
    return jsonify(result)

# ================================================================
# HISTORY ROUTES
# ================================================================

@app.route("/history", methods=["GET"])
@jwt_required()
def get_history():
    user_id = get_jwt_identity()
    conn = get_db()
    c = conn.cursor()
    c.execute(
        "SELECT id, type, label, result, confidence, content, timestamp FROM detections WHERE user_id = ? ORDER BY id DESC",
        (user_id,)
    )
    rows = c.fetchall()
    conn.close()
    return jsonify([dict(row) for row in rows])

@app.route("/history/<int:detection_id>", methods=["DELETE"])
@jwt_required()
def delete_detection(detection_id):
    user_id = get_jwt_identity()
    conn = get_db()
    c = conn.cursor()
    c.execute("SELECT user_id FROM detections WHERE id = ?", (detection_id,))
    row = c.fetchone()
    if not row:
        conn.close()
        return jsonify({"error": "Detection not found"}), 404
    if str(row["user_id"]) != str(user_id):
        conn.close()
        return jsonify({"error": "Unauthorized"}), 403
    c.execute("DELETE FROM detections WHERE id = ?", (detection_id,))
    conn.commit()
    conn.close()
    return jsonify({"message": "Deleted successfully"})

# ================================================================
# ADMIN ROUTES
# ================================================================

@app.route("/admin/users", methods=["GET"])
@jwt_required()
def admin_users():
    user_id = get_jwt_identity()
    if not is_admin(user_id):
        return jsonify({"error": "Admin access required"}), 403
    conn = get_db()
    c = conn.cursor()
    c.execute("SELECT id, email, is_admin, created_at FROM users ORDER BY id DESC")
    rows = c.fetchall()
    conn.close()
    return jsonify([dict(row) for row in rows])

@app.route("/admin/history", methods=["GET"])
@jwt_required()
def admin_history():
    user_id = get_jwt_identity()
    if not is_admin(user_id):
        return jsonify({"error": "Admin access required"}), 403
    conn = get_db()
    c = conn.cursor()
    c.execute('''
        SELECT d.id, u.email, d.type, d.label, d.result, d.confidence, d.content, d.timestamp
        FROM detections d
        JOIN users u ON d.user_id = u.id
        ORDER BY d.id DESC
    ''')
    rows = c.fetchall()
    conn.close()
    return jsonify([dict(row) for row in rows])

@app.route("/admin/stats", methods=["GET"])
@jwt_required()
def admin_stats():
    user_id = get_jwt_identity()
    if not is_admin(user_id):
        return jsonify({"error": "Admin access required"}), 403
    conn = get_db()
    c = conn.cursor()
    c.execute("SELECT COUNT(*) as total FROM users")
    total_users = c.fetchone()["total"]
    c.execute("SELECT COUNT(*) as total FROM detections")
    total_detections = c.fetchone()["total"]
    c.execute("SELECT COUNT(*) as total FROM detections WHERE result = 'Fake'")
    total_fake = c.fetchone()["total"]
    c.execute("SELECT COUNT(*) as total FROM detections WHERE result = 'Real'")
    total_real = c.fetchone()["total"]
    c.execute("SELECT COUNT(*) as total FROM detections WHERE type = 'image'")
    total_images = c.fetchone()["total"]
    c.execute("SELECT COUNT(*) as total FROM detections WHERE type = 'text'")
    total_texts = c.fetchone()["total"]
    conn.close()
    return jsonify({
        "total_users": total_users,
        "total_detections": total_detections,
        "total_fake": total_fake,
        "total_real": total_real,
        "total_images": total_images,
        "total_texts": total_texts
    })

@app.route("/admin/detection/<int:detection_id>", methods=["DELETE"])
@jwt_required()
def admin_delete_detection(detection_id):
    user_id = get_jwt_identity()
    if not is_admin(user_id):
        return jsonify({"error": "Admin access required"}), 403
    conn = get_db()
    c = conn.cursor()
    c.execute("DELETE FROM detections WHERE id = ?", (detection_id,))
    conn.commit()
    conn.close()
    return jsonify({"message": "Deleted successfully"})

@app.route("/admin/user/<int:target_user_id>", methods=["DELETE"])
@jwt_required()
def admin_delete_user(target_user_id):
    user_id = get_jwt_identity()
    if not is_admin(user_id):
        return jsonify({"error": "Admin access required"}), 403
    conn = get_db()
    c = conn.cursor()
    c.execute("DELETE FROM detections WHERE user_id = ?", (target_user_id,))
    c.execute("DELETE FROM users WHERE id = ?", (target_user_id,))
    conn.commit()
    conn.close()
    return jsonify({"message": "User and their data deleted successfully"})

@app.route("/get-qr", methods=["GET"])
def get_qr():
    ip = get_local_ip()
    url = f"http://{ip}:3000/simulation"
    qr = qrcode.QRCode(version=1, box_size=10, border=4)
    qr.add_data(url)
    qr.make(fit=True)
    qr_img = qr.make_image(fill_color="#7c3aed", back_color="white")
    buffer = io.BytesIO()
    qr_img.save(buffer, format='PNG')
    qr_b64 = base64.b64encode(buffer.getvalue()).decode('utf-8')
    return jsonify({"qr": qr_b64, "url": url})

if __name__ == "__main__":
    ip = get_local_ip()
    print(f"\n Local IP: {ip}")
    print(f" Phone can access at: http://{ip}:3000\n")
    app.run(host="0.0.0.0", port=5001, debug=False)
