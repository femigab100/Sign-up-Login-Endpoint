# Signup and Login App

A small full-stack app: a **sign up** form, a **log in** form, and a welcome screen for logged-in users.

| Part | Tools |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Backend | FastAPI, Pydantic |
| Database | MySQL, SQLAlchemy, PyMySQL |
| Security | bcrypt (password hashing), JWT (login tokens) |

## Project structure

```
signup-login-app/
├── backend/
│   ├── main.py            # API endpoints: /register, /login, /me
│   ├── database.py        # connection to MySQL
│   ├── models.py          # the "users" table
│   ├── schemas.py         # Pydantic models (data checking)
│   ├── auth.py            # password hashing and login tokens
│   ├── requirements.txt   # packages to install
│   └── .env.example       # copy this to .env and fill it in
├── frontend/
│   ├── index.html         # the page
│   ├── style.css          # the styling
│   └── script.js          # talks to the API
├── .gitignore
└── README.md
```

## How to run it

**1. Create the database in MySQL** (the tables are created automatically):

```sql
CREATE DATABASE user_db;
```

**2. Set up Python** (from the `backend` folder):

```powershell
cd backend
python -m venv virtual
virtual\Scripts\activate          # on Mac/Linux: source virtual/bin/activate
pip install -r requirements.txt
```

**3. Create your `.env` file.** Copy `.env.example` to `.env` and fill in your MySQL password and a secret key:

```powershell
copy .env.example .env
python -c "import secrets; print(secrets.token_hex(32))"     # paste this as SECRET_KEY
```

**4. Start the server** (still inside `backend`):

```powershell
uvicorn main:app --reload
```

**5. Open** http://127.0.0.1:8000 in your browser. FastAPI serves the frontend too, so there is only one server to run. The API docs are at http://127.0.0.1:8000/docs.

## How it works

1. **Sign up:** `script.js` sends the name, email and password to `POST /register`. The API checks the data (Pydantic), makes sure the email is not taken, hashes the password with bcrypt, and saves the user in MySQL.
2. **Log in:** `script.js` sends the email and password to `POST /login`. The API checks the password against the saved hash and returns a **token** (JWT) that lasts one hour.
3. **Stay logged in:** the browser saves the token. `script.js` sends it to `GET /me`, which returns the user's name and email for the welcome screen.
4. **Log out:** the browser forgets the token.

## API endpoints

| Method | Endpoint | What it does |
|---|---|---|
| POST | `/register` | Create an account (201, or 400 if the email exists) |
| POST | `/login` | Log in and get a token (401 if the details are wrong) |
| GET | `/me` | Get the logged-in user (needs the token) |

## Good to know

- **Passwords are never saved as plain text.** Only the bcrypt hash is stored in `password_hash`.
- **Never upload `.env`.** It holds your MySQL password and secret key. `.gitignore` already blocks it.
- **Saving the token in `localStorage` is fine for learning.** Real production apps use HTTPS and often store the token in a secure cookie instead.
