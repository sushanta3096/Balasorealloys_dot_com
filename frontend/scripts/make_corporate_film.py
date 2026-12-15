"""Cut a cinematic background film for the home hero out of the corporate video.

Why the film looks the way it does
----------------------------------
The source is 1920x1080 at 14.8 Mbit/s, but every usable shot has to be cropped inside
the burned-in ISPAT frame (star logo, yellow and blue wedges, captions), so a shot carries
only 1200-1700 px of real width. Three things then decide how sharp the hero looks:

  * the master is 1920x1080, not 720p. The hero fills the viewport, so a 720p master made
    the browser upscale a second time on top of the crop, and that was the softness.
  * the zoom runs on a 2560-wide intermediate and is scaled down into the frame, so
    zoompan's one-pixel steps land as sub-pixel moves instead of shimmer, and the crop's
    own upscale is carried by lanczos rather than by bilinear.
  * x264 at CRF 20 with -tune film. The old CRF 26 at 1.7 Mbit/s broke up on the sparks
    and the molten metal, which are the shots with the most motion and the finest detail.

A VP9 copy rides alongside at about half the bytes; the hero offers it first and falls
back to the mp4 for Safari.

Each crop window is the largest clean 16:9 rectangle that shot allows; every one was
checked on its first, middle and last frame with --check.

usage:
  python make_corporate_film.py <ffmpeg.exe> <source.mp4> <out_dir>
      --remaster      cut the film again even if hero-master.mp4 is already there
      --only=web      skip the cut, just re-derive the delivery files from the master
      --only=mp4 | --only=webm    only one of the two delivery files
  python make_corporate_film.py <ffmpeg.exe> <source.mp4> <out_dir>
      --remaster      cut the film again even if hero-master.mp4 is already there
      --only=web      skip the cut, just re-derive the delivery files from the master
      --only=mp4 | --only=webm    only one of the two delivery files --check   crop contact sheet
"""
import subprocess
import sys
from pathlib import Path

FF, SRC, OUT = sys.argv[1], sys.argv[2], Path(sys.argv[3])
CHECK = "--check" in sys.argv
ONLY = next((a.split("=")[1] for a in sys.argv if a.startswith("--only=")), None)
W, H, FPS = 1920, 1080, 30
MID = 2560          # intermediate width the camera move runs on
FADE = 0.7

# (start s, end s, slow-down, crop x,y,w,h in source pixels, motion, extra grade)
# Mine, plant, furnace, tapping, sparks, molten metal, and the product the plant exists
# to make -- the film ends on the ferrochrome itself and fades back into the mine.
SHOTS = [
    (47.0, 50.1, 1.0, (300, 360, 1114, 627), "in", None),      # mine: the haul road, truck descending
    (42.0, 44.2, 1.35, (0, 282, 1104, 621), "in", None),      # the plant from the air, pushing in
    (198.0, 201.4, 1.25, (480, 160, 1114, 627), "in", None),   # furnace: the burning charge bed
    (185.4, 188.1, 1.5, (420, 150, 1114, 627), "up", None),    # tapping: metal into the ladles
    (20.8, 22.7, 2.0, (560, 140, 1114, 627), "right", None),   # sparks over the ladles
    (209.1, 210.8, 2.0, (480, 160, 1114, 627), "in", None),    # the molten metal river
    # the product shot is lit white on white; it is settled a little so the hero's own
    # white type still reads over it
    (140.0, 143.1, 1.0, (348, 66, 1296, 729), "in", "eq=brightness=-0.05:contrast=1.05"),
]

GRADE = ("eq=contrast=1.06:saturation=0.96:gamma=0.98,"
         "colorbalance=rs=-0.02:bs=0.03:rh=0.02:bh=-0.02,"   # cool shadows, warm highlights
         "vignette=angle=PI/5")


def shot_filter(i, s):
    start, end, slow, (cx, cy, cw, ch), motion, extra = s
    dur = (end - start) * slow
    n = int(round(dur * FPS))
    z = {"in": "1+0.08*on/{n}", "out": "1.08-0.08*on/{n}"}.get(motion, "1.06").format(n=n)
    x = {"right": "(iw-iw/zoom)*on/{n}", "left": "(iw-iw/zoom)*(1-on/{n})"}.get(
        motion, "(iw-iw/zoom)/2").format(n=n)
    y = {"up": "(ih-ih/zoom)*(1-on/{n})"}.get(motion, "(ih-ih/zoom)/2").format(n=n)
    chain = [f"[0:v]trim=start={start}:end={end},setpts=PTS-STARTPTS",
             f"crop={cw}:{ch}:{cx}:{cy}"]
    # the slow-down is interpolated at the crop's own size, not after the upscale: same
    # result, and a small fraction of the work
    if slow != 1.0:
        chain += [f"setpts={slow}*PTS", f"minterpolate=fps={FPS}:mi_mode=mci:mc_mode=aobmc"]
    else:
        chain += [f"fps={FPS}"]
    chain += [
        f"scale={MID}:{round(MID * 9 / 16)}:flags=lanczos,setsar=1",
        f"zoompan=z='{z}':x='{x}':y='{y}':d=1:s={W}x{H}:fps={FPS}",
        "unsharp=5:5:0.45:5:5:0.0",      # gives back the edge the crop's upscale costs
        GRADE,
    ]
    if extra:
        chain.append(extra)
    chain.append(f"format=yuv420p,trim=duration={dur:.3f},setpts=PTS-STARTPTS[s{i}]")
    return ",".join(chain), dur


OUT.mkdir(parents=True, exist_ok=True)

if CHECK:
    parts, labels = [], []
    for i, (start, end, _, (cx, cy, cw, ch), _, _) in enumerate(SHOTS):
        for j, t in enumerate((start + 0.05, (start + end) / 2, end - 0.08)):
            k = i * 3 + j
            parts.append(f"[0:v]trim=start={t}:duration=0.04,setpts=PTS-STARTPTS,"
                         f"crop={cw}:{ch}:{cx}:{cy},scale=426:240,setsar=1,format=yuv420p,"
                         f"trim=end_frame=1[c{k}]")
            labels.append(f"[c{k}]")
    parts.append("".join(labels) + f"xstack=inputs={len(labels)}:grid=3x{len(SHOTS)}[v]")
    subprocess.run([FF, "-hide_banner", "-loglevel", "error", "-y", "-i", SRC,
                    "-filter_complex", ";".join(parts), "-map", "[v]", "-frames:v", "1",
                    str(OUT / "crop-check.png")], check=True)
    print(OUT / "crop-check.png")
    sys.exit()

parts, durs = [], []
for i, s in enumerate(SHOTS):
    f, d = shot_filter(i, s)
    parts.append(f)
    durs.append(d)

prev, t = "s0", durs[0]
for i in range(1, len(SHOTS)):
    off = t - FADE
    parts.append(f"[{prev}][s{i}]xfade=transition=fade:duration={FADE}:offset={off:.3f}[x{i}]")
    prev, t = f"x{i}", off + durs[i]
parts.append(f"[{prev}]fade=t=in:st=0:d=0.8,fade=t=out:st={t - 0.8:.3f}:d=0.8[v]")

common = [FF, "-hide_banner", "-loglevel", "error", "-y", "-i", SRC,
          "-filter_complex", ";".join(parts), "-map", "[v]", "-an"]

# Two stages, because the filter graph is slow (motion interpolation) and the delivery
# settings are the part worth iterating on. The master is rendered once at a bitrate high
# enough to be transparent; the files the site serves are derived from it in under a
# minute. Delete the master, or pass --remaster, to cut the film again.
master = OUT / "hero-master.mp4"
if ONLY != "web" and (not master.exists() or "--remaster" in sys.argv):
    subprocess.run(common + ["-c:v", "libx264", "-preset", "slow", "-crf", "20", "-tune", "film",
                             "-profile:v", "high", "-level", "4.1", "-g", "60", "-pix_fmt", "yuv420p",
                             str(master)], check=True)

mp4, webm = OUT / "hero.mp4", OUT / "hero.webm"
if ONLY != "webm":
    # capped at 3 Mbit/s: about 7.5 MB for the whole film, and the same bits per pixel as
    # the old 720p cut carried, now spread over twice the resolution
    subprocess.run([FF, "-hide_banner", "-loglevel", "error", "-y", "-i", str(master), "-an",
                    "-c:v", "libx264", "-preset", "slow", "-crf", "24", "-maxrate", "3M",
                    "-bufsize", "6M", "-tune", "film", "-profile:v", "high", "-level", "4.1",
                    "-g", "60", "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(mp4)],
                   check=True)
if ONLY != "mp4":
    # VP9, offered first: about a fifth smaller than the mp4 at the same quality. It needs
    # the bitrate cap -- left to CRF alone it spends twice the mp4's bytes on this footage,
    # which is grainy and upscaled, and VP9 will not ration itself.
    subprocess.run([FF, "-hide_banner", "-loglevel", "error", "-y", "-i", str(master), "-an",
                    "-c:v", "libvpx-vp9", "-crf", "36", "-b:v", "2500k", "-maxrate", "3M",
                    "-bufsize", "6M", "-row-mt", "1", "-deadline", "good", "-cpu-used", "4",
                    "-g", "60", "-pix_fmt", "yuv420p", str(webm)], check=True)

subprocess.run([FF, "-hide_banner", "-loglevel", "error", "-y", "-ss", "2.0", "-i", str(master),
                "-frames:v", "1", "-q:v", "4", str(OUT / "hero-poster.jpg")], check=True)

for f in (master, mp4, webm):
    if f.exists():
        print(f"{f.name}  {f.stat().st_size // 1024} KB")
print(f"{t:.1f}s at {W}x{H}")
