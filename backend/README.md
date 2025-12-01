# Pair Programming Backend

## Run locally
- Install requirements: pip install -r requirements.txt
- Set DATABASE_URL (e.g. postgresql+asyncpg://postgres:password@localhost:5432/collab)
- Run: uvicorn app.main:app --reload

## Endpoints
- POST /rooms -> { roomId }
- POST /autocomplete -> mocked suggestion
- WebSocket: /ws/{room_id} for real-time updates
