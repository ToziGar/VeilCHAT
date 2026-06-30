from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime, timezone

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI(title="VeilChat Relay")
api_router = APIRouter(prefix="/api")


def now_iso():
    return datetime.now(timezone.utc).isoformat()


# ---------- Models ----------
class IdentityRegister(BaseModel):
    veil_id: str
    handle: str
    box_public_key: str
    sign_public_key: str


class Identity(BaseModel):
    veil_id: str
    handle: str
    box_public_key: str
    sign_public_key: str
    created_at: str


class MessageEnvelope(BaseModel):
    sender_id: str
    recipient_id: str
    ephemeral_pub: str
    nonce: str
    ciphertext: str
    signature: str
    ttl_seconds: int = 0


class StoredEnvelope(MessageEnvelope):
    id: str
    sent_at: str


# ---------- Routes ----------
@api_router.get("/")
async def root():
    return {"service": "VeilChat", "model": "zero-knowledge-relay", "status": "ok"}


@api_router.post("/identity/register", response_model=Identity)
async def register_identity(payload: IdentityRegister):
    handle = payload.handle.strip().lower()
    if not handle or len(handle) < 3:
        raise HTTPException(status_code=400, detail="El alias debe tener al menos 3 caracteres")

    existing_handle = await db.identities.find_one({"handle": handle})
    if existing_handle and existing_handle["veil_id"] != payload.veil_id:
        raise HTTPException(status_code=409, detail="Ese alias ya está en uso")

    doc = {
        "veil_id": payload.veil_id,
        "handle": handle,
        "box_public_key": payload.box_public_key,
        "sign_public_key": payload.sign_public_key,
        "created_at": now_iso(),
    }
    await db.identities.update_one(
        {"veil_id": payload.veil_id}, {"$set": doc}, upsert=True
    )
    return Identity(**doc)


@api_router.get("/identity/resolve", response_model=Identity)
async def resolve_identity(handle: Optional[str] = None, veil_id: Optional[str] = None):
    query = {}
    if handle:
        query["handle"] = handle.strip().lower()
    elif veil_id:
        query["veil_id"] = veil_id.strip()
    else:
        raise HTTPException(status_code=400, detail="Falta el identificador")
    doc = await db.identities.find_one(query, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Identidad no encontrada")
    return Identity(**doc)


@api_router.post("/messages/send")
async def send_message(env: MessageEnvelope):
    doc = env.model_dump()
    doc["id"] = str(uuid.uuid4())
    doc["sent_at"] = now_iso()
    await db.messages.insert_one(dict(doc))
    return {"id": doc["id"], "sent_at": doc["sent_at"]}


@api_router.get("/messages/inbox/{veil_id}", response_model=List[StoredEnvelope])
async def fetch_inbox(veil_id: str):
    cursor = db.messages.find({"recipient_id": veil_id}, {"_id": 0})
    items = await cursor.to_list(500)
    if items:
        ids = [i["id"] for i in items]
        # zero-knowledge relay: deliver once, then erase from server
        await db.messages.delete_many({"id": {"$in": ids}})
    return [StoredEnvelope(**i) for i in items]


@api_router.get("/stats")
async def stats():
    identities = await db.identities.count_documents({})
    pending = await db.messages.count_documents({})
    return {"identities": identities, "pending_undelivered": pending}


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
