"""Async MongoDB (Motor) for FastAPI; sync helpers use pymongo for Celery."""

from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase
from pymongo import MongoClient

from config import get_settings

_motor_client: AsyncIOMotorClient | None = None
_sync_client: MongoClient | None = None


def get_motor_client() -> AsyncIOMotorClient:
    global _motor_client
    if _motor_client is None:
        settings = get_settings()
        _motor_client = AsyncIOMotorClient(settings.mongodb_uri)
    return _motor_client


def get_database() -> AsyncIOMotorDatabase:
    settings = get_settings()
    return get_motor_client()[settings.mongodb_db]


def get_sync_database():
    """Synchronous DB access for Celery workers."""
    global _sync_client
    settings = get_settings()
    if _sync_client is None:
        _sync_client = MongoClient(settings.mongodb_uri)
    return _sync_client[settings.mongodb_db]


async def close_motor():
    global _motor_client
    if _motor_client is not None:
        _motor_client.close()
        _motor_client = None
