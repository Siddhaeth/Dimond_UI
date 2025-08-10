

function scrollToSection(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth' });
}


const canvas = document.getElementById('diamondCanvas');
const ctx = canvas.getContext('2d');

function fitCanvas() {
  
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

const diamonds = [
  {
    
    xRatio: 0.5, yRatio: 0.48, size: 120, color: 'rgba(212,175,55,1)',
    speed: 0.008, angle: 0, tilt: -0.12
  },
  {
    
    xRatio: 0.25, yRatio: 0.38, size: 80, color: 'rgba(166,230,255,1)',
    speed: -0.012, angle: 0, tilt: 0.08
  },
  {
    
    xRatio: 0.75, yRatio: 0.62, size: 60, color: 'rgba(255,255,255,1)',
    speed: 0.018, angle: 0, tilt: -0.04
  }
];


function drawFacetedDiamond(cx, cy, size, rot, col) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);

 
  const top = {x: 0, y: -size};
  const right = {x: size * 0.7, y: 0};
  const bottom = {x: 0, y: size};
  const left = {x: -size * 0.7, y: 0};

  
  const outer = [top, right, bottom, left];

  
  const inner = [
    {x: 0, y: -size * 0.28},
    {x: size * 0.36, y: 0},
    {x: 0, y: size * 0.28},
    {x: -size * 0.36, y: 0}
  ];

 
  const g = ctx.createLinearGradient(-size, -size, size, size);
  
  if (col.includes('212')) { 
    g.addColorStop(0, 'rgba(255,245,200,0.06)');
    g.addColorStop(0.5, 'rgba(255,230,150,0.18)');
    g.addColorStop(1, 'rgba(210,160,40,0.06)');
  } else if (col.includes('166')) {
    g.addColorStop(0, 'rgba(200,240,255,0.06)');
    g.addColorStop(0.5, 'rgba(150,220,255,0.16)');
    g.addColorStop(1, 'rgba(120,190,240,0.04)');
  } else { 
    g.addColorStop(0, 'rgba(255,255,255,0.06)');
    g.addColorStop(0.5, 'rgba(230,235,240,0.12)');
    g.addColorStop(1, 'rgba(200,210,220,0.03)');
  }

  
  ctx.beginPath();
  outer.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.closePath();
  ctx.fillStyle = g;
  ctx.fill();


  ctx.lineWidth = Math.max(1, size * 0.02);
  ctx.strokeStyle = col;
  ctx.shadowColor = col;
  ctx.shadowBlur = Math.min(30, size * 0.35);
  ctx.stroke();

  
  const gi = ctx.createLinearGradient(-size * 0.2, 0, size * 0.2, 0);
  gi.addColorStop(0, 'rgba(255,255,255,0.65)');
  gi.addColorStop(1, 'rgba(255,255,255,0.12)');

  ctx.beginPath();
  inner.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.closePath();
  ctx.fillStyle = gi;
  ctx.globalAlpha = 0.95;
  ctx.fill();

  
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = Math.max(0.8, size * 0.008);

  ctx.beginPath();
  ctx.moveTo(0, -size * 0.28); ctx.lineTo(size * 0.22, 0);
  ctx.moveTo(0, size * 0.28); ctx.lineTo(-size * 0.22, 0);
  ctx.stroke();

  ctx.restore();
}


function render() {
  
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  
  const cw = canvas.width / (window.devicePixelRatio || 1);
  const ch = canvas.height / (window.devicePixelRatio || 1);

  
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

 
  const order = [...diamonds].sort((a, b) => a.size - b.size);
  order.forEach(d => {
    const cx = d.xRatio * cw;
    const cy = d.yRatio * ch;

  
    const rot = d.angle + d.tilt;

    drawFacetedDiamond(cx, cy, d.size, rot, d.color);

    
    d.angle += d.speed;
  });

  requestAnimationFrame(render);
}


render();

