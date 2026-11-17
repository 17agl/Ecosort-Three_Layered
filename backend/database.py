"""
EcoSort AI — Unified Database Module
SQLite Database supporting Citizen, Municipal & Staff portals.
"""
import sqlite3
import csv
from datetime import datetime
from pathlib import Path
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

BASE_DIR = Path(__file__).resolve().parent
DATABASE_PATH = BASE_DIR / "ecosort.db"


def get_connection():
    connection = sqlite3.connect(DATABASE_PATH)
    connection.row_factory = sqlite3.Row
    return connection


def create_tables():
    connection = get_connection()
    cursor = connection.cursor()

    # 1. users table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE,
            password_hash TEXT NOT NULL,
            role TEXT NOT NULL DEFAULT 'citizen',
            is_active INTEGER DEFAULT 1,
            created_at TEXT NOT NULL
        )
    """)

    # 2. staff_profiles table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS staff_profiles (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
            staff_id TEXT UNIQUE NOT NULL,
            ward_id TEXT,
            team_id TEXT,
            worker_category TEXT,
            primary_duty TEXT,
            department TEXT,
            zone TEXT,
            ward_no TEXT,
            assigned_locality TEXT,
            phone_number TEXT,
            shift TEXT,
            shift_start TEXT,
            shift_end TEXT,
            assigned_supervisor_id TEXT,
            assigned_vehicle_id TEXT,
            equipment_or_asset TEXT,
            attendance_status TEXT DEFAULT 'Present',
            live_status TEXT DEFAULT 'On Route',
            last_location TEXT,
            gps_latitude REAL,
            gps_longitude REAL,
            performance_score INTEGER DEFAULT 80,
            complaint_linked TEXT,
            created_at TEXT NOT NULL
        )
    """)

    # 3. municipal_profiles table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS municipal_profiles (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
            municipal_id TEXT UNIQUE NOT NULL,
            department TEXT,
            zone TEXT,
            designation TEXT,
            created_at TEXT NOT NULL
        )
    """)

    # 4. staff_members table (backward compatibility)
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS staff_members (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            employee_id TEXT UNIQUE NOT NULL,
            full_name TEXT NOT NULL,
            age_years INTEGER,
            gender TEXT,
            department TEXT,
            worker_category TEXT,
            primary_duty TEXT,
            zone TEXT,
            ward_no TEXT,
            assigned_locality TEXT,
            phone_number TEXT,
            shift TEXT,
            shift_start TEXT,
            shift_end TEXT,
            assigned_supervisor_id TEXT,
            assigned_vehicle_id TEXT,
            equipment_or_asset TEXT,
            attendance_status TEXT DEFAULT 'Present',
            live_status TEXT DEFAULT 'On Route',
            last_location TEXT,
            gps_latitude REAL,
            gps_longitude REAL,
            performance_score INTEGER DEFAULT 80,
            complaint_linked TEXT,
            created_at TEXT NOT NULL
        )
    """)

    # 5. wards table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS wards (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            ward_name TEXT NOT NULL UNIQUE,
            area TEXT,
            supervisor TEXT,
            contact_number TEXT
        )
    """)

    # 6. complaints table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS complaints (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            complaint_id TEXT UNIQUE NOT NULL,
            citizen_id INTEGER,
            citizen_name TEXT,
            area_name TEXT NOT NULL,
            ward TEXT NOT NULL,
            address TEXT NOT NULL,
            waste_type TEXT NOT NULL,
            description TEXT,
            severity TEXT DEFAULT 'Medium',
            lat REAL,
            lng REAL,
            image_url TEXT,
            status TEXT DEFAULT 'pending',
            priority TEXT DEFAULT 'P2 - High',
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        )
    """)

    # 7. tasks table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS tasks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            task_id TEXT UNIQUE NOT NULL,
            complaint_id TEXT NOT NULL,
            assigned_staff_id TEXT NOT NULL,
            staff_id TEXT,
            assigned_by INTEGER,
            priority TEXT DEFAULT 'P2 - High',
            status TEXT DEFAULT 'assigned',
            deadline TEXT,
            notes TEXT,
            work_started_at TEXT,
            before_image_url TEXT,
            after_image_url TEXT,
            cleaning_notes TEXT,
            collected_weight_kg REAL,
            disposal_facility TEXT,
            weighbridge_ticket TEXT,
            proof_submitted_at TEXT,
            completed_at TEXT,
            verified_by INTEGER,
            verified_at TEXT,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        )
    """)

    # 8. task_photos table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS task_photos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            task_id TEXT NOT NULL,
            photo_type TEXT NOT NULL,
            image_path TEXT NOT NULL,
            uploaded_at TEXT NOT NULL
        )
    """)

    # 9. collections table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS collections (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            task_id TEXT,
            waste_type TEXT NOT NULL,
            weight_kg REAL NOT NULL,
            disposal_facility TEXT,
            weighbridge_ticket TEXT,
            recorded_at TEXT NOT NULL
        )
    """)

    # 10. scans table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS scans (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            filename TEXT NOT NULL,
            class_name TEXT NOT NULL,
            confidence REAL NOT NULL,
            action TEXT NOT NULL,
            instruction TEXT NOT NULL,
            reason TEXT NOT NULL,
            mode TEXT NOT NULL,
            created_at TEXT NOT NULL
        )
    """)

    # 11. notifications table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS notifications (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            recipient_id TEXT,
            recipient_role TEXT,
            title TEXT NOT NULL,
            message TEXT NOT NULL,
            type TEXT DEFAULT 'info',
            priority TEXT DEFAULT 'normal',
            task_id TEXT,
            is_read INTEGER DEFAULT 0,
            created_at TEXT NOT NULL
        )
    """)

    # 12. attendance table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS attendance (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            staff_id TEXT NOT NULL,
            employee_id TEXT NOT NULL,
            punch_type TEXT NOT NULL,
            location TEXT,
            check_in TEXT,
            check_out TEXT,
            punched_at TEXT NOT NULL
        )
    """)

    # 13. vehicles table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS vehicles (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            vehicle_number TEXT UNIQUE NOT NULL,
            vehicle_type TEXT NOT NULL,
            status TEXT DEFAULT 'Active'
        )
    """)

    # 14. routes table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS routes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            route_name TEXT NOT NULL,
            ward_id TEXT,
            vehicle_id TEXT
        )
    """)

    # 15. smart_bins table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS smart_bins (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            bin_code TEXT UNIQUE NOT NULL,
            ward_id TEXT,
            location_name TEXT,
            latitude REAL NOT NULL,
            longitude REAL NOT NULL,
            fill_level INTEGER DEFAULT 0,
            last_emptied TEXT
        )
    """)

    # 16. audit_logs table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS audit_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            action TEXT NOT NULL,
            entity_type TEXT NOT NULL,
            entity_id TEXT,
            details TEXT,
            timestamp TEXT NOT NULL
        )
    """)

    connection.commit()
    connection.close()


# ============================================================
# SEEDING FUNCTIONS
# ============================================================

def seed_database(csv_path: str):
    """
    Seeds initial system accounts, Ghaziabad SWM staff members,
    and demo records into the unified SQLite database.
    Safe to call multiple times.
    """
    create_tables()
    connection = get_connection()
    cursor = connection.cursor()
    now = datetime.utcnow().isoformat()

    # 1. Seed Municipal Admin Account (ECO-MUN-0001 / admin123)
    cursor.execute("SELECT id FROM municipal_profiles WHERE municipal_id = 'ECO-MUN-0001'")
    if not cursor.fetchone():
        admin_pass_hash = pwd_context.hash("admin123")
        cursor.execute("SELECT id FROM users WHERE email = 'admin@eco.com'")
        user_row = cursor.fetchone()
        if not user_row:
            cursor.execute("""
                INSERT INTO users (name, email, password_hash, role, is_active, created_at)
                VALUES (?, ?, ?, 'municipal_admin', 1, ?)
            """, ("Municipal Administrator", "admin@eco.com", admin_pass_hash, now))
            admin_user_id = cursor.lastrowid
        else:
            admin_user_id = user_row["id"]

        cursor.execute("""
            INSERT OR IGNORE INTO municipal_profiles (user_id, municipal_id, department, zone, designation, created_at)
            VALUES (?, 'ECO-MUN-0001', 'Solid Waste Management', 'HQ Command Center', 'Chief Sanitation Officer', ?)
        """, (admin_user_id, now))

    # Also seed Commissioner profile (ECO-MUN-0008)
    cursor.execute("SELECT id FROM municipal_profiles WHERE municipal_id = 'ECO-MUN-0008'")
    if not cursor.fetchone():
        admin_pass_hash = pwd_context.hash("admin123")
        cursor.execute("SELECT id FROM users WHERE email = 'commissioner@municipal.ecosort.gov.in'")
        user_row = cursor.fetchone()
        if not user_row:
            cursor.execute("""
                INSERT INTO users (name, email, password_hash, role, is_active, created_at)
                VALUES (?, ?, ?, 'municipal_admin', 1, ?)
            """, ("Municipal Commissioner", "commissioner@municipal.ecosort.gov.in", admin_pass_hash, now))
            comm_user_id = cursor.lastrowid
        else:
            comm_user_id = user_row["id"]

        cursor.execute("""
            INSERT OR IGNORE INTO municipal_profiles (user_id, municipal_id, department, zone, designation, created_at)
            VALUES (?, 'ECO-MUN-0008', 'Executive Command', 'Delhi Capital Urban Division', 'Municipal Commissioner', ?)
        """, (comm_user_id, now))

    # 2. Seed Default Citizen User (citizen@ecosort.org / citizen123)
    cursor.execute("SELECT id FROM users WHERE email = 'citizen@ecosort.org'")
    if not cursor.fetchone():
        citizen_pass = pwd_context.hash("citizen123")
        cursor.execute("""
            INSERT INTO users (name, email, password_hash, role, is_active, created_at)
            VALUES ('Angel Sharma', 'citizen@ecosort.org', ?, 'citizen', 1, ?)
        """, (citizen_pass, now))

    # 3. Seed Ghaziabad SWM CSV Staff Members
    path = Path(csv_path)
    if path.exists():
        default_staff_hash = pwd_context.hash("staff123")
        with open(path, newline="", encoding="utf-8-sig") as f:
            reader = csv.DictReader(f)
            for row in reader:
                emp_id = row.get("employee_id", "").strip()
                if not emp_id:
                    continue
                full_name = row.get("full_name", "").strip()
                email = f"{emp_id.lower()}@gnnswm.gov.in"
                zone = row.get("zone", "").strip()
                ward_no = row.get("ward_no_demo", "").strip()
                worker_cat = row.get("worker_category", "").strip()
                duty = row.get("primary_duty", "").strip()
                dept = row.get("department", "Solid Waste Management").strip()
                phone = row.get("phone_number_demo", "").strip()
                shift = row.get("shift", "Morning").strip()
                shift_s = row.get("shift_start", "06:00").strip()
                shift_e = row.get("shift_end", "14:00").strip()
                vehicle = row.get("assigned_vehicle_id", "NA").strip()
                equip = row.get("equipment_or_asset", "").strip()
                att_status = row.get("attendance_status_demo", "Present").strip()
                live_status = row.get("live_status_demo", "On Route").strip()
                last_loc = row.get("last_location_demo", "").strip()
                lat = _safe_float(row.get("gps_latitude_demo"))
                lng = _safe_float(row.get("gps_longitude_demo"))
                perf = _safe_int(row.get("performance_score_demo")) or 80
                supervisor = row.get("assigned_supervisor_id", "").strip()
                complaint_link = row.get("complaint_linked_demo", "").strip()

                # A. Upsert into users table
                cursor.execute("SELECT id FROM users WHERE email = ?", (email,))
                u_row = cursor.fetchone()
                if not u_row:
                    cursor.execute("""
                        INSERT INTO users (name, email, password_hash, role, is_active, created_at)
                        VALUES (?, ?, ?, 'staff', 1, ?)
                    """, (full_name, email, default_staff_hash, now))
                    uid = cursor.lastrowid
                else:
                    uid = u_row["id"]

                # B. Upsert into staff_profiles
                cursor.execute("""
                    INSERT OR IGNORE INTO staff_profiles (
                        user_id, staff_id, ward_id, team_id, worker_category,
                        primary_duty, department, zone, ward_no, assigned_locality,
                        phone_number, shift, shift_start, shift_end,
                        assigned_supervisor_id, assigned_vehicle_id, equipment_or_asset,
                        attendance_status, live_status, last_location,
                        gps_latitude, gps_longitude, performance_score, complaint_linked,
                        created_at
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, (
                    uid, emp_id, f"W-{ward_no}", zone, worker_cat,
                    duty, dept, zone, ward_no, row.get("assigned_locality", "").strip(),
                    phone, shift, shift_s, shift_e,
                    supervisor, vehicle, equip,
                    att_status, live_status, last_loc,
                    lat, lng, perf, complaint_link,
                    now
                ))

                # C. Upsert into staff_members (for backwards compatibility)
                cursor.execute("""
                    INSERT OR IGNORE INTO staff_members (
                        employee_id, full_name, age_years, gender, department,
                        worker_category, primary_duty, zone, ward_no, assigned_locality,
                        phone_number, shift, shift_start, shift_end,
                        assigned_supervisor_id, assigned_vehicle_id, equipment_or_asset,
                        attendance_status, live_status, last_location,
                        gps_latitude, gps_longitude, performance_score, complaint_linked,
                        created_at
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, (
                    emp_id, full_name, _safe_int(row.get("age_years")), row.get("gender", "").strip(), dept,
                    worker_cat, duty, zone, ward_no, row.get("assigned_locality", "").strip(),
                    phone, shift, shift_s, shift_e,
                    supervisor, vehicle, equip,
                    att_status, live_status, last_loc,
                    lat, lng, perf, complaint_link,
                    now
                ))

    # 4. Seed initial wards if empty
    cursor.execute("SELECT COUNT(*) as cnt FROM wards")
    if cursor.fetchone()["cnt"] == 0:
        wards_data = [
            ("Ward 1 - Central Market & Bazaar", "Central Zone", "Ramesh Kulkarni", "+91 98110 44211"),
            ("Ward 2 - Green Park & Enclave", "South Zone", "Sunita Rao", "+91 98220 55319"),
            ("Ward 3 - Industrial & Logistics Area", "North Zone", "Vikram Rawat", "+91 98330 66420"),
            ("Ward 5 - Navyug Market", "City Zone", "Rakesh Gupta", "+91 98110 55001"),
            ("Ward 8 - Raj Nagar", "Kavi Nagar Zone", "Rakesh Gupta", "+91 98110 55002"),
            ("Ward 11 - Siddharth Vihar", "Vijay Nagar Zone", "Rakesh Gupta", "+91 98110 55003"),
            ("Ward 14 - Arthala", "Mohan Nagar Zone", "Rakesh Gupta", "+91 98110 55004"),
            ("Ward 17 - Makanpur", "Vasundhara Zone", "Rakesh Gupta", "+91 98110 55005"),
        ]
        cursor.executemany("""
            INSERT INTO wards (ward_name, area, supervisor, contact_number)
            VALUES (?, ?, ?, ?)
        """, wards_data)

    # 5. Seed initial realistic citizen complaints if empty
    cursor.execute("SELECT COUNT(*) as cnt FROM complaints")
    if cursor.fetchone()["cnt"] <= 1:
        cursor.execute("SELECT id FROM users WHERE role = 'citizen' LIMIT 1")
        c_user = cursor.fetchone()
        c_user_id = c_user["id"] if c_user else 1

        demo_complaints = [
            ("CMP-2026-0002", c_user_id, "Angel Sharma", "Raj Nagar", "Raj Nagar", "Sector 10 Main Market, near Post Office", "Plastic & Mixed Packaging", "Excessive single-use plastic and beverage bottles dumped behind market stalls.", "High", 28.6853, 77.4478, "pending", "P1 - Immediate", now, now),
            ("CMP-2026-0003", c_user_id, "Priya Verma", "Navyug Market", "Navyug Market", "Shop No 42 Lane, Navyug Bazaar", "Cardboard & Paper", "Large pile of flattened delivery boxes and unsegregated packing waste obstructing pedestrian path.", "Medium", 28.6672, 77.4385, "pending", "P2 - High", now, now),
            ("CMP-2026-0004", c_user_id, "Rahul Saxena", "Indirapuram", "Indirapuram", "Ahinsa Khand 2, opposite Central Park", "General Mixed Unsegregated", "Litter and organic waste discarded near drainage corner.", "Medium", 28.6367, 77.3712, "pending", "P2 - High", now, now)
        ]
        for dc in demo_complaints:
            cursor.execute("SELECT id FROM complaints WHERE complaint_id = ?", (dc[0],))
            if not cursor.fetchone():
                cursor.execute("""
                    INSERT INTO complaints (
                        complaint_id, citizen_id, citizen_name, area_name, ward, address,
                        waste_type, description, severity, lat, lng, status, priority,
                        created_at, updated_at
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, dc)

    connection.commit()
    connection.close()


# ============================================================
# AUTHENTICATION & USER HELPERS
# ============================================================

def find_user_by_login_id(login_id: str):
    """
    Finds a user by:
    1. Email in `users`
    2. Staff ID in `staff_profiles` -> user
    3. Municipal ID in `municipal_profiles` -> user
    4. Employee ID in `staff_members` -> user
    """
    clean_id = login_id.strip()
    connection = get_connection()
    cursor = connection.cursor()

    # 1. Search users by email
    cursor.execute("SELECT * FROM users WHERE LOWER(email) = LOWER(?)", (clean_id,))
    user = cursor.fetchone()

    # 2. Search staff_profiles by staff_id
    if not user:
        cursor.execute("""
            SELECT u.*, sp.staff_id, sp.worker_category, sp.primary_duty, sp.zone, sp.ward_no,
                   sp.shift, sp.shift_start, sp.shift_end, sp.attendance_status, sp.live_status,
                   sp.performance_score, sp.assigned_vehicle_id, sp.last_location,
                   sp.gps_latitude, sp.gps_longitude, sp.phone_number
            FROM staff_profiles sp
            JOIN users u ON sp.user_id = u.id
            WHERE UPPER(sp.staff_id) = UPPER(?)
        """, (clean_id,))
        user = cursor.fetchone()

    # 3. Search municipal_profiles by municipal_id
    if not user:
        cursor.execute("""
            SELECT u.*, mp.municipal_id, mp.department, mp.zone, mp.designation
            FROM municipal_profiles mp
            JOIN users u ON mp.user_id = u.id
            WHERE UPPER(mp.municipal_id) = UPPER(?)
        """, (clean_id,))
        user = cursor.fetchone()

    # 4. Search staff_members by employee_id (fallback for CSV staff)
    if not user:
        cursor.execute("SELECT * FROM staff_members WHERE UPPER(employee_id) = UPPER(?)", (clean_id,))
        sm = cursor.fetchone()
        if sm:
            # Check or create user
            email = f"{sm['employee_id'].lower()}@gnnswm.gov.in"
            cursor.execute("SELECT * FROM users WHERE email = ?", (email,))
            user = cursor.fetchone()

    connection.close()
    return user


def get_user_by_email(email):
    connection = get_connection()
    cursor = connection.cursor()
    cursor.execute("SELECT * FROM users WHERE LOWER(email) = LOWER(?)", (email.strip(),))
    user = cursor.fetchone()
    connection.close()
    return user


def get_user_by_id(user_id):
    connection = get_connection()
    cursor = connection.cursor()
    cursor.execute("SELECT * FROM users WHERE id = ?", (user_id,))
    user = cursor.fetchone()
    connection.close()
    return user


def create_user(name, email, password_hash, role="citizen"):
    connection = get_connection()
    cursor = connection.cursor()
    now = datetime.utcnow().isoformat()
    cursor.execute("""
        INSERT INTO users (name, email, password_hash, role, is_active, created_at)
        VALUES (?, ?, ?, ?, 1, ?)
    """, (name.strip(), email.strip().lower(), password_hash, role, now))
    connection.commit()
    user_id = cursor.lastrowid
    connection.close()
    return user_id, now


def get_staff_profile(user_id: int = None, staff_id: str = None):
    connection = get_connection()
    cursor = connection.cursor()
    if staff_id:
        cursor.execute("SELECT * FROM staff_profiles WHERE UPPER(staff_id) = UPPER(?)", (staff_id.strip(),))
    elif user_id:
        cursor.execute("SELECT * FROM staff_profiles WHERE user_id = ?", (user_id,))
    else:
        connection.close()
        return None
    row = cursor.fetchone()
    connection.close()
    return row


def get_municipal_profile(user_id: int = None, municipal_id: str = None):
    connection = get_connection()
    cursor = connection.cursor()
    if municipal_id:
        cursor.execute("SELECT * FROM municipal_profiles WHERE UPPER(municipal_id) = UPPER(?)", (municipal_id.strip(),))
    elif user_id:
        cursor.execute("SELECT * FROM municipal_profiles WHERE user_id = ?", (user_id,))
    else:
        connection.close()
        return None
    row = cursor.fetchone()
    connection.close()
    return row


# ============================================================
# COMPLAINT FUNCTIONS
# ============================================================

def generate_complaint_id():
    connection = get_connection()
    cursor = connection.cursor()
    year = datetime.utcnow().year
    cursor.execute("SELECT COUNT(*) as cnt FROM complaints WHERE complaint_id LIKE ?", (f"CMP-{year}-%",))
    row = cursor.fetchone()
    connection.close()
    number = (row["cnt"] if row else 0) + 1
    return f"CMP-{year}-{number:04d}"


def create_complaint(citizen_id, area_name, ward, address, waste_type, description, severity, lat, lng, image_url=None, citizen_name=None):
    connection = get_connection()
    cursor = connection.cursor()
    now = datetime.utcnow().isoformat()
    complaint_id = generate_complaint_id()
    cursor.execute("""
        INSERT INTO complaints (
            complaint_id, citizen_id, citizen_name, area_name, ward, address,
            waste_type, description, severity, lat, lng, image_url,
            status, priority, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', 'P2 - High', ?, ?)
    """, (complaint_id, citizen_id, citizen_name, area_name, ward, address,
          waste_type, description, severity, lat, lng, image_url, now, now))
    connection.commit()
    row_id = cursor.lastrowid
    connection.close()
    return complaint_id, row_id, now


def get_complaints(role=None, citizen_id=None, status=None, ward=None, locality=None):
    connection = get_connection()
    cursor = connection.cursor()
    query = "SELECT * FROM complaints WHERE 1=1"
    params = []
    if role == "citizen" and citizen_id is not None:
        query += " AND citizen_id = ?"
        params.append(citizen_id)
    if status and status.upper() != "ALL":
        query += " AND LOWER(status) = LOWER(?)"
        params.append(status)
    if locality and locality.upper() != "ALL":
        query += " AND (LOWER(area_name) LIKE ? OR LOWER(ward) LIKE ?)"
        pattern = f"%{locality.strip().lower()}%"
        params.extend([pattern, pattern])
    elif ward and ward.upper() != "ALL":
        query += " AND (LOWER(ward) LIKE ? OR LOWER(area_name) LIKE ?)"
        pattern = f"%{ward.strip().lower()}%"
        params.extend([pattern, pattern])
    query += " ORDER BY id DESC"
    cursor.execute(query, params)
    rows = cursor.fetchall()
    connection.close()
    return rows

def get_complaint_by_id(complaint_id):
    connection = get_connection()
    cursor = connection.cursor()
    cursor.execute("SELECT * FROM complaints WHERE complaint_id = ?", (complaint_id,))
    row = cursor.fetchone()
    connection.close()
    return row


def update_complaint_status(complaint_id, status, notes=None):
    connection = get_connection()
    cursor = connection.cursor()
    now = datetime.utcnow().isoformat()
    if notes:
        cursor.execute(
            """UPDATE complaints 
               SET status = ?, 
                   description = CASE WHEN description IS NULL OR description = '' THEN ? ELSE description || ' | ' || ? END,
                   updated_at = ? 
               WHERE complaint_id = ?""",
            (status, notes, notes, now, complaint_id)
        )
    else:
        cursor.execute(
            "UPDATE complaints SET status = ?, updated_at = ? WHERE complaint_id = ?",
            (status, now, complaint_id)
        )
    connection.commit()
    connection.close()


# ============================================================
# TASK FUNCTIONS
# ============================================================

def generate_task_id():
    connection = get_connection()
    cursor = connection.cursor()
    year = datetime.utcnow().year
    cursor.execute("SELECT COUNT(*) as cnt FROM tasks WHERE task_id LIKE ?", (f"TSK-{year}-%",))
    row = cursor.fetchone()
    connection.close()
    number = (row["cnt"] if row else 0) + 1
    return f"TSK-{year}-{number:04d}"


def create_task(complaint_id, staff_id, assigned_by, priority="P2 - High", notes=""):
    connection = get_connection()
    cursor = connection.cursor()
    now = datetime.utcnow().isoformat()
    task_id = generate_task_id()
    cursor.execute("""
        INSERT INTO tasks (
            task_id, complaint_id, assigned_staff_id, staff_id, assigned_by,
            priority, status, notes, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, 'assigned', ?, ?, ?)
    """, (task_id, complaint_id, staff_id, staff_id, assigned_by, priority, notes, now, now))
    connection.commit()
    row_id = cursor.lastrowid
    connection.close()
    return task_id, row_id, now


def get_tasks(role=None, staff_id=None, status=None, filter_staff_id=None):
    connection = get_connection()
    cursor = connection.cursor()
    query = "SELECT * FROM tasks WHERE 1=1"
    params = []
    target_staff = staff_id or filter_staff_id
    if target_staff:
        query += " AND (assigned_staff_id = ? OR staff_id = ?)"
        params.extend([target_staff, target_staff])
    if status:
        query += " AND LOWER(status) = LOWER(?)"
        params.append(status)
    query += " ORDER BY id DESC"
    cursor.execute(query, params)
    rows = cursor.fetchall()
    connection.close()
    return rows

def get_task_by_id(task_id):
    connection = get_connection()
    cursor = connection.cursor()
    cursor.execute("SELECT * FROM tasks WHERE task_id = ?", (task_id,))
    row = cursor.fetchone()
    connection.close()
    return row


def update_task_status(task_id, status, notes=None, cleaning_notes=None):
    connection = get_connection()
    cursor = connection.cursor()
    now = datetime.utcnow().isoformat()
    fields = ["status = ?", "updated_at = ?"]
    params = [status, now]
    if notes is not None:
        fields.append("notes = ?")
        params.append(notes)
    if cleaning_notes is not None:
        fields.append("cleaning_notes = ?")
        params.append(cleaning_notes)
    if status == "in_progress":
        fields.append("work_started_at = ?")
        params.append(now)
    params.append(task_id)
    cursor.execute(f"UPDATE tasks SET {', '.join(fields)} WHERE task_id = ?", params)
    connection.commit()
    connection.close()


def submit_task_proof(task_id, before_image_url, after_image_url, cleaning_notes, collected_weight_kg, disposal_facility):
    connection = get_connection()
    cursor = connection.cursor()
    now = datetime.utcnow().isoformat()
    cursor.execute("""
        UPDATE tasks SET
            status = 'proof_uploaded',
            before_image_url = ?,
            after_image_url = ?,
            cleaning_notes = ?,
            collected_weight_kg = ?,
            disposal_facility = ?,
            proof_submitted_at = ?,
            updated_at = ?
        WHERE task_id = ?
    """, (before_image_url, after_image_url, cleaning_notes,
          collected_weight_kg, disposal_facility, now, now, task_id))

    # Also log into collections table if weight is provided
    if collected_weight_kg and collected_weight_kg > 0:
        cursor.execute("""
            INSERT INTO collections (task_id, waste_type, weight_kg, disposal_facility, recorded_at)
            VALUES (?, 'Segregated Waste', ?, ?, ?)
        """, (task_id, collected_weight_kg, disposal_facility, now))

    connection.commit()
    connection.close()


def verify_task(task_id, verified_by_user_id):
    connection = get_connection()
    cursor = connection.cursor()
    now = datetime.utcnow().isoformat()
    cursor.execute("""
        UPDATE tasks SET
            status = 'completed',
            verified_by = ?,
            verified_at = ?,
            completed_at = ?,
            updated_at = ?
        WHERE task_id = ?
    """, (verified_by_user_id, now, now, now, task_id))
    connection.commit()
    connection.close()


# ============================================================
# SCAN FUNCTIONS
# ============================================================

def create_scan(user_id, filename, class_name, confidence, action, instruction, reason, mode):
    connection = get_connection()
    cursor = connection.cursor()
    now = datetime.utcnow().isoformat()
    cursor.execute("""
        INSERT INTO scans (user_id, filename, class_name, confidence, action, instruction, reason, mode, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (user_id, filename, class_name, confidence, action, instruction, reason, mode, now))
    connection.commit()
    scan_id = cursor.lastrowid
    connection.close()
    return scan_id, now


def get_all_scans(user_id):
    connection = get_connection()
    cursor = connection.cursor()
    cursor.execute("SELECT * FROM scans WHERE user_id = ? ORDER BY id DESC", (user_id,))
    rows = cursor.fetchall()
    connection.close()
    return rows

def get_scan_by_id(scan_id, user_id):
    connection = get_connection()
    cursor = connection.cursor()
    cursor.execute("SELECT * FROM scans WHERE id = ? AND user_id = ?", (scan_id, user_id))
    row = cursor.fetchone()
    connection.close()
    return row


# ============================================================
# STAFF & ATTENDANCE FUNCTIONS
# ============================================================

def get_all_staff(locality=None):
    connection = get_connection()
    cursor = connection.cursor()
    if locality and locality.upper() != "ALL":
        pattern = f"%{locality.strip().lower()}%"
        cursor.execute("""
            SELECT sp.*, u.name as full_name, u.email
            FROM staff_profiles sp
            JOIN users u ON sp.user_id = u.id
            WHERE LOWER(sp.assigned_locality) LIKE ? OR LOWER(sp.last_location) LIKE ?
            ORDER BY sp.staff_id
        """, (pattern, pattern))
    else:
        cursor.execute("""
            SELECT sp.*, u.name as full_name, u.email
            FROM staff_profiles sp
            JOIN users u ON sp.user_id = u.id
            ORDER BY sp.staff_id
        """)
    rows = cursor.fetchall()
    if not rows:
        if locality and locality.upper() != "ALL":
            pattern = f"%{locality.strip().lower()}%"
            cursor.execute("""
                SELECT * FROM staff_members
                WHERE LOWER(assigned_locality) LIKE ? OR LOWER(last_location) LIKE ?
                ORDER BY employee_id
            """, (pattern, pattern))
        else:
            cursor.execute("SELECT * FROM staff_members ORDER BY employee_id")
        rows = cursor.fetchall()
    connection.close()
    return rows

def get_staff_by_employee_id(employee_id: str):
    clean = employee_id.strip()
    connection = get_connection()
    cursor = connection.cursor()
    cursor.execute("""
        SELECT sp.*, u.name as full_name, u.email
        FROM staff_profiles sp
        JOIN users u ON sp.user_id = u.id
        WHERE UPPER(sp.staff_id) = UPPER(?)
    """, (clean,))
    row = cursor.fetchone()
    if not row:
        cursor.execute("SELECT * FROM staff_members WHERE UPPER(employee_id) = UPPER(?)", (clean,))
        row = cursor.fetchone()
    connection.close()
    return row


def create_attendance_punch(employee_id: str, punch_type: str, location: str = None):
    connection = get_connection()
    cursor = connection.cursor()
    now = datetime.utcnow().isoformat()
    cursor.execute("""
        INSERT INTO attendance (staff_id, employee_id, punch_type, location, punched_at)
        VALUES (?, ?, ?, ?, ?)
    """, (employee_id, employee_id, punch_type, location, now))
    connection.commit()
    row_id = cursor.lastrowid
    connection.close()
    return row_id, now


def get_attendance_by_employee(employee_id: str):
    connection = get_connection()
    cursor = connection.cursor()
    cursor.execute(
        "SELECT * FROM attendance WHERE employee_id = ? OR staff_id = ? ORDER BY id DESC LIMIT 30",
        (employee_id, employee_id)
    )
    rows = cursor.fetchall()
    connection.close()
    return rows

# ----------------------------------------------------------------
# AUDIT LOG FUNCTIONS
# ----------------------------------------------------------------

def log_audit(user_id, action: str, entity_type: str, entity_id=None, details: str = None):
    """Records an activity into the audit_logs table."""
    connection = get_connection()
    cursor = connection.cursor()
    now = datetime.utcnow().isoformat()
    cursor.execute("""
        INSERT INTO audit_logs (user_id, action, entity_type, entity_id, details, timestamp)
        VALUES (?, ?, ?, ?, ?, ?)
    """, (user_id, action, entity_type, str(entity_id) if entity_id else None, details, now))
    connection.commit()
    log_id = cursor.lastrowid
    connection.close()
    return log_id


def get_audit_logs(limit: int = 50, entity_type: str = None):
    """Retrieves recent audit logs for history & compliance."""
    connection = get_connection()
    cursor = connection.cursor()
    if entity_type and entity_type.upper() != "ALL":
        cursor.execute("""
            SELECT a.*, u.name as user_name, u.role as user_role
            FROM audit_logs a
            LEFT JOIN users u ON a.user_id = u.id
            WHERE UPPER(a.entity_type) = UPPER(?)
            ORDER BY a.id DESC LIMIT ?
        """, (entity_type.strip(), limit))
    else:
        cursor.execute("""
            SELECT a.*, u.name as user_name, u.role as user_role
            FROM audit_logs a
            LEFT JOIN users u ON a.user_id = u.id
            ORDER BY a.id DESC LIMIT ?
        """, (limit,))
    rows = cursor.fetchall()
    connection.close()
    return rows


def get_staff_audit_logs(employee_id: str, limit: int = 50):
    """Retrieves audit logs linked to a specific staff member by employee_id or their user account."""
    clean = employee_id.strip()
    connection = get_connection()
    cursor = connection.cursor()
    # Find user_id from staff_id
    cursor.execute("SELECT user_id FROM staff_profiles WHERE UPPER(staff_id) = UPPER(?)", (clean,))
    row = cursor.fetchone()
    uid = row["user_id"] if row else None

    pattern = f"%{clean}%"
    if uid:
        cursor.execute("""
            SELECT a.*, u.name as user_name, u.role as user_role
            FROM audit_logs a
            LEFT JOIN users u ON a.user_id = u.id
            WHERE a.user_id = ? OR a.entity_id = ? OR UPPER(a.details) LIKE UPPER(?)
            ORDER BY a.id DESC LIMIT ?
        """, (uid, clean, pattern, limit))
    else:
        cursor.execute("""
            SELECT a.*, u.name as user_name, u.role as user_role
            FROM audit_logs a
            LEFT JOIN users u ON a.user_id = u.id
            WHERE a.entity_id = ? OR UPPER(a.details) LIKE UPPER(?)
            ORDER BY a.id DESC LIMIT ?
        """, (clean, pattern, limit))
    rows = cursor.fetchall()
    connection.close()
    return rows


# ----------------------------------------------------------------
# LOCATION & LOCALITY INTELLIGENCE
# ----------------------------------------------------------------

KNOWN_LOCALITY_COORDINATES = {
    "Navyug Market": {"lat": 28.6672, "lng": 77.4385, "zone": "City Zone"},
    "Raj Nagar": {"lat": 28.6853, "lng": 77.4478, "zone": "Kavi Nagar Zone"},
    "Kavi Nagar": {"lat": 28.6720, "lng": 77.4520, "zone": "Kavi Nagar Zone"},
    "Siddharth Vihar": {"lat": 28.6410, "lng": 77.4190, "zone": "Vijay Nagar Zone"},
    "Indirapuram": {"lat": 28.6367, "lng": 77.3712, "zone": "Vasundhara Zone"},
    "Vasundhara": {"lat": 28.6601, "lng": 77.3789, "zone": "Vasundhara Zone"},
    "Vaishali": {"lat": 28.6450, "lng": 77.3420, "zone": "Vasundhara Zone"},
    "Crossings Republik": {"lat": 28.6290, "lng": 77.4460, "zone": "Vijay Nagar Zone"},
    "Vijay Nagar": {"lat": 28.6350, "lng": 77.4310, "zone": "Vijay Nagar Zone"},
    "Mohan Nagar": {"lat": 28.6790, "lng": 77.3910, "zone": "Mohan Nagar Zone"},
    "Sahibabad": {"lat": 28.6720, "lng": 77.3620, "zone": "Mohan Nagar Zone"},
    "Arthala": {"lat": 28.6810, "lng": 77.3980, "zone": "Mohan Nagar Zone"},
    "Makanpur": {"lat": 28.6380, "lng": 77.3680, "zone": "Vasundhara Zone"},
    "Ghanta Ghar": {"lat": 28.6620, "lng": 77.4340, "zone": "City Zone"},
    "RDC": {"lat": 28.6820, "lng": 77.4430, "zone": "Kavi Nagar Zone"},
    "Shyam Park": {"lat": 28.6870, "lng": 77.3820, "zone": "Mohan Nagar Zone"},
    "Chopla Mandir": {"lat": 28.6650, "lng": 77.4360, "zone": "City Zone"},
    "Govindpuram": {"lat": 28.6940, "lng": 77.4890, "zone": "Kavi Nagar Zone"},
    "Sector 9 Vijay Nagar": {"lat": 28.6320, "lng": 77.4250, "zone": "Vijay Nagar Zone"},
    "Maliwara": {"lat": 28.6640, "lng": 77.4400, "zone": "City Zone"},
    "Shastri Nagar": {"lat": 28.6700, "lng": 77.4610, "zone": "Kavi Nagar Zone"},
    "Shalimar Garden": {"lat": 28.6910, "lng": 77.3560, "zone": "Mohan Nagar Zone"},
    "Turab Nagar": {"lat": 28.6660, "lng": 77.4370, "zone": "City Zone"},
    "Pratap Vihar": {"lat": 28.6430, "lng": 77.4280, "zone": "Vijay Nagar Zone"},
    "Rajendra Nagar": {"lat": 28.6830, "lng": 77.3730, "zone": "Mohan Nagar Zone"},
    "Kaushambi": {"lat": 28.6310, "lng": 77.3240, "zone": "Vasundhara Zone"}
}


def get_all_locations():
    """
    Returns list of distinct operational locations in Ghaziabad with assigned staff count
    and active complaints count.
    """
    connection = get_connection()
    cursor = connection.cursor()

    # Query all localities from staff_profiles
    cursor.execute("""
        SELECT DISTINCT assigned_locality, zone, gps_latitude, gps_longitude
        FROM staff_profiles
        WHERE assigned_locality IS NOT NULL AND assigned_locality != ''
    """)
    staff_locs = cursor.fetchall()

    # Also query any localities from complaints
    cursor.execute("""
        SELECT DISTINCT area_name
        FROM complaints
        WHERE area_name IS NOT NULL AND area_name != ''
    """)
    complaint_locs = cursor.fetchall()

    locations_map = {}

    for row in staff_locs:
        name = row["assigned_locality"].strip()
        zone = row["zone"] or "Central Zone"
        lat = row["gps_latitude"] or 28.6672
        lng = row["gps_longitude"] or 77.4385
        locations_map[name] = {
            "name": name,
            "zone": zone,
            "lat": lat,
            "lng": lng,
            "staff_count": 0,
            "active_complaints": 0,
            "total_complaints": 0
        }

    for name, info in KNOWN_LOCALITY_COORDINATES.items():
        if name not in locations_map:
            locations_map[name] = {
                "name": name,
                "zone": info["zone"],
                "lat": info["lat"],
                "lng": info["lng"],
                "staff_count": 0,
                "active_complaints": 0,
                "total_complaints": 0
            }

    # Count staff per locality
    cursor.execute("""
        SELECT assigned_locality, COUNT(*) as cnt
        FROM staff_profiles
        WHERE assigned_locality IS NOT NULL AND assigned_locality != ''
        GROUP BY assigned_locality
    """)
    for row in cursor.fetchall():
        loc = row["assigned_locality"].strip()
        if loc in locations_map:
            locations_map[loc]["staff_count"] = row["cnt"]

    # Count complaints per locality
    cursor.execute("""
        SELECT area_name, status, COUNT(*) as cnt
        FROM complaints
        WHERE area_name IS NOT NULL AND area_name != ''
        GROUP BY area_name, status
    """)
    for row in cursor.fetchall():
        loc = row["area_name"].strip()
        cnt = row["cnt"]
        st = (row["status"] or "").lower()
        if loc not in locations_map:
            locations_map[loc] = {
                "name": loc,
                "zone": "City Zone",
                "lat": 28.6672,
                "lng": 77.4385,
                "staff_count": 0,
                "active_complaints": 0,
                "total_complaints": 0
            }
        locations_map[loc]["total_complaints"] += cnt
        if st in ("pending", "assigned", "in_progress", "proof_uploaded"):
            locations_map[loc]["active_complaints"] += cnt

    connection.close()

    result = list(locations_map.values())
    result.sort(key=lambda x: x["name"])
    return result


# ----------------------------------------------------------------
# Internal helpers
# ----------------------------------------------------------------

def _safe_int(val):
    try:
        return int(val)
    except (TypeError, ValueError):
        return None


def _safe_float(val):
    try:
        return float(val)
    except (TypeError, ValueError):
        return None
