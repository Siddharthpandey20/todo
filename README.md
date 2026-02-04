# FastAPI Todo App

A simple Todo application built with FastAPI, SQLAlchemy, and vanilla JavaScript.

## Features

- User registration and authentication (JWT)
- Create, read, update, and delete todos
- Mark todos as complete/incomplete
- Basic frontend with HTML, CSS, and JavaScript

## Tech Stack

- **Backend:** FastAPI, SQLAlchemy, Pydantic
- **Database:** PostgreSQL
- **Auth:** JWT (PyJWT), pwdlib (password hashing)
- **Frontend:** Jinja2 templates, vanilla JS

## Setup

### 1. Clone and navigate to project

```bash
cd fASTAPI
```

### 2. Create virtual environment

```bash
python -m venv env
```

### 3. Activate virtual environment

**Windows:**
```bash
.\env\Scripts\activate
```

**Linux/Mac:**
```bash
source env/bin/activate
```

### 4. Install dependencies

```bash
pip install -r requirement.txt
```

### 5. Setup PostgreSQL

Create a database named `todo_db` in PostgreSQL.

### 6. Configure environment

Create a `.env` file in the root directory:

```
DATABASE_URL=postgresql://username:password@localhost:5432/todo_db
```

### 7. Run the application

```bash
uvicorn main:app
```

App will be available at `http://localhost:8000`

## API Endpoints

### Auth
- `POST /auth/token` - Login and get access token

### Users
- `POST /users/create` - Register new user
- `GET /users/me/` - Get current user info
- `PUT /users/change-password` - Change password

### Todos
- `POST /todos/create` - Create a todo
- `GET /todos/my-todos` - Get all your todos
- `PUT /todos/edit/{id}` - Update a todo
- `DELETE /todos/delete/{id}` - Delete a todo

## Project Structure

```
fASTAPI/
├── main.py           # FastAPI app and routes
├── database.py       # Database models and connection
├── model.py          # Pydantic schemas
├── utils.py          # Utility functions
├── routes/
│   ├── auth.py       # Authentication routes
│   ├── user.py       # User routes
│   └── todo.py       # Todo routes
├── templates/        # Jinja2 HTML templates
├── static/
│   ├── css/
│   └── js/
└── requirement.txt
```

## Usage

1. Open `http://localhost:8000/register` to create an account
2. Login at `http://localhost:8000/login`
3. Add, complete, and delete todos from the dashboard

## API Docs

FastAPI auto-generates interactive API documentation:
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`
