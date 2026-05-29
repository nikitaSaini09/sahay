import os
import stat
import sys
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parent
DB_PATH = BACKEND_DIR / "sahay.db"


def main():
    if DB_PATH.exists():
        DB_PATH.unlink()
        print(f"Removed existing {DB_PATH.name}")

    sys.path.insert(0, str(BACKEND_DIR))
    from dotenv import load_dotenv

    load_dotenv(BACKEND_DIR / ".env")

    from app.seed_simulation import run_seed

    run_seed()

    if DB_PATH.exists():
        try:
            os.chmod(DB_PATH, stat.S_IRUSR | stat.S_IWUSR | stat.S_IRGRP | stat.S_IROTH)
        except OSError:
            pass

    print("\n" + "=" * 60)
    print("SAHAY Demo Ready")
    print("=" * 60)
    print("\nLogin: demo@sahay.com / demo123")
    print("\nDemo flow:")
    print("  1. Start backend:  uvicorn app.main:app --reload")
    print("  2. Start frontend: npm run dev  (in frontend/)")
    print("  3. Open Dashboard — compare Ayaan (stable), Meera (regression), Kabir (fluctuating)")
    print("  4. Progress Report — trajectory chart + PDF download")
    print("  5. AI Consultant — chat with Gemini (set GEMINI_API_KEY in .env)")
    print("\n" + "=" * 60)


if __name__ == "__main__":
    main()
