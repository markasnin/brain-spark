"""Backfill the friend directory using Application Default Credentials.

Install google-cloud-firestore on an administrator's workstation. Run this
script once without flags for a preview, then with --apply before releasing
the new website. Scans only social profile fields and never logs their values.
"""
import argparse
import math
import re
from google.cloud import firestore

FIELDS = ["username", "displayName", "grade", "st.score", "st.level",
          "st.totalSolved", "st.specialGlowColor", "st.specialBadgeColor",
          "st.bestStreak", "st.dailyRun.best", "st.dailyRun.count", "st.dailyDate", "st.dailyDone"]
OWNER = "gCw35pToIaYbmejcOox7DY5XQn73"


def social(data):
    name = data.get("username", "")
    if not isinstance(name, str) or not re.fullmatch("[a-z0-9א-ת]{2,120}", name):
        return None
    stats = data.get("st") or {}
    def number(key, source=stats):
        value = source.get(key)
        return value if type(value) in (int, float) and math.isfinite(value) else 0
    run = stats.get("dailyRun") or {}
    best = max(number("bestStreak"), number("best", run), number("count", run),
               1 if stats.get("dailyDate") and stats.get("dailyDone") else 0)
    def color(key):
        value = stats.get(key, "")
        return value if isinstance(value, str) and re.fullmatch("#[a-fA-F0-9]{6}", value) else ""
    return {"username": name, "displayName": str(data.get("displayName") or "")[:120],
            "grade": data.get("grade") if data.get("grade") in list("אבגדהוז") else "",
            "st": {"score": number("score"), "level": max(0, int(number("level"))),
                   "totalSolved": max(0, int(number("totalSolved"))), "bestStreak": int(best),
                   "specialGlowColor": color("specialGlowColor"), "specialBadgeColor": color("specialBadgeColor")}}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--apply", action="store_true")
    args = parser.parse_args()
    db = firestore.Client(project="brain-sprak")
    handles = {}
    skipped = 0
    for row in db.collection("users").select(FIELDS).stream():
        data = social(row.to_dict())
        if not data:
            skipped += 1
            continue
        key = data["username"]
        if key in handles or (key == "asasin" and row.id != OWNER):
            raise SystemExit("Existing usernames conflict. Resolve ownership before rollout.")
        handles[key] = row.reference
    print(f"{len(handles)} profiles eligible, {skipped} without a supported handle.")
    if not args.apply:
        return

    @firestore.transactional
    def sync(transaction, name, user):
        current = user.get(field_paths=FIELDS, transaction=transaction)
        profile = social(current.to_dict() or {})
        if not profile or profile["username"] != name:
            raise RuntimeError("Account changed during migration. Run the migration again.")
        target = db.collection("handles").document(name)
        existing = target.get(transaction=transaction)
        if existing.exists and existing.get("uid") != user.id:
            raise RuntimeError("Directory ownership conflict.")
        directory = db.collection("publicProfiles").document(user.id)
        listed = directory.get(transaction=transaction)
        if not existing.exists:
            transaction.create(target, {"uid": user.id})
        if not listed.exists:
            transaction.create(directory, profile)

    for name, user in handles.items():
        sync(db.transaction(), name, user)


if __name__ == "__main__":
    main()
