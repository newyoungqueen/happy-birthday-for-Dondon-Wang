// 程序生成的自转地球（Canvas，无外部素材）：分形噪声大陆 + 海洋 + 极冠 + 云层 + 大气辉光
const Earth = (() => {
  const TW = 512, TH = 256, SEA = .54; let tex, cloud, P, running = false, ctx, buf, t0 = 0;
  const h = (x, y, z) => { let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177); n = Math.imul(n ^ (n >>> 13), 1103515245); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };
  const sm = t => t * t * (3 - 2 * t), lp = (a, b, t) => a + (b - a) * t;
  const noise = (x, y, z) => { const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), u = sm(x - xi), v = sm(y - yi), w = sm(z - zi), c = (a, b, d) => h(xi + a, yi + b, zi + d);
    return lp(lp(lp(c(0, 0, 0), c(1, 0, 0), u), lp(c(0, 1, 0), c(1, 1, 0), u), v), lp(lp(c(0, 0, 1), c(1, 0, 1), u), lp(c(0, 1, 1), c(1, 1, 1), u), v), w); };
  const fbm = (x, y, z, o) => { let s = 0, a = .5, f = 1, t = 0; for (let i = 0; i < o; i++) { s += a * noise(x * f, y * f, z * f); t += a; f *= 2; a *= .5; } return s / t; };
  function gen() {
    tex = new Uint8Array(TW * TH * 3); cloud = new Uint8Array(TW * TH);
    for (let j = 0; j < TH; j++) {
      const lat = (.5 - (j + .5) / TH) * Math.PI, cl = Math.cos(lat), y = Math.sin(lat);
      for (let i = 0; i < TW; i++) {
        const lon = (i + .5) / TW * 2 * Math.PI, x = cl * Math.cos(lon), z = cl * Math.sin(lon), k = (j * TW + i) * 3;
        const e = fbm(x * 1.9 + 3.1, y * 1.9 + 1.7, z * 1.9 + 5.3, 5), m = fbm(x * 3 + 9, y * 3 + 2, z * 3 + 7, 3);
        let r, g, b;
        if (e < SEA) { const d = Math.min(1, (SEA - e) * 6); r = lp(72, 8, d); g = lp(150, 42, d); b = lp(192, 105, d); }
        else { const q = Math.min(1, (e - SEA) * 6);
          if (m < .44) { r = lp(200, 164, q); g = lp(176, 130, q); b = lp(112, 88, q); } else { r = lp(64, 118, q); g = lp(132, 120, q); b = lp(58, 78, q); }
          if (q > .8) { const s = (q - .8) * 5; r = lp(r, 236, s); g = lp(g, 236, s); b = lp(b, 240, s); } }
        if (Math.abs(lat) / (Math.PI / 2) > .84 + (noise(x * 6, y * 6, z * 6) - .5) * .12) { r = 238; g = 242; b = 248; }
        tex[k] = r; tex[k + 1] = g; tex[k + 2] = b;
        cloud[j * TW + i] = Math.max(0, Math.min(255, (fbm(x * 2.6 + 20, y * 2.6 + 8, z * 2.6 + 14, 4) - .5) * 760));
      }
    }
  }
  function pre(N) {
    const L = [-.5, .45, .74], T = .4, cT = Math.cos(T), sT = Math.sin(T); P = { N, idx: [], row: [], lon: [], sh: [], rim: [] };
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const nx = (x + .5) / N * 2 - 1, ny = 1 - (y + .5) / N * 2, r2 = nx * nx + ny * ny; if (r2 > 1) continue;
      const nz = Math.sqrt(1 - r2), tx = nx * cT + ny * sT, ty = -nx * sT + ny * cT, lat = Math.asin(ty);
      P.idx.push((y * N + x) * 4); P.row.push(Math.min(TH - 1, Math.max(0, ((.5 - lat / Math.PI) * TH) | 0)));
      P.lon.push(Math.atan2(tx, nz) / (2 * Math.PI) + .5); P.sh.push(.13 + .95 * Math.max(0, nx * L[0] + ny * L[1] + nz * L[2])); P.rim.push(Math.pow(1 - nz, 3));
    }
  }
  function frame(now) {
    if (!running) return;
    const rot = (now - t0) / 30000, d = buf.data, n = P.idx.length;
    for (let i = 0; i < n; i++) {
      const row = P.row[i], u = ((((P.lon[i] - rot) % 1) + 1) % 1 * TW) | 0, c = ((((P.lon[i] - rot * 1.18) % 1) + 1) % 1 * TW) | 0, k = (row * TW + u) * 3, ca = cloud[row * TW + c] / 255 * .85, s = P.sh[i], q = P.idx[i], rm = P.rim[i];
      d[q] = Math.min(255, (tex[k] * (1 - ca) + 244 * ca) * s + rm * 50); d[q + 1] = Math.min(255, (tex[k + 1] * (1 - ca) + 244 * ca) * s + rm * 105); d[q + 2] = Math.min(255, (tex[k + 2] * (1 - ca) + 248 * ca) * s + rm * 190); d[q + 3] = 255;
    }
    ctx.putImageData(buf, 0, 0); requestAnimationFrame(frame);
  }
  return { start(cv) { if (running) return; if (!tex) { gen(); } ctx = cv.getContext('2d'); if (!P) pre(cv.width); buf = ctx.createImageData(cv.width, cv.height); running = true; t0 = performance.now(); requestAnimationFrame(frame); }, stop() { running = false; } };
})();
