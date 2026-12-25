import hashlib
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlmodel import Session, select

from database import engine, create_db_and_tables
from models import User, Post


@asynccontextmanager
async def lifespan(app: FastAPI):
    create_db_and_tables()
    with Session(engine) as session:
        # only add starter data if the table is empty
        if not session.exec(select(User)).first():
            password = hashlib.sha256("1234".encode()).hexdigest()
            session.add(User(username="admin", password=password, role="admin"))
            session.add(User(username="multi", password=password, role="user"))
        if not session.exec(select(Post)).first():
            session.add(Post(author="multi", content="winner winner chicken dinner", likes=12))
            session.add(Post(author="admin", content="I want to eat ice cream", likes=5))
            session.add(Post(author="bobby", content="felt cute, might delete later", likes=20))
        session.commit()
    yield


app = FastAPI(title="PixelLobby API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
async def home():
    return {"message": "PixelLobby API is running"}


@app.post("/register")
async def register(user: User):
    if not user.username or not user.password:
        raise HTTPException(status_code=400, detail="Username and password are required")
    user.username = user.username.strip()
    if user.username == "" or user.password.strip() == "":
        raise HTTPException(status_code=400, detail="Username and password are required")
    with Session(engine) as session:
        found = session.exec(select(User).where(User.username == user.username)).first()
        if found:
            raise HTTPException(status_code=400, detail="Username already exists")
        user.id = None
        user.password = hashlib.sha256(user.password.encode()).hexdigest()
        user.role = "user"
        session.add(user)
        session.commit()
        session.refresh(user)
        return {"username": user.username, "role": user.role}


@app.post("/login")
async def login(user: User):
    if not user.username or not user.password:
        raise HTTPException(status_code=401, detail="Wrong username or password")
    username = user.username.strip()
    password = hashlib.sha256(user.password.encode()).hexdigest()
    with Session(engine) as session:
        found = session.exec(
            select(User).where(User.username == username, User.password == password)
        ).first()
        if not found:
            raise HTTPException(status_code=401, detail="Wrong username or password")
        return {"username": found.username, "role": found.role}


@app.get("/posts")
async def get_posts():
    with Session(engine) as session:
        return session.exec(select(Post)).all()


@app.post("/posts")
async def create_post(post: Post):
    if not post.content or post.content.strip() == "":
        raise HTTPException(status_code=400, detail="Post is empty")
    with Session(engine) as session:
        post.id = None
        if not post.author or post.author.strip() == "":
            post.author = "admin"
        post.likes = 0
        session.add(post)
        session.commit()
        session.refresh(post)
        return post


@app.post("/posts/{post_id}/like")
async def like_post(post_id: int):
    with Session(engine) as session:
        post = session.get(Post, post_id)
        if not post:
            raise HTTPException(status_code=404, detail="Post not found")
        post.likes += 1
        session.add(post)
        session.commit()
        session.refresh(post)
        return {"id": post.id, "likes": post.likes}
