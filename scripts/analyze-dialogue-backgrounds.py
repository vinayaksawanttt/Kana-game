#!/usr/bin/env python3
"""
Gemini 3.5 Flash Dialogue Background Analyzer & Prompt Generator

Analyzes every dialogue scene across non-Genki textbooks (MNN-1, MNN-2, MNN-3,
MNN-4, QUARTET 1, QUARTET 2; skipping Genki 1 & 2 which are already matched)
against the existing 93 WebP assets in `public/images/books/backgrounds/`.

For each scene:
- If an existing background asset fits cleanly -> selects that existing slug.
- If no existing asset fits -> flags NEW_NEEDED, picks the closest temporary
  fallback existing slug, and generates consolidated 16:9 anime/VN image
  prompts for production.

Usage:
  python3 scripts/analyze-dialogue-backgrounds.py
  python3 scripts/analyze-dialogue-backgrounds.py --apply
"""

import json
import os
import re
import sys
import threading
import time
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed

BOOKS = [
    {"book_id": "mnn-1", "prefix": "mnn-", "const": "MNN_DIALOGUE_BACKGROUND_IDS"},
    {"book_id": "mnn-2", "prefix": "mnn-", "const": "MNN_DIALOGUE_BACKGROUND_IDS"},
    {"book_id": "mnn-3", "prefix": "mnn3-", "const": "MNN3_DIALOGUE_BACKGROUND_IDS"},
    {"book_id": "mnn-4", "prefix": "mnn4-", "const": "MNN4_DIALOGUE_BACKGROUND_IDS"},
    {"book_id": "quartet-1", "prefix": "quartet1-", "const": "QUARTET1_DIALOGUE_BACKGROUND_IDS"},
    {"book_id": "quartet-2", "prefix": "quartet2-", "const": "QUARTET2_DIALOGUE_BACKGROUND_IDS"},
]

BG_DIR = os.path.join("public", "images", "books", "backgrounds")
BG_TS_PATH = os.path.join("src", "features", "books", "engine", "dialogueBackgrounds.ts")
ANALYSIS_JSON_PATH = os.path.join("docs", "dialogue-backgrounds-analysis.json")
PROMPT_MD_PATH = os.path.join("docs", "dialogue-backgrounds-audit-and-prompts.md")

STYLE_PREFIX = (
    "Clean modern Japanese anime / visual novel background art, 16:9 widescreen, "
    "rich atmospheric lighting, detailed architecture, no characters, no people, "
    "no text, no watermark."
)

GEMINI_MODELS = ["gemini-3.5-flash-lite", "gemini-flash-lite-latest", "gemini-3.5-flash"]
GEMINI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta/models"


def load_gemini_keys():
    env_vars = dict(os.environ)
    for fname in [".env", ".env.local"]:
        if os.path.exists(fname):
            with open(fname, "r", encoding="utf-8") as f:
                for line in f:
                    line = line.strip()
                    if not line or line.startswith("#") or "=" not in line:
                        continue
                    k, v = line.split("=", 1)
                    k = k.strip()
                    v = v.strip().strip('"').strip("'")
                    if k and v:
                        env_vars[k] = v
    keys = []
    for i in range(1, 25):
        val = env_vars.get(f"GEMINI_API_KEY{i}")
        if val and val not in keys:
            keys.append(val)
    if env_vars.get("GEMINI_API_KEY") and env_vars["GEMINI_API_KEY"] not in keys:
        keys.append(env_vars["GEMINI_API_KEY"])
    return keys


def list_existing_backgrounds():
    files = sorted(f for f in os.listdir(BG_DIR) if f.endswith(".webp"))
    return [f[:-5] for f in files]


def parse_current_mappings():
    with open(BG_TS_PATH, "r", encoding="utf-8") as f:
        ts = f.read()
    return dict(re.findall(r'"([^"]+)"\s*:\s*"([^"]+)"', ts))


key_lock = threading.Lock()
key_cursor = 0
cooldown_until = {}


def call_gemini_json(prompt, keys, max_tokens=16384):
    global key_cursor
    with key_lock:
        start = key_cursor
        key_cursor = (key_cursor + 1) % len(keys)

    last_err = None
    for round_idx in range(4):
        now = time.time()
        for model in GEMINI_MODELS:
            for offset in range(len(keys)):
                k_idx = (start + offset) % len(keys)
                if cooldown_until.get((k_idx, model), 0) > time.time():
                    continue
                api_key = keys[k_idx]
                url = f"{GEMINI_BASE_URL}/{model}:generateContent?key={api_key}"
                body = {
                    "contents": [{"parts": [{"text": prompt}]}],
                    "generationConfig": {
                        "responseMimeType": "application/json",
                        "temperature": 0.15,
                        "maxOutputTokens": max_tokens,
                    },
                }
                req = urllib.request.Request(
                    url,
                    data=json.dumps(body).encode("utf-8"),
                    headers={"Content-Type": "application/json"},
                    method="POST",
                )
                try:
                    with urllib.request.urlopen(req, timeout=90) as resp:
                        data = json.loads(resp.read().decode("utf-8"))
                    parts = data.get("candidates", [{}])[0].get("content", {}).get("parts", [])
                    text = "".join(p.get("text", "") for p in parts).strip()
                    if not text:
                        raise ValueError("Empty response text")
                    return json.loads(text), model
                except Exception as err:
                    last_err = err
                    if isinstance(err, urllib.error.HTTPError) and err.code == 429:
                        with key_lock:
                            cooldown_until[(k_idx, model)] = time.time() + 45
                        continue
        if round_idx < 3:
            print(f"  [Rate Limit Retry] Waiting 20s before round {round_idx + 2}/4...")
            time.sleep(20)
    raise RuntimeError(f"Gemini JSON call failed: {last_err}")


def build_scene_records(current_map):
    records = []
    for cfg in BOOKS:
        bid = cfg["book_id"]
        path = os.path.join("public", "data", "v1", "books", f"{bid}.json")
        with open(path, "r", encoding="utf-8") as f:
            book_data = json.load(f)
        for lesson in book_data.get("lessons", []):
            ln = lesson["lessonNumber"]
            l_title = lesson.get("title", "")
            for scene in lesson.get("dialogues", []) or []:
                sid = scene["id"]
                key = cfg["prefix"] + sid
                lines = []
                for idx, ln_obj in enumerate(scene.get("lines", [])):
                    sp = ln_obj.get("speaker") or ln_obj.get("speakerJa") or "Speaker"
                    ja = ln_obj.get("ja", "")
                    en = ln_obj.get("en", "")
                    lines.append(f"{idx+1}. {sp}: {ja} ({en})")
                records.append({
                    "uid": f"{bid}:{sid}",
                    "bookId": bid,
                    "lesson": ln,
                    "lessonTitle": l_title,
                    "sceneId": sid,
                    "bgKey": key,
                    "title": scene.get("title", ""),
                    "setting": scene.get("setting", ""),
                    "introJa": scene.get("introJa", ""),
                    "introEn": scene.get("introEn", ""),
                    "currentBgId": current_map.get(key, ""),
                    "script": "\n".join(lines),
                })
    return records


def analyze_batch(batch, existing_bgs, keys):
    catalog_str = "\n".join(f"- {slug}" for slug in existing_bgs)
    scenes_payload = [
        {
            "uid": r["uid"],
            "title": r["title"],
            "lessonTitle": r["lessonTitle"],
            "setting": r["setting"],
            "introEn": r["introEn"],
            "currentBgId": r["currentBgId"],
            "script": r["script"],
        }
        for r in batch
    ]
    prompt = f"""You are a visual director auditing Japanese textbook dialogue scene backgrounds.
Below is the COMPLETE list of ALL {len(existing_bgs)} existing background WebP slugs in our assets folder:
{catalog_str}

Analyze each scene's FULL dialogue script, setting, title, and introEn carefully. Do NOT trust currentBgId—many scenes currently have wrong copy-pasted backgrounds (e.g. a TV interview showing a library, a convenience store inquiry showing a bank ATM, or a mountain hike showing an office breakroom).

Decide for EACH scene:
1. "physicalSetting": What exact physical place/setting is shown in this dialogue? (1 concise sentence based on lines + setting). If it's a phone call or two people talking about a future trip while at work/home/street, state where the speakers physically ARE or the strongest anchor location.
2. "decision":
   - "MATCH": An existing slug from the list above genuinely fits this scene well (either currentBgId OR a DIFFERENT much better slug from the list!). Wait: do NOT settle for a bad fit like `office-breakroom-lounge` for a park, or `public-library-counter` for a TV interview, or `japanese-bank-atm` for a convenience store! Wait—DO reuse fitting existing assets like `07-downtown-street`, `25-neighborhood-cafe`, `63-tv-studio-interview-set`, `21-hospital-clinic-room`, `japan-post-office`, `department-store-wine`, `04-tonkatsu-restaurant`, `33-upscale-restaurant`, `30-station-ticket-gate`, `73-commuter-station-platform`, `imc-office-day`, `office-breakroom-lounge`, `apartment-hallway-genkan`, `yamada-living-room-day`, `02-university-classroom`, `29-professor-office`, etc. whenever they truly match the setting!
   - "NEW_NEEDED": NO existing slug in the {len(existing_bgs)} assets matches this location naturally (e.g., Convenience Store exterior/counter, Ski Slope/Resort, Botanical Garden/Zoo, Dentist Clinic, Bakery/Patisserie, Flower Shop, Police Box/Koban, Airport Customs/Check-in, Shinkansen Train Cabin, Onsen/Hot Spring, Hardware/Bookstore, Museum Exhibit Hall, etc.).
3. "bestExistingBgId": MUST be an EXACT slug from the list above. If decision=="MATCH", this is the exact best-fitting asset. If decision=="NEW_NEEDED", this is the closest reasonable temporary fallback from the list above.
4. "currentBgFits": boolean — true ONLY if currentBgId is already a strong match AND equals bestExistingBgId (with decision=="MATCH").
5. "idealNewLocation": If decision=="NEW_NEEDED", short canonical location name (e.g. "Convenience Store Exterior", "Botanical Park Trail", "Ski Lodge & Slope", "Hotel Bedroom", "Japanese Sushi Counter"); else "".
6. "reason": Short 1-sentence justification.

Output a JSON array of objects, one per input scene, in the exact format:
[
  {{
    "uid": "...",
    "physicalSetting": "...",
    "decision": "MATCH" | "NEW_NEEDED",
    "bestExistingBgId": "exact-slug-from-list",
    "currentBgFits": true | false,
    "idealNewLocation": "...",
    "reason": "..."
  }}
]

Input Scenes:
{json.dumps(scenes_payload, ensure_ascii=False, indent=2)}
"""
    parsed, model_used = call_gemini_json(prompt, keys, max_tokens=16384)
    valid_set = set(existing_bgs)
    by_uid = {}
    for item in parsed:
        uid = item.get("uid")
        if not uid:
            continue
        bg = item.get("bestExistingBgId", "")
        if bg not in valid_set:
            # Fuzzy recover nearest slug
            matches = [s for s in existing_bgs if bg and (bg in s or s in bg)]
            bg = matches[0] if matches else ""
        item["bestExistingBgId"] = bg
        item["modelUsed"] = model_used
        by_uid[uid] = item
    return by_uid


def consolidate_new_prompts(new_scenes, existing_bgs, keys):
    if not new_scenes:
        return [], {}

    compact_inputs = [
        {
            "uid": s["uid"],
            "title": s["title"],
            "setting": s["setting"],
            "physicalSetting": s["physicalSetting"],
            "idealNewLocation": s["idealNewLocation"],
        }
        for s in new_scenes
    ]
    existing_str = ", ".join(existing_bgs)

    prompt = f"""You are a creative director consolidating new dialogue background requests into a deduplicated production list.
We ALREADY have these existing numbered/named slugs (DO NOT reuse these slugs, and start new numbered slugs at 96):
{existing_str}

Below are {len(compact_inputs)} scenes where existing assets did not match well.
Group scenes that can cleanly share ONE iconic visual novel background location (for instance, multiple scenes inside a convenience store share one `96-convenience-store` asset; multiple street-direction scenes at a neighborhood intersection share one scene; etc.), without over-merging distinct environments.

For each canonical new background concept you create:
1. "newSlug": numbered slug starting cleanly from 96 upward (`96-...`, `97-...`, `98-...`), kebab-case, concise English name.
2. "titleEn": short English title.
3. "titleJa": short Japanese title.
4. "sceneUids": exact list of input `"uid"` strings covered by this new background (every input uid must appear in exactly ONE concept).
5. "imagePrompt": Full ready-to-generate prompt starting with EXACTLY:
   "{STYLE_PREFIX}"
   followed by rich visual composition, time of day, weather/lighting, architectural props, and Japanese cultural details tailored for all covered scenes.

Output JSON object:
{{
  "newAssets": [
    {{
      "newSlug": "96-...",
      "titleEn": "...",
      "titleJa": "...",
      "sceneUids": ["mnn-1:..."],
      "imagePrompt": "{STYLE_PREFIX} ..."
    }}
  ]
}}

Input NEW_NEEDED scenes:
{json.dumps(compact_inputs, ensure_ascii=False, indent=2)}
"""
    parsed, model_used = call_gemini_json(prompt, keys, max_tokens=16384)
    assets = parsed.get("newAssets", []) if isinstance(parsed, dict) else []
    uid_to_new = {}
    for asset in assets:
        slug = asset.get("newSlug", "")
        for uid in asset.get("sceneUids", []):
            uid_to_new[uid] = asset
    return assets, uid_to_new


def apply_updates_to_ts(records, analysis_by_uid, existing_bgs):
    valid_set = set(existing_bgs)
    # Build updated map per (const_name, bgKey) -> new_bg_id
    desired_by_key = {}
    for r in records:
        res = analysis_by_uid.get(r["uid"])
        if not res:
            continue
        best = res.get("bestExistingBgId")
        if best and best in valid_set:
            desired_by_key[r["bgKey"]] = best

    with open(BG_TS_PATH, "r", encoding="utf-8") as f:
        lines = f.readlines()

    # Replace ONLY inside non-Genki registries (lines after MNN_DIALOGUE_BACKGROUND_IDS start until ALL_DIALOGUE_BACKGROUNDS)
    in_non_genki = False
    replaced = 0
    new_lines = []
    entry_re = re.compile(r'^(\s*)"([^"]+)"(\s*:\s*)"([^"]+)"(,.*)$')
    for line in lines:
        if "export const MNN_DIALOGUE_BACKGROUND_IDS" in line:
            in_non_genki = True
        elif "export const ALL_DIALOGUE_BACKGROUNDS" in line:
            in_non_genki = False

        if in_non_genki:
            m = entry_re.match(line)
            if m:
                indent, key, sep, old_bg, tail = m.groups()
                new_bg = desired_by_key.get(key, old_bg)
                if new_bg != old_bg:
                    replaced += 1
                line = f'{indent}"{key}"{sep}"{new_bg}"{tail}\n'
        new_lines.append(line)

    with open(BG_TS_PATH, "w", encoding="utf-8") as f:
        f.writelines(new_lines)
    return replaced


def write_markdown_report(records, analysis_by_uid, new_assets, uid_to_new):
    total = len(records)
    matched = [r for r in records if analysis_by_uid.get(r["uid"], {}).get("decision") == "MATCH"]
    kept_same = [r for r in matched if analysis_by_uid[r["uid"]].get("bestExistingBgId") == r["currentBgId"]]
    remapped = [r for r in matched if analysis_by_uid[r["uid"]].get("bestExistingBgId") != r["currentBgId"]]
    new_needed = [r for r in records if analysis_by_uid.get(r["uid"], {}).get("decision") == "NEW_NEEDED"]

    lines = [
        "# Textbook Dialogue Background Audit & Generation Prompts",
        "",
        "Analyzed with **Gemini 3.5 Flash** across all **264 non-Genki scenes** (`mnn-1`, `mnn-2`, `mnn-3`, `mnn-4`, `quartet-1`, `quartet-2`). Genki I & II (`60` scenes) were left untouched.",
        "",
        "## Summary",
        "",
        f"- **Total scenes audited**: {total}",
        f"- **Already matched current existing background**: {len(kept_same)}",
        f"- **Remapped to a better existing asset in `public/images/books/backgrounds/`**: {len(remapped)}",
        f"- **Scenes needing new background artwork**: {len(new_needed)} scenes -> consolidated into **{len(new_assets)}** new background images",
        "",
        "---",
        "",
        "## Part 1: New Background Prompts to Generate",
        "",
        "> Generate 16:9 PNG/WebP artwork using these prompts, save raw files as `src/data/tmp/backgrounds/<slug>.png` (or `.webp`), convert to `1280x720` WebP under `public/images/books/backgrounds/<slug>.webp`, and update those keys in `src/features/books/engine/dialogueBackgrounds.ts`.",
        "",
    ]

    for i, asset in enumerate(new_assets, 1):
        slug = asset.get("newSlug", "")
        t_en = asset.get("titleEn", "")
        t_ja = asset.get("titleJa", "")
        covered = asset.get("sceneUids", [])
        prompt_txt = asset.get("imagePrompt", "")
        lines.append(f"### {i}. `{slug}.webp` — {t_en} ({t_ja})")
        lines.append(f"- **Covers ({len(covered)} scenes)**: {', '.join(f'`{u}`' for u in covered)}")
        lines.append("")
        lines.append("```text")
        lines.append(prompt_txt)
        lines.append("```")
        lines.append("")

    lines.extend([
        "---",
        "",
        "## Part 2: Remapped Scenes Using Existing Assets",
        "",
        "| Book / Scene | Setting / Title | Previous BG | Updated Existing BG | Reason |",
        "|---|---|---|---|---|",
    ])
    for r in remapped:
        res = analysis_by_uid[r["uid"]]
        title_clean = (r["title"] or r["setting"] or "").replace("|", "/").replace("\n", " ")
        lines.append(
            f"| `{r['uid']}` | {title_clean[:48]} | `{r['currentBgId']}` | `{res['bestExistingBgId']}` | {res.get('reason','').replace('|','/')} |"
        )

    lines.extend([
        "",
        "---",
        "",
        "## Part 3: Scenes Needing New Artwork (Temporary Fallback Applied)",
        "",
        "| Book / Scene | Target New Slug | Temporary Fallback BG | Physical Setting |",
        "|---|---|---|---|",
    ])
    for r in new_needed:
        res = analysis_by_uid[r["uid"]]
        asset = uid_to_new.get(r["uid"], {})
        new_slug = asset.get("newSlug", "(unassigned)")
        ps = res.get("physicalSetting", "").replace("|", "/").replace("\n", " ")
        lines.append(
            f"| `{r['uid']}` | `{new_slug}` | `{res['bestExistingBgId']}` (was `{r['currentBgId']}`) | {ps[:80]} |"
        )

    with open(PROMPT_MD_PATH, "w", encoding="utf-8") as f:
        f.write("\n".join(lines) + "\n")


def main():
    apply_changes = "--apply" in sys.argv
    keys = load_gemini_keys()
    if not keys:
        raise RuntimeError("No GEMINI_API_KEY found in .env / .env.local")

    existing_bgs = list_existing_backgrounds()
    current_map = parse_current_mappings()
    records = build_scene_records(current_map)

    print(f"Loaded {len(keys)} Gemini keys, {len(existing_bgs)} existing backgrounds, {len(records)} non-Genki scenes.")

    # Load partial or cached analysis if present unless --refresh
    analysis_by_uid = {}
    new_assets = []
    uid_to_new = {}
    if "--refresh" not in sys.argv and os.path.exists(ANALYSIS_JSON_PATH):
        with open(ANALYSIS_JSON_PATH, "r", encoding="utf-8") as f:
            cached = json.load(f)
            analysis_by_uid = cached.get("analysisByUid", {})
            new_assets = cached.get("newAssets", [])

    missing_records = [r for r in records if r["uid"] not in analysis_by_uid or not analysis_by_uid[r["uid"]].get("bestExistingBgId")]
    if missing_records:
        batches = [missing_records[i:i+22] for i in range(0, len(missing_records), 22)]
        print(f"Running Gemini Flash scene analysis across {len(batches)} batches ({len(missing_records)} scenes)...")
        for done, batch in enumerate(batches, 1):
            res = analyze_batch(batch, existing_bgs, keys)
            analysis_by_uid.update(res)
            os.makedirs(os.path.dirname(ANALYSIS_JSON_PATH), exist_ok=True)
            with open(ANALYSIS_JSON_PATH, "w", encoding="utf-8") as f:
                json.dump(
                    {
                        "existingCount": len(existing_bgs),
                        "totalScenes": len(records),
                        "analysisByUid": analysis_by_uid,
                        "newAssets": new_assets,
                    },
                    f,
                    ensure_ascii=False,
                    indent=2,
                )
            print(f"  Batch {done}/{len(batches)} completed (+{len(res)} scenes, total cached={len(analysis_by_uid)})")
            time.sleep(1.0)

    new_scenes = []
    for r in records:
        res = analysis_by_uid.get(r["uid"], {})
        if res.get("decision") == "NEW_NEEDED":
            new_scenes.append({
                "uid": r["uid"],
                "title": r["title"],
                "setting": r["setting"],
                "physicalSetting": res.get("physicalSetting", ""),
                "idealNewLocation": res.get("idealNewLocation", ""),
            })

    if new_scenes and (not new_assets or missing_records or "--reprompt" in sys.argv):
        print(f"Consolidating {len(new_scenes)} NEW_NEEDED scenes into deduplicated prompts...")
        new_assets, uid_to_new = consolidate_new_prompts(new_scenes, existing_bgs, keys)
    else:
        for asset in new_assets:
            for uid in asset.get("sceneUids", []):
                uid_to_new[uid] = asset

    with open(ANALYSIS_JSON_PATH, "w", encoding="utf-8") as f:
        json.dump(
            {
                "existingCount": len(existing_bgs),
                "totalScenes": len(records),
                "analysisByUid": analysis_by_uid,
                "newAssets": new_assets,
            },
            f,
            ensure_ascii=False,
            indent=2,
        )

    write_markdown_report(records, analysis_by_uid, new_assets, uid_to_new)
    print(f"Saved report -> {PROMPT_MD_PATH}")
    print(f"Saved JSON   -> {ANALYSIS_JSON_PATH}")

    if apply_changes:
        replaced = apply_updates_to_ts(records, analysis_by_uid, existing_bgs)
        print(f"Applied {replaced} updated background mappings to {BG_TS_PATH}")


if __name__ == "__main__":
    main()
