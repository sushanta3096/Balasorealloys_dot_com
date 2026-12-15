"""Cut the home-page hero loop from still photos: slow push-in / pan per shot, cross-fades.

usage: python make_hero_video.py <ffmpeg.exe> <public_dir> <out_dir>
"""
import subprocess
import sys
from pathlib import Path

FF, PUB, OUT = sys.argv[1], Path(sys.argv[2]), Path(sys.argv[3])
W, H, FPS = 1280, 720, 30
SHOT, FADE = 3.4, 0.7  # seconds per shot, cross-fade length

# (image, crop of the source to keep as "x0,x1" fractions of the width, motion)
# Banner photos carry baked-in text boxes on the right, so only their left part is used.
SHOTS = [
    ("images/hero/ai-plant-front.jpg", "0,1",  "in"),     # AI: plant front, BALASORE ALLOYS LIMITED sign
    ("images/hero/mining.jpg",       "0,1",    "left"),   # excavator at the mine
    # furnace glow (images/hero/operations.jpg) and ferrochrome lumps (images/hero/products.jpg)
    # were taken out of the loop on request, and replaced by the two AI images below.
    ("images/hero/ai-mine.jpg",      "0,1",    "right"),  # AI: open-pit chrome mine, haul trucks
    ("images/banners/1.jpg",         "0,0.66", "left"),   # molten metal river
    ("images/hero/ai-plant.jpg",     "0,1",    "out"),    # AI: plant overview with the mine behind
    ("images/hero/sustainability.jpg", "0,1",  "right"),  # people: briefing at the plant
]

frames = int(SHOT * FPS)
args = [FF, "-hide_banner", "-loglevel", "error", "-y"]
for img, _, _ in SHOTS:
    args += ["-loop", "1", "-t", f"{SHOT}", "-i", str(PUB / img)]

parts = []
for i, (_, crop, motion) in enumerate(SHOTS):
    x0, x1 = (float(v) for v in crop.split(","))
    # zoompan works on a big frame (less jitter); z = zoom, x/y = top-left of the window
    z = {"in": "1+0.10*on/{n}", "out": "1.10-0.10*on/{n}"}.get(motion, "1.08").format(n=frames)
    x = {"left": "(iw-iw/zoom)*(1-on/{n})", "right": "(iw-iw/zoom)*on/{n}"}.get(motion, "(iw-iw/zoom)/2").format(n=frames)
    parts.append(
        f"[{i}:v]crop=iw*{x1 - x0}:ih:iw*{x0}:0,"
        f"scale={W * 3}:{H * 3}:force_original_aspect_ratio=increase,crop={W * 3}:{H * 3},setsar=1,"
        f"zoompan=z='{z}':x='{x}':y='(ih-ih/zoom)/2':d=1:s={W}x{H}:fps={FPS},"
        # calm grade: a touch darker and less saturated, so white text reads on top
        f"eq=saturation=0.88:brightness=-0.03:contrast=1.04,format=yuv420p,trim=duration={SHOT},setpts=PTS-STARTPTS[s{i}]"
    )

# chain the shots with cross-fades
prev, t = "s0", SHOT
for i in range(1, len(SHOTS)):
    off = t - FADE
    parts.append(f"[{prev}][s{i}]xfade=transition=fade:duration={FADE}:offset={off:.2f}[x{i}]")
    prev, t = f"x{i}", off + SHOT
# fade the end into the first frame's look so the loop joins softly
parts.append(f"[{prev}]fade=t=in:st=0:d=0.6,fade=t=out:st={t - 0.6:.2f}:d=0.6[v]")

OUT.mkdir(parents=True, exist_ok=True)
mp4 = OUT / "hero.mp4"
args += ["-filter_complex", ";".join(parts), "-map", "[v]", "-an",
         "-c:v", "libx264", "-preset", "slow", "-crf", "24", "-profile:v", "high", "-pix_fmt", "yuv420p",
         "-movflags", "+faststart", str(mp4)]
subprocess.run(args, check=True)

# poster: a still from the first shot, shown before the video plays and to reduced-motion visitors
subprocess.run([FF, "-hide_banner", "-loglevel", "error", "-y", "-ss", "1.5", "-i", str(mp4),
                "-frames:v", "1", "-q:v", "3", str(OUT / "hero-poster.jpg")], check=True)
print(f"{mp4} {mp4.stat().st_size // 1024} KB, {t:.1f}s")
