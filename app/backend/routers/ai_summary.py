import logging
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from core.database import get_db
from dependencies.auth import get_current_user
from schemas.auth import UserResponse
from services.aihub import AIHubService
from schemas.aihub import GenTxtRequest, ChatMessage

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/v1/ai", tags=["ai"])


class SummarizeNotesRequest(BaseModel):
    notes: str


class SummarizeNotesResponse(BaseModel):
    summary: str


@router.post("/summarize-notes", response_model=SummarizeNotesResponse)
async def summarize_notes(
    data: SummarizeNotesRequest,
    current_user: UserResponse = Depends(get_current_user),
):
    """Summarize customer notes using AI"""
    try:
        service = AIHubService()
        request = GenTxtRequest(
            messages=[
                ChatMessage(
                    role="system",
                    content="You are a CRM assistant. Summarize the following customer notes into a concise, actionable summary. Focus on key points, action items, and important details. Keep it brief but informative."
                ),
                ChatMessage(
                    role="user",
                    content=f"Please summarize these customer notes:\n\n{data.notes}"
                ),
            ],
            model="deepseek-v4-pro",
        )
        response = await service.gentxt(request)
        return SummarizeNotesResponse(summary=response.content)
    except Exception as e:
        logger.error(f"Error summarizing notes: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Failed to summarize notes: {str(e)}")