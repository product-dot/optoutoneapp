"""
Map user input + keyword_type to a SpiderFoot `scantarget` string.

SpiderFoot's targetTypeFromString() only recognizes certain shapes (see upstream
spiderfoot/helpers.py). Unquoted single words are NOT valid — e.g. `oswald` fails,
but `"oswald"` is USERNAME and `"Jane Doe"` is HUMAN_NAME. Phone must be `+[digits]`.
"""

from __future__ import annotations

import re

from schemas import KeywordType


def normalize_spiderfoot_scan_target(keyword: str, keyword_type: KeywordType) -> str:
    """Return a `scantarget` value that SpiderFoot will accept."""
    raw = keyword.strip()
    if not raw:
        raise ValueError("Empty keyword")

    if keyword_type == KeywordType.email:
        if "@" not in raw:
            raise ValueError("Email must contain @")
        return raw

    if keyword_type == KeywordType.phone:
        # SpiderFoot: ^\+[0-9]+$
        digits = "".join(c for c in raw if c.isdigit())
        if not digits:
            raise ValueError("Phone number must contain digits")
        return f"+{digits}"

    if keyword_type == KeywordType.username:
        inner = raw.strip('"').strip("'")
        return f'"{inner}"'

    if keyword_type == KeywordType.name:
        inner = raw.strip('"').strip("'")
        if " " in inner:
            return f'"{inner}"'
        # Single token: must be quoted or SpiderFoot returns "Unrecognised target type"
        return f'"{inner}"'

    if keyword_type == KeywordType.address:
        inner = raw.strip('"').strip("'")
        if not inner:
            raise ValueError("Empty address")
        return f'"{inner}"'

    return raw
