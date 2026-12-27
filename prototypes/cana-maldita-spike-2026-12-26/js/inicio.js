// PROTOTYPE - NOT FOR PRODUCTION
// Question: ¿Es divertido masacrar una horda frenética con los controles de League of Legends en un cañaveral dominicano maldito?
// Date: 2026-12-27
// The picture behind the title: seen from the ground through a fisheye, with Aguesto in the middle
// and everything pointing at him: the wings of the plane that brought them, the fire, the furrows and the cane.
// The still parts are baked by herramientas/inicio/; the sky, the fire and the sparks are worked out here, on a sheet of 640 by 360 dots.
'use strict';

const INICIO = (() => {
  const A = 640, B = 360, foto = n => { const i = new Image(); i.src = `arte/inicio-${n}.png`; return i; }, F = Object.fromEntries(['avion', 'hueco', 'loma', 'aguesto', 'masa', 'rudecindo', 'guru', 'cana-izq', 'cana-der'].map(n => [n, foto(n)]));
  const hoja = () => { const c = document.createElement('canvas'); c.width = A; c.height = B; return c; }, lienzo = hoja(), L = lienzo.getContext('2d'), fondo = hoja(), Q = fondo.getContext('2d'), llama = hoja(), M = llama.getContext('2d'), dentro = hoja(), D = dentro.getContext('2d');
  const tabla = c => { const d = c.createImageData(A, B); return [d, new Uint32Array(d.data.buffer)]; }, [datos, P] = tabla(Q), [datos1, P1] = tabla(M), [datos2, P2] = tabla(D);
  const color = s => { const n = parseInt(s.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }, FUEGO = ['#6a0f2a', '#d42a1c', '#ff8a1f', '#ffe07a'].map(color), CIELO = ['#0c0820', '#170f66', '#2417b4', '#3c35f2', '#8f9bff'].map(color), BRASA = ['#0c0820', '#6a0f2a', '#d42a1c', '#ff8a1f'].map(color);
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16), quieto = matchMedia('(prefers-reduced-motion: reduce)').matches, suave = k => 1 - (1 - k) ** 3;
  // A tile of noise that meets itself at the edges: the sky and the fire read it as it goes by
  const N = 256, ruido = new Float32Array(N * N); { const g = gen(11); let peso = 1, suma = 0; for (const c of [8, 16, 32, 64]) { const r = Array.from({ length: c * c }, g), k = c / N; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x * k, v = y * k, i = u | 0, j = v | 0, s = t => t * t * (3 - 2 * t), a = s(u - i), b = s(v - j), q = (m, n) => r[(n % c) * c + (m % c)]; ruido[y * N + x] += peso * ((q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b); } suma += peso; peso *= 0.55; } for (let i = 0; i < N * N; i++) ruido[i] /= suma; }

  // The lens, with the numbers of herramientas/inicio/comun.py: a dot of the sheet -> the flat scene -> X from the middle and height over the ground
  const CX = 320, CY = 138, RN = 320, KL = 0.46, SUELO = 252, QX = 0.0011, QH = 0.0009, plano = (x, y) => { const q = 1 + KL * ((x - CX) ** 2 + (y - CY) ** 2) / RN ** 2; return [CX + (x - CX) * q, CY + (y - CY) * q]; };
  const ve = (X, h) => { const b = h > 0 ? (-1 + Math.sqrt(1 + 4 * QH * h)) / (2 * QH) : h, dx = X / (1 + QX * Math.max(b, 0)), dy = SUELO - b - CY, r = Math.hypot(dx, dy) / RN; let q = r; for (let i = 0; i < 8; i++) q -= (q * (1 + KL * q * q) - r) / (1 + 3 * KL * q * q); const f = r > 1e-6 ? q / r : 1; return [CX + dx * f, CY + dy * f]; }; // and back
  const cal = new Float32Array(A * B), radio = new Uint8Array(A * B), giro = new Uint8Array(A * B), lej = new Float32Array(A * B), arde_ = new Float32Array(A * B), lado = new Uint8Array(A * B), alto = new Uint8Array(A * B);
  for (let y = 0; y < B; y++) for (let x = 0; x < A; x++) {
    const i = y * A + x, [a, b] = plano(x + 0.5, y + 0.5), dx = a - CX, dy = b - 96, r = Math.hypot(dx, dy), h = SUELO - b, X = dx * (1 + QX * Math.max(h, 0)), hh = h > 0 ? h * (1 + QH * h) : h;
    cal[i] = Math.exp(-((r / 250) ** 2)); lej[i] = Math.min(1, r / 430) ** 0.8; radio[i] = Math.log(r + 30) * 46; giro[i] = (Math.atan2(dy, dx) / (2 * Math.PI) + 1) * 3 * N; // three turns of the tile: long rays
    const al = 74 + 92 * clamp((Math.abs(X) - 150) / 260, 0, 1) - 20 * Math.exp(-((X / 90) ** 2)); arde_[i] = (hh + 26) / al; lado[i] = X * 0.8 + 1024; alto[i] = -hh * 0.75 + 1024; // the fire: low in the middle, higher towards the edges
  }
  const estrellas = Array.from({ length: 60 }, (_, i) => [(i * 211 + 37) % A, (i * 97) % 170, i % 3]);
  let t = 0, ultimo = -9, cuadro = -1, rayo = null, falta = 5, chispas = [];

  function arde() { // twelve times a second, dot by dot
    const s0 = Math.floor(t * 9), s1 = Math.floor(t * 58), s2 = Math.floor(t * 96), onda = 0.05 * Math.sin(t * 5.3) + 0.04 * Math.sin(t * 8.9);
    for (let y = 0; y < 285; y++) for (let x = 0; x < A; x++) {
      const i = y * A + x, b = BAY[(y & 3) * 4 + (x & 3)]; if (arde_[i] < -0.2) { P[i] = CIELO[0]; P1[i] = 0; continue; }
      const n1 = ruido[((radio[i] - s0) & 255) * N + giro[i]], n2 = ruido[((radio[i] * 2 - s0 * 3) & 255) * N + ((giro[i] * 3) & 255)], n = (n1 - 0.5) * 1.5 + (n2 - 0.5) * 0.7, c = cal[i]; // rays that run out from behind him
      P[i] = c * (1 + onda) + n > 0.60 ? BRASA[clamp(Math.floor(((c - 0.45) * 0.8 + n * 0.62) * 4 + b), 0, 3)] : CIELO[clamp(Math.floor((0.08 + 0.55 * lej[i] + n * 0.72) * 4 + b), 0, 4)];
      const u = arde_[i]; let f = 0;
      if (u < 1.25) { const o = ruido[((alto[i] + s1) & 255) * N + ((lado[i] + (ruido[((alto[i] * 2 + s1) & 255) * N + 90] * 26 | 0)) & 255)] * 0.62 + ruido[((alto[i] * 2 + s2) & 255) * N + ((lado[i] * 3) & 255)] * 0.38, v = o * 1.55 - u * 0.66 - 0.20 + (b - 0.5) * 0.07; if (v > 0.12) f = FUEGO[v > 0.58 ? 3 : v > 0.40 ? 2 : v > 0.24 ? 1 : 0]; }
      P1[i] = f;
    }
    for (let y = 0; y < 235; y++) for (let x = 0; x < A; x++) { const i = y * A + x, n = ruido[((y * 2 + s2) & 255) * N + ((x * 2) & 255)] + cal[i] * 0.16 + (BAY[(y & 3) * 4 + (x & 3)] - 0.5) * 0.08; P2[i] = FUEGO[n > 0.64 ? 3 : n > 0.50 ? 2 : 1]; }
    Q.putImageData(datos, 0, 0); M.putImageData(datos1, 0, 0); D.globalCompositeOperation = 'source-over'; D.putImageData(datos2, 0, 0); D.globalCompositeOperation = 'destination-in'; if (F.hueco.naturalWidth) D.drawImage(F.hueco, 0, 0); // only through the windows and the burns
  }
  function paso(dt) {
    if (tickN - ultimo > 3) { t = 0; rayo = null; falta = 4; chispas = []; cuadro = -1; } ultimo = tickN; t += dt; // back at the title: it starts again
    while (chispas.length < 110) { const X = (vr() < 0.5 ? -1 : 1) * (40 + vr() * 520); chispas.push({ X, h: t < 0.1 ? vr() * 380 : -10 + vr() * 30, vx: -Math.sign(X) * (4 + vr() * 34), vh: 40 + vr() * 95, t: 0, vida: 1.6 + vr() * 3.2, f: vr() * 6, cola: vr() < 0.35 ? 0.05 + vr() * 0.09 : 0 }); } // they rise and lean in
    for (const c of chispas) { c.t += dt; c.X += (c.vx + Math.sin(c.t * 3 + c.f) * 18) * dt; c.h += c.vh * dt; } chispas = chispas.filter(c => c.t < c.vida && c.h < 470);
    if (rayo && (rayo.t += dt) > 0.32) rayo = null; if (!quieto && (falta -= dt) <= 0) { falta = 7 + vr() * 7; let x = vr() < 0.5 ? 40 + vr() * 130 : 470 + vr() * 130, y = 0; const p = [[x, 0]]; while (y < 170) { y += 9 + vr() * 14; x += (vr() - 0.5) * 30 + (CX - x) * 0.05; p.push([x, y]); } rayo = { t: 0, p }; }
  }
  const linea = (p, c, an) => { L.fillStyle = c; for (let i = 1; i < p.length; i++) { const [a, b] = p[i - 1], [d, e] = p[i], n = Math.max(1, Math.ceil(Math.hypot(d - a, e - b))); for (let k = 0; k < n; k++) L.fillRect(Math.round(a + (d - a) * k / n), Math.round(b + (e - b) * k / n), an, an); } };
  const TROPA = { aguesto: [226, 24, 204, 243], masa: [118, 48, 121, 208], rudecindo: [406, 52, 122, 194], guru: [53, 48, 72, 174] }; // on the sheet: left, top, width, height. Eight frames of wind each
  function dibujar() {
    const n = Math.floor(t * 12); if (n !== cuadro) { cuadro = n; arde(); }
    const llega = quieto ? 0 : 1 - suave(clamp(t / 1.5, 0, 1)), m = quieto ? 0 : clamp(mouse.x / W, 0, 1) - 0.5, d = k => -Math.round(m * k), pon = (i, x, y) => i.naturalWidth && L.drawImage(i, x, y);
    const quien = (id, j, x, y) => { const i = F[id], [a, b, w, h] = TROPA[id]; if (i.naturalWidth) L.drawImage(i, (quieto ? 0 : Math.floor(t * 9 + j * 3) % 8) * w, 0, w, h, Math.round(a + x), Math.round(b + y), w, h); };
    L.imageSmoothingEnabled = false; L.drawImage(fondo, 0, 0); L.fillStyle = '#d8e0ff'; for (const [x, y, k] of estrellas) if (P[y * A + x] === CIELO[1] && (k || Math.sin(t * 3 + x) > 0)) L.fillRect(x, y, 1, 1);
    if (rayo && rayo.t < 0.2) { L.globalAlpha = 0.3 * (1 - rayo.t / 0.2); L.fillStyle = '#8f9bff'; L.fillRect(0, 0, A, B); L.globalAlpha = 1; linea(rayo.p, '#8f9bff', 3); linea(rayo.p, '#fff8ea', 1); }
    const ay = Math.round(-24 * llega); L.drawImage(dentro, d(4), ay); pon(F.avion, d(4), ay); L.drawImage(llama, d(6), 0);
    quien('guru', 0, d(7) - 110 * llega, (quieto ? 0 : Math.sin(t * 1.7) * 3) - 2); quien('masa', 1, d(8) - 70 * llega, 0); quien('rudecindo', 3, d(8) + 70 * llega, 0);
    { const x = d(9); if (x > 0) L.drawImage(F.loma, 0, 0, 1, B, 0, 0, x, B); if (x < 0) L.drawImage(F.loma, A - 1, 0, 1, B, A + x, 0, -x, B); pon(F.loma, x, 0); }
    L.save(); L.beginPath(); L.rect(0, 0, A, 285); L.clip(); quien('aguesto', 2, d(12), 60 * llega); L.restore();
    for (const c of chispas) { const v = c.t / c.vida, [x, y] = ve(c.X, c.h), g = v < 0.4 && c.f > 3 ? 2 : 1; L.fillStyle = v < 0.25 ? '#ffe07a' : v < 0.6 ? '#ff8a1f' : '#d42a1c'; L.fillRect(Math.round(x), Math.round(y), g, g); if (c.cola) { const [a, b] = ve(c.X - c.vx * c.cola, c.h - c.vh * c.cola), k = Math.ceil(Math.hypot(a - x, b - y)); for (let j = 1; j < k; j++) L.fillRect(Math.round(x + (a - x) * j / k), Math.round(y + (b - y) * j / k), 1, 1); } } // some leave a scratch
    const va = quieto ? 0 : Math.round(Math.sin(t * 1.1) * 1.6); pon(F['cana-izq'], d(20) - 12 - Math.round(90 * llega) + va, 0); pon(F['cana-der'], d(20) + 12 + Math.round(90 * llega) + va, 0);
    if (t < 0.5) { L.globalAlpha = 1 - t / 0.5; L.fillStyle = '#0c0820'; L.fillRect(0, 0, A, B); L.globalAlpha = 1; }
    ctx.imageSmoothingEnabled = false; ctx.drawImage(lienzo, 0, 0, W, H); return suave(clamp((t - 0.7) / 0.6, 0, 1)); // how far the letters have come in
  }
  return { paso, dibujar };
})();
