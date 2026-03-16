import requests
import os
import time

# ── Credentials ─────────────────────────────────────────────
SIGHTENGINE_USER   = "644027550"
SIGHTENGINE_SECRET = "sbnsEFF6HewSAChmHZjQBz4HznfithA3"
RESEMBLE_API_KEY   = "RZ6vgtEZxIvBCnM72lABFwtt"
RESEMBLE_BASE      = "https://app.resemble.ai/api/v2"

SUPPORTED = {
    "image": [".jpg", ".jpeg", ".png", ".webp", ".bmp", ".gif"],
    "video": [".mp4", ".mov", ".avi", ".mkv", ".webm"],
    "audio": [".mp3", ".wav", ".flac", ".m4a", ".ogg"],
}

def get_media_type(path):
    ext = os.path.splitext(path)[1].lower()
    for media_type, exts in SUPPORTED.items():
        if ext in exts:
            return media_type
    return None

# ── Sightengine: Image ───────────────────────────────────────
def check_image(file_path):
    print("📤 Uploading to Sightengine...")
    with open(file_path, "rb") as f:
        response = requests.post(
            "https://api.sightengine.com/1.0/check.json",
            files={"media": f},
            data={
                "models": "deepfake,genai",
                "api_user": SIGHTENGINE_USER,
                "api_secret": SIGHTENGINE_SECRET,
            }
        )
    data = response.json()
    if data.get("status") != "success":
        print(f"❌ Sightengine error: {data}")
        return
    print_sightengine_verdict("Deepfake (face swap)", data.get("type", {}).get("deepfake", "N/A"))
    print_sightengine_verdict("AI-generated image",   data.get("type", {}).get("ai_generated", "N/A"))

# ── Sightengine: Video ───────────────────────────────────────
def check_video(file_path):
    print("📤 Uploading to Sightengine (video)...")
    with open(file_path, "rb") as f:
        response = requests.post(
            "https://api.sightengine.com/1.0/video/check-sync.json",
            files={"media": f},
            data={
                "models": "deepfake,genai",
                "api_user": SIGHTENGINE_USER,
                "api_secret": SIGHTENGINE_SECRET,
            }
        )
    data = response.json()
    if data.get("status") != "success":
        print(f"❌ Sightengine error: {data}")
        return
    frames = data.get("data", {}).get("frames", [])
    if frames:
        avg_deepfake = sum(f.get("type", {}).get("deepfake", 0) for f in frames) / len(frames)
        avg_genai    = sum(f.get("type", {}).get("ai_generated", 0) for f in frames) / len(frames)
        print(f"  📊 Analyzed {len(frames)} frames")
        print_sightengine_verdict("Deepfake avg (face swap)", avg_deepfake)
        print_sightengine_verdict("AI-generated video avg",   avg_genai)
    else:
        print("  ⚠️  No frame data returned.")

# ── Resemble AI: Audio ───────────────────────────────────────
def check_audio(file_path):
    print("📤 Uploading to Resemble AI (audio deepfake)...")

    headers = {"Authorization": f"Bearer {RESEMBLE_API_KEY}"}

    # Step 1: Submit
    with open(file_path, "rb") as f:
        resp = requests.post(
            f"{RESEMBLE_BASE}/detect",
            headers=headers,
            files={"file": (os.path.basename(file_path), f)},
        )

    if resp.status_code not in (200, 201):
        print(f"❌ Submit error {resp.status_code}: {resp.text}")
        return

    item = resp.json().get("item", {})
    uuid = item.get("uuid")
    if not uuid:
        print(f"  ⚠️  No UUID returned: {resp.json()}")
        return

    print(f"  🆔 Job UUID : {uuid}")

    # Step 2: Poll
    for attempt in range(1, 25):
        time.sleep(5)
        poll = requests.get(f"{RESEMBLE_BASE}/detect/{uuid}", headers=headers)

        if poll.status_code != 200:
            print(f"  ⚠️  Poll {attempt}: HTTP {poll.status_code}")
            continue

        result = poll.json().get("item", {})
        status = result.get("status")
        print(f"  🔄 Attempt {attempt}: status = {status}")

        if status == "completed":
            metrics     = result.get("metrics", {})
            label       = str(metrics.get("label", "N/A")).upper()
            agg         = metrics.get("aggregated_score", "N/A")
            consistency = metrics.get("consistency", "N/A")

            # Resemble scoring:
            #   label="REAL",  score=-1  → very confident AUTHENTIC
            #   label="SPOOF", score=+1  → very confident FAKE
            #   score range: -1 (real) to +1 (fake)
            if label == "REAL":
                icon    = "🟢"
                verdict = "LIKELY AUTHENTIC"
            elif label == "SPOOF":
                icon    = "🔴"
                verdict = "LIKELY AI-GENERATED / DEEPFAKE"
            else:
                icon    = "🟡"
                verdict = "UNCERTAIN"

            # Normalize score to 0–100% fake probability
            if isinstance(agg, (int, float)):
                fake_pct = (agg + 1) / 2 * 100   # maps -1→0%, 0→50%, +1→100%
                score_str = f"{fake_pct:.1f}% fake probability"
            else:
                score_str = str(agg)

            print(f"\n  {icon} Verdict           : {verdict}")
            print(f"  🏷  Label             : {label}")
            print(f"  📈 Score              : {score_str}")
            print(f"  🔁 Consistency        : {consistency}")
            return

        elif status == "failed":
            print(f"  ❌ Failed: {result.get('error_message')}")
            return

    print("  ⚠️  Timed out after 25 attempts.")

# ── Sightengine verdict (0→1 scale, higher = more fake) ─────
def print_sightengine_verdict(label, score):
    if isinstance(score, (int, float)):
        pct     = score * 100 if score <= 1 else score
        icon    = "🔴" if pct >= 70 else "🟡" if pct >= 40 else "🟢"
        verdict = "LIKELY FAKE" if pct >= 70 else "UNCERTAIN" if pct >= 40 else "LIKELY AUTHENTIC"
        print(f"  {icon} {label:<32} | {pct:.1f}% fake → {verdict}")
    else:
        print(f"  ⚪ {label:<32} | score: {score}")

# ── Main ────────────────────────────────────────────────────
def analyze(file_path):
    if not os.path.exists(file_path):
        print(f"❌ File not found: {file_path}")
        return
    media_type = get_media_type(file_path)
    if not media_type:
        print(f"❌ Unsupported file type: {file_path}")
        return

    print(f"\n{'='*55}")
    print(f"📁 {os.path.basename(file_path)}  [{media_type.upper()}]")
    print(f"{'='*55}")

    if media_type == "image":
        check_image(file_path)
    elif media_type == "video":
        check_video(file_path)
    elif media_type == "audio":
        check_audio(file_path)
    print()

if __name__ == "__main__":
    files = [
        "sample_image.jpg",
        "sample_video.mp4",
        "sample_audio.wav",
    ]
    for f in files:
        analyze(f)