import sqlite3
conn = sqlite3.connect("ecosort.db")
c = conn.cursor()
c.execute("SELECT name FROM sqlite_master WHERE type='table'")
tables = [r[0] for r in c.fetchall()]
print("Tables:", tables)

# Count rows in key tables
for t in ["users", "complaints", "tasks", "staff_profiles", "municipal_profiles"]:
    if t in tables:
        c.execute(f"SELECT COUNT(*) FROM {t}")
        print(f"  {t}: {c.fetchone()[0]} rows")

# Show staff data
if "staff_profiles" in tables:
    c.execute("SELECT u.name, sp.staff_id, sp.assigned_locality FROM staff_profiles sp JOIN users u ON sp.user_id = u.id LIMIT 5")
    rows = c.fetchall()
    print("\nSample staff:")
    for r in rows:
        print(f"  {r}")

conn.close()
print("\nDB check complete.")
