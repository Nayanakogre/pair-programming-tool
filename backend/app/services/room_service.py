import uuid
from sqlalchemy.future import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.models import Room

async def create_room(db: AsyncSession):
    room_id = str(uuid.uuid4())[:8]
    room = Room(room_id=room_id, code="")
    db.add(room)
    await db.commit()
    return room_id

async def update_code(db: AsyncSession, room_id: str, code: str):
    q = await db.execute(select(Room).filter_by(room_id=room_id))
    room = q.scalars().first()
    if room:
        room.code = code
        await db.commit()
    else:
        new = Room(room_id=room_id, code=code)
        db.add(new)
        await db.commit()

async def get_code(db: AsyncSession, room_id: str):
    q = await db.execute(select(Room).filter_by(room_id=room_id))
    room = q.scalars().first()
    return room.code if room else ""
