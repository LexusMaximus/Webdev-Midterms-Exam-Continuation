from sqlmodel import SQLModel, Field


class User(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    username: str
    password: str
    role: str = "user"


class Post(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    author: str
    content: str
    likes: int = 0