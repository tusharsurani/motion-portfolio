// Pictures drawn in code: portrait prints, project patterns and certificate tiles.
// The tunnel, the spiral, the bottle labels and the road all draw with these helpers.
window.Pics = (() => {
  const { seed } = Site;
  const C = { red: '#e23d2e', navy: '#141c3a', white: '#ffffff', cobalt: '#1d4fd7', gold: '#f7a41d', plum: '#6b1f5c', sky: '#a9d3f5' };
  const font = (px, w = 800, s = 'expanded') => `${w} ${s} ${px}px Anek, sans-serif`;
  const board = (w, h, bg) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); } return [c, g]; };
  const fit = (g, text, max, px, w, s) => { do { g.font = font(px, w, s); } while (g.measureText(text).width > max && (px -= 2) > 10); return px; };
  const wrap = (g, text, max) => { const out = []; let l = ''; for (const w of text.split(' ')) { const t = l ? l + ' ' + w : w; if (g.measureText(t).width > max && l) { out.push(l); l = w; } else l = t; } out.push(l); return out; };

  let photo;
  const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

  // two-colour print of the portrait: crop is [x, y, width] in the 720 x 960 photo
  function print(bg, ink, [x, y, w], W = 768, H = 544) {
    const [c, g] = board(W, H), h = w * H / W;
    const [t, k] = board(W, H, '#fff'); k.drawImage(photo, x, y, w, h, 0, 0, W, H);
    const d = k.getImageData(0, 0, W, H), p = d.data;
    const hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), A = hex(ink), B = hex(bg);
    for (let i = 0; i < p.length; i += 4) {
      let l = (p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11) / 255; l = Math.min(1, Math.max(0, (l - .08) * 1.25)); l = l * l * (3 - 2 * l);
      for (let j = 0; j < 3; j++) p[i + j] = A[j] + (B[j] - A[j]) * l;
    }
    k.putImageData(d, 0, 0); g.drawImage(t, 0, 0); return c;
  }
  const colour = (bg, [x, y, w], W = 768, H = 544) => { const [c, g] = board(W, H, bg); g.drawImage(photo, x, y, w, w * H / W, 0, 0, W, H); return c; };

  const pat = {
    timetable(bg, cols, W = 768, H = 544) {
      const [c, g] = board(W, H, bg), r = seed(7), nx = 6, ny = 5, m = 34, gap = 10, w = (W - 2 * m - gap * (nx - 1)) / nx, h = (H - 2 * m - gap * (ny - 1)) / ny;
      for (let x = 0; x < nx; x++) for (let y = 0; y < ny; y++) { if (r() < .16) continue; const two = y < ny - 1 && r() < .22; g.fillStyle = cols[Math.floor(r() * cols.length)]; g.beginPath(); g.roundRect(m + x * (w + gap), m + y * (h + gap), w, two ? h * 2 + gap : h, 8); g.fill(); if (two) y++; }
      return c;
    },
    matrix(bg, a, b, W = 768, H = 544) {
      const [c, g] = board(W, H, bg), r = seed(21), s = W / 11;
      for (let x = 0; x < 10; x++) for (let y = 0; y < 7; y++) { const v = r(); g.beginPath(); g.arc(s + x * s, s * .95 + y * s, s * (.14 + v * .28), 0, 7); g.fillStyle = v > .72 ? b : a; g.fill(); }
      return c;
    },
    network(bg, a, b, W = 768, H = 544) {
      const [c, g] = board(W, H, bg), L = [4, 6, 6, 3], P = L.map((n, i) => Array.from({ length: n }, (_, j) => [W * (.13 + i * .247), H * (j + 1) / (n + 1)])), r = seed(5);
      g.lineWidth = 3; g.strokeStyle = a;
      for (let i = 0; i < 3; i++) for (const p of P[i]) for (const q of P[i + 1]) { g.globalAlpha = r() < .3 ? .9 : .22; g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); }
      g.globalAlpha = 1; P.flat().forEach((p, i) => { g.fillStyle = i % 4 == 1 ? b : a; g.beginPath(); g.arc(...p, 21, 0, 7); g.fill(); }); return c;
    },
    evolve(bg, a, b, W = 768, H = 544) {
      const [c, g] = board(W, H, bg), r = seed(9), n = 15, w = (W - 80) / n;
      for (let i = 0; i < n; i++) { const h = H * (.16 + .62 * (1 - Math.exp(-i / 5)) + r() * .07); g.fillStyle = i == n - 1 ? b : a; g.beginPath(); g.roundRect(40 + i * w, H - 34 - h, w - 9, h, 5); g.fill(); } return c;
    },
    words(bg, a, b, W = 768, H = 544) {
      const [c, g] = board(W, H, bg); g.font = font(78, 800, 'condensed'); g.textBaseline = 'middle'; let x = 34, y = 90;
      ['I', 'cannot', 'sleep', 'the', 'night', 'before', 'my', 'exams', 'and', 'it', 'shows'].forEach(w => { const m = g.measureText(w).width, k = /cannot|sleep|exams|night/.test(w); if (x + m + 40 > W - 20) { x = 34; y += 122; } if (k) { g.fillStyle = b; g.beginPath(); g.roundRect(x - 6, y - 54, m + 34, 104, 8); g.fill(); } g.fillStyle = k ? bg : a; g.fillText(w, x + 11, y + 6); x += m + 46; }); return c;
    },
    code(bg, cols, W = 768, H = 544) {
      const [c, g] = board(W, H, bg), r = seed(33); let ind = 0;
      for (let y = 46; y < H - 30; y += 42) { let x = 44 + ind * 48; for (let k = 0, n = 1 + Math.floor(r() * 4); k < n; k++) { const w = 40 + r() * 150; if (x + w > W - 40) break; g.fillStyle = cols[Math.floor(r() * cols.length)]; g.beginPath(); g.roundRect(x, y, w, 20, 10); g.fill(); x += w + 16; } ind = Math.max(0, Math.min(3, ind + Math.floor(r() * 3) - 1)); } return c;
    }
  };

  function award(p, bg, fg, W = 768, H = 544) {
    const [c, g] = board(W, H, bg); g.fillStyle = fg; g.strokeStyle = fg; g.lineWidth = 5; g.strokeRect(26, 26, W - 52, H - 52);
    const px = fit(g, p.big, W - 130, 210); g.textBaseline = 'alphabetic'; g.fillText(p.big, 60, 90 + px * .78);
    g.font = font(38, 650, 'normal'); wrap(g, p.note, W - 130).forEach((l, i, a) => g.fillText(l, 62, H - 118 - (a.length - 1 - i) * 44));
    g.font = font(38, 800, 'normal'); g.fillText(p.when, 62, H - 62); return c;
  }

  let set;
  async function ready() {
    await Promise.all([document.fonts.load('800 expanded 40px Anek'), document.fonts.load('600 20px Anek'), document.fonts.load('800 20px Anek', 'તુ')]).catch(() => {});
    photo = await load(PHOTO);
    const own = (await Promise.all(CONTENT.photos.map(s => load(s).catch(() => null)))).filter(Boolean).map(i => { const [c, g] = board(768, 544), k = Math.max(768 / i.width, 544 / i.height); g.drawImage(i, (768 - i.width * k) / 2, (544 - i.height * k) / 2, i.width * k, i.height * k); return c; });
    set = [...own,
      print(C.red, C.navy, [70, 70, 580]), pat.timetable(C.white, [C.red, C.gold, C.cobalt, C.navy]), print(C.sky, C.navy, [215, 210, 290]),
      pat.network(C.cobalt, C.white, C.gold), colour(C.gold, [20, 60, 680]), pat.matrix(C.red, C.white, C.gold),
      print(C.white, C.cobalt, [40, 90, 640]), pat.evolve(C.gold, C.navy, C.red), pat.code(C.white, [C.navy, C.red, C.cobalt, C.sky]),
      print(C.gold, C.plum, [150, 120, 420]), pat.words(C.white, C.navy, C.red), pat.timetable(C.plum, [C.white, C.gold, C.sky, C.red])];
  }
  return { C, font, board, fit, wrap, award, ready, pat, get set() { return set; }, get photo() { return photo; } };
})();
