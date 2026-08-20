import time
from fastapi import APIRouter
from app.config import settings

router = APIRouter(prefix="/health", tags=["Health & Status"])


@router.get("")
async def health_check():
    has_hf_token = bool(settings.get_hf_token())
    
    return {
        "status": "online",
        "service": settings.PROJECT_NAME,
        "market_provider": settings.MARKET_DATA_PROVIDER,
        "ai_provider": "huggingface_qwen" if has_hf_token else "unconfigured",
        "ai_model": settings.get_model_name(),
        "ai_configured": has_hf_token,
        "timestamp": int(time.time() * 1000),
    }
