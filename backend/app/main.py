from dotenv import load_dotenv

load_dotenv()

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import Base, engine
from app import models  # noqa: F401
from app.auth import router as auth_router
from app.routes import router as routes_router
from app.vision import router as vision_router
from app.agent import router as agent_router

Base.metadata.create_all(bind=engine)

app = FastAPI(title="SAHAY", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(routes_router)
app.include_router(vision_router)
app.include_router(agent_router)


@app.get("/api/health")
def health():
    return {"status": "ok"}
