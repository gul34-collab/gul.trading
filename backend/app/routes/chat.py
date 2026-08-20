import logging
from fastapi import APIRouter, HTTPException
from app.models.schemas import ChatRequest, ChatResponse
from app.services.ai_service import ai_service

logger = logging.getLogger("chat_route")

router = APIRouter(prefix="/chat", tags=["AI Chatbot"])


@router.post("", response_model=ChatResponse)
async def post_chat_message(request: ChatRequest):
    """
    Processes user conversation with Gul Trade AI (Qwen/Qwen3.8-2.4T-A95B),
    integrating live market context when required and handling general queries.
    """
    if not request.message or not request.message.strip():
        raise HTTPException(status_code=400, detail="Chat message cannot be empty.")

    try:
        response = await ai_service.generate_response(request)
        return response
    except Exception as e:
        logger.error(f"Unexpected chat route error: {e}")
        return ChatResponse(
            response="Unable to reach the AI service right now. Please try again.",
            model=ai_service.model_name,
            symbol=request.symbol or "BTCUSDT"
        )
