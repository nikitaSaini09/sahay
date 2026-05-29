from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .routes import children, observations


def create_app() -> FastAPI:
  """
  Application factory for the SAHAY backend.

  This is where global middleware, CORS, and router mounting are configured.
  """
  app = FastAPI(
    title="SAHAY – Behavioral Monitoring API",
    description="Backend API for longitudinal behavioral monitoring and risk trend detection.",
    version="0.1.0",
  )

  # In a real deployment, tighten these origins and move them to settings.
  app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
  )

  # Mount versioned API routes.
  app.include_router(children.router, prefix="/api")
  app.include_router(observations.router, prefix="/api")

  @app.get("/", tags=["health"])
  async def root():
    """
    Basic health check endpoint for the SAHAY backend.
    """
    return {"message": "SAHAY API Running"}

  return app


app = create_app()

