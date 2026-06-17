from fastapi import APIRouter, UploadFile, File, Form
from pydantic import BaseModel
from bson import ObjectId
from jose import jwt
from database import admins
import uuid
import os

router = APIRouter()

SECRET_KEY = "mysecret"


# ================= MODELS =================

class RegisterModel(BaseModel):
    name: str
    email: str
    phone: str
    password: str


class LoginModel(BaseModel):
    phone: str
    password: str


# ================= REGISTER =================

@router.post("/register")
def register(data: RegisterModel):

    existing_user = admins.find_one({
        "phone": data.phone
    })

    if existing_user:
        return {
            "message": "Phone already registered"
        }

    device_id = str(uuid.uuid4())[:8]

    user = {
        "name": data.name,
        "email": data.email,
        "phone": data.phone,
        "password": data.password,
        "deviceId": device_id
    }

    admins.insert_one(user)

    return {
        "message": "Registered Successfully"
    }


# ================= LOGIN =================

@router.post("/login")
def login(data: LoginModel):

    user = admins.find_one({
        "phone": data.phone
    })

    if not user:
        return {"message": "User not found"}

    if user["password"] != data.password:
        return {"message": "Wrong password"}

    token = jwt.encode(
        {"id": str(user["_id"])},
        SECRET_KEY
    )

    return {
        "token": token,
        "adminId": str(user["_id"])
    }


# ================= GET PROFILE =================

@router.get("/profile/{id}")
def profile(id: str):

    user = admins.find_one({
        "_id": ObjectId(id)
    })

    if not user:
        return {"message": "User not found"}

    user["_id"] = str(user["_id"])

    return user


# ================= UPDATE PROFILE =================

@router.put("/update/{id}")
async def update_profile(
    id: str,
    name: str = Form(...),
    email: str = Form(...),
    phone: str = Form(...),
    file: UploadFile = File(None)
):

    update_data = {
        "name": name,
        "email": email,
        "phone": phone
    }

    # Handle image upload
    if file:

        # Create uploads folder if not exists
        if not os.path.exists("uploads"):
            os.makedirs("uploads")

        file_path = f"uploads/{file.filename}"

        with open(file_path, "wb") as f:
            f.write(await file.read())

        update_data["profileImage"] = \
            f"http://127.0.0.1:9000/{file_path}"

    admins.update_one(
        {"_id": ObjectId(id)},
        {"$set": update_data}
    )

    return {
        "message": "Profile Updated Successfully"
    }