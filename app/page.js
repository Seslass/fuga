'use client';
import { useEffect, useRef, useState } from 'react';
import { db, read } from './lib';
import Extras from './Extras';
import Intro from './Intro';
import Effects, { burst } from './effects';

export default function Home() {
  const [user, setUser] = useState(null), [votes, setVotes] = useState({});
  const [cat, setCat] = useState(null), [list, setList] = useState([]);
  const [msg, setMsg] = useState(''), [toast, setToast] = useState('');
  const ballot = useRef(), auth = useRef();
  const [winners, setWinners] = useState([]);
  useEffect(() => { if (db && settings.show_results) db.rpc('winners').then(({ data }) => setWinners(data || [])); }, [settings.show_results]);
  const [cats, setCats] = useState([]), [settings, setSettings] = useState({ voting_open: true });
  useEffect(() => { Promise.all([read('categories'), read('settings')]).then(([c, s]) => { setCats([...c].sort((a, b) => a.position - b.position)); setSettings(s[0]); }).catch(() => setToast('Не удалось загрузить сайт. Обнови страницу.')); }, []);

  useEffect(() => {
    if (!db) { try { setVotes(JSON.parse(localStorage.fuga || '{}')); } catch {} return; }
    const { data } = db.auth.onAuthStateChange((_, s) => setUser(s?.user ?? null));
    return () => data.subscription.unsubscribe();
  }, []);
  useEffect(() => {
    if (!db) return;
    if (!user) return setVotes({});
    db.from('votes').select('category_id,nominee_id').then(({ data, error }) => {
      if (error) return setToast('Не удалось загрузить голоса. Обнови страницу.');
      setVotes(Object.fromEntries(data.map(v => [v.category_id, v.nominee_id])));
    });
  }, [user?.id]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(''), 3000); return () => clearTimeout(t); }, [toast]);

  async function open(c) {
    if (!settings.voting_open) return setToast('Голосование закрыто');
    if (db && !user) return auth.current.showModal();
    let items;
    try { items = (await read('nominees')).filter(n => n.category_id === c.id); }
    catch { return setToast('Номинанты не загрузились. Попробуй ещё раз.'); }
    setCat(c); setList(items); ballot.current.showModal();
  }
  async function vote(id, e) {
    const { clientX: x, clientY: y } = e;
    if (!settings.voting_open) return ballot.current.close(), setToast('Голосование закрыто');
    if (db) {
      const { error } = await db.from('votes').upsert({ user_id: user.id, category_id: cat.id, nominee_id: id });
      if (error) return ballot.current.close(), setToast('Голос не принят. Возможно, аккаунт заблокирован.');
    }
    const next = { ...votes, [cat.id]: id };
    setVotes(next);
    if (!db) try { localStorage.fuga = JSON.stringify(next); } catch {}
    setToast('Голос принят'); burst(x, y);
  }
  async function login(e) {
    e.preventDefault();
    if (!db) return;
    const { login: name, password } = Object.fromEntries(new FormData(e.target)), up = e.nativeEvent.submitter?.value === 'up';
    const { error } = await db.auth[up ? 'signUp' : 'signInWithPassword']({ email: name.trim().toLowerCase() + '@fuga.local', password });
    setMsg(error ? up ? 'Не получилось: ' + error.message : 'Не вышло войти: ' + error.message : '');
    if (!error) { auth.current.close(); if (up) setToast('Аккаунт создан. Можно голосовать!'); }
  }
  const authClick = () => user ? db.auth.signOut() : db ? auth.current.showModal() : setToast('Вход заработает после подключения Supabase');

  return <>
    <Effects /><div className="bar" />
    <header><a href="#top"><img src="/assets/logo.webp" alt="ФУГА 2026" /></a><nav><a href="#about">О премии</a><a href="#vote">Голосование</a><button onClick={authClick}>{user ? 'Выйти' : 'Войти'}</button></nav></header>
    <main>
      {settings.news && <p className="news">{settings.news}</p>}
      <Intro settings={settings} />
      {settings.show_results && <section id="winners"><h2>Победители</h2>
        <div id="wgrid">{cats.map((c, i) => { const w = winners.filter(x => x.category_id === c.id); return w.length ? <article key={c.id} className={'wcard' + (i ? '' : ' wboss')}><b>{c.title}</b>
          {w.map(x => <div key={x.name} className="wone">{x.image_url ? <img src={x.image_url} alt={x.name} /> : <img className="empty" src="/assets/fish.webp" alt="" />}<h4>{x.name}</h4><span>{x.total} голосов</span></div>)}</article> : null; })}</div></section>}
      <section id="vote">
        <h2>Номинации</h2>
        <p id="progress" aria-live="polite">{settings.voting_open ? `Ты проголосовал в ${Object.keys(votes).length} из ${cats.length} номинаций` : 'Голосование завершено. Спасибо всем!'}{db ? '' : ' (демо-режим)'}</p>
        <div id="grid">{cats.map((c, i) => <button key={c.id} className={'poster' + (i ? '' : ' boss') + (votes[c.id] ? ' done' : '')} onClick={() => open(c)}>
          <span className="fan">{[0, 1, 2].map(n => <i key={n} style={{ filter: `hue-rotate(${(i * 47 + n * 90) % 360}deg)` }} />)}</span>
          <b>{c.title}</b><span className="desc">{c.about}</span><em>{votes[c.id] ? '✓ Голос принят' : 'Смотреть номинантов'}</em></button>)}</div>
      </section>
      <Extras />
    </main>
    <footer><img className="px" src="/assets/fish.webp" alt="" />ФУГА 2026, сделано в Фублерне · <a href="/admin">кабинет</a></footer>
    <dialog id="ballot" ref={ballot}>
      <button className="x" onClick={() => ballot.current.close()}>✕ Закрыть</button>
      {cat && <div className="head"><h3>{cat.title}</h3><p>{cat.about}</p></div>}
      <div id="nominees">{list.map((n, i) => <article key={n.id} className={votes[cat?.id] === n.id ? 'picked' : ''} style={{ animationDelay: i * 80 + 'ms' }}>
        <div className="photo">{n.image_url ? <img src={n.image_url} alt={n.name} /> : <img className="empty" src="/assets/fish.webp" alt="" style={{ filter: `hue-rotate(${i * 80}deg)` }} />}</div>
        <h4>{n.name}</h4>
        <button className="btn" onClick={e => vote(n.id, e)}>{votes[cat?.id] === n.id ? '✓ Твой выбор' : 'Голосовать'}</button></article>)}
        {!list.length && <p>Номинантов скоро добавим.</p>}</div>
    </dialog>
    <dialog ref={auth}>
      <button className="x" aria-label="Закрыть" onClick={() => auth.current.close()}>✕</button>
      <h3>Вход на премию</h3>
      <form onSubmit={login}><input name="login" placeholder="Логин: латиница, цифры, _" pattern="[A-Za-z0-9_]{3,20}" autoComplete="username" required /><input name="password" type="password" placeholder="Пароль, от 8 символов" minLength={8} required /><button className="btn" value="in">Войти</button><button className="btn ghost" value="up">Зарегистрироваться</button></form>
      <p aria-live="polite">{msg}</p>
    </dialog>
    <div id="toast" role="status" className={toast ? 'on' : ''}>{toast}</div>
  </>;
}
