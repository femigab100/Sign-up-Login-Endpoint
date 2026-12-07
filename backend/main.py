# main.py
# The API endpoints. Run it with:  uvicorn main:app --reload

from pathlib import Path
from typing import cast

from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session

from auth import  hash_password, verify_password
from database import Base, engine, get_db
from models import User
from schemas import LoginRequest, TokenResponse, UserCreate, UserOut

# Create the "users" table in MySQL if it does not exist yet.
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Signup and Login App")


@app.post("/register", response_model=UserOut, status_code=status.HTTP_201_CREATED)
def register(user_data: UserCreate, db: Session = Depends(get_db)):
    email = user_data.email.lower()

    # 1. Is this email already taken?
    existing_user = db.query(User).filter(User.email == email).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")

    # 2. Save the new user. We store the hash, never the plain password.
    new_user = User(
        name=user_data.name.strip(),
        email=email,
        password_hash=hash_password(user_data.password),
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)   # loads the id that MySQL just created
    return new_user


@app.post("/login", response_model=TokenResponse)
def login(credentials: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == credentials.email.lower()).first()

    # The same message for "no such email" and "wrong password",
    # so nobody can use this form to find out which emails are registered.
    if user is None or not verify_password(credentials.password, cast(str, user.password_hash)):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    return {
        "access_token": f"user_id_{user.id}",
        "token_type": "bearer"
    }




# Serve the frontend (index.html, style.css, script.js) from the same server.
# This must stay LAST, so the API routes above are checked first.
FRONTEND_DIR = Path(__file__).resolve().parent.parent / "frontend"
app.mount("/", StaticFiles(directory=FRONTEND_DIR, html=True), name="frontend")
