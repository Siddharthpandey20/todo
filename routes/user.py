from fastapi import APIRouter, Depends, HTTPException, status
from typing import Annotated

from ..database import Users
from ..model import UserCreate
from .auth import get_current_active_user,SessionDep, get_password_hash

router = APIRouter(prefix="/users", tags=["users"])

@router.get("/me/")
async def read_users_me(
    current_user: Annotated[Users, Depends(get_current_active_user)],
):
    return current_user 

@router.post("/create",status_code=201)
def create_user(user: UserCreate, db: SessionDep):
    db_user=db.query(Users).filter(Users.username == user.username).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Username already registered")
    new_user = Users(
        username=user.username,
        email=user.email,
        contact=user.contact,
        full_name=user.full_name,
        hashed_password=get_password_hash(user.password),
    )
    db.add(new_user)
    db.commit() 
    db.refresh(new_user)
    return {"message": "User created successfully"}

@router.put("/change-password",status_code=200)
def change_password(
    new_password: str,
    current_user: Annotated[Users, Depends(get_current_active_user)],
    db: SessionDep,
):
    user = db.query(Users).filter(Users.id == current_user.id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user.hashed_password = get_password_hash(new_password)
    db.commit()
    return {"message": "Password updated successfully"}