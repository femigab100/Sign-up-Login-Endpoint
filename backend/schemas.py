# schemas.py
# Pydantic models. They describe the data the API receives and sends back,
# and they check it automatically (for example, that an email looks valid).

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class UserCreate(BaseModel):
    """What the sign-up form sends."""
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8)


class LoginRequest(BaseModel):
    """What the login form sends."""
    email: EmailStr
    password: str


class UserOut(BaseModel):
    """What we send back about a user. There is no password here on purpose."""
    id: int
    name: str
    email: str
    role: str

    model_config = ConfigDict(from_attributes=True)   # lets Pydantic read a database object


class TokenResponse(BaseModel):
    """What we send back after a successful login."""
    access_token: str
    token_type: str = "bearer"
