# ФУГА 2026
Запуск: `npm install`, затем `npm run dev`. Без ключей работает демо-режим.

## Supabase
1. Выполнить `schema.sql` в SQL Editor.
2. Добавить почты участников в `allowed_emails`, номинантов в `nominees` (category_id = номер в `app/categories.js`).
3. В Authentication оставить включённым Confirm email и указать Site URL (адрес на Vercel).
4. Скопировать `.env.example` в `.env.local` и вписать URL и anon-ключ. Те же две переменные добавить в Vercel.

Встроенная почта Supabase сильно ограничена по числу писем: для 40 человек подключите свой SMTP.

## Vercel
Импортировать репозиторий, Framework: Next.js, остальное по умолчанию.

Иконки: Microsoft Fluent Emoji (лицензия MIT).
