'use client';
import { useEffect } from 'react';
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function burst(x, y) {
  if (reduced()) return;
  const host = document.querySelector('dialog[open]') || document.body;
  for (let i = 0; i < 28; i++) {
    const f = new Image(), a = i / 28 * 6.28, r = 150 + Math.random() * 250;
    f.src = '/assets/fish.webp'; f.className = 'burst'; f.style.left = x + 'px'; f.style.top = y + 'px';
    host.append(f);
    f.animate([{ opacity: 1, transform: 'scale(.3)' }, { opacity: 0, transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r}px) rotate(${a}rad)` }], { duration: 1000, easing: 'ease-out' }).onfinish = () => f.remove();
  }
}

// Вода: каустика и лучи, глубина растёт при прокрутке
const FRAG = `precision mediump float;uniform vec2 r;uniform float t,d;
void main(){vec2 u=gl_FragCoord.xy/r.y,q=u*5.+vec2(0.,-d*3.);
for(int i=1;i<5;i++){float n=float(i);q+=.55*vec2(sin(q.y*1.2+t*.5+n),cos(q.x*1.1-t*.4+n));}
float c=pow(1.-abs(sin(q.x)*sin(q.y)),7.),h=gl_FragCoord.y/r.y;
vec3 col=mix(vec3(.447,.788,.961),vec3(.02,.17,.31),clamp(d*.8+(1.-h)*.55,0.,1.));
float ray=pow(.5+.5*sin((u.x+u.y*.35)*9.+t*.4),4.)*pow(.5+.5*sin((u.x+u.y*.3)*4.-t*.25),2.);
col+=c*.22*(1.-d*.7)+ray*h*h*.35*(1.-d);gl_FragColor=vec4(col,1.);}`;

export default function Effects() {
  useEffect(() => {
    const cv = document.querySelector('#sea'), gl = cv.getContext('webgl'), still = reduced();
    const seen = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add('in')), { threshold: .12 });
    document.querySelectorAll('.reveal').forEach(e => seen.observe(e));
    let U, raf, mx = 0, my = 0;
    if (gl) {
      const p = gl.createProgram();
      [[gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'], [gl.FRAGMENT_SHADER, FRAG]].forEach(([type, src]) => {
        const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s);
      });
      gl.linkProgram(p); gl.useProgram(p);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      U = Object.fromEntries(['r', 't', 'd'].map(n => [n, gl.getUniformLocation(p, n)]));
    }
    const draw = (ms = 0) => {
      const w = innerWidth >> 1, h = innerHeight >> 1;
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      if (U) {
        gl.viewport(0, 0, w, h); gl.uniform2f(U.r, w, h); gl.uniform1f(U.t, ms / 1000);
        gl.uniform1f(U.d, Math.min(1, scrollY / (innerHeight * 2.5))); gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      if (!still) {
        document.querySelectorAll('.par').forEach(e => e.style.translate = `${mx * -30}px ${scrollY * e.dataset.d}px`);
        const cup = document.querySelector('.cup');
        cup.style.transform = `translate(${mx * 40}px,${my * 20 - scrollY * .12}px) rotateY(${mx * 24}deg)`;
        raf = requestAnimationFrame(draw);
      }
    };
    const move = e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; };
    addEventListener('pointermove', move); draw();
    return () => { cancelAnimationFrame(raf); seen.disconnect(); removeEventListener('pointermove', move); };
  }, []);
  return <canvas id="sea" />;
}
