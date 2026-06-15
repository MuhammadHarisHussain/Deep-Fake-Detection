import sqlite3

# Admin user data from old database
# Email: admin@deepfake.com | is_admin: 1 | created_at: 2026-05-06 13:19:34
admin_email = 'admin@deepfake.com'
admin_password_hash = '$2b$12$PcTHHBNIk.hUy6t/.IN5GeGA/0o1wICTd7o6MNTCFV9EsqO/ZqIkG'
admin_is_admin = 1
admin_created_at = '2026-05-06 13:19:34'

# Connect to new database
conn = sqlite3.connect('database.db')
cursor = conn.cursor()

# Check if admin already exists
cursor.execute("SELECT * FROM users WHERE email = ?", (admin_email,))
existing = cursor.fetchone()

if existing:
    print(f"Admin user '{admin_email}' already exists in database.db")
    print("Updating is_admin flag to 1 just in case...")
    cursor.execute("UPDATE users SET is_admin = 1 WHERE email = ?", (admin_email,))
    conn.commit()
    print("Done.")
else:
    # Insert admin user
    cursor.execute(
        "INSERT INTO users (email, password, is_admin, created_at) VALUES (?, ?, ?, ?)",
        (admin_email, admin_password_hash, admin_is_admin, admin_created_at)
    )
    conn.commit()
    print(f"Admin user '{admin_email}' successfully inserted into database.db!")

# Verify
cursor.execute("SELECT id, email, is_admin, created_at FROM users WHERE email = ?", (admin_email,))
row = cursor.fetchone()
print(f"\nVerification - Admin user in new DB:")
print(f"  ID: {row[0]}, Email: {row[1]}, is_admin: {row[2]}, created_at: {row[3]}")

conn.close()
