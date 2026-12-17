# ФУГА 2026
Запуск: `npm install`, затем `npm run dev`. Без ключей работает демо-режим.

## Supabase
1. Выполнить `schema.sql` в SQL Editor.
2. Почты участников и номинантов добавляй в кабинете.
3. В Authentication оставить включённым Confirm email и указать Site URL (адрес на Vercel).
4. Скопировать `.env.example` в `.env.local` и вписать URL и anon-ключ. Те же две переменные добавить в Vercel.

Встроенная почта Supabase сильно ограничена по числу писем: для 40 человек подключите свой SMTP.

## Vercel
Импортировать репозиторий, Framework: Next.js, остальное по умолчанию.

Иконки: Microsoft Fluent Emoji (лицензия MIT).
