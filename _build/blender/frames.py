# Post-processing for core.py renders: keeps only the contact shadow under the
# object (the shadow catcher also picks up a wide floor gradient), crops to the
# object, writes WebP with alpha: d/ (60 frames, 920x1220, desktop) and m/ (48 frames, 720 wide, phones).
#   python3 frames.py <png-dir> <site-root>/core
import sys, os, subprocess, numpy as np
from PIL import Image, ImageFilter
from multiprocessing import Pool
src, dst = sys.argv[1], sys.argv[2]
CROP = (340, 170, 1260, 1390)            # on the 1600x1600 render
for sub in ("d", "m"): os.makedirs(os.path.join(dst, sub), exist_ok=True)
files = sorted(f for f in os.listdir(src) if f.endswith(".png"))
H = W = 1600
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
d2 = ((xx - 0.5 * W) / (0.22 * W)) ** 2 + ((yy - 0.79 * H) / (0.07 * H)) ** 2
mask = np.clip(1.25 - d2, 0, 1) ** 1.6     # soft ellipse under the object
# phones get 48 of the 60 frames (lighter download, same motion)
MOB = sorted(set(round(i * 59 / 47) for i in range(48)))
def one(f):
    tmp = os.path.join(dst, f"_tmp_{f}")
    a = np.array(Image.open(os.path.join(src, f)).convert("RGBA")).astype(np.float32)
    shadow = (a[..., :3].max(-1) < 40)
    sh = np.where(shadow, a[..., 3] * mask * 0.85, 0).astype(np.uint8)
    # the shadow catcher's alpha is grainy: blur it, so it is smooth and compresses well
    sh = np.array(Image.fromarray(sh).filter(ImageFilter.GaussianBlur(5))).astype(np.float32)
    a[..., 3] = np.where(shadow, sh, a[..., 3])
    im = Image.fromarray(a.clip(0, 255).astype(np.uint8), "RGBA").crop(CROP)
    n = f.replace(".png", ""); idx = int(n)
    im.save(tmp); subprocess.run(["cwebp", "-quiet", "-q", "80", "-alpha_q", "92", "-alpha_filter", "best", "-m", "6", "-sharp_yuv", tmp, "-o", os.path.join(dst, "d", n + ".webp")], check=True)
    if idx not in MOB: os.remove(tmp); return n
    mi = MOB.index(idx)
    im.resize((720, round(720 * im.height / im.width)), Image.LANCZOS).save(tmp)
    subprocess.run(["cwebp", "-quiet", "-q", "60", "-alpha_q", "92", "-alpha_filter", "best", "-m", "6", "-sharp_yuv", tmp, "-o", os.path.join(dst, "m", f"{mi:03d}.webp")], check=True)
    os.remove(tmp)
    return n

if __name__ == "__main__":
    with Pool(8) as pool:
        for n in pool.imap(one, files): print(n, flush=True)

