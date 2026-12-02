// 1. Theme toggle
const root = document.documentElement;
document.getElementById('theme').addEventListener('click', () => {
  const dark = getComputedStyle(root).colorScheme.includes('dark');
  root.setAttribute('data-theme', dark ? 'light' : 'dark');
  setTimeout(readColor, 30);
});

// 2. Star field that moves away from the cursor
const c = document.getElementById('field'), x = c.getContext('2d');
const dpr = Math.min(devicePixelRatio || 1, 2);
let W, H, stars = [], m = { x: -999, y: -999 }, rgb = '12,12,14';
function readColor() {
  rgb = getComputedStyle(root).colorScheme.includes('dark') ? '236,236,240' : '12,12,14';
}
function build() {
  const r = c.getBoundingClientRect();
  W = r.width; H = r.height;
  c.width = W * dpr; c.height = H * dpr;
  x.setTransform(dpr, 0, 0, dpr, 0, 0);
  readColor();
  stars = Array.from({ length: Math.round(W * H / 5000) }, () => {
    const px = Math.random() * W, py = Math.random() * H;
    return { ox: px, oy: py, x: px, y: py, vx: 0, vy: 0, a: .15 + Math.random() * .5, r: .6 + Math.random() * 1.4 };
  });
}
function frame() {
  x.clearRect(0, 0, W, H);
  for (const p of stars) {
    const dx = m.x - p.x, dy = m.y - p.y, d = dx * dx + dy * dy;
    if (d < 16000) { const l = Math.sqrt(d) || 1, f = (1 - d / 16000) * 2.4; p.vx -= dx / l * f; p.vy -= dy / l * f; }
    p.vx += (p.ox - p.x) * .03; p.vy += (p.oy - p.y) * .03;
    p.vx *= .86; p.vy *= .86; p.x += p.vx; p.y += p.vy;
    x.fillStyle = `rgba(${rgb},${p.a})`;
    x.fillRect(p.x, p.y, p.r, p.r);
  }
  requestAnimationFrame(frame);
}
c.parentNode.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); m.x = e.clientX - r.left; m.y = e.clientY - r.top; });
c.parentNode.addEventListener('pointerleave', () => { m.x = m.y = -999; });
addEventListener('resize', build);
build();
if (matchMedia('(prefers-reduced-motion:reduce)').matches) {
  stars.forEach(p => { x.fillStyle = `rgba(${rgb},${p.a})`; x.fillRect(p.x, p.y, p.r, p.r); });
} else frame();

// 3. Pull your public GitHub repos automatically
const USER = 'princepawar068-alt';
fetch(`https://api.github.com/users/${USER}/repos?sort=updated&per_page=12`)
  .then(r => r.ok ? r.json() : [])
  .then(repos => {
    const box = document.getElementById('repos');
    repos.filter(r => !r.fork && r.name !== 'ChaltiBus').forEach(r => {
      const a = document.createElement('a');
      a.className = 'row'; a.href = r.html_url; a.target = '_blank'; a.rel = 'noopener';
      a.innerHTML = '<h3></h3><p></p><span class="tag">GitHub</span>';
      a.querySelector('h3').textContent = r.name;
      a.querySelector('p').textContent = r.description || 'Source code on GitHub.';
      box.appendChild(a);
    });
  })
  .catch(() => {});
