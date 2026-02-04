from typing import Annotated
from fastapi import FastAPI, Depends, Request
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from fastapi.templating import Jinja2Templates
from fastapi.responses import HTMLResponse, RedirectResponse
from pathlib import Path
from .database import engine, Base, Users
from .routes.auth import get_current_active_user

from .routes.user import router as user_router
from .routes.auth import router as auth_router
from .routes.todo import router as todo_router

Base.metadata.create_all(bind=engine)

app=FastAPI()

# Static files and templates
app.mount("/static", StaticFiles(directory=Path(__file__).parent / "static"), name="static")
templates = Jinja2Templates(directory=Path(__file__).parent / "templates")

app.include_router(user_router)
app.include_router(auth_router)
app.include_router(todo_router)

@app.get("/", response_class=HTMLResponse)
async def read_root():
    return RedirectResponse(url="/login")

@app.get("/login", response_class=HTMLResponse)
async def login_page(request: Request):
    return templates.TemplateResponse("login.html", {"request": request})

@app.get("/register", response_class=HTMLResponse)
async def register_page(request: Request):
    return templates.TemplateResponse("register.html", {"request": request})

@app.get("/dashboard", response_class=HTMLResponse)
async def dashboard_page(request: Request):
    return templates.TemplateResponse("dashboard.html", {"request": request})

@app.get("/health")
async def health_check(current_user: Annotated[Users, Depends(get_current_active_user)]):
    return {"status": "ok"}