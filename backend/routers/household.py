"""Household auth, invites (24h), and member management."""

from __future__ import annotations

import logging
import secrets
import uuid
from datetime import datetime, timedelta, timezone
from typing import Annotated, Any

from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel, Field

from database import get_database
from services.jwt_auth import create_access_token, decode_access_token

log = logging.getLogger("pi.scan")

router = APIRouter(prefix="/api/v1", tags=["household"])
security = HTTPBearer(auto_error=False)

# Executive plan: 6 user seats = plan owner + up to 5 invited members. (Tiered limits when billing ships.)
MAX_FAMILY_MEMBERS = 5
INVITE_TTL_HOURS = 24


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


def _norm_email(email: str) -> str:
    return email.strip().lower()


class RegisterRequest(BaseModel):
    email: str = Field(..., min_length=3, max_length=320)
    display_name: str = Field(..., min_length=1, max_length=120)


class LoginRequest(BaseModel):
    email: str = Field(..., min_length=3, max_length=320)


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: dict[str, Any]


class InviteCreateRequest(BaseModel):
    email: str = Field(..., min_length=3, max_length=320)


class InviteAcceptRequest(BaseModel):
    email: str = Field(..., min_length=3, max_length=320)
    display_name: str = Field(..., min_length=1, max_length=120)


class MemberPatchRequest(BaseModel):
    display_name: str = Field(..., min_length=1, max_length=120)


async def get_optional_token(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(security)],
) -> dict[str, Any] | None:
    if not credentials or credentials.scheme.lower() != "bearer":
        return None
    try:
        return decode_access_token(credentials.credentials)
    except Exception as e:
        raise HTTPException(status_code=401, detail="Invalid or expired token") from e


async def require_token(
    payload: Annotated[dict[str, Any] | None, Depends(get_optional_token)],
) -> dict[str, Any]:
    if not payload:
        raise HTTPException(status_code=401, detail="Authentication required")
    return payload


async def require_owner(payload: Annotated[dict[str, Any], Depends(require_token)]) -> dict[str, Any]:
    if payload.get("role") != "owner":
        raise HTTPException(status_code=403, detail="Owner access required")
    return payload


async def load_user(db, user_id: str) -> dict[str, Any] | None:
    return await db["users"].find_one({"user_id": user_id})


@router.post("/auth/register", response_model=TokenResponse)
async def register(body: RegisterRequest):
    db = get_database()
    email = _norm_email(body.email)

    existing = await db["users"].find_one({"email": email})
    if existing:
        if existing.get("role") == "owner":
            raise HTTPException(status_code=409, detail="Email already registered. Use login.")
        raise HTTPException(
            status_code=409,
            detail="This email is on a family plan. Use a different email for your own household.",
        )

    uid = str(uuid.uuid4())
    hid = str(uuid.uuid4())
    now = _utcnow()

    await db["households"].insert_one(
        {
            "_id": hid,
            "owner_user_id": uid,
            "created_at": now,
            "updated_at": now,
        }
    )
    await db["users"].insert_one(
        {
            "user_id": uid,
            "email": email,
            "display_name": body.display_name.strip(),
            "role": "owner",
            "household_id": hid,
            "created_at": now,
            "updated_at": now,
        }
    )

    token = create_access_token(user_id=uid, email=email, role="owner", household_id=hid)
    return TokenResponse(
        access_token=token,
        user={
            "user_id": uid,
            "email": email,
            "display_name": body.display_name.strip(),
            "role": "owner",
            "household_id": hid,
        },
    )


@router.post("/auth/login", response_model=TokenResponse)
async def login(body: LoginRequest):
    db = get_database()
    email = _norm_email(body.email)
    u = await db["users"].find_one({"email": email})
    if not u:
        raise HTTPException(status_code=404, detail="No account for this email. Register first.")

    token = create_access_token(
        user_id=u["user_id"],
        email=email,
        role=u["role"],
        household_id=u.get("household_id"),
    )
    return TokenResponse(
        access_token=token,
        user={
            "user_id": u["user_id"],
            "email": email,
            "display_name": u.get("display_name") or "",
            "role": u["role"],
            "household_id": u.get("household_id"),
        },
    )


@router.get("/auth/me")
async def auth_me(payload: Annotated[dict[str, Any], Depends(require_token)]):
    db = get_database()
    u = await load_user(db, payload["sub"])
    if not u:
        raise HTTPException(status_code=401, detail="User not found")
    hh = None
    if u.get("household_id"):
        hh = await db["households"].find_one({"_id": u["household_id"]})
    return {
        "user_id": u["user_id"],
        "email": u["email"],
        "display_name": u.get("display_name") or "",
        "role": u["role"],
        "household_id": u.get("household_id"),
        "household": {"id": hh["_id"], "owner_user_id": hh.get("owner_user_id")} if hh else None,
    }


async def _member_count(db, household_id: str) -> int:
    return await db["users"].count_documents({"household_id": household_id, "role": "member"})


async def _pending_invite_count(db, household_id: str) -> int:
    return await db["invitations"].count_documents(
        {"household_id": household_id, "status": "pending", "expires_at": {"$gt": _utcnow()}}
    )


async def _can_add_invite(db, household_id: str) -> bool:
    m = await _member_count(db, household_id)
    p = await _pending_invite_count(db, household_id)
    return (m + p) < MAX_FAMILY_MEMBERS


@router.post("/household/invites")
async def create_invite(
    body: InviteCreateRequest,
    owner: Annotated[dict[str, Any], Depends(require_owner)],
):
    db = get_database()
    oid = owner["sub"]
    u = await load_user(db, oid)
    if not u or u.get("role") != "owner":
        raise HTTPException(status_code=403, detail="Owner only")

    hid = u.get("household_id")
    if not hid:
        raise HTTPException(status_code=400, detail="No household")

    email = _norm_email(body.email)
    other = await db["users"].find_one({"email": email})
    if other and other.get("household_id") == hid:
        raise HTTPException(status_code=409, detail="This email is already in your household.")
    if other:
        raise HTTPException(status_code=409, detail="This email belongs to another account or household.")

    if not await _can_add_invite(db, hid):
        raise HTTPException(
            status_code=409,
            detail=f"Maximum of {MAX_FAMILY_MEMBERS} pending or active invites/members reached.",
        )

    token = secrets.token_urlsafe(32)
    iid = str(uuid.uuid4())
    now = _utcnow()
    exp = now + timedelta(hours=INVITE_TTL_HOURS)
    await db["invitations"].insert_one(
        {
            "_id": iid,
            "token": token,
            "household_id": hid,
            "invited_email": email,
            "status": "pending",
            "expires_at": exp,
            "created_at": now,
        }
    )
    return {
        "invite_id": iid,
        "token": token,
        "expires_at": exp.isoformat(),
        "join_path": f"/dashboard/join?token={token}",
    }


@router.get("/invites/{token}")
async def get_invite(token: str):
    db = get_database()
    inv = await db["invitations"].find_one({"token": token})
    if not inv or inv.get("status") != "pending":
        raise HTTPException(status_code=404, detail="Invite not found")
    if inv["expires_at"] < _utcnow():
        await db["invitations"].update_one({"_id": inv["_id"]}, {"$set": {"status": "expired"}})
        raise HTTPException(status_code=410, detail="Invite expired")

    hid = inv["household_id"]
    hh = await db["households"].find_one({"_id": hid})
    owner = await db["users"].find_one({"user_id": hh["owner_user_id"]}) if hh else None

    return {
        "valid": True,
        "expires_at": inv["expires_at"].isoformat() if hasattr(inv["expires_at"], "isoformat") else str(inv["expires_at"]),
        "invited_email": inv.get("invited_email"),
        "owner_display_name": (owner or {}).get("display_name") or "Household owner",
    }


@router.post("/invites/{token}/accept", response_model=TokenResponse)
async def accept_invite(token: str, body: InviteAcceptRequest):
    db = get_database()
    inv = await db["invitations"].find_one({"token": token})
    if not inv or inv.get("status") != "pending":
        raise HTTPException(status_code=404, detail="Invite not found")
    if inv["expires_at"] < _utcnow():
        await db["invitations"].update_one({"_id": inv["_id"]}, {"$set": {"status": "expired"}})
        raise HTTPException(status_code=410, detail="Invite expired")

    hid = inv["household_id"]
    email = _norm_email(body.email)
    inv_email = inv.get("invited_email")
    if inv_email and _norm_email(inv_email) != email:
        raise HTTPException(status_code=400, detail="Email must match the invited address.")

    other = await db["users"].find_one({"email": email})
    if other:
        raise HTTPException(
            status_code=409,
            detail="This email already has an account. Use login or a different email.",
        )

    mcount = await _member_count(db, hid)
    if mcount >= MAX_FAMILY_MEMBERS:
        raise HTTPException(status_code=409, detail="This household is full.")

    uid = str(uuid.uuid4())
    now = _utcnow()
    await db["users"].insert_one(
        {
            "user_id": uid,
            "email": email,
            "display_name": body.display_name.strip(),
            "role": "member",
            "household_id": hid,
            "created_at": now,
            "updated_at": now,
        }
    )
    await db["invitations"].update_one(
        {"_id": inv["_id"]},
        {"$set": {"status": "accepted", "accepted_user_id": uid, "updated_at": now}},
    )
    await db["households"].update_one({"_id": hid}, {"$set": {"updated_at": now}})

    tok = create_access_token(user_id=uid, email=email, role="member", household_id=hid)
    return TokenResponse(
        access_token=tok,
        user={
            "user_id": uid,
            "email": email,
            "display_name": body.display_name.strip(),
            "role": "member",
            "household_id": hid,
        },
    )


@router.get("/household/members")
async def list_members(owner: Annotated[dict[str, Any], Depends(require_owner)]):
    db = get_database()
    u = await load_user(db, owner["sub"])
    hid = u.get("household_id") if u else None
    if not hid:
        return {"members": []}

    cur = db["users"].find({"household_id": hid}).sort("created_at", 1)
    members = []
    async for doc in cur:
        members.append(
            {
                "user_id": doc["user_id"],
                "email": doc["email"],
                "display_name": doc.get("display_name") or "",
                "role": doc["role"],
            }
        )
    return {"members": members}


@router.get("/household/invites/pending")
async def list_pending_invites(owner: Annotated[dict[str, Any], Depends(require_owner)]):
    db = get_database()
    u = await load_user(db, owner["sub"])
    hid = u.get("household_id") if u else None
    if not hid:
        return {"invites": []}

    now = _utcnow()
    cur = db["invitations"].find(
        {"household_id": hid, "status": "pending", "expires_at": {"$gt": now}}
    ).sort("created_at", -1)
    out = []
    async for inv in cur:
        out.append(
            {
                "invite_id": str(inv["_id"]),
                "invited_email": inv.get("invited_email"),
                "expires_at": inv["expires_at"].isoformat()
                if hasattr(inv["expires_at"], "isoformat")
                else str(inv["expires_at"]),
                "token": inv["token"],
            }
        )
    return {"invites": out}


@router.delete("/household/invites/{invite_id}")
async def revoke_invite(invite_id: str, owner: Annotated[dict[str, Any], Depends(require_owner)]):
    db = get_database()
    u = await load_user(db, owner["sub"])
    hid = u.get("household_id")
    inv = await db["invitations"].find_one({"_id": invite_id})
    if not inv or inv.get("household_id") != hid:
        raise HTTPException(status_code=404, detail="Invite not found")
    await db["invitations"].update_one(
        {"_id": invite_id}, {"$set": {"status": "revoked", "updated_at": _utcnow()}}
    )
    return {"ok": True}


@router.patch("/household/members/{member_user_id}")
async def patch_member(
    member_user_id: str,
    body: MemberPatchRequest,
    owner: Annotated[dict[str, Any], Depends(require_owner)],
):
    db = get_database()
    u = await load_user(db, owner["sub"])
    hid = u.get("household_id")
    tgt = await db["users"].find_one({"user_id": member_user_id, "household_id": hid})
    if not tgt or tgt.get("role") != "member":
        raise HTTPException(status_code=404, detail="Member not found")
    await db["users"].update_one(
        {"user_id": member_user_id},
        {"$set": {"display_name": body.display_name.strip(), "updated_at": _utcnow()}},
    )
    return {"ok": True}


@router.delete("/household/members/{member_user_id}")
async def delete_member(member_user_id: str, owner: Annotated[dict[str, Any], Depends(require_owner)]):
    db = get_database()
    u = await load_user(db, owner["sub"])
    hid = u.get("household_id")
    if member_user_id == owner["sub"]:
        raise HTTPException(status_code=400, detail="Cannot remove the owner")

    tgt = await db["users"].find_one({"user_id": member_user_id, "household_id": hid})
    if not tgt or tgt.get("role") != "member":
        raise HTTPException(status_code=404, detail="Member not found")

    await db["users"].delete_one({"user_id": member_user_id})
    await db["households"].update_one({"_id": hid}, {"$set": {"updated_at": _utcnow()}})
    return {"ok": True}


@router.get("/me/scans")
async def my_scans(payload: Annotated[dict[str, Any], Depends(require_token)]):
    db = get_database()
    uid = payload["sub"]
    cur = db["scan_results"].find({"user_id": uid}).sort("created_at", -1).limit(100)
    items = []
    async for doc in cur:
        items.append(
            {
                "scan_id": str(doc["_id"]),
                "task_id": doc.get("task_id"),
                "status": doc.get("status"),
                "keyword": doc.get("keyword"),
                "keyword_type": doc.get("keyword_type"),
                "progress": doc.get("progress"),
                "created_at": doc.get("created_at").isoformat()
                if doc.get("created_at") and hasattr(doc["created_at"], "isoformat")
                else None,
            }
        )
    return {"scans": items}
