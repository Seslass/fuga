'use client';
import { useEffect, useState } from 'react';
import { db, read, save, remove } from '../lib';

function Row({ item, fields, onSave, onDelete }) {
  return <form className="row" onSubmit={e => { e.preventDefault(); onSave({ ...item, ...Object.fromEntries(new FormData(e.target)) }); if (!item.id) e.target.reset(); }}>
    {fields.map(([name, hint]) => <input key={name} name={name} placeholder={hint} aria-label={hint} defaultValue={item[name] || ''} required={name === 'title' || name === 'name' || name === 'email'} />)}
    <button>{item.id || item.email ? 'Сохранить' : 'Добавить'}</button>
    {onDelete && <button type="button" onClick={() => confirm('Удалить?') && onDelete()}>Удалить</button>}
  </form>;
}

export default function Admin() {
  const [ok, setOk] = useState(false), [data, setData] = useState(null), [cat, setCat] = useState(1), [msg, setMsg] = useState('Загрузка…');
  async function load() {
    const [categories, nominees, settings, emails] = await Promise.all(['categories', 'nominees', 'settings', 'allowed_emails'].map(read));
    const results = db ? (await db.rpc('results')).data || [] : [];
    setData({ categories: [...categories].sort((a, b) => a.position - b.position), nominees, settings: settings[0], emails, results });
    setMsg('');
  }
  useEffect(() => { (async () => {
    if (db && !(await db.rpc('is_admin')).data) return setMsg('Нет доступа. Войди на главной под почтой из таблицы admins.');
    setOk(true); await load();
  })().catch(e => setMsg(e.message)); }, []);
  const run = p => p.then(load).then(() => setMsg('Сохранено')).catch(e => setMsg('Ошибка: ' + e.message));
  if (!ok || !data) return <main className="admin"><p>{msg}</p><a href="/">На главную</a></main>;
  const s = data.settings, name = id => data.nominees.find(n => n.id === id)?.name;
  return <main className="admin">
    <a href="/">← На сайт</a><h2>Кабинет</h2>{!db && <p>Демо-режим: изменения видны только в этом браузере.</p>}<p role="status">{msg}</p>
    <h3>Сайт</h3>
    <Row key={'s' + JSON.stringify(s)} item={s} fields={[['news', 'Объявление вверху'], ['ends_at', 'Конец голосования: 2026-12-31T20:00'], ['cup_url', 'Ссылка на 3D-модель (.glb)']]} onSave={r => run(save('settings', r))} />
    <button onClick={() => run(save('settings', { ...s, voting_open: !s.voting_open }))}>{s.voting_open ? 'Закрыть голосование' : 'Открыть голосование'}</button>
    <h3>Номинации</h3>
    <select value={cat} onChange={e => setCat(+e.target.value)}>{data.categories.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}</select>
    {data.categories.filter(c => c.id === cat).map(c => <Row key={c.id} item={c} fields={[['title', 'Название'], ['about', 'Описание'], ['position', 'Порядок']]} onSave={r => run(save('categories', r))} onDelete={() => run(remove('categories', c.id))} />)}
    <p>Новая номинация:</p><Row item={{}} fields={[['title', 'Название'], ['about', 'Описание']]} onSave={r => run(save('categories', r))} />
    <h3>Номинанты выбранной номинации</h3>
    {data.nominees.filter(n => n.category_id === cat).map(n => <Row key={n.id} item={n} fields={[['name', 'Имя'], ['image_url', 'Ссылка на картинку']]} onSave={r => run(save('nominees', r))} onDelete={() => run(remove('nominees', n.id))} />)}
    <Row key={'new' + cat} item={{ category_id: cat }} fields={[['name', 'Имя'], ['image_url', 'Ссылка на картинку']]} onSave={r => run(save('nominees', r))} />
    <h3>Кто может голосовать</h3>
    {data.emails.map(m => <p key={m.email}>{m.email} <button onClick={() => run(remove('allowed_emails', m.email, 'email'))}>Убрать</button></p>)}
    <Row item={{}} fields={[['email', 'Почта участника']]} onSave={r => run(save('allowed_emails', { email: r.email.trim().toLowerCase() }, 'email'))} />
    <h3>Результаты (видишь только ты)</h3>
    {data.results.length ? data.results.map(r => <p key={r.nominee_id}>{data.categories.find(c => c.id === r.category_id)?.title}: {name(r.nominee_id)}, голосов: {r.total}</p>) : <p>Голосов пока нет или Supabase не подключён.</p>}
  </main>;
}
