// ═══ V3 CAVE ENTRANCE LOGIC ═══
(function () {
  const sd = document.getElementById('sd'), si = document.getElementById('si'), cv = document.getElementById('cave-canvas'), ctx = cv.getContext('2d');
  const intro = document.getElementById('cave-intro'), hint = document.getElementById('cave-hint'), chbox = document.getElementById('chbox');
    const chs = [document.getElementById('ch0'), document.getElementById('ch1'), document.getElementById('ch2'), document.getElementById('ch3')];
    const tfill = document.getElementById('tfill'), fin = document.getElementById('cave-final'), cur = document.getElementById('cave-cursor');
    const entrance = document.getElementById('cave-entrance'), mainSite = document.getElementById('main-site');
    let W, H; function resize() { W = cv.width = window.innerWidth; H = cv.height = window.innerHeight } resize(); window.addEventListener('resize', resize);

    // Procedural fire canvas
    const embers = []; for (let i = 0; i < 60; i++)embers.push({ x: Math.random() * W, y: Math.random() * H, s: Math.random() * 3 + .5, sp: Math.random() * 1.5 + .3, a: Math.random(), d: Math.random() * 2 - 1, h: Math.random() * 30 + 10 });
    function drawFire() {
      ctx.clearRect(0, 0, W, H);
      for (let e of embers) {
        e.y -= e.sp; e.x += e.d * .3; e.a = Math.max(0, e.a - .002);
        if (e.y < -10 || e.a <= 0) { e.y = H + 10; e.x = Math.random() * W; e.a = Math.random() * .8 + .2; e.d = Math.random() * 2 - 1 }
        ctx.beginPath(); ctx.arc(e.x, e.y, e.s, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${e.h},100%,${50 + e.s * 10}%,${e.a})`; ctx.fill();
        ctx.shadowBlur = e.s * 4; ctx.shadowColor = `hsla(${e.h},100%,60%,${e.a * .5})`;
      }
      // Glow at bottom
      const g = ctx.createRadialGradient(W / 2, H, 0, W / 2, H, H * .6);
      g.addColorStop(0, 'rgba(255,80,0,.04)'); g.addColorStop(1, 'transparent');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
    let fireRAF; function fireLoop() { drawFire(); fireRAF = requestAnimationFrame(fireLoop) } fireLoop();

    // Custom cursor
    document.addEventListener('mousemove', e => {
      if (cur) { cur.style.left = e.clientX + 'px'; cur.style.top = e.clientY + 'px' }
    });

    // Scroll handler
    sd.addEventListener('scroll', function () {
      const st = sd.scrollTop, sh = si.offsetHeight - window.innerHeight, p = Math.min(st / sh, 1);
      // Torch fill
      if (tfill) tfill.style.height = (p * 100) + '%';
      // Background parallax
      const bg = document.getElementById('cave-rock-bg');
      if (bg) bg.style.transform = `scale(${1 + p * 0.2}) translateY(${p * 400}px)`;
      // Intro fade (0-8%)
      if (intro) intro.style.opacity = p < .08 ? 1 - p / .08 : 0;
      if (hint) hint.style.opacity = p < .06 ? 1 - p / .06 : 0;
      // Chapter transitions
      const ranges = [[.08, .26], [.28, .46], [.48, .66], [.68, .86]];
      chs.forEach((c, i) => {
        if (!c) return;
        const [s, e] = ranges[i], mid = (s + e) / 2, half = (e - s) / 2;
        const d = Math.abs(p - mid) / half, o = Math.max(0, 1 - d * 0.95);
        c.style.opacity = o; c.classList.toggle('on', o > .2);
      });
      // Final screen (85%+)
      if (fin) {
        if (p > .85) { fin.classList.add('on'); fin.style.opacity = Math.min((p - .85) / .12, 1) }
        else { fin.classList.remove('on'); fin.style.opacity = 0 }
      }
    });

  // Enter site transition
  document.getElementById('enter-site').addEventListener('click', function () {
    entrance.classList.add('done');
    cancelAnimationFrame(fireRAF);
    document.body.classList.remove('cave-mode');
    document.body.classList.add('site-mode');
    mainSite.classList.add('active');
    document.body.style.overflow = '';
    window.scrollTo(0, 0);
  });
})();

// ═══ MAIN SITE SCRIPTS ═══

// Ember particles
function createEmbers() { const c = document.getElementById('particles'); if (!c) return; for (let i = 0; i < 30; i++) { const e = document.createElement('div'); e.classList.add('ember'); const s = Math.random() * 4 + 1, x = Math.random() * 100, d = Math.random() * 6 + 4, dl = Math.random() * 8, dr = (Math.random() - .5) * 120; e.style.cssText = `width:${s}px;height:${s}px;left:${x}%;bottom:${Math.random() * 20}%;animation-duration:${d}s;animation-delay:${dl}s;--drift:${dr}px;background:hsl(${Math.random() * 30 + 10},100%,${Math.random() * 30 + 50}%)`; c.appendChild(e) } }
createEmbers();

// Scroll reveal
const reveals = document.querySelectorAll('.reveal');
const tItems = document.querySelectorAll('.timeline-item');
const rObs = new IntersectionObserver(e => { e.forEach(en => { if (en.isIntersecting) en.target.classList.add('visible') }) }, { threshold: .1 });
reveals.forEach(el => rObs.observe(el));
const tObs = new IntersectionObserver(e => { e.forEach(en => { if (en.isIntersecting) en.target.classList.add('visible') }) }, { threshold: .2 });
tItems.forEach(el => tObs.observe(el));
tItems.forEach((item, i) => { item.style.transitionDelay = `${i * .1}s` });

// Nav scroll
window.addEventListener('scroll', () => { const n = document.querySelector('nav'); if (window.scrollY > 80) { n.style.background = 'rgba(0,0,0,.92)'; n.style.backdropFilter = 'blur(8px)'; n.style.borderBottom = '1px solid rgba(150,30,0,.2)' } else { n.style.background = 'linear-gradient(to bottom,rgba(0,0,0,.85) 0%,transparent 100%)'; n.style.backdropFilter = 'blur(2px)'; n.style.borderBottom = 'none' } });

// Form
function handleSubmit(e) { e.preventDefault(); const b = e.target.querySelector('button'); b.textContent = '🔥 Registered! The fire is lit.'; b.style.background = '#660000'; b.style.cursor = 'default'; b.disabled = true }
