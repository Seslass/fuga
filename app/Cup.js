'use client';
import { useEffect } from 'react';
export default function Cup({ src }) {
  useEffect(() => { if (src) import('@google/model-viewer'); }, [src]);
  return src
    ? <model-viewer class="cup model" src={src} poster="/assets/trophy.webp" auto-rotate camera-controls disable-zoom touch-action="pan-y" shadow-intensity="1" alt="3D-кубок ФУГА" />
    : <img className="cup" src="/assets/trophy.webp" alt="Статуэтка: золотой иглобрюх" />;
}
