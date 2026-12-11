# Опрос «СОВА»

Статический сайт для GitHub Pages: страница голосования — `/`, отдельная страница результатов — `/results/`.

## Как поменять вопрос

Открой `poll-config.js` и измени:
- `question` — текст вопроса;
- `type` — `single` (один вариант) или `multiple` (несколько);
- `options` — массив ответов с уникальными латинскими `id` и текстом `text`;
- `id` — уникальный идентификатор опроса. Для нового опроса поменяй его.

## Важно: общие голоса

GitHub Pages — статический хостинг, он сам не принимает и не хранит голоса. Сейчас пустые `supabaseUrl` и `supabaseAnonKey` включают демо-режим: данные сохраняются только в браузере участника и не объединяются между людьми.

Чтобы результаты были общими для всех:
1. Создай бесплатный проект на [Supabase](https://supabase.com/).
2. В SQL Editor выполни:

```sql
create table public.votes (
  id bigint generated always as identity primary key,
  poll_id text not null,
  option_id text not null,
  created_at timestamptz not null default now()
);

alter table public.votes enable row level security;

create policy "Anyone can submit votes"
on public.votes for insert to anon
with check (true);

create policy "Anyone can read votes"
on public.votes for select to anon
using (true);
```

3. В настройках проекта Supabase скопируй Project URL и anon/public key.
4. Впиши их в `supabaseUrl` и `supabaseAnonKey` в `poll-config.js`. Не вставляй secret/service_role key в публичный сайт.
5. Закоммить изменения. Голоса и результаты начнут собираться централизованно.

## Публикация на GitHub Pages

В репозитории открой **Settings → Pages**, в разделе **Build and deployment** выбери **Deploy from a branch**, ветку `main` и папку `/ (root)), затем сохрани. После публикации сайт будет доступен по адресу вида `https://446cova.github.io/newspaper/`.

Страницы:
- Голосование: `https://446cova.github.io/newspaper/`
- Результаты: `https://446cova.github.io/newspaper/results/`
