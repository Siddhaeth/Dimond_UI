/* script.js
   Draws three rotating "diamond" shapes on a single canvas.
   Each diamond has a different size, color, position, and spin speed.
*/

function scrollToSection(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth' });
}

/* Canvas setup */
const canvas = document.getElementById('diamondCanvas');
const ctx = canvas.getContext('2d');

function fitCanvas() {
  // make canvas high-DPI friendly
  const rect = canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(rect.width * dpr);
  canvas.height = Math.round(rect.height * dpr);
  canvas.style.width = rect.width + 'px';
  canvas.style.height = rect.height + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

/* Diamond objects configuration */
const diamonds = [
  {
    // Large gold (center)
    xRatio: 0.5, yRatio: 0.48, size: 120, color: 'rgba(212,175,55,1)',
    speed: 0.008, angle: 0, tilt: -0.12
  },
  {
    // Medium icy blue (left-top)
    xRatio: 0.25, yRatio: 0.38, size: 80, color: 'rgba(166,230,255,1)',
    speed: -0.012, angle: 0, tilt: 0.08
  },
  {
    // Small silver (right-bottom)
    xRatio: 0.75, yRatio: 0.62, size: 60, color: 'rgba(255,255,255,1)',
    speed: 0.018, angle: 0, tilt: -0.04
  }
];

/* Utility: draw a faceted "diamond" polygon centered at 0,0.
   We'll simulate facets by drawing two polygon layers with gradient fills and strokes.
*/
function drawFacetedDiamond(cx, cy, size, rot, col) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);

  // Coordinates (relative) for a simple diamond shape (vertical)
  const top = {x: 0, y: -size};
  const right = {x: size * 0.7, y: 0};
  const bottom = {x: 0, y: size};
  const left = {x: -size * 0.7, y: 0};

  // Outer facet (stroke + subtle fill)
  const outer = [top, right, bottom, left];

  // inner facets (to create a faceted look) - small polygon near center
  const inner = [
    {x: 0, y: -size * 0.28},
    {x: size * 0.36, y: 0},
    {x: 0, y: size * 0.28},
    {x: -size * 0.36, y: 0}
  ];

  // Create gradient for outer
  const g = ctx.createLinearGradient(-size, -size, size, size);
  // make gradient vary with given color
  if (col.includes('212')) { // gold
    g.addColorStop(0, 'rgba(255,245,200,0.06)');
    g.addColorStop(0.5, 'rgba(255,230,150,0.18)');
    g.addColorStop(1, 'rgba(210,160,40,0.06)');
  } else if (col.includes('166')) { // ice
    g.addColorStop(0, 'rgba(200,240,255,0.06)');
    g.addColorStop(0.5, 'rgba(150,220,255,0.16)');
    g.addColorStop(1, 'rgba(120,190,240,0.04)');
  } else { // silver
    g.addColorStop(0, 'rgba(255,255,255,0.06)');
    g.addColorStop(0.5, 'rgba(230,235,240,0.12)');
    g.addColorStop(1, 'rgba(200,210,220,0.03)');
  }

  // Outer fill
  ctx.beginPath();
  outer.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.closePath();
  ctx.fillStyle = g;
  ctx.fill();

  // Outer stroke + glow
  ctx.lineWidth = Math.max(1, size * 0.02);
  ctx.strokeStyle = col;
  ctx.shadowColor = col;
  ctx.shadowBlur = Math.min(30, size * 0.35);
  ctx.stroke();

  // Inner facets - use a subtle brighter gradient
  const gi = ctx.createLinearGradient(-size * 0.2, 0, size * 0.2, 0);
  gi.addColorStop(0, 'rgba(255,255,255,0.65)');
  gi.addColorStop(1, 'rgba(255,255,255,0.12)');

  ctx.beginPath();
  inner.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.closePath();
  ctx.fillStyle = gi;
  ctx.globalAlpha = 0.95;
  ctx.fill();

  // small highlight lines to simulate facets
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = Math.max(0.8, size * 0.008);

  ctx.beginPath();
  ctx.moveTo(0, -size * 0.28); ctx.lineTo(size * 0.22, 0);
  ctx.moveTo(0, size * 0.28); ctx.lineTo(-size * 0.22, 0);
  ctx.stroke();

  ctx.restore();
}

/* Animation loop */
function render() {
  // clear with subtle transparent black to keep crisp
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // compute pixel-correct center offsets (canvas may be high-dpi scaled)
  const cw = canvas.width / (window.devicePixelRatio || 1);
  const ch = canvas.height / (window.devicePixelRatio || 1);

  // draw decorative soft glow behind diamonds
  diamonds.forEach((d, i) => {
    const cx = d.xRatio * cw;
    const cy = d.yRatio * ch;
    const radial = ctx.createRadialGradient(cx, cy, 0, cx, cy, d.size * 2.6);
    if (i === 0) {
      radial.addColorStop(0, 'rgba(212,175,55,0.08)');
      radial.addColorStop(1, 'rgba(0,0,0,0)');
    } else if (i === 1) {
      radial.addColorStop(0, 'rgba(166,230,255,0.06)');
      radial.addColorStop(1, 'rgba(0,0,0,0)');
    } else {
      radial.addColorStop(0, 'rgba(255,255,255,0.05)');
      radial.addColorStop(1, 'rgba(0,0,0,0)');
    }
    ctx.fillStyle = radial;
    ctx.beginPath();
    ctx.arc(cx, cy, d.size * 2.6, 0, Math.PI * 2);
    ctx.fill();
  });

  // draw each diamond (order back-to-front by size for depth)
  const order = [...diamonds].sort((a, b) => a.size - b.size);
  order.forEach(d => {
    const cx = d.xRatio * cw;
    const cy = d.yRatio * ch;

    // subtle tilt applied to rotation to give a 3D effect
    const rot = d.angle + d.tilt;

    drawFacetedDiamond(cx, cy, d.size, rot, d.color);

    // advance angle
    d.angle += d.speed;
  });

  requestAnimationFrame(render);
}

/* Start animation */
render();
