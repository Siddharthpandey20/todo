from fastapi import APIRouter, Depends, HTTPException, status
from typing import Annotated
from ..database import TodoItem, Users
from ..model import Todo, TodoUpdate,User, TodoCreate
from .auth import get_current_active_user, SessionDep


# //this will create,edit,show,delete todo items
router = APIRouter(prefix="/todos", tags=["todos"])

@router.post("/create", status_code=201)
def create_todo(todo: TodoCreate, 
                current_user: Annotated[Users, Depends(get_current_active_user)],
                db: SessionDep):
    new_todo = TodoItem(
        title=todo.title,
        description=todo.description,
        owner_id=current_user.id,
    )
    db.add(new_todo)
    db.commit()
    db.refresh(new_todo)
    return {"message": "Todo item created successfully"}

@router.get("/my-todos", status_code=200)
def get_my_todos(current_user: Annotated[Users, Depends(get_current_active_user)],
                 db: SessionDep)->list[Todo]:
    todos = db.query(TodoItem).filter(TodoItem.owner_id == current_user.id).all()
    todos_list = []
    for item in todos:
        todos_list.append(
            Todo(
                id=item.id,
                title=item.title,
                description=item.description,
                finished=item.finished
            )
        )
    return todos_list

@router.put("/edit/{todo_id}", status_code=200)
def edit_todo(todo_id: int,current_user: Annotated[Users, Depends(get_current_active_user)],
              db: SessionDep,todo: TodoUpdate):
    todo_item = db.query(TodoItem).filter(TodoItem.id == todo_id, TodoItem.owner_id == current_user.id).first()
    if not todo_item:
        raise HTTPException(status_code=404, detail="Todo item not found")
    
    update_data = todo.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(todo_item, field, value)
    db.commit()
    db.refresh(todo_item)
    return {"message": "Todo item updated successfully"}

@router.delete("/delete/{todo_id}", status_code=200)
def delete_todo(todo_id: int,
                current_user: Annotated[Users, Depends(get_current_active_user)],
                db: SessionDep):
    todo_item = db.query(TodoItem).filter(TodoItem.id == todo_id, TodoItem.owner_id == current_user.id).first()
    if not todo_item:
        raise HTTPException(status_code=404, detail="Todo item not found")
    db.delete(todo_item)
    db.commit()
    return {"message": "Todo item deleted successfully"}