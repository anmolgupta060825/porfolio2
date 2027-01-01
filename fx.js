/* Motion layer: particles, scroll reveal, tilt, draggable orb, mobile menu. */
document.addEventListener('DOMContentLoaded', () => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const make = (tag, props) => Object.assign(document.createElement(tag), props);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* background: glow blobs and a particle network that follows the pointer */
  [['#38bdf8','-10%','-10%','20vw','15vh'], ['#c026d3','65%','35%','-18vw','-12vh'], ['#22c55e','10%','70%','22vw','-18vh']]
    .forEach(([c, l, t, x, y]) => {
      const b = make('div', { className: 'fx-blob' });
      b.style.cssText = `left:${l};top:${t};--c:${c};--x:${x};--y:${y}`;
      document.body.append(b);
    });

  if (!calm) {
    const cv = make('canvas', { id: 'fx-net' });
    document.body.prepend(cv);
    const g = cv.getContext('2d');
    let w, h, dots = [], mouse = { x: -999, y: -999 };
    const size = () => {
      const r = devicePixelRatio || 1;
      w = innerWidth; h = innerHeight;
      cv.width = w * r; cv.height = h * r; g.setTransform(r, 0, 0, r, 0, 0);
      dots = Array.from({ length: Math.min(90, (w * h) / 14000 | 0) }, () => ({
        x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - .5) * .5, vy: (Math.random() - .5) * .5 }));
    };
    const line = (a, b, max) => {
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d > max) return;
      g.strokeStyle = `rgba(99,179,248,${(1 - d / max) * .35})`;
      g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
    };
    const draw = () => {
      g.clearRect(0, 0, w, h);
      g.fillStyle = 'rgba(148,197,255,.6)';
      dots.forEach((p, i) => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
        g.fillRect(p.x, p.y, 2, 2);
        for (let j = i + 1; j < dots.length; j++) line(p, dots[j], 110);
        line(p, mouse, 170);
      });
      requestAnimationFrame(draw);
    };
    addEventListener('resize', size);
    addEventListener('pointermove', e => mouse = { x: e.clientX, y: e.clientY });
    size(); draw();
  }

  /* scroll progress, back-to-top, active nav link */
  const bar = make('div', { id: 'fx-progress' });
  const top = make('button', { id: 'fx-top', textContent: '↑', ariaLabel: 'Back to top' });
  document.body.append(bar, top);
  top.onclick = () => scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
  const links = $$('.nav-links a');
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    top.classList.toggle('fx-show', scrollY > 500);
    let current;
    links.forEach(a => {
      const s = $(a.getAttribute('href'));
      if (s && s.getBoundingClientRect().top < innerHeight * .4) current = a;
    });
    links.forEach(a => a.classList.toggle('fx-active', a === current));
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* mobile menu */
  const nav = $('.nav-links');
  if (nav) {
    const btn = make('button', { id: 'fx-menu', textContent: '☰', ariaLabel: 'Menu' });
    btn.setAttribute('aria-expanded', 'false');
    nav.before(btn);
    $('header').classList.add('fx-has-menu');
    const set = open => { nav.classList.toggle('fx-open', open); btn.setAttribute('aria-expanded', open); btn.textContent = open ? '✕' : '☰'; };
    btn.onclick = () => set(!nav.classList.contains('fx-open'));
    nav.addEventListener('click', e => { if (e.target.tagName === 'A') set(false); });
  }

  /* moving skills strip under the hero */
  const hero = $('.hero');
  if (hero) {
    const words = ['Java', 'Python', 'C', 'C++', 'SQL', 'DSA', 'HTML', 'CSS', 'JavaScript', 'AI', 'Prompt Engineering', 'Web Development'];
    const set = words.map(t => `<span>${t}</span>`).join('');
    const m = make('div', { className: 'fx-marquee', innerHTML: `<div>${set}${set}</div>` });
    m.setAttribute('aria-hidden', 'true');
    hero.after(m);
  }

  /* draggable AG orb with orbiting tags; springs back on release */
  const wrap = $('.circle-wrapper');
  if (wrap) {
    const orb = make('div', { className: 'fx-orb' });
    orb.append(...wrap.children);
    const tags = ['Java', 'Python', 'AI', 'SQL', 'DSA', 'Web'];
    orb.append(make('div', { className: 'fx-orbit', innerHTML:
      tags.map((t, i) => `<span style="--a:${i * 360 / tags.length}deg"><b>${t}</b></span>`).join('') }));
    wrap.append(orb);
    let start;
    orb.onpointerdown = e => { start = [e.clientX, e.clientY]; orb.setPointerCapture(e.pointerId); orb.classList.add('fx-drag'); };
    orb.onpointermove = e => { if (start) orb.style.translate = `${e.clientX - start[0]}px ${e.clientY - start[1]}px`; };
    orb.onpointerup = orb.onpointercancel = () => { start = null; orb.style.translate = '0px 0px'; orb.classList.remove('fx-drag'); };
  }

  if (calm || !('IntersectionObserver' in window)) return;

  const once = (els, fn, opts) => {
    const io = new IntersectionObserver(list => list.forEach(e => {
      if (e.isIntersecting) { io.unobserve(e.target); fn(e.target); }
    }), opts);
    els.forEach(el => io.observe(el));
  };

  /* reveal on scroll */
  const items = $$('.section-title, .section-header, .edu-card, .card, .skill-card, .social-card, .project-card, .cert-card, .internship-card, .profile-img')
    .filter(el => !el.parentElement.closest('details, .section-header'));
  items.forEach(el => {
    el.classList.add('fx-reveal');
    el.style.transitionDelay = `${([...el.parentElement.children].indexOf(el) % 3) * 90}ms`;
  });
  once(items, el => {
    el.classList.add('fx-in');
    setTimeout(() => { el.classList.remove('fx-reveal', 'fx-in'); el.style.transitionDelay = ''; }, 1100);
  }, { threshold: .05 });

  /* skill bars fill up */
  const fills = $$('.progress-fill');
  fills.forEach(f => { f.dataset.w = f.style.width; f.style.width = '0'; });
  once(fills.map(f => f.parentElement), t => { const f = t.firstElementChild; f.style.width = f.dataset.w; });

  /* stats count up */
  once($$('.stat-item h4'), el => {
    const end = parseInt(el.textContent, 10), suffix = el.textContent.replace(/\d+/, ''), t0 = performance.now();
    if (!end) return;
    const step = t => {
      const k = Math.max(0, Math.min(1, (t - t0) / 1400));
      el.textContent = Math.round(end * (1 - (1 - k) ** 3)) + suffix;
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });

  /* 3D tilt and cursor glow (mouse only) */
  if (matchMedia('(hover: hover)').matches) {
    $$('.card, .skill-card, .social-card, .project-card:not(details), .cert-card').forEach(el => {
      el.classList.add('fx-glow');
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        el.style.setProperty('--mx', x * 100 + '%');
        el.style.setProperty('--my', y * 100 + '%');
        el.style.transform = `perspective(800px) rotateX(${(.5 - y) * 7}deg) rotateY(${(x - .5) * 7}deg) translateY(-5px)`;
      });
      el.addEventListener('pointerleave', () => el.style.transform = '');
    });
  }
});
