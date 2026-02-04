from pydantic import BaseModel, Field
from typing import Optional

class Token(BaseModel):
    access_token: str
    token_type: str


class TokenData(BaseModel):
    username: str


class User(BaseModel):
    id: int
    username: str
    email: str
    contact: str
    full_name: str
    currently_active: bool

class UserInDB(User):
    hashed_password: str

class UserCreate(BaseModel):
    username: str=Field(..., min_length=3, max_length=50)
    email: str=Field(..., min_length=5, max_length=100)
    contact: str=Field(..., min_length=10, max_length=10)
    full_name: str=Field(..., min_length=3, max_length=100)
    password: str=Field(..., min_length=4)

class Todo(BaseModel):
    id: int
    title: str=Field(..., min_length=1, max_length=100)
    description: str=Field(..., min_length=1, max_length=500)
    finished: bool = False

class TodoCreate(BaseModel):
    title: str=Field(..., min_length=1, max_length=100)
    description: str=Field(..., min_length=1, max_length=500)

class TodoUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=100)
    description: Optional[str] = Field(None, min_length=1, max_length=500)
    finished: Optional[bool] = None