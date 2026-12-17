# ФУГА 2026
Запуск: `npm install`, затем `npm run dev`. Без ключей работает демо-режим.

## Supabase
1. Выполнить `schema.sql` в SQL Editor.
2. Участники регистрируются по логину и паролю, голосовать могут все, лишние аккаунты блокируются в кабинете.
3. В Authentication → Sign In / Providers → Email **выключить Confirm email**, иначе регистрация не заработает.
4. Скопировать `.env.example` в `.env.local` и вписать URL и anon-ключ. Те же две переменные добавить в Vercel.

## Vercel
Импортировать репозиторий, Framework: Next.js, остальное по умолчанию.

Иконки: Microsoft Fluent Emoji (лицензия MIT).
