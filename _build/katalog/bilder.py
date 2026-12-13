# Builds the catalog images (katalog/img/*.webp) from real screenshots and renders.
#   python3 _build/katalog/bilder.py
# Every source is a real system output; example data stays labelled on the page.
import os, subprocess
from PIL import Image
S = '/private/tmp/claude-501/s/884906162689/scratchpad/shots/'
K = '/Users/mario/Claude/acuvend-solar/data/kino/'
P = '/Users/mario/Claude/playwright/shots/plenro-gewerke/'
M = '/Users/mario/Claude/_agent-klone/plenumai-merch-bilder/kern-v1b/'
OUT = os.path.join(os.path.dirname(__file__), '../../katalog/img/')
os.makedirs(OUT, exist_ok=True)

def tile(col, row):  # one shot from the 4x4 kino comparison sheet (4020x2256)
    xs, ys = [148, 1116, 2083, 3051], [58, 605, 1153, 1701]
    return Image.open(K + 'vergleich/kino-welt-1/vergleich.jpg').crop((xs[col] + 4, ys[row] + 4, xs[col] + 956, ys[row] + 535))

def crop(path, box=None):
    im = Image.open(path)
    return im.crop(box) if box else im

def pad(im, n):  # white margin for screenshots that end flush at the text
    c = Image.new('RGB', (im.width + 2 * n, im.height + 2 * n), 'white'); c.paste(im.convert('RGB'), (n, n)); return c

JOBS = {
  'kino-efh-strasse': (lambda: tile(3, 0), [960, 640]),
  'kino-efh-anflug': (lambda: tile(1, 0), [960, 640]),
  'kino-wohnbau-anflug': (lambda: tile(1, 1), [960, 640]),
  'kino-tiny-strasse': (lambda: tile(3, 2), [960, 640]),
  'kino-halle-anflug': (lambda: tile(1, 3), [960, 640]),
  'kino-dach': (lambda: crop(K + 'kino-fixture/82c53aae4c246cac4a752e49/dach-16x9.jpg'), [1200, 640]),
  'acuvend-scan': (lambda: crop(S + 'saas/saas_scan.png'), [1200, 640]),
  'acuvend-katalog': (lambda: crop(S + 'katalog-solar-1440.png', (120, 110, 1320, 820)), [1200, 640]),
  'acuvend-angebot': (lambda: crop(S + 'druck-architektur-1440.png', (0, 0, 1440, 1080)), [1200, 640]),
  'acuvend-treppe': (lambda: crop(S + 'innenausbau-1440.png', (0, 70, 1440, 1150)), [1200, 640]),
  'acuvend-erklaer': (lambda: crop(S + 'erkl/pool-desktop-0.png'), [1200, 640]),
  'acuvend-kunde': (lambda: crop(S + 'erkl/kunde-desktop.png', (256, 16, 1184, 860)), [960, 560]),
  'plenro-board': (lambda: crop(P + 'pult-desktop.png', (740, 150, 2860, 1615)), [1400, 720]),
  'plenro-transfer': (lambda: pad(crop(P + 'transfer-desktop.png'), 56), [1200, 640]),
  'merch-tasse': (lambda: crop(M + 'tasse-vorn.png'), [640, 400]),
  'merch-cap': (lambda: crop(M + 'cap-vorn.png'), [640, 400]),
  'merch-shirt': (lambda: crop(M + 'shirt-vorn-brust.png'), [640, 400]),
  'merch-hoodie': (lambda: crop(M + 'beispiel-2.png'), [640, 400]),
}
tmp = '/private/tmp/claude-501/s/884906162689/scratchpad/kat/tmp.png'
for name, (get, widths) in JOBS.items():
    im = get().convert('RGB')
    for w in widths:
        r = im if im.width <= w else im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
        r.save(tmp)
        dst = f'{OUT}{name}-{w}.webp'
        subprocess.run(['cwebp', '-quiet', '-q', '78', '-m', '6', tmp, '-o', dst], check=True)
    print(name, im.size, [f'{os.path.getsize(f"{OUT}{name}-{w}.webp")//1024}KB' for w in widths])
