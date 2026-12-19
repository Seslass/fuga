'use client';
import { useEffect, useState } from 'react';
const FATES = ['Хранитель мемов', 'Министр перекуров', 'Главный по «ща приду»', 'Магистр голосовых на 7 минут', 'Посол доброй ночи в 6 утра', 'Амбассадор «я это уже кидал»'];
const FAQ = [['Кто может голосовать?', 'Любой, кто зарегистрировался на сайте.'], ['Можно передумать?', 'Да, пока голосование открыто.'], ['Кто видит голоса?', 'Итоги видит только организатор, и он может посмотреть, кто за кого голосовал. Другим участникам голоса не показываются.'], ['Почему иглобрюх?', 'Фуга и фугу. Мы не смогли пройти мимо.']];
const FACTS = ['Иглобрюх раздувается, глотая воду.', 'Многие иглобрюхи ядовиты: гладить не советуем.', 'Самцы одного японского вида рисуют на песке большие круги ради самок.'];

export function Countdown({ to }) {
  const [now, setNow] = useState(null);
  useEffect(() => { setNow(Date.now()); const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const left = Math.max(0, new Date(to) - now) / 1000;
  if (!now || !to || !left) return null;
  return <div className="count">{[[left / 86400, 'дней'], [left / 3600 % 24, 'часов'], [left / 60 % 60, 'минут'], [left % 60, 'секунд']].map(([v, l]) => <div key={l}><b>{Math.floor(v)}</b>{l}</div>)}</div>;
}

export default function Extras() {
  const [puff, setPuff] = useState(0), [fate, setFate] = useState('');
  return <>
    <section className="play">
      <h2>Не нажимай на рыбу</h2>
      <button className="fishbtn" aria-label="Надуть иглобрюха" onClick={() => setPuff((puff + 1) % 12)}><img src="/assets/fish.webp" alt="" style={{ transform: `scale(${1 + puff * .13}) rotate(${puff % 2 ? puff * 3 : -puff * 3}deg)` }} /></button>
      <p>{puff === 0 ? 'Он спокоен. Пока.' : puff < 6 ? 'Ему это не нравится.' : puff < 11 ? 'ХВАТИТ.' : 'Ещё раз, и он лопнет.'}</p>
      <button className="btn" onClick={() => setFate(FATES[Math.floor(Math.random() * FATES.length)])}>Узнать своё тайное звание</button>
      <p aria-live="polite">{fate}</p>
    </section>
    <section className="info">
      <h2>Что стоит знать</h2>
      {FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
      <h3>Об иглобрюхе</h3>{FACTS.map(f => <p key={f}>{f}</p>)}
    </section>
  </>;
}
