# Full-Stack Pair Programming Prototype

## What is included
- Backend: FastAPI with WebSocket endpoint, room creation, mocked autocomplete.
- Frontend: React + TypeScript + Monaco editor, WebSocket client, Redux slice.
- docker-compose to run Postgres, backend, frontend.

## Quickstart (docker-compose)
1. docker-compose up --build
2. Open http://localhost:3000

## Local (without docker)
- Backend:
  - cd backend
  - pip install -r requirements.txt
  - set DATABASE_URL to e.g. postgresql+asyncpg://postgres:postgres@localhost:5432/collab
  - python create_tables.py
  - uvicorn app.main:app --reload

- Frontend:
  - cd frontend
  - npm install
  - npm run dev

## Notes
- Autocomplete is mocked and rule-based.
- Room state is persisted in Postgres; WebSocket broadcasts updates (last-write wins).
- Improvements with more time: operational transforms or CRDT, authentication, better concurrency handling, tests, deployment scripts.
