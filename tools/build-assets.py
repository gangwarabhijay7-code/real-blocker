import base64
import json
import mimetypes
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSET_DIRS = ["images", "audio"]

assets = []
for directory in ASSET_DIRS:
    path = os.path.join(ROOT, directory)
    if not os.path.isdir(path):
        continue
    for name in sorted(os.listdir(path)):
        full = os.path.join(path, name)
        if not os.path.isfile(full):
            continue
        mime = mimetypes.guess_type(full)[0] or "application/octet-stream"
        assets.append((f"{directory}/{name}", mime, full))

lines = [
    "/* Generated file: art and sounds from the original Nightmare Reels Blocker APK.",
    "   Stored as data URIs so Instagram's page CSP can load them.",
    "   Regenerate with: python tools/build-assets.py */",
    "window.NIGHTMARE_ASSETS = {",
]

for index, (rel, mime, full) in enumerate(assets):
    with open(full, "rb") as handle:
        encoded = base64.b64encode(handle.read()).decode("ascii")
    comma = "," if index < len(assets) - 1 else ""
    lines.append(f'  {json.dumps(rel)}: "data:{mime};base64,{encoded}"{comma}')

lines.append("};")
lines.append("")

with open(os.path.join(ROOT, "assets.js"), "w", encoding="utf-8", newline="\n") as handle:
    handle.write("\n".join(lines))

print(f"Wrote assets.js with {len(assets)} assets.")
for rel, _, full in assets:
    print(f"  {rel} ({os.path.getsize(full)} bytes)")
