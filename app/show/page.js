'use client';
import { useEffect, useMemo, useState } from 'react';
import { db, read } from '../lib';
import Brand from '../Brand';
import { burst } from '../effects';

const Photo = ({ n, cls }) => n.image_url ? <img className={cls} src={n.image_url} alt={n.name} /> : <img className={cls + ' empty'} src="/assets/fish.webp" alt="" />;

function CountUp({ to }) {
  const [v, setV] = useState(0);
  useEffect(() => { const t0 = performance.now(); let r; const f = t => { const k = Math.min(1, (t - t0) / 3000); setV(Math.round(to * (1 - (1 - k) ** 3))); if (k < 1) r = requestAnimationFrame(f); }; r = requestAnimationFrame(f); return () => cancelAnimationFrame(r); }, [to]);
  return <b className="big">{v}</b>;
}

export default function Show() {
  const [i, setI] = useState(0), [slides, setSlides] = useState(null), [msg, setMsg] = useState('Загрузка…'), [left, setLeft] = useState(180), [run, setRun] = useState(false);

  useEffect(() => { (async () => {
    if (!db) return setMsg('Церемония работает только с подключённым Supabase.');
    if (!(await db.rpc('is_admin')).data) return setMsg('Только для администратора. Войди на главной сайта.');
    const [cats, noms, res, total] = await Promise.all([read('categories'), read('nominees'), db.rpc('results'), db.rpc('voter_total')]);
    if (res.error) throw res.error;
    const order = [...cats].sort((a, b) => b.position - a.position), bossId = [...cats].sort((a, b) => a.position - b.position)[0]?.id;
    const S = [{ t: 'title' }, { t: 'count', n: total.data || 0 }];
    order.forEach(c => {
      const boss = c.id === bossId, rows = res.data.filter(r => r.category_id === c.id);
      const ranked = rows.map(r => ({ ...noms.find(n => n.id === r.nominee_id), votes: Number(r.total) })).sort((a, b) => b.votes - a.votes).map((n, k) => ({ ...n, place: k + 1 }));
      S.push({ t: 'intro', c, boss, sum: rows.reduce((a, r) => a + Number(r.total), 0) });
      if (!ranked.length) return S.push({ t: 'empty', c });
      const rest = ranked.slice(1, 5).reverse(), half = Math.ceil(rest.length / 2);
      let shown = [];
      [rest.slice(0, half), rest.slice(half)].filter(p => p.length).forEach(p => { shown = [...shown, ...p]; S.push({ t: 'rank', c, boss, fresh: p, shown: [...shown].sort((a, b) => a.place - b.place) }); });
      S.push({ t: 'win', c, boss, w: ranked[0] });
    });
    S.push({ t: 'end' }); setSlides(S);
  })().catch(e => setMsg('Ошибка: ' + e.message)); }, []);

  const go = d => setI(x => Math.max(0, Math.min((slides?.length || 1) - 1, x + d)));
  useEffect(() => {
    const key = e => { if (e.key === 'ArrowRight' || e.key === ' ') go(1); if (e.key === 'ArrowLeft') go(-1); if (e.key === 'f') document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); };
    addEventListener('keydown', key); return () => removeEventListener('keydown', key);
  }, [slides]);
  useEffect(() => {
    if (!run) return;
    const t = setInterval(() => setLeft(l => l - 1), 1000); return () => clearInterval(t);
  }, [run]);
  useEffect(() => { if (run && left <= 0) { setRun(false); go(1); } }, [left, run]);
  const s = slides?.[i];
  useEffect(() => { if (s?.t === 'win') { burst(innerWidth / 2, innerHeight / 2); if (s.boss) setTimeout(() => burst(innerWidth / 2, innerHeight / 3), 700); } }, [i, s?.t]);

  if (!slides) return <main className="admin"><p>{msg}</p><a href="/">На главную</a></main>;
  const place = n => n.place + ' место';
  return <div className={'show' + (s.boss ? ' bossmode' : '')} onClick={() => go(1)} onContextMenu={e => { e.preventDefault(); go(-1); }}>
    {s.t === 'win' && s.boss && <div className="flash" />}
    <div className="slide" key={i}>
      {s.t === 'title' && <><Brand /><b className="timer">{String(Math.floor(Math.max(left, 0) / 60)).padStart(2, '0')}:{String(Math.max(left, 0) % 60).padStart(2, '0')}</b>
        {!run && <button className="btn" onClick={e => { e.stopPropagation(); setRun(true); }}>{left < 180 ? 'Продолжить' : 'Запустить таймер'}</button>}<p className="tip">Клик: дальше · ПКМ: назад · F: полный экран</p></>}
      {s.t === 'count' && <><p className="lead2">В голосовании приняли участие</p><CountUp to={s.n} /><p className="lead2">человек</p></>}
      {s.t === 'intro' && <>{s.boss && <img className="trophy" src="/assets/trophy.webp" alt="" />}<p className="lead2">{s.boss ? 'Главная номинация вечера' : 'Следующая номинация'}</p><h1 className="huge">{s.c.title}</h1><p className="lead2">{s.c.about}</p><p className="tip">Проголосовало: {s.sum}</p></>}
      {s.t === 'empty' && <><h1 className="huge">{s.c.title}</h1><p className="lead2">Голосов не было. Победителя нет!</p></>}
      {s.t === 'rank' && <><h2 className="dots">{s.fresh.length > 1 ? `Места ${s.fresh[0].place}–${s.fresh[s.fresh.length - 1].place}` : place(s.fresh[0])}</h2>
        <div className="rows">{s.shown.map(n => { const k = s.fresh.indexOf(n); return <div key={n.id} className={'rowc' + (k >= 0 ? ' fresh' : '')} style={{ '--i': k }}><span className="place">{n.place}</span><Photo n={n} cls="av" /><span className="nm">{n.name}</span><span className="vt">{n.votes}</span></div>; })}</div></>}
      {s.t === 'win' && <><div className="sun" />{s.boss && <img className="trophy" src="/assets/trophy.webp" alt="" />}<p className="lead2 late">{s.boss ? 'ФУГА БОСС 2026' : s.c.title}</p>
        <Photo n={s.w} cls="winph" /><h1 className="huge late2">{s.w.name}</h1><p className="lead2 late2">{s.w.votes} голосов</p></>}
      {s.t === 'end' && <><Brand /><p className="lead2">Спасибо, что были с нами!</p></>}
    </div>
  </div>;
}
