// Живой фон как в её ролике HeyGen (05.12): сетка точек, яркость точек плывёт мягкой волной.
// Свечения (лайм, голубое, фиолетовое) заданы в CSS у #stage. Точки рисуются в <canvas id="bg"> под слайдами.
(() => {
  const c = document.getElementById('bg'); if (!c) return;
  const g = c.getContext('2d');
  let W = 0, H = 0, step = 0, r = 0;
  function size() {
    const dpr = Math.min(2, devicePixelRatio || 1), b = c.getBoundingClientRect();
    W = c.width = Math.round(b.width * dpr); H = c.height = Math.round(b.height * dpr);
    step = W / 96; r = Math.max(.8, step * .085);          // 96 столбцов точек, как 15 px на экране 1440
  }
  const P = new Uint8Array(512);
  { const p = [...Array(256).keys()]; for (let i = 255; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [p[i], p[j]] = [p[j], p[i]] } for (let i = 0; i < 512; i++) P[i] = p[i & 255] }
  const sm = t => t * t * (3 - 2 * t);
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), u = sm(x - xi), v = sm(y - yi);
    const h = (i, j) => P[(P[(xi + i) & 255] + yi + j) & 255] / 255;
    return (h(0, 0) * (1 - u) + h(1, 0) * u) * (1 - v) + (h(0, 1) * (1 - u) + h(1, 1) * u) * v;
  }
  let last = 0;
  function draw(t) {
    requestAnimationFrame(draw);
    if (t - last < 33) return; last = t;
    const s = t / 1000, cols = Math.ceil(W / step), rows = Math.ceil(H / step);
    g.clearRect(0, 0, W, H); g.fillStyle = '#fff';
    for (let j = 0; j < rows; j++) {
      const y = (j + .5) * step, vy = (y / H - .5) * 2;
      for (let i = 0; i < cols; i++) {
        const x = (i + .5) * step, vx = (x / W - .5) * 2;
        const n = vn(i / 15 + s * .07, j / 15 + s * .04) * .65 + vn(i / 6 - s * .05, j / 6 + s * .05) * .35;
        const vig = Math.max(0, 1 - .4 * (vx * vx + vy * vy));
        g.globalAlpha = (.03 + .1 * n * n) * vig;
        g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill();
      }
    }
  }
  addEventListener('resize', size); size(); requestAnimationFrame(draw);
})();
