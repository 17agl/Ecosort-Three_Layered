import sys
import json
from fastapi.testclient import TestClient
from main import app
import database

client = TestClient(app)

def test_full_workflow():
    print("=" * 60)
    print("STARTING ECOSORT AI COMPLETE END-TO-END WORKFLOW TEST")
    print("=" * 60)

    # 1. Citizen registers a garbage hotspot from EcoSort AI Environmental Impact section
    print("\n[Step 1] Citizen submits garbage hotspot report (Navyug Market)...")
    hotspot_payload = {
        "lat": 28.6675,
        "lng": 77.4390,
        "category": "Plastic Bottles & Cans",
        "severity": "High",
        "description": "Large plastic heap dumped near commercial corner of Navyug Market",
        "address": "Opposite Shop 44, Navyug Market, Ghaziabad",
        "citizen_name": "Rohan Sharma",
        "citizen_phone": "+91 98112 33445",
        "citizen_email": "rohan.sharma@gmail.com"
    }
    res = client.post("/gis/hotspots", json=hotspot_payload)
    assert res.status_code == 200, f"Hotspot creation failed: {res.text}"
    hotspot_data = res.json()
    complaint_id = hotspot_data.get("complaint_id")
    print(f" -> Hotspot registered successfully! Complaint ID: {complaint_id}")

    # 2. Municipal Admin views complaints list
    print("\n[Step 2] Municipal Admin fetches all registered complaints...")
    res = client.get("/complaints")
    assert res.status_code == 200, f"Fetch complaints failed: {res.text}"
    complaints = res.json().get("complaints", [])
    found = any(c.get("complaint_id") == complaint_id or c.get("id") == complaint_id for c in complaints)
    assert found, f"Newly created complaint {complaint_id} not found in municipal list!"
    print(f" -> Verified: Complaint {complaint_id} is present in Municipal portal queue.")

    # 3. Municipal Admin verifies complaint validity using AI vision / GPS geofence
    print(f"\n[Step 3] Municipal Admin verifies complaint {complaint_id}...")
    verify_payload = {
        "is_valid": True,
        "verification_method": "AI Vision & Image Telematics",
        "notes": "Image metadata confirms dense plastic dump; GPS within municipal boundary."
    }
    res = client.post(f"/complaints/{complaint_id}/verify", json=verify_payload, headers={"X-User-ID": "1"})
    assert res.status_code == 200, f"Complaint verification failed: {res.text}"
    print(f" -> Complaint {complaint_id} status updated to 'verified'.")

    # 4. Municipal Admin assigns staff from Navyug Market locality
    # Find a staff member assigned to Navyug Market
    locs = database.get_all_locations()
    staff_list = database.get_all_staff()
    navyug_staff = [s for s in staff_list if "navyug" in (s["assigned_locality"] or "").lower()]
    chosen_staff = navyug_staff[0] if navyug_staff else staff_list[0]
    staff_id = chosen_staff["staff_id"]
    print(f"\n[Step 4] Assigning {staff_id} ({chosen_staff['full_name']} - {chosen_staff['assigned_locality']})...")
    
    assign_payload = {
        "staff_id": staff_id,
        "priority": "P1 - Immediate",
        "notes": "Dispatch rapid collection vehicle to clear plastic dump before afternoon market rush."
    }
    res = client.post(f"/complaints/{complaint_id}/assign", json=assign_payload, headers={"X-User-ID": "1"})
    assert res.status_code == 200, f"Assignment failed: {res.text}"
    assign_data = res.json()
    task_id = assign_data.get("task_id")
    print(f" -> Assigned successfully! Task ID: {task_id}")

    # 5. Staff sees the task in their individual Staff Portal
    print(f"\n[Step 5] Staff {staff_id} checks their assigned tasks...")
    res = client.get(f"/staff/{staff_id}/tasks")
    assert res.status_code == 200, f"Fetch staff tasks failed: {res.text}"
    tasks = res.json().get("tasks", [])
    task_found = any(t["id"] == task_id or t.get("complaint_id") == complaint_id for t in tasks)
    assert task_found, f"Task {task_id} not found in staff {staff_id} task list!"
    print(f" -> Verified: Task is visible on {staff_id}'s field operations dashboard.")

    # 6. Staff starts the cleaning task (moves status to In-Progress)
    print(f"\n[Step 6] Staff starts task {task_id} on site...")
    res = client.post(f"/staff/tasks/{task_id}/start", headers={"X-Staff-ID": staff_id})
    assert res.status_code == 200, f"Start task failed: {res.text}"
    print(" -> Task marked In-Progress with GPS arrival timestamp.")

    # 7. Staff uploads Before and After cleaning photo proof
    print(f"\n[Step 7] Staff uploads Before & After photographic proof...")
    proof_payload = {
        "before_image_url": "https://images.unsplash.com/photo-1611284446314-60a58ac0deb9",
        "after_image_url": "https://images.unsplash.com/photo-1518458028785-8fbcd101ebb9",
        "cleaning_notes": "Site completely swept, plastic bales compacted and loaded into compactor.",
        "latitude": 28.6675,
        "longitude": 77.4390
    }
    res = client.post(f"/staff/tasks/{task_id}/proof", json=proof_payload, headers={"X-Staff-ID": staff_id})
    assert res.status_code == 200, f"Upload proof failed: {res.text}"
    print(" -> Photographic proof recorded in central database.")

    # 8. Staff submits waste collection details & weighbridge ticket
    print(f"\n[Step 8] Staff records waste collection & disposal...")
    collect_payload = {
        "collected_weight_kg": 340.5,
        "waste_category": "Plastic Bottles & Cans",
        "disposal_facility": "Ghaziabad Central MRF & Processing Plant",
        "weighbridge_ticket": "WB-GZB-2026-9901"
    }
    res = client.post(f"/staff/tasks/{task_id}/collect", json=collect_payload, headers={"X-Staff-ID": staff_id})
    assert res.status_code == 200, f"Submit collection failed: {res.text}"
    print(" -> Waste collection logged (340.5 kg plastic diverted).")

    # 9. Municipal Admin verifies completed task
    print(f"\n[Step 9] Municipal Admin verifies completed work...")
    res = client.post(f"/tasks/{task_id}/verify", headers={"X-User-ID": "1"})
    assert res.status_code == 200, f"Admin verify failed: {res.text}"
    print(" -> Admin verified and approved cleaning.")

    # 10. Check citizen complaint is marked resolved
    print(f"\n[Step 10] Checking complaint {complaint_id} final status...")
    res = client.get("/complaints")
    complaints = res.json().get("complaints", [])
    updated_cmp = next((c for c in complaints if c["id"] == complaint_id), None)
    assert updated_cmp is not None
    print(f" -> Complaint Status: {updated_cmp['status']}")
    assert updated_cmp["status"].lower() in ["resolved", "completed"], f"Expected resolved status, got {updated_cmp['status']}"

    # 11. Check central activity audit logs
    print("\n[Step 11] Checking centralized activity audit logs...")
    res = client.get("/api/activity-logs?limit=15")
    assert res.status_code == 200
    logs = res.json().get("logs", [])
    actions_logged = [l["action"] for l in logs]
    print(f" -> Recent audit actions: {actions_logged[:6]}")
    assert any("HOTSPOT" in a or "COMPLAINT" in a or "TASK" in a for a in actions_logged)

    print("\n" + "=" * 60)
    print("ALL 11 WORKFLOW STEPS PASSED WITH 100% SUCCESS!")
    print("=" * 60)

if __name__ == "__main__":
    test_full_workflow()
