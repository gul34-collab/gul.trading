import sys
import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from app.config import settings, ENV_FILE
from app.routes import market, analysis, chat, health

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s"
)
logger = logging.getLogger("main")


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup Diagnostics
    print("=" * 60, flush=True)
    print("Gul Trade backend starting...", flush=True)
    if settings.ENV_FILE_PATH:
        print(f"Environment file: {settings.ENV_FILE_PATH}", flush=True)
    else:
        print(f"Gul Trade .env file NOT FOUND:\n{ENV_FILE}", flush=True)
    
    is_configured = settings.is_hf_token_configured
    print(f"HF_TOKEN configured: {'YES' if is_configured else 'NO'}", flush=True)
    print(f"Model: {settings.MODEL_NAME}", flush=True)
    print("=" * 60, flush=True)
    yield
    print("Gul Trade backend shutting down...", flush=True)


app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Gul Trade - AI-Powered Trading Intelligence API with Qwen model integration, live market data, and technical analysis.",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

# CORS Middleware setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global Exception Handler
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Global error on {request.url.path}: {exc}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={
            "error": "Internal Server Error",
            "message": "An unexpected error occurred while processing the request.",
            "path": request.url.path
        }
    )

# Include API Routers
app.include_router(health.router, prefix=settings.API_V1_PREFIX)
app.include_router(market.router, prefix=settings.API_V1_PREFIX)
app.include_router(analysis.router, prefix=settings.API_V1_PREFIX)
app.include_router(chat.router, prefix=settings.API_V1_PREFIX)

# Safe Diagnostic Endpoint: GET /api/config/status
@app.get(f"{settings.API_V1_PREFIX}/config/status", tags=["Configuration"])
async def get_config_status():
    return {
        "hf_token_configured": settings.is_hf_token_configured,
        "model": settings.MODEL_NAME
    }

# Expose direct /api/markets alias route
@app.get(f"{settings.API_V1_PREFIX}/markets", tags=["Market Data"])
async def get_markets_alias():
    return await market.get_all_markets()

@app.get("/")
async def root():
    return {
        "app": "Gul Trade",
        "tagline": "AI-Powered Trading Intelligence",
        "model": settings.MODEL_NAME,
        "status": "online",
        "docs": "/docs",
        "health": f"{settings.API_V1_PREFIX}/health",
        "config_status": f"{settings.API_V1_PREFIX}/config/status",
        "endpoints": [
            f"{settings.API_V1_PREFIX}/config/status",
            f"{settings.API_V1_PREFIX}/markets",
            f"{settings.API_V1_PREFIX}/market/{{symbol}}",
            f"{settings.API_V1_PREFIX}/market/{{symbol}}/history",
            f"{settings.API_V1_PREFIX}/analysis/{{symbol}}",
            f"{settings.API_V1_PREFIX}/chat",
        ]
    }
