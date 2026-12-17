import { createClient } from '@supabase/supabase-js';
import { CATS } from './categories';
const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const db = url && key ? createClient(url, key) : null;

// Без Supabase всё хранится в этом браузере (демо)
const seed = () => ({ categories: CATS, settings: [{ id: 1, voting_open: true, ends_at: '', news: '', cup_url: '' }], allowed_emails: [],
  nominees: CATS.flatMap(c => ['A', 'B', 'C'].map((l, i) => ({ id: c.id * 10 + i, category_id: c.id, name: 'Номинант ' + l, image_url: '' }))) });
const store = () => { try { return JSON.parse(localStorage.fugaData) || seed(); } catch { return seed(); } };
const keep = d => { localStorage.fugaData = JSON.stringify(d); };

export async function read(table) {
  if (!db) return store()[table];
  const { data, error } = await db.from(table).select('*');
  if (error) throw error;
  return data;
}
export async function save(table, row, pk = 'id') {
  if (db) { const { error } = await db.from(table).upsert(row); if (error) throw error; return; }
  const d = store(), old = d[table].find(x => x[pk] === row[pk]);
  if (old) Object.assign(old, row); else d[table].push({ id: Date.now(), ...row });
  keep(d);
}
export async function remove(table, value, pk = 'id') {
  if (db) { const { error } = await db.from(table).delete().eq(pk, value); if (error) throw error; return; }
  const d = store(); d[table] = d[table].filter(x => x[pk] !== value); keep(d);
}
