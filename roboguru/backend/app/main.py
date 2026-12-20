"""
RoboGuru Backend — FastAPI skeleton
====================================
ব্লুপ্রিন্ট §14 অনুযায়ী REST API:
auth · curriculum · lessons · attempts · progress · leaderboard · quiz · mentor

চালানো:
    pip install -r requirements.txt
    uvicorn app.main:app --reload --port 8000
Docs: http://localhost:8000/docs
"""

from __future__ import annotations

import hashlib
import hmac
import json
import os
import secrets
import sqlite3
import time
from pathlib import Path
from typing import Any, Optional

import jwt
from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel

# ------------------------------------------------------------------
# config
# ------------------------------------------------------------------
BASE_DIR = Path(__file__).resolve().parent.parent
CURRICULUM_PATH = Path(
    os.environ.get("CURRICULUM_PATH", str(BASE_DIR.parent / "curriculum" / "curriculum.json"))
)
DB_PATH = Path(os.environ.get("ROBOGURU_DB", str(BASE_DIR / "roboguru.db")))
JWT_SECRET = os.environ.get("ROBOGURU_JWT_SECRET", secrets.token_hex(32))
JWT_ALG = "HS256"
TOKEN_TTL = 7 * 24 * 3600  # ৭ দিন

app = FastAPI(title="RoboGuru API", version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # প্রোডাকশনে নির্দিষ্ট ডোমেইন দাও
    allow_methods=["*"],
    allow_headers=["*"],
)
security = HTTPBearer(auto_error=False)


# ------------------------------------------------------------------
# db (stdlib sqlite — ডেপ কম, বুঝে পড়া সহজ)
# ------------------------------------------------------------------
def db() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    with db() as c:
        c.executescript(
            """
            CREATE TABLE IF NOT EXISTS users(
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT UNIQUE NOT NULL,
                pw_hash TEXT NOT NULL,
                country TEXT DEFAULT '',
                created_at INTEGER NOT NULL
            );
            CREATE TABLE IF NOT EXISTS progress(
                user_id INTEGER NOT NULL,
                lesson_id TEXT NOT NULL,
                mastery INTEGER DEFAULT 100,
                updated_at INTEGER NOT NULL,
                PRIMARY KEY (user_id, lesson_id)
            );
            CREATE TABLE IF NOT EXISTS attempts(
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                challenge_id TEXT NOT NULL,
                code TEXT DEFAULT '',
                score INTEGER DEFAULT 0,
                duration REAL DEFAULT 0,
                created_at INTEGER NOT NULL
            );
            CREATE TABLE IF NOT EXISTS quiz_results(
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                module_id TEXT NOT NULL,
                score INTEGER NOT NULL,
                total INTEGER NOT NULL,
                created_at INTEGER NOT NULL
            );
            """
        )


@app.on_event("startup")
def _startup() -> None:
    init_db()


def _hash_pw(password: str, salt: str) -> str:
    return hashlib.pbkdf2_hmac(
        "sha256", password.encode(), salt.encode(), 100_000
    ).hex()


# ------------------------------------------------------------------
# models
# ------------------------------------------------------------------
class RegisterIn(BaseModel):
    name: str
    email: str
    password: str
    country: str = ""


class LoginIn(BaseModel):
    email: str
    password: str


class AttemptIn(BaseModel):
    challenge_id: str
    code: str = ""
    score: int = 0
    duration: float = 0


class ProgressIn(BaseModel):
    lesson_ids: list[str]


class QuizIn(BaseModel):
    module_id: str
    score: int
    total: int


class MentorIn(BaseModel):
    module_id: str = ""
    question: str


# ------------------------------------------------------------------
# auth
# ------------------------------------------------------------------
def create_token(user_id: int, email: str) -> str:
    payload = {
        "sub": str(user_id),
        "email": email,
        "exp": int(time.time()) + TOKEN_TTL,
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALG)


def current_user(
    creds: Optional[HTTPAuthorizationCredentials] = Depends(security),
) -> dict[str, Any]:
    if creds is None:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "টোকেন নেই")
    try:
        payload = jwt.decode(creds.credentials, JWT_SECRET, algorithms=[JWT_ALG])
    except jwt.PyJWTError:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "টোকেন অবৈধ/মেয়াদোত্তীর্ণ")
    return {"user_id": int(payload["sub"]), "email": payload["email"]}


@app.post("/auth/register", status_code=201)
def register(body: RegisterIn) -> dict:
    salt = secrets.token_hex(8)
    with db() as c:
        try:
            cur = c.execute(
                "INSERT INTO users(name,email,pw_hash,country,created_at)"
                " VALUES(?,?,?,?,?)",
                (body.name, body.email.lower(), _hash_pw(body.password, salt),
                 body.country, int(time.time())),
            )
        except sqlite3.IntegrityError:
            raise HTTPException(409, "এই ইমেইলে অ্যাকাউন্ট আছে")
        uid = cur.lastrowid
        # salt সংরক্ষণ (pw_hash এর সাথে) — সরলতার জন্য prefix
        c.execute(
            "UPDATE users SET pw_hash=? WHERE id=?",
            (salt + ":" + _hash_pw(body.password, salt), uid),
        )
    return {"token": create_token(uid, body.email.lower()), "user_id": uid}


@app.post("/auth/login")
def login(body: LoginIn) -> dict:
    with db() as c:
        row = c.execute(
            "SELECT id, pw_hash FROM users WHERE email=?",
            (body.email.lower(),),
        ).fetchone()
    if not row or ":" not in row["pw_hash"]:
        raise HTTPException(401, "ইমেইল/পাসওয়ার্ড ভুল")
    salt, stored = row["pw_hash"].split(":", 1)
    if not hmac.compare_digest(stored, _hash_pw(body.password, salt)):
        raise HTTPException(401, "ইমেইল/পাসওয়ার্ড ভুল")
    return {"token": create_token(row["id"], body.email.lower()), "user_id": row["id"]}


# ------------------------------------------------------------------
# curriculum (JSON থেকে সরাসরি)
# ------------------------------------------------------------------
def load_curriculum() -> dict:
    if not CURRICULUM_PATH.exists():
        raise HTTPException(500, f"curriculum.json পাওয়া যায়নি: {CURRICULUM_PATH}")
    return json.loads(CURRICULUM_PATH.read_text(encoding="utf-8"))


@app.get("/curriculum/modules")
def get_modules() -> list[dict]:
    cur = load_curriculum()
    return [
        {
            "id": m["id"],
            "code": m["code"],
            "level": m["level"],
            "title_bn": m["title_bn"],
            "hours": m["hours"],
            "lessons": len(m.get("lessons", [])),
            "prerequisites": m.get("prerequisites", []),
        }
        for m in cur["modules"]
    ]


@app.get("/curriculum/modules/{module_id}")
def get_module(module_id: str) -> dict:
    for m in load_curriculum()["modules"]:
        if m["id"] == module_id:
            return m
    raise HTTPException(404, "মডিউল নেই")


@app.get("/lessons/{lesson_id}")
def get_lesson(lesson_id: str) -> dict:
    for m in load_curriculum()["modules"]:
        for l in m.get("lessons", []):
            if l["id"] == lesson_id:
                return {"module": m["id"], "module_title_bn": m["title_bn"], **l}
    raise HTTPException(404, "লেসন নেই")


# ------------------------------------------------------------------
# attempts / progress / quiz
# ------------------------------------------------------------------
@app.post("/attempts")
def post_attempt(body: AttemptIn, user=Depends(current_user)) -> dict:
    with db() as c:
        cur = c.execute(
            "INSERT INTO attempts(user_id,challenge_id,code,score,duration,created_at)"
            " VALUES(?,?,?,?,?,?)",
            (user["user_id"], body.challenge_id, body.code, body.score,
             body.duration, int(time.time())),
        )
    return {"id": cur.lastrowid, "status": "ok"}


@app.get("/leaderboard")
def leaderboard(scope: str = "global", limit: int = 20) -> list[dict]:
    # সরল সংস্করণ: মোট স্কোর; scope=country পরে যুক্ত হবে
    with db() as c:
        rows = c.execute(
            """
            SELECT u.name, SUM(a.score) AS total, COUNT(a.id) AS runs
            FROM attempts a JOIN users u ON u.id = a.user_id
            GROUP BY a.user_id ORDER BY total DESC LIMIT ?
            """,
            (limit,),
        ).fetchall()
    return [dict(r) for r in rows]


@app.post("/quiz/submit")
def quiz_submit(body: QuizIn, user=Depends(current_user)) -> dict:
    with db() as c:
        c.execute(
            "INSERT INTO quiz_results(user_id,module_id,score,total,created_at)"
            " VALUES(?,?,?,?,?)",
            (user["user_id"], body.module_id, body.score, body.total,
             int(time.time())),
        )
    return {"status": "ok"}


@app.get("/progress")
def get_progress(user=Depends(current_user)) -> dict:
    with db() as c:
        rows = c.execute(
            "SELECT lesson_id, mastery, updated_at FROM progress WHERE user_id=?",
            (user["user_id"],),
        ).fetchall()
    return {"lessons": [dict(r) for r in rows]}


@app.post("/progress/sync")
def sync_progress(body: ProgressIn, user=Depends(current_user)) -> dict:
    now = int(time.time())
    with db() as c:
        for lid in body.lesson_ids:
            c.execute(
                "INSERT INTO progress(user_id,lesson_id,mastery,updated_at)"
                " VALUES(?,?,100,?)"
                " ON CONFLICT(user_id,lesson_id) DO UPDATE SET updated_at=excluded.updated_at",
                (user["user_id"], lid, now),
            )
    return {"status": "ok", "count": len(body.lesson_ids)}


# ------------------------------------------------------------------
# AI mentor (স্টাব — LLM gateway প্লাগেবল)
# ------------------------------------------------------------------
_HINTS = [
    "ধারণাটা ভেঙে দেখো: সংজ্ঞা → সূত্র → সিমে পরীক্ষা → রোবোটে প্রয়োগ।",
    "সিমুলেটরে প্যারামিটার একটি করে বদলে দেখো — কোনটি সবচেয়ে বেশি প্রভাব ফেলছে?",
    "নোটবুকে তোমার অনুমান আগে লেখো, তারপর পরীক্ষার ফল মিলিয়ে দেখো।",
]


@app.post("/mentor/ask")
def mentor_ask(body: MentorIn, user=Depends(current_user)) -> dict:
    # প্রোডাকশনে: এখানে LLM gateway কল হবে (রেফারেন্স-গ্রাউন্ডেড হিন্ট)
    return {
        "answer": _HINTS[hash(body.question) % len(_HINTS)],
        "source": "stub",
        "note": "V2-তে LLM গেটওয়ে যুক্ত হবে; এখন স্ট্রাকচারড হিন্ট।",
    }


@app.get("/health")
def health() -> dict:
    return {"status": "ok", "curriculum": CURRICULUM_PATH.exists()}
