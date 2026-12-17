# ФУГА 2026
Запуск: `npm run dev`. Без ключей работает демо-режим.

## Supabase
1. Выполнить `schema.sql` в SQL Editor.
2. Добавить почты участников в `allowed_emails`, номинантов в `nominees` (category_id = номер в `public/app.js`).
3. В Authentication оставить включённым Confirm email и указать Site URL (адрес на Vercel).
4. Вписать URL и anon-ключ в `public/config.js`.

Встроенная почта Supabase сильно ограничена по числу писем: для 40 человек подключите свой SMTP.

## Vercel
Импортировать репозиторий, Framework: Other, Output Directory: `public`.

Иконки: Microsoft Fluent Emoji (лицензия MIT).
