#!/usr/bin/env python3
"""
Validate and merge transcribed Reading Comprehension sections into
`public/data/v1/books/genki-1.json` and `public/data/v1/books/genki-2.json`.
"""

import json
import os
import re
import sys

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(SCRIPT_DIR, "data"))

from genki1_readings import GENKI1_READINGS  # noqa: E402
from genki2_readings import GENKI2_READINGS  # noqa: E402


def clean_bank_token(raw: str) -> str:
    return re.sub(r"^[ア-ンA-Z]\s*[.．、]\s*", "", raw).strip()


def validate_reading(book_id: str, lnum: int, reading: dict):
    assert reading.get("title"), f"{book_id} L{lnum}: missing title"
    assert reading.get("paragraphs"), f"{book_id} L{lnum}: empty paragraphs"

    bank_values = {clean_bank_token(x) for x in reading.get("vocabWordBank", [])}
    for vc in reading.get("vocabChecks", []):
        ans = vc["answer"].strip()
        assert ans in bank_values, (
            f"{book_id} L{lnum} {vc['id']}: answer {ans!r} not in vocabWordBank {sorted(bank_values)}"
        )

    for q in reading.get("comprehensionQuestions", []):
        if q["type"] == "true-false":
            assert q["answer"] in ("○", "×"), f"{book_id} L{lnum} {q['id']}: invalid T/F answer {q['answer']!r}"
        elif q["type"] == "mcq":
            opts = q.get("options") or []
            assert len(opts) >= 2, f"{book_id} L{lnum} {q['id']}: mcq needs >=2 options"
            assert q["answer"] in opts, f"{book_id} L{lnum} {q['id']}: answer {q['answer']!r} not in options {opts}"
        else:
            assert q.get("answer"), f"{book_id} L{lnum} {q['id']}: missing open answer"


def merge_book(book_id: str, readings_map: dict):
    json_path = os.path.join("public", "data", "v1", "books", f"{book_id}.json")
    with open(json_path, "r", encoding="utf-8") as f:
        book = json.load(f)

    updated = 0
    for lesson in book["lessons"]:
        lnum = lesson["lessonNumber"]
        assert lnum in readings_map, f"{book_id}: missing reading entry for Lesson {lnum}"
        r = readings_map[lnum]
        validate_reading(book_id, lnum, r)
        lesson["reading"] = r
        updated += 1

    with open(json_path, "w", encoding="utf-8") as f:
        json.dump(book, f, ensure_ascii=False, indent=2)
        f.write("\n")

    print(f"Merged {updated} reading sections into {json_path}")


def main():
    merge_book("genki-1", GENKI1_READINGS)
    merge_book("genki-2", GENKI2_READINGS)


if __name__ == "__main__":
    main()
