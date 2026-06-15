import sqlite3

# Connect to old database
conn = sqlite3.connect('olddatabase.db')
cursor = conn.cursor()

# List all tables
cursor.execute("SELECT name FROM sqlite_master WHERE type='table'")
tables = cursor.fetchall()
print('Tables in olddatabase.db:', [t[0] for t in tables])

# Check schema of each table
for table in tables:
    cursor.execute(f"PRAGMA table_info({table[0]})")
    cols = cursor.fetchall()
    print(f'\nTable: {table[0]}')
    print('Columns:', [(c[1], c[2]) for c in cols])

# Find user/admin tables and show data
for table in tables:
    name = table[0].lower()
    if 'user' in name or 'admin' in name or 'account' in name or 'auth' in name:
        print(f'\n--- Data in {table[0]} ---')
        cursor.execute(f"SELECT * FROM {table[0]}")
        rows = cursor.fetchall()
        for row in rows:
            print(row)

conn.close()
