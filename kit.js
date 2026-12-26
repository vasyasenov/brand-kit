import { LOGO, MARK } from './logo.js';
export const COLORS = {
  pink: { name: 'Варёный розовый', base: '#e4165f', light: '#f9729c', ink: '#ffffff' },
  graphite: { name: 'Варёный графит', base: '#26272b', light: '#77797f', ink: '#ffffff' },
  milk: { name: 'Молочный', base: '#f8f5f2', light: '#ffffff', ink: '#5e1c00' },
  brown: { name: 'Коричневый', base: '#5e1c00', light: '#8f4a2c', ink: '#ffffff' },
};
export const FORMATS = { post: { name: 'Пост 4:5', w: 1080, h: 1350 }, square: { name: 'Квадрат', w: 1080, h: 1080 }, story: { name: 'Сторис 9:16', w: 1080, h: 1920 }, cover: { name: 'Обложка VK', w: 1920, h: 768 } };
export const TEMPLATES = {
  drop: { name: 'Новинка', fields: { title: ['Название принта', 'KAZAN'], sub: ['Подпись', 'Новый принт'], note: ['Строка снизу', 'Размеры от S до XXL'] }, photos: 1 },
  price: { name: 'Цена', fields: { title: ['Цена', '0 000 ₽'], sub: ['Название принта', 'Футболка LESKVI'], note: ['Строка снизу', 'Хлопок 100%'] }, photos: 1 },
  sizes: { name: 'Размер принта', fields: { title: ['Заголовок', 'Принт растёт вместе с размером'], sub: ['Надпись на футболке', 'LESKVI'], note: ['Строка снизу', 'На S и на XXL смотрится одинаково'] }, photos: 0 },
  wash: { name: 'До и после стирки', fields: { title: ['Заголовок', 'Принт после стирок'], sub: ['Подпись слева', 'До стирки'], note: ['Подпись справа', 'После стирок'] }, photos: 2 },
  review: { name: 'Отзыв', fields: { title: ['Текст отзыва', 'Здесь будет отзыв вашего покупателя'], sub: ['Имя', 'Имя покупателя'], note: ['Что купил', 'Название принта, размер'] }, photos: 0 },
  photo: { name: 'Фото', fields: { title: ['Крупная надпись', ''], sub: ['Подпись', ''], note: ['Строка снизу', ''] }, photos: 1 },
};
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export function contrast(a, b) { const L = (h) => { const [r, g, c] = rgb(h).map((v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * c; }; const [x, y] = [L(a), L(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); }

// Ткань-варёнка: крупные разводы, мелкие светлые пятна и нить
const cloth = new Map();
export function fabric(key) {
  if (cloth.has(key)) return cloth.get(key);
  const N = 900, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), im = x.createImageData(N, N), A = rgb(COLORS[key].base), B = rgb(COLORS[key].light);
  let seed = 7; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  const layer = (cells) => { const g = Float32Array.from({ length: cells * cells }, rnd); return (px, py) => { const u = (px / N) * cells, v = (py / N) * cells, i = u | 0, j = v | 0, s = (t) => t * t * (3 - 2 * t), fx = s(u - i), fy = s(v - j), at = (a, b) => g[(b % cells) * cells + (a % cells)]; return (at(i, j) * (1 - fx) + at(i + 1, j) * fx) * (1 - fy) + (at(i, j + 1) * (1 - fx) + at(i + 1, j + 1) * fx) * fy; }; };
  const L = [layer(5), layer(13), layer(37), layer(110), layer(260)], soft = key === 'milk' ? 0.35 : 1;
  for (let j = 0, k = 0; j < N; j++) for (let i = 0; i < N; i++, k += 4) {
    const big = L[0](i, j) * 0.6 + L[1](i, j) * 0.4, mid = L[2](i, j) * 0.5 + L[3](i, j) * 0.5, fine = L[4](i, j);
    let t = Math.max(0, big * 0.9 + mid * 0.75 - 0.78) * 1.15 + Math.max(0, fine * mid - 0.42) * 1.6; t = Math.min(0.72, t) * soft;
    const w = ((i + ((j >> 1) & 1)) & 1 ? 5 : -5) + (rnd() - 0.5) * 16 * soft + (key === 'milk' ? -3 : 0);
    for (let q = 0; q < 3; q++) im.data[k + q] = A[q] + (B[q] - A[q]) * t + w * (key === 'milk' ? 0.35 : 1);
    im.data[k + 3] = 255;
  }
  x.putImageData(im, 0, 0); cloth.set(key, c); return c;
}
export function path(ctx, P, x, y, w, color) { const k = w / P.w; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.translate(-P.x, -P.y); ctx.fillStyle = color; ctx.fill(new Path2D(P.d), 'evenodd'); ctx.restore(); return P.h * k; }
export const logoH = (w) => (w * LOGO.h) / LOGO.w;
export const drawLogo = (ctx, x, y, w, color) => path(ctx, LOGO, x, y, w, color);
export const drawMark = (ctx, x, y, w, color) => path(ctx, MARK, x, y, w, color);

// Подбирает кегль так, чтобы текст целиком вошёл в поле
export function fit(ctx, text, { w, h, max, min = 26, font = 'Wide', weight = 900, lh = 1.02, track = -0.01 }) {
  const words = String(text).trim().split(/\s+/).filter(Boolean); if (!words.length) return { lines: [], size: 0, lh: 0, cut: false };
  const at = (size) => { ctx.font = `${weight} ${size}px ${font}`; ctx.letterSpacing = `${size * track}px`; const lines = []; let line = ''; for (const word of words) { const t = line ? line + ' ' + word : word; if (ctx.measureText(t).width <= w || !line) line = t; else { lines.push(line); line = word; } } lines.push(line); return { lines, ok: lines.length * size * lh <= h && lines.every((l) => ctx.measureText(l).width <= w) }; };
  let lo = min, hi = Math.max(min, max), best = at(min); const cut = !best.ok;
  if (cut) { best.lines = best.lines.slice(0, Math.max(1, Math.floor(h / (min * lh)))); best.lines = best.lines.map((l, i, a) => { const last = i === a.length - 1; if (!last && ctx.measureText(l).width <= w) return l; let s = l; while (s && ctx.measureText(s + '…').width > w) s = s.slice(0, -1); return s + '…'; }); return { lines: best.lines, size: min, lh: min * lh, font, weight, track, cut }; }
  while (hi - lo > 0.5) { const m = (lo + hi) / 2, r = at(m); if (r.ok) { lo = m; best = r; } else hi = m; }
  return { lines: best.lines, size: lo, lh: lo * lh, font, weight, track, cut };
}
export function render(canvas, o) {
  const f = FORMATS[o.format], W = (canvas.width = f.w), H = (canvas.height = f.h), ctx = canvas.getContext('2d'), C = COLORS[o.color], boxes = [], cuts = [];
  const cloth = fabric(o.color); for (let y = 0; y < H; y += 900) for (let x = 0; x < W; x += 900) ctx.drawImage(cloth, x, y);
  const m = Math.round(Math.min(W, H) * 0.075), v = { ...Object.fromEntries(Object.entries(TEMPLATES[o.tpl].fields).map(([k, d]) => [k, d[1]])), ...o.fields };
  const text = (t, x, y, w, h, opt = {}) => { const r = fit(ctx, t, { w, h, max: opt.max ?? h, ...opt }); if (r.cut) cuts.push(t); if (!r.lines.length) return y; ctx.font = `${r.weight} ${r.size}px ${r.font}`; ctx.letterSpacing = `${r.size * r.track}px`; ctx.fillStyle = opt.color ?? C.ink; ctx.textBaseline = 'alphabetic'; const total = r.lines.length * r.lh, top = opt.v === 'bottom' ? y + h - total : opt.v === 'middle' ? y + (h - total) / 2 : y; r.lines.forEach((l, i) => { const lw = ctx.measureText(l).width, lx = opt.align === 'left' ? x : opt.align === 'right' ? x + w - lw : x + (w - lw) / 2, base = top + i * r.lh + r.size * 0.86; ctx.fillText(l, lx, base); boxes.push({ x: lx, y: base - r.size * 0.74, w: lw, h: r.size * 0.76, t: l }); }); ctx.letterSpacing = '0px'; return top + total; };
  const small = { font: 'Text', weight: 600, lh: 1.25, track: 0, min: 22 };
  const photo = (img, x, y, w, h, hint) => {
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    if (!img) { ctx.globalAlpha = 0.16; ctx.fillStyle = C.ink; ctx.fillRect(x, y, w, h); ctx.globalAlpha = 1; ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.setLineDash([16, 12]); ctx.strokeRect(x + 10, y + 10, w - 20, h - 20); ctx.restore(); text(hint ?? 'Место для фото', x + 40, y, w - 80, h, { ...small, max: 40, v: 'middle' }); return; }
    const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height, k = Math.max(w / iw, h / ih), sw = w / k, sh = h / k, sx = (iw - sw) / 2, sy = (ih - sh) * 0.5;
    if (!o.raster) { ctx.imageSmoothingQuality = 'high'; ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h); ctx.restore(); return; }
    // растр: снимок превращается в точки, как на печатной плёнке
    const step = Math.min(W, H) / 96, a = Math.PI / 4, gw = Math.ceil(w / step), gh = Math.ceil(h / step), t = document.createElement('canvas'); t.width = gw; t.height = gh; const q = t.getContext('2d', { willReadFrequently: true }); q.imageSmoothingQuality = 'high'; q.drawImage(img, sx, sy, sw, sh, 0, 0, gw, gh); const d = q.getImageData(0, 0, gw, gh).data, lum = new Float32Array(gw * gh); let lo = 1, hi = 0; for (let i = 0; i < lum.length; i++) { const l = (0.3 * d[i * 4] + 0.59 * d[i * 4 + 1] + 0.11 * d[i * 4 + 2]) / 255; lum[i] = l; if (l < lo) lo = l; if (l > hi) hi = l; }
    const dark = o.color === 'milk'; ctx.fillStyle = dark ? '#ffffff' : C.base; ctx.fillRect(x, y, w, h); ctx.fillStyle = dark ? C.ink : '#ffffff'; ctx.beginPath(); const R = Math.hypot(w, h) / 2, cx = x + w / 2, cy = y + h / 2;
    for (let u = -R; u < R; u += step) for (let s = -R; s < R; s += step) { const px = cx + u * Math.cos(a) - s * Math.sin(a), py = cy + u * Math.sin(a) + s * Math.cos(a); if (px < x - step || py < y - step || px > x + w + step || py > y + h + step) continue; const i = Math.min(gw - 1, Math.max(0, ((px - x) / step) | 0)), j = Math.min(gh - 1, Math.max(0, ((py - y) / step) | 0)); let l = (lum[j * gw + i] - lo) / (hi - lo || 1); if (dark) l = 1 - l; const r = step * 0.72 * Math.sqrt(l); if (r < step * 0.09) continue; ctx.moveTo(px + r, py); ctx.arc(px, py, r, 0, 7); }
    ctx.fill(); ctx.restore();
  };
  const [p1, p2] = o.photos ?? [], safe = o.format === 'story' ? { t: 270, b: 340 } : { t: m, b: m }, inW = W - 2 * m, bottom = H - safe.b, lw = Math.round(inW * (o.format === 'story' ? 0.42 : 0.34));
  const foot = (a, b) => { const y = bottom - 44; if (a && b) { text(a, m, y, inW / 2 - 16, 48, { ...small, max: 36, align: 'left', v: 'bottom' }); text(b, m + inW / 2 + 16, y, inW / 2 - 16, 48, { ...small, max: 36, align: 'right', v: 'bottom' }); } else text(a || b || '', m, y, inW, 48, { ...small, max: 36, v: 'bottom' }); };
  if (o.format === 'cover') {
    // Обложка: слева знак и фраза, справа фото. Края на телефоне обрезаются, поэтому текст держится ближе к центру
    const px = Math.round(W * 0.6), hasPhoto = TEMPLATES[o.tpl].photos > 0; if (hasPhoto) photo(p1, px, 0, W - px, H); const x = 250, w = (hasPhoto ? px : W - 250) - x - 60; drawLogo(ctx, x, 150, Math.min(w, 420), C.ink); text(v.title, x, 270, w, 250, { max: 150, align: 'left', v: 'middle' }); text(v.sub, x, 545, w, 90, { ...small, max: 44, align: 'left' });
  } else if (o.tpl === 'photo') {
    photo(p1, 0, 0, W, H); const hw = Math.round(W * 0.42), hh = logoH(hw); ctx.fillStyle = C.base; const pad = 34, band = hh + pad * 2; ctx.drawImage(cloth, 0, 0, 900, Math.min(900, band), 0, H - safe.b + m - band, W, band); drawLogo(ctx, (W - hw) / 2, H - safe.b + m - band + pad, hw, C.ink);
    if (v.title) text(v.title, m, safe.t, inW, H * 0.2, { max: 170 });
  } else {
    const lh = drawLogo(ctx, (W - lw) / 2, safe.t, lw, C.ink), y0 = safe.t + lh + m * 0.6, room = bottom - y0;
    if (o.tpl === 'drop') { const th = room * 0.2; text(v.title, m, y0, inW, th, { max: 300, v: 'middle' }); photo(p1, m, y0 + th + m * 0.35, inW, room - th - m * 0.35 - 80); foot(v.sub, v.note); }
    if (o.tpl === 'price') { const ph = room * 0.62, y1 = y0 + ph + m * 0.3; photo(p1, m, y0, inW, ph); text(v.title, m, y1, inW, bottom - 64 - y1, { max: 260, v: 'middle' }); foot(v.sub, v.note); }
    if (o.tpl === 'wash') { const th = room * 0.17, y1 = y0 + th + m * 0.35, h = bottom - 80 - y1, w = (inW - 20) / 2; text(v.title, m, y0, inW, th, { max: 120, v: 'middle' }); photo(p1, m, y1, w, h, 'Фото новой футболки'); photo(p2, m + w + 20, y1, w, h, 'Та же футболка после стирок'); foot(v.sub, v.note); }
    if (o.tpl === 'review') { text(v.title, m, y0, inW, room - 170, { max: 120, lh: 1.12, v: 'middle' }); const y = bottom - 110; text(v.sub, m, y, inW, 56, { ...small, weight: 800, max: 44, v: 'bottom' }); text(v.note, m, y + 60, inW, 50, { ...small, max: 34, v: 'bottom' }); }
    if (o.tpl === 'sizes') {
      const th = room * 0.24, y1 = y0 + th + m * 0.5, h = bottom - 76 - y1; text(v.title, m, y0, inW, th, { max: 120, v: 'middle' });
      const S = [['S', 0.64], ['M', 0.72], ['L', 0.8], ['XL', 0.9], ['XXL', 1]], rows = H / W > 1.15 ? [[0, 1, 2], [3, 4]] : [[0, 1, 2, 3, 4]];
      const tee = (cx, by, w, name) => { const hh = w * 0.96, t = by - hh, X = (a) => cx + a * w, Y = (b) => t + b * hh; ctx.beginPath(); ctx.moveTo(X(-0.15), Y(0)); ctx.quadraticCurveTo(X(0), Y(0.1), X(0.15), Y(0)); ctx.lineTo(X(0.29), Y(0.05)); ctx.lineTo(X(0.5), Y(0.36)); ctx.lineTo(X(0.34), Y(0.46)); ctx.lineTo(X(0.29), Y(0.4)); ctx.lineTo(X(0.29), Y(1)); ctx.lineTo(X(-0.29), Y(1)); ctx.lineTo(X(-0.29), Y(0.4)); ctx.lineTo(X(-0.34), Y(0.46)); ctx.lineTo(X(-0.5), Y(0.36)); ctx.lineTo(X(-0.29), Y(0.05)); ctx.closePath(); ctx.fillStyle = C.ink; ctx.fill(); const pw = w * 0.46; if (v.sub.trim().toUpperCase() === 'LESKVI') drawLogo(ctx, cx - pw / 2, Y(0.25), pw, C.base); else text(v.sub, cx - pw / 2, Y(0.2), pw, hh * 0.24, { max: 90, min: 9, color: C.base, v: 'middle' }); text(name, cx - pw / 2, Y(0.76), pw, hh * 0.16, { ...small, weight: 800, max: 34, min: 14, color: C.base, v: 'middle' }); };
      if (rows.length === 1) { const sum = S.reduce((a, s) => a + s[1], 0), k = Math.min((inW * 1.04) / sum, h / 0.96); let x = W / 2 - (sum * k) / 2; const by = y1 + (h + 0.96 * k) / 2; for (const [n, s] of S) { tee(x + (s * k) / 2, by, s * k * 0.97, n); x += s * k; } }
      else { const k = Math.min((inW * 1.06) / 2.16, (h - 20) / (0.96 * 1.8)); let by = y1; for (const r of rows) { const big = Math.max(...r.map((i) => S[i][1])), sum = r.reduce((a, i) => a + S[i][1], 0) * k; by += big * k * 0.96; let x = W / 2 - sum / 2; for (const i of r) { tee(x + (S[i][1] * k) / 2, by, S[i][1] * k * 0.98, S[i][0]); x += S[i][1] * k; } by += 20; } }
      foot(v.note);
    }
  }
  if (o.draft) { ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(-Math.PI / 6); ctx.font = '600 46px Text'; ctx.textAlign = 'center'; for (let y = -H; y < H; y += 230) for (let x = -W; x <= W; x += 420) { ctx.fillStyle = 'rgba(255,255,255,.34)'; ctx.fillText('набросок', x + ((y / 230) & 1) * 210, y); ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillText('набросок', x + ((y / 230) & 1) * 210 + 2, y + 2); } ctx.restore(); }
  return { W, H, boxes, cuts };
}
export const ICONS = { Новинки: 'M50 16 58 40 83 41 63 56 70 80 50 66 30 80 37 56 17 41 42 40Z', Размеры: 'M12 36H88V64H12ZM26 36V50M39 36V46M52 36V50M65 36V46M78 36V50', Уход: 'M14 32H86L78 80H22ZM14 32C22 42 32 42 40 32S58 22 66 32 80 40 86 32', Доставка: 'M10 28H58V68H10ZM58 42H76L90 56V68H58ZM31 72A7 7 0 1 1 30.900 72ZM74 72A7 7 0 1 1 73.900 72Z', Отзывы: 'M14 20H86V66H48L30 84V66H14ZM30 36H70M30 50H58', 'О бренде': 'M36 18Q50 30 64 18L78 24 92 46 78 56 72 50V84H28V50L22 56 8 46 22 24Z' };
