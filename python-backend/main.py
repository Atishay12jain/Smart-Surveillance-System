from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os

from auth import router as auth_router
from surveillance import router as surveillance_router

app = FastAPI()

if not os.path.exists("uploads"):
    os.makedirs("uploads")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(
    auth_router,
    prefix="/api/auth"
)

app.include_router(
    surveillance_router,
    prefix="/api/surveillance"
)

app.mount(
    "/uploads",
    StaticFiles(directory="uploads"),
    name="uploads"
)