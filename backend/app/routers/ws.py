from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from typing import Dict, Set
import json
from app.db import AsyncSessionLocal
from app.services.room_service import update_code, get_code

router = APIRouter()
rooms_connections: Dict[str, Set[WebSocket]] = {}

@router.websocket("/ws/{room_id}")
async def websocket_endpoint(websocket: WebSocket, room_id: str):
    await websocket.accept()
    rooms_connections.setdefault(room_id, set()).add(websocket)
    # On connect, send current room code if available
    try:
        # send current code from DB
        async with AsyncSessionLocal() as db:
            code = await get_code(db, room_id)
            await websocket.send_text(json.dumps({"type":"init","code": code}))
    except Exception:
        pass

    try:
        while True:
            data = await websocket.receive_text()
            # Expect JSON payload with {type: "update", code: "..."}
            try:
                payload = json.loads(data)
            except Exception:
                payload = {"type":"raw","data": data}
            # Broadcast to other clients and persist code on 'update'
            if payload.get("type") == "update":
                # persist
                async with AsyncSessionLocal() as db:
                    await update_code(db, room_id, payload.get("code",""))
                # broadcast
                for conn in list(rooms_connections.get(room_id, [])):
                    if conn.client_state.name == "CONNECTED" and conn != websocket:
                        await conn.send_text(json.dumps(payload))
            else:
                # broadcast other messages
                for conn in list(rooms_connections.get(room_id, [])):
                    if conn.client_state.name == "CONNECTED" and conn != websocket:
                        await conn.send_text(json.dumps(payload))
    except WebSocketDisconnect:
        rooms_connections.get(room_id, set()).discard(websocket)
