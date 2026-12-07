# models.py
# Describes the database tables. Each class is one table,
# and each Column is one column in that table.

from sqlalchemy import Column, Integer, String, TIMESTAMP
from sqlalchemy.sql import func
from database import Base


class User(Base):
    __tablename__ = "users"

    id            = Column(Integer, primary_key=True, index=True)
    name          = Column(String(100), nullable=False)
    email         = Column(String(255), unique=True, nullable=False)   # no two users can share an email
    password_hash = Column(String(255), nullable=False)                # we store a hash, never the real password
    role          = Column(String(20), default="user")
    created_at    = Column(TIMESTAMP, server_default=func.now())


if __name__ == "__main__":
    from database import engine
    Base.metadata.create_all(bind=engine)
    print("Tables created successfully.")