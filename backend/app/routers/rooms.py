from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.db import AsyncSessionLocal
from app.services.room_service import create_room
from app.schemas import RoomCreateResponse

router = APIRouter(prefix="/rooms")

async def get_db():
    async with AsyncSessionLocal() as session:
        yield session

@router.post("", response_model=RoomCreateResponse)
async def create_room_endpoint(db: AsyncSession = Depends(get_db)):
    room_id = await create_room(db)
    return {"roomId": room_id}
