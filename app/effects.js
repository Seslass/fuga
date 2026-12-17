'use client';
import { useEffect } from 'react';
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function burst(x, y) {
  if (reduced()) return;
  for (let i = 0; i < 18; i++) {
    const f = new Image();
    f.src = '/assets/' + ['fish.webp', 'sparkles.png', 'bubbles.png'][i % 3];
    f.className = 'burst'; f.style.left = x + 'px'; f.style.top = y + 'px';
    document.body.append(f);
    f.animate([{ opacity: 1 }, { transform: `translate(${Math.random() * 400 - 200}px,${Math.random() * -300}px) rotate(${Math.random() * 360}deg)`, opacity: 0 }], { duration: 1100, easing: 'ease-out' }).onfinish = () => f.remove();
  }
}

export default function Effects() {
  useEffect(() => {
    if (reduced()) return;
    const cv = document.querySelector('#sea'), g = cv.getContext('2d'), img = new Image();
    img.src = '/assets/bubbles.png';
    const size = () => { cv.width = innerWidth; cv.height = innerHeight; };
    const scroll = () => document.querySelectorAll('.float').forEach(f => f.style.setProperty('--y', scrollY * f.dataset.d + 'px'));
    const move = e => {
      const cup = document.querySelector('.cup img');
      cup.style.setProperty('--ry', (e.clientX / innerWidth - .5) * 24 + 'deg');
      cup.style.setProperty('--rx', (.5 - e.clientY / innerHeight) * 12 + 'deg');
      document.querySelectorAll('.card').forEach(k => {
        const r = k.getBoundingClientRect(), on = k.contains(e.target), m = k.classList.contains('boss') ? 3 : 10;
        k.style.setProperty('--ry', on ? ((e.clientX - r.left) / r.width - .5) * m + 'deg' : '0deg');
        k.style.setProperty('--rx', on ? (.5 - (e.clientY - r.top) / r.height) * m + 'deg' : '0deg');
      });
    };
    size();
    addEventListener('resize', size); addEventListener('scroll', scroll, { passive: true }); addEventListener('pointermove', move);
    const bubbles = Array.from({ length: 18 }, () => ({ x: Math.random(), y: Math.random(), s: 12 + Math.random() * 34, v: .0004 + Math.random() * .001 }));
    let raf;
    const tick = (t = 0) => {
      g.clearRect(0, 0, cv.width, cv.height); g.globalAlpha = .55;
      bubbles.forEach(b => {
        b.y -= b.v; if (b.y < -.1) { b.y = 1.1; b.x = Math.random(); }
        g.drawImage(img, b.x * cv.width + Math.sin(t / 900 + b.s) * 14, b.y * cv.height, b.s, b.s);
      });
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', size); removeEventListener('scroll', scroll); removeEventListener('pointermove', move); };
  }, []);
  return <><div className="rays" /><canvas id="sea" /></>;
}
