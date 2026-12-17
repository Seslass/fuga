'use client';
import { useEffect, useRef, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { CATS } from './categories';
import Intro from './Intro';
import Effects, { burst } from './effects';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const db = url && key ? createClient(url, key) : null;

export default function Home() {
  const [user, setUser] = useState(null), [votes, setVotes] = useState({});
  const [cat, setCat] = useState(null), [list, setList] = useState([]);
  const [msg, setMsg] = useState(''), [toast, setToast] = useState('');
  const ballot = useRef(), auth = useRef();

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
    if (db && !user) return auth.current.showModal();
    let items = ['A', 'B', 'C'].map((l, i) => ({ id: c[0] * 10 + i, name: 'Номинант ' + l }));
    if (db) {
      const { data, error } = await db.from('nominees').select('id,name').eq('category_id', c[0]).order('name');
      if (error) return setToast('Номинанты не загрузились. Попробуй ещё раз.');
      items = data;
    }
    setCat(c); setList(items); ballot.current.showModal();
  }
  async function vote(id, e) {
    const { clientX: x, clientY: y } = e;
    if (db) {
      const { error } = await db.from('votes').upsert({ user_id: user.id, category_id: cat[0], nominee_id: id });
      if (error) return setToast('Голос не принят. Проверь, есть ли твоя почта в списке участников.');
    }
    const next = { ...votes, [cat[0]]: id };
    setVotes(next);
    if (!db) try { localStorage.fuga = JSON.stringify(next); } catch {}
    ballot.current.close(); setToast('Голос принят'); burst(x, y);
  }
  async function login(e) {
    e.preventDefault();
    if (!db) return;
    const form = Object.fromEntries(new FormData(e.target)), up = e.nativeEvent.submitter?.value === 'up';
    const { error } = await db.auth[up ? 'signUp' : 'signInWithPassword'](form);
    setMsg(error ? 'Не получилось: ' + error.message : up ? 'Проверь почту и подтверди регистрацию.' : '');
    if (!error && !up) auth.current.close();
  }
  const authClick = () => user ? db.auth.signOut() : db ? auth.current.showModal() : setToast('Вход заработает после подключения Supabase');

  return <>
    <Effects />
    <header><a href="#top"><img src="/assets/logo.webp" alt="ФУГА 2026" /></a><nav><a href="#about">О премии</a><a href="#vote">Голосование</a><button onClick={authClick}>{user ? 'Выйти' : 'Войти'}</button></nav></header>
    <main>
      <Intro />
      <section id="vote">
        <h2>Номинации</h2>
        <p id="progress" aria-live="polite">Ты проголосовал в {Object.keys(votes).length} из {CATS.length} номинаций{db ? '' : ' (демо-режим)'}</p>
        <div id="grid">{CATS.map(c => <button key={c[0]} className={c[0] === 1 ? 'card boss' : 'card'} onClick={() => open(c)}>
          <img src={`/assets/${c[2]}.png`} alt="" /><span><b>{c[1]}</b>{c[3]}<em>{votes[c[0]] ? '✓ Голос принят' : 'Выбрать номинанта'}</em></span></button>)}</div>
      </section>
    </main>
    <footer><img className="px" src="/assets/fish.webp" alt="" />ФУГА 2026, сделано в Фублерне</footer>
    <dialog id="ballot" ref={ballot}>
      <button className="x" aria-label="Закрыть" onClick={() => ballot.current.close()}>✕</button>
      {cat && <><img id="bIcon" src={`/assets/${cat[2]}.png`} alt="" /><h3>{cat[1]}</h3><p>{cat[3]}</p></>}
      <div id="nominees">{list.length ? list.map(n => <button key={n.id} aria-pressed={votes[cat?.[0]] === n.id} onClick={e => vote(n.id, e)}>{n.name}</button>) : 'Номинантов скоро добавим.'}</div>
    </dialog>
    <dialog ref={auth}>
      <button className="x" aria-label="Закрыть" onClick={() => auth.current.close()}>✕</button>
      <h3>Вход на премию</h3>
      <form onSubmit={login}><input name="email" type="email" placeholder="Почта" required /><input name="password" type="password" placeholder="Пароль, от 8 символов" minLength={8} required /><button className="btn" value="in">Войти</button><button className="btn ghost" value="up">Зарегистрироваться</button></form>
      <p aria-live="polite">{msg}</p>
    </dialog>
    <div id="toast" role="status" className={toast ? 'on' : ''}>{toast}</div>
  </>;
}
