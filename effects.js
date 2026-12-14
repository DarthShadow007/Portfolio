// Glowing trail when dragging, sparks when pressing on empty space.
(() => {
  const c = document.createElement("canvas"), g = c.getContext("2d");
  c.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:2";
  c.setAttribute("aria-hidden", "true");
  document.body.append(c);
  const resize = () => { c.width = innerWidth; c.height = innerHeight; };
  addEventListener("resize", resize);
  resize();
  let dots = [], last = null;
  const dot = (x, y, vx, vy, from) => dots.push({ x, y, vx, vy, from, life: 1 });
  addEventListener("pointerdown", e => {
    if (e.target.closest("a,button,input,textarea,.card,header")) return;
    last = [e.clientX, e.clientY];
    for (let i = 0; i < 18; i++) { const a = i / 18 * 6.28; dot(e.clientX, e.clientY, Math.cos(a) * 3, Math.sin(a) * 3); }
  });
  addEventListener("pointermove", e => {
    if (!last) return;
    dot(e.clientX, e.clientY, 0, 0, last);
    last = [e.clientX, e.clientY];
  });
  ["pointerup", "pointercancel"].forEach(t => addEventListener(t, () => last = null));
  (function draw() {
    g.clearRect(0, 0, c.width, c.height);
    dots = dots.filter(d => (d.life -= 0.018) > 0);
    g.lineCap = "round";
    g.shadowBlur = 14;
    for (const d of dots) {
      d.x += d.vx; d.y += d.vy;
      g.globalAlpha = d.life;
      g.strokeStyle = g.fillStyle = g.shadowColor = d.from ? "#5fd4c4" : "#ffc857";
      g.beginPath();
      if (d.from) { g.lineWidth = 6 * d.life; g.moveTo(...d.from); g.lineTo(d.x, d.y); g.stroke(); }
      else { g.arc(d.x, d.y, 3 * d.life, 0, 6.28); g.fill(); }
    }
    requestAnimationFrame(draw);
  })();
})();
