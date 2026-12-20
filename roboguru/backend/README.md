# RoboGuru Backend (FastAPI)

ব্লুপ্রিন্ট §14-এর REST API স্কেলেটন। SQLite (stdlib) — কোনো ভারী ডেপ নেই।

## চালানো

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Interactive docs: **http://localhost:8000/docs**

## এন্ডপয়েন্ট

| Method | Path | কাজ |
|---|---|---|
| POST | `/auth/register` | রেজিস্ট্রেশন → JWT |
| POST | `/auth/login` | লগইন → JWT |
| GET | `/curriculum/modules` | মডিউল তালিকা (curriculum.json থেকে) |
| GET | `/curriculum/modules/{id}` | মডিউল বিস্তারিত |
| GET | `/lessons/{id}` | লেসন |
| POST | `/attempts` | সিম অ্যাটেম্প্ট (স্কোর, কোড, টেলিমেট্রি) |
| GET | `/leaderboard?scope=global` | র‍্যাঙ্কিং |
| POST | `/quiz/submit` | কুইজ স্কোর |
| GET | `/progress` · POST `/progress/sync` | অফলাইন সিঙ্ক |
| POST | `/mentor/ask` | AI মেন্টর (এখন স্টাব; LLM gateway প্লাগেবল) |
| GET | `/health` | হেলথ চেক |

## কনফিগ

- `CURRICULUM_PATH` — curriculum.json এর পাথ (ডিফল্ট: `../curriculum/curriculum.json`)
- `ROBOGURU_DB` — SQLite ফাইল পাথ
- `ROBOGURU_JWT_SECRET` — প্রোডাকশনে অবশ্যই সেট করো
