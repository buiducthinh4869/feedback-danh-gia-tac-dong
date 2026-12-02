// Cánh hoa anh đào rơi nhẹ
(function () {
  const canvas = document.getElementById('petals');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const colors = ['#F9C6D3', '#FBD9E2', '#F4A9BE', '#FFFFFF', '#FDE7EE'];
  let W, H, petals = [];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  function make(initial) {
    return {
      x: Math.random() * W,
      y: initial ? Math.random() * H : -20 - Math.random() * 60,
      s: 5 + Math.random() * 7,
      vy: 0.35 + Math.random() * 0.6,
      vx: -0.2 + Math.random() * 0.5,
      rot: Math.random() * Math.PI * 2,
      vr: -0.02 + Math.random() * 0.04,
      sway: Math.random() * Math.PI * 2,
      a: 0.55 + Math.random() * 0.4,
      c: colors[Math.floor(Math.random() * colors.length)]
    };
  }
  const N = Math.min(45, Math.round(W / 30));
  for (let i = 0; i < N; i++) petals.push(make(true));

  function drawPetal(p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.globalAlpha = p.a;
    ctx.fillStyle = p.c;
    ctx.beginPath();
    ctx.moveTo(0, -p.s);
    ctx.bezierCurveTo(p.s * 0.9, -p.s * 0.6, p.s * 0.7, p.s * 0.7, 0, p.s);
    ctx.bezierCurveTo(-p.s * 0.7, p.s * 0.7, -p.s * 0.9, -p.s * 0.6, 0, -p.s);
    ctx.fill();
    ctx.strokeStyle = 'rgba(230,140,165,0.35)';
    ctx.lineWidth = 0.8;
    ctx.stroke();
    ctx.restore();
  }

  function tick() {
    ctx.clearRect(0, 0, W, H);
    for (const p of petals) {
      p.sway += 0.015;
      p.x += p.vx + Math.sin(p.sway) * 0.4;
      p.y += p.vy;
      p.rot += p.vr;
      if (p.y > H + 20 || p.x < -30 || p.x > W + 30) Object.assign(p, make(false));
      drawPetal(p);
    }
    if (!reduce) requestAnimationFrame(tick);
  }
  tick();
})();
