# PixelLobby

PixelLobby started as my static midterm project—a cozy social media site with pastel pink and light blue boxes using just HTML, CSS, and JS. Back then, the only login was `admin` / `1234`, and any new posts or likes disappeared the moment you hit refresh.

For finals, I continued it into a working full-stack app.

## What I did for the requirements

**Continuing the midterm app**
- Kept the same look, layout, and pages (`index.html` and `src/css/style.css` didn't change at all).
- Instead of hardcoded posts and a hardcoded login, `src/js/main.js` now uses Axios to talk to my backend at `http://127.0.0.1:8000`.
- Posts are looped backwards when rendered so the newest ones show up on top.
- Escaped `<` to `&lt;` on usernames and post text so people can't drop HTML or scripts into the feed.

**Using FastAPI**
- Added a FastAPI backend (`app.py`) hooked up to a SQLite database (`database.db`) using SQLModel (`database.py` and `models.py`).
- When the server starts, the `lifespan` function builds the tables automatically and drops in starter users and posts—only if the tables are empty so nothing duplicates.
- Turned on CORS so opening `index.html` straight in the browser can still reach the API.

**Authentication (checks who you are)**
- `/register` checks for blank fields and taken usernames (`400`), hashes the password with `hashlib.sha256`, and saves the account.
- `/login` hashes whatever you type and matches it against the database. Wrong logins return `401`.
- After signing in or signing up, the browser saves your `username` and `role` in `localStorage` and sends you straight to `feed.html`.
- `checkLogin()` kicks you back to `login.html` if you try opening `feed.html`, `profile.html`, or `settings.html` while logged out.
- `doLogout()` clears `localStorage` and brings you back to the login page.
- `profile.html` shows the real username and role you're logged in with, and `about.html` swaps its nav bar depending on whether you're logged in (`updateAboutNav()`).

**Authorization (checks what you're allowed to do)**
- Anyone who signs up through `/register` gets forced to `role = "user"` on the server, so nobody can sneak in as an admin.
- Making a post (`POST /posts`) requires a valid `x-user` header that matches a real account in the database—otherwise you get `401`.
- Deleting a post (`DELETE /posts/{post_id}`) checks on the server, not just by hiding the button on the page. Only the person who posted it or an `admin` can delete it; anyone else gets `403`.

**Documentation**
- I've covered what changed, how to run it, what every route does, and the things that aren't finished yet.
- FastAPI also gives live API docs at `http://127.0.0.1:8000/docs` while the server is running.

## How to run

Open a terminal inside `Lumantas_WebDev`:

1. Install what's needed: `python -m pip install fastapi uvicorn sqlmodel`
2. Start the server (keep this window open): `python -m uvicorn app:app --reload`
3. Open `index.html` in your browser. You'll need internet so Axios can load from the CDN.

`database.db` and the starter data get created on their own the first time the server runs. If you don't want to make a new account right away, you can test with these:

- `admin` / `1234` (role: `admin` — can post, like, and delete anyone's post)
- `multi` / `1234` (role: `user` — can post, like, and delete only their own posts)

*(There are also 3 starter posts from `multi`, `admin`, and `bobby`, kept from my midterm project, so the feed isn't empty on first load.)*

## API routes

| Method | Path | What it does | Who can use it / errors |
|---|---|---|---|
| `GET` | `/` | just checks if the API is up | anyone |
| `POST` | `/register` | creates a new `user` account | anyone (`400` if blank or username exists) |
| `POST` | `/login` | checks your username and password | valid accounts (`401` if wrong) |
| `GET` | `/posts` | gets all posts from the database | anyone |
| `POST` | `/posts` | saves a new post | logged-in users (`401` no/bad `x-user`, `400` empty text) |
| `POST` | `/posts/{post_id}/like` | adds 1 like to a post | anyone (`404` if post doesn't exist) |
| `DELETE` | `/posts/{post_id}` | removes a post | post owner or `admin` (`404` missing, `401` not logged in, `403` not allowed) |

## Quick look at the files

- `app.py` — FastAPI server, CORS, starter data, and all the routes
- `database.py` — sets up SQLite (`database.db`) and makes the tables
- `database.db` — SQLite database generated from running the server locally
- `models.py` — `User` and `Post` table shapes
- `index.html` and `pages/` — all the frontend pages
- `src/js/main.js` — Axios calls, login checks, feed rendering, and button functions
- `src/css/style.css` — same cozy styling from midterms
- `assets/img/` — logo, avatars, and starter photos

## Stuff that's still limited

- The server just trusts the `x-user` header, so someone messing with requests could pretend to be another user. A real app would use tokens or sessions.
- Passwords use plain SHA-256 with no salt, which isn't safe enough for a real site.
- Anyone can hit the like route without logging in and like the same post as many times as they want.
- Settings, bio, profile stats, and the signup email box aren't saved to the database (and the theme color resets when you refresh).
- New posts are text only—the two photos on the starter posts are matched in `main.js` by author and text.
- Usernames with emoji might fail when trying to post or delete.
- Everything only runs locally on my computer (`127.0.0.1:8000`).
