from fastapi import APIRouter

from . import children, observations

api_router = APIRouter()

# This module serves as the central place to compose all route modules.
# The `main.py` file imports individual routers directly for now, but
# we keep an aggregated router here to simplify future versioning.

api_router.include_router(children.router)
api_router.include_router(observations.router)

__all__ = ["children", "observations", "api_router"]

