'use client';
import { useEffect, useState } from 'react';
import { db, read, save, remove } from '../lib';

function Row({ item, fields, onSave, onDelete }) {
  return <form className="row" onSubmit={e => { e.preventDefault(); onSave({ ...item, ...Object.fromEntries(new FormData(e.target)) }); if (!item.id) e.target.reset(); }}>
    {fields.map(([name, hint]) => <input key={name} name={name} placeholder={hint} aria-label={hint} defaultValue={item[name] || ''} required={name === 'title' || name === 'name'} />)}
    <button>{item.id ? 'Сохранить' : 'Добавить'}</button>
    {onDelete && <button type="button" onClick={() => confirm('Удалить?') && onDelete()}>Удалить</button>}
  </form>;
}

export default function Admin() {
  const [ok, setOk] = useState(false), [data, setData] = useState(null), [cat, setCat] = useState(1), [msg, setMsg] = useState('Загрузка…'), [vc, setVc] = useState(''), [vf, setVf] = useState('');
  async function load() {
    const [categories, nominees, settings, members] = await Promise.all(['categories', 'nominees', 'settings', 'profiles'].map(read));
    const results = db ? (await db.rpc('results')).data || [] : [];
    const votes = [];
    if (db) for (let from = 0; ; from += 1000) {
      const { data: part, error } = await db.from('votes').select('user_id,category_id,nominee_id').range(from, from + 999);
      if (error) throw error;
      votes.push(...part); if (part.length < 1000) break;
    }
    setData({ votes, categories: [...categories].sort((a, b) => a.position - b.position), nominees, settings: settings[0], members, results });
    setMsg('');
  }
  useEffect(() => { (async () => {
    if (db && !(await db.rpc('is_admin')).data) return setMsg('Нет доступа. Войди на главной под аккаунтом администратора.');
    setOk(true); await load();
  })().catch(e => setMsg(e.message)); }, []);
  const run = p => p.then(load).then(() => setMsg('Сохранено')).catch(e => setMsg('Ошибка: ' + e.message));
  if (!ok || !data) return <main className="admin"><p>{msg}</p><a href="/">На главную</a></main>;
  const s = data.settings, name = id => data.nominees.find(n => n.id === id)?.name;
  const login = id => data.members.find(m => m.user_id === id)?.login || '?';
  const shown = data.votes.map(v => ({ ...v, who: login(v.user_id) })).filter(v => (!vc || v.category_id === +vc) && v.who.toLowerCase().includes(vf.trim().toLowerCase())).sort((a, b) => a.who.localeCompare(b.who));
  return <main className="admin">
    <a href="/">← На сайт</a><h2>Кабинет</h2>{!db && <p>Демо-режим: изменения видны только в этом браузере.</p>}<p role="status">{msg}</p>
    <a className="btn" href="/show">Запустить церемонию</a><h3>Сайт</h3>
    <Row key={'s' + JSON.stringify(s)} item={s} fields={[['news', 'Объявление вверху'], ['ends_at', 'Конец голосования: 2026-12-31T20:00'], ['cup_url', 'Ссылка на 3D-модель (.glb)']]} onSave={r => run(save('settings', r))} />
    <button onClick={() => run(save('settings', { ...s, voting_open: !s.voting_open }))}>{s.voting_open ? 'Закрыть голосование' : 'Открыть голосование'}</button> <button onClick={() => run(save('settings', { ...s, show_results: !s.show_results }))}>{s.show_results ? 'Скрыть победителей' : 'Показать победителей всем'}</button>
    <h3>Номинации</h3>
    <select value={cat} onChange={e => setCat(+e.target.value)}>{data.categories.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}</select>
    {data.categories.filter(c => c.id === cat).map(c => <Row key={c.id} item={c} fields={[['title', 'Название'], ['about', 'Описание'], ['position', 'Порядок']]} onSave={r => run(save('categories', r))} onDelete={() => run(remove('categories', c.id))} />)}
    <p>Новая номинация:</p><Row item={{}} fields={[['title', 'Название'], ['about', 'Описание']]} onSave={r => run(save('categories', r))} />
    <h3>Номинанты выбранной номинации</h3>
    {data.nominees.filter(n => n.category_id === cat).map(n => <Row key={n.id} item={n} fields={[['name', 'Имя'], ['image_url', 'Ссылка на картинку']]} onSave={r => run(save('nominees', r))} onDelete={() => run(remove('nominees', n.id))} />)}
    <Row key={'new' + cat} item={{ category_id: cat }} fields={[['name', 'Имя'], ['image_url', 'Ссылка на картинку']]} onSave={r => run(save('nominees', r))} />
    <h3>Участники</h3>
    {data.members.map(m => <p key={m.user_id}>{m.login} <button onClick={() => run(save('profiles', { ...m, approved: !m.approved }, 'user_id'))}>{m.approved ? 'Заблокировать' : 'Разблокировать'}</button></p>)}
    {!data.members.length && <p>Пока никто не зарегистрировался.</p>}
    <h3>Результаты (видишь только ты)</h3>
    {data.results.length ? data.results.map(r => <p key={r.nominee_id}>{data.categories.find(c => c.id === r.category_id)?.title}: {name(r.nominee_id)}, голосов: {r.total}</p>) : <p>Голосов пока нет или Supabase не подключён.</p>}
    <h3>Кто за кого голосовал</h3>
    <div className="row"><select value={vc} onChange={e => setVc(e.target.value)}><option value="">Все номинации</option>{data.categories.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}</select>
      <input placeholder="Логин участника" value={vf} onChange={e => setVf(e.target.value)} /></div>
    <p>Всего голосов: {data.votes.length}. Показано: {Math.min(shown.length, 400)} из {shown.length}.</p>
    {shown.slice(0, 400).map(v => <p key={v.user_id + '-' + v.category_id}><b>{v.who}</b> · {data.categories.find(c => c.id === v.category_id)?.title}: {name(v.nominee_id)}</p>)}
  </main>;
}
