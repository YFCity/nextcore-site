# Post-processing for objects.py: keeps only the contact shadow, then lays the
# 24 frames of each object side by side into one strip (the page scrubs it with
# background-position). Frames are cropped to the middle 70 %.
# obj/d/<name>.webp (392 px frames from a 560 px render) and obj/m/<name>.webp (240 px).
#   python3 objframes.py <render-dir> <site-root>/obj
import sys, os, subprocess, numpy as np
from PIL import Image, ImageFilter
src, dst = sys.argv[1], sys.argv[2]
for sub in ("d", "m"): os.makedirs(os.path.join(dst, sub), exist_ok=True)
for name in sorted(os.listdir(src)):
    d = os.path.join(src, name)
    if not os.path.isdir(d): continue
    files = sorted(f for f in os.listdir(d) if f.endswith(".png"))
    if not files: continue
    W = H = Image.open(os.path.join(d, files[0])).width
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    d2 = ((xx - 0.48 * W) / (0.32 * W)) ** 2 + ((yy - 0.77 * H) / (0.08 * H)) ** 2
    mask = np.clip(1.25 - d2, 0, 1) ** 1.6
    frames = []
    for f in files:
        a = np.array(Image.open(os.path.join(d, f)).convert("RGBA")).astype(np.float32)
        shadow = a[..., :3].max(-1) < 40
        sh = np.where(shadow, a[..., 3] * mask * 0.8, 0).astype(np.uint8)
        sh = np.array(Image.fromarray(sh).filter(ImageFilter.GaussianBlur(3))).astype(np.float32)
        a[..., 3] = np.where(shadow, sh, a[..., 3])
        c0, c1 = round(0.15 * W), round(0.85 * W)        # the object sits in the middle 70 %
        frames.append(Image.fromarray(a.clip(0, 255).astype(np.uint8), "RGBA").crop((c0, c0, c1, c1)))
    C = frames[0].width
    for sub, size, q in (("d", C, "78"), ("m", 240, "56")):
        strip = Image.new("RGBA", (size * len(frames), size), (0, 0, 0, 0))
        for i, fr in enumerate(frames):
            strip.paste(fr if size == C else fr.resize((size, size), Image.LANCZOS), (i * size, 0))
        tmp = os.path.join(dst, f"_{name}_{sub}.png"); strip.save(tmp)
        subprocess.run(["cwebp", "-quiet", "-q", q, "-alpha_q", "92", "-alpha_filter", "best", "-m", "6", "-sharp_yuv", tmp, "-o", os.path.join(dst, sub, name + ".webp")], check=True)
        os.remove(tmp)
    print(name, len(frames), flush=True)
