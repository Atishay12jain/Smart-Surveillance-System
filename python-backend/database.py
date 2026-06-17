from pymongo import MongoClient

try:
    client = MongoClient(
        "mongodb://localhost:27017"
    )

    db = client["surveillance"]

    admins = db["admins"]

    logs = db["detectionlogs"]

    print("Database connected")

except Exception as e:
    print("Database error:", e)