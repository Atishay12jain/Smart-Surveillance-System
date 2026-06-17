from fastapi import APIRouter
from pydantic import BaseModel
from database import logs
from ai_detector import detect_person
import base64
from datetime import datetime
import time
import smtplib
from email.message import EmailMessage
from dotenv import load_dotenv
import os

load_dotenv()

router = APIRouter()

last_email_time = 0
EMAIL_COOLDOWN = 30


class DetectionModel(BaseModel):
    image: str
    startTime: int
    endTime: int


# Send Email Function
def send_email_alert(
    image_path,
    person_count
):
    global last_email_time

    current_time = time.time()

    # Prevent spam emails
    if current_time - last_email_time < EMAIL_COOLDOWN:
        print("Email cooldown active")
        return

    try:
        msg = EmailMessage()

        msg["Subject"] = "🚨 Smart Surveillance Alert"
        msg["From"] = os.getenv("EMAIL_USER")
        msg["To"] = os.getenv("ADMIN_EMAIL")

        msg.set_content(
            f"{person_count} person(s) detected in surveillance area."
        )

        with open(image_path, "rb") as f:
            image_data = f.read()

        msg.add_attachment(
            image_data,
            maintype="image",
            subtype="jpeg",
            filename="detection.jpg"
        )

        with smtplib.SMTP(
            "smtp.gmail.com",
            587
        ) as smtp:
            smtp.starttls()

            smtp.login(
                os.getenv("EMAIL_USER"),
                os.getenv("EMAIL_PASS")
            )

            smtp.send_message(msg)

        last_email_time = current_time

        print("Email sent successfully")

    except Exception as e:
        print("Email Error:", e)


@router.post("/detect")
def detect(data: DetectionModel):

    current_hour = datetime.now().hour
    inside_schedule = False

    # Normal schedule
    if data.startTime < data.endTime:
        if data.startTime <= current_hour <= data.endTime:
            inside_schedule = True

    # Overnight schedule
    elif data.startTime > data.endTime:
        if (
            current_hour >= data.startTime
            or current_hour <= data.endTime
        ):
            inside_schedule = True

    # Same hour
    else:
        if current_hour == data.startTime:
            inside_schedule = True

    if not inside_schedule:
        return {
            "personDetected": False,
            "personCount": 0,
            "message": "Outside surveillance schedule"
        }

    # Save image
    file_name = f"capture_{datetime.now().timestamp()}.jpg"
    file_path = f"uploads/{file_name}"

    with open(file_path, "wb") as f:
        f.write(base64.b64decode(data.image))

    # AI Detection
    detection_result = detect_person(file_path)

    person_detected = detection_result["personDetected"]
    person_count = detection_result["personCount"]

    # Send Email with person count
    if person_detected:
        send_email_alert(
            file_path,
            person_count
        )

    # Save log
    log = {
        "image": f"http://127.0.0.1:9000/uploads/{file_name}",
        "personDetected": person_detected,
        "personCount": person_count,
        "time": str(datetime.now())
    }

    logs.insert_one(log)

    return {
        "personDetected": person_detected,
        "personCount": person_count,
        "message": (
            f"{person_count} person(s) detected"
            if person_detected
            else "No person detected"
        )
    }


@router.get("/logs")
def get_logs():
    all_logs = []

    for log in logs.find():
        log["_id"] = str(log["_id"])
        all_logs.append(log)

    return all_logs


@router.get("/recent-logs")
def recent_logs():
    recent = []

    for log in logs.find().sort("_id", -1).limit(5):
        log["_id"] = str(log["_id"])
        recent.append(log)

    return recent