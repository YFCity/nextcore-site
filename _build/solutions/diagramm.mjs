// Linear flow diagrams (diagram-design skill, profile "nextcore"): straight connectors on one axis,
// one focal node in clay, legend strip at the bottom, every coordinate on the 4px grid.
// Colours come from CSS classes shared with /katalog/ (.dn, .dn-f, .dt, .ds, .dk, .dl, .dl-a, .ah, .ah-a),
// so the same SVG works in light, dark and print.
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// split a label into at most two lines of <= max characters
function lines(s, max) {
  if (s.length <= max) return [s];
  const w = s.split(' ');
  let best = null;
  for (let i = 1; i < w.length; i++) {
    const a = w.slice(0, i).join(' '), b = w.slice(i).join(' ');
    const m = Math.max(a.length, b.length);
    if (!best || m < best.m) best = { a, b, m };
  }
  return best ? [best.a, best.b] : [s];
}

function legend(y, W, id, leg) {
  return `<line x1="20" y1="${y}" x2="${W - 20}" y2="${y}" class="dleg"/>` +
    `<text x="20" y="${y + 24}" class="dk">LEGENDE</text>` +
    `<rect x="${108}" y="${y + 12}" width="16" height="16" rx="4" class="dn-f"/><text x="${132}" y="${y + 24}" class="ds">${esc(leg[0])}</text>` +
    `<rect x="${132 + 4 * Math.ceil(leg[0].length * 7 / 4) + 28}" y="${y + 12}" width="16" height="16" rx="4" class="dn"/><text x="${132 + 4 * Math.ceil(leg[0].length * 7 / 4) + 52}" y="${y + 24}" class="ds">${esc(leg[1])}</text>`;
}

export function flow(id, f) {
  const n = f.n.length;
  const leg = f.leg || ['Kern-Schritt', 'Weitere Schritte'];
  const w = n >= 5 ? 180 : 200, gap = n >= 5 ? 40 : 48, h = 100, top = 20;
  const W = n * w + (n - 1) * gap + 40;
  const max = n >= 5 ? 20 : 23;
  const defs = `<defs><marker id="${id}-a" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0, 8 3, 0 6" class="ah"/></marker><marker id="${id}-c" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0, 8 3, 0 6" class="ah-a"/></marker></defs>`;
  let arrows = '', boxes = '';
  f.n.forEach(([t, s, focal], i) => {
    const x = 20 + i * (w + gap), cx = x + w / 2;
    if (i < n - 1) {
      const toFocal = f.n[i + 1][2];
      arrows += `<line x1="${x + w}" y1="${top + h / 2}" x2="${x + w + gap - 4}" y2="${top + h / 2}" class="${toFocal ? 'dl-a' : 'dl'}" marker-end="url(#${id}-${toFocal ? 'c' : 'a'})"/>`;
    }
    const L = lines(t, max);
    const nameY = L.length > 1 ? top + 48 : top + 56;
    boxes += `<rect x="${x}" y="${top}" width="${w}" height="${h}" rx="8" class="dmask"/><rect x="${x}" y="${top}" width="${w}" height="${h}" rx="8" class="${focal ? 'dn-f' : 'dn'}"/>` +
      `<text x="${cx}" y="${top + 24}" text-anchor="middle" class="dk">SCHRITT ${i + 1}</text>` +
      L.map((l, k) => `<text x="${cx}" y="${nameY + k * 18}" text-anchor="middle" class="dt">${esc(l)}</text>`).join('') +
      `<text x="${cx}" y="${top + h - 12}" text-anchor="middle" class="ds">${esc(s)}</text>`;
  });
  const H = top + h + 20 + 40;
  const d = `<svg class="d-d" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="${id}-title ${id}-desc"><title id="${id}-title">${esc(f.t)}</title><desc id="${id}-desc">${esc(f.d)}</desc>${defs}${arrows}${boxes}${legend(top + h + 20, W, id, leg)}</svg>`;

  // phone: the same steps stacked
  const mw = 320, nw = 280, nh = 72, mg = 32;
  let ma = '', mb = '';
  f.n.forEach(([t, s, focal], i) => {
    const y = 20 + i * (nh + mg);
    if (i < n - 1) {
      const toFocal = f.n[i + 1][2];
      ma += `<line x1="160" y1="${y + nh}" x2="160" y2="${y + nh + mg - 4}" class="${toFocal ? 'dl-a' : 'dl'}" marker-end="url(#${id}m-${toFocal ? 'c' : 'a'})"/>`;
    }
    mb += `<rect x="20" y="${y}" width="${nw}" height="${nh}" rx="8" class="dmask"/><rect x="20" y="${y}" width="${nw}" height="${nh}" rx="8" class="${focal ? 'dn-f' : 'dn'}"/>` +
      `<text x="36" y="${y + 22}" class="dk">SCHRITT ${i + 1}</text><text x="36" y="${y + 44}" class="dt">${esc(t)}</text><text x="36" y="${y + 62}" class="ds">${esc(s)}</text>`;
  });
  const mH = 20 + n * nh + (n - 1) * mg + 20 + 40;
  const mdefs = defs.replace(new RegExp(`${id}-`, 'g'), `${id}m-`);
  const legM = `<line x1="20" y1="${mH - 40}" x2="300" y2="${mH - 40}" class="dleg"/><rect x="20" y="${mH - 28}" width="16" height="16" rx="4" class="dn-f"/><text x="44" y="${mH - 16}" class="ds">${esc(leg[0])}</text><rect x="${44 + 4 * Math.ceil(leg[0].length * 7 / 4) + 24}" y="${mH - 28}" width="16" height="16" rx="4" class="dn"/><text x="${44 + 4 * Math.ceil(leg[0].length * 7 / 4) + 48}" y="${mH - 16}" class="ds">${esc(leg[1])}</text>`;
  const m = `<svg class="d-m" viewBox="0 0 ${mw} ${mH}" role="img" aria-labelledby="${id}-m-title ${id}-m-desc"><title id="${id}-m-title">${esc(f.t)}</title><desc id="${id}-m-desc">${esc(f.d)}</desc>${mdefs}${ma}${mb}${legM}</svg>`;
  return { d, m };
}
