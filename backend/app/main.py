from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import logging
from .api.routes import router as api_router, health_check
from .api.schemas import HealthResponse
from .core.config import settings
from .inference import load_models

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    logger.info("Loading ML models...")
    load_models(settings.CHAMPION_MODEL_PATH, settings.SHAP_EXPLAINER_PATH)
    logger.info("✓ Startup complete")
    yield
    # Shutdown (if needed)

app = FastAPI(title=settings.APP_NAME, version=settings.APP_VERSION, lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix="/api", tags=["api"])

@app.get("/health", response_model=HealthResponse, include_in_schema=False)
async def root_health_check():
    """Alias for /api/health for legacy probes and container health checks."""
    return await health_check()

@app.get("/")
async def root():
    return {"app": settings.APP_NAME, "version": settings.APP_VERSION, "docs": "/docs"}
