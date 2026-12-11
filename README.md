# Опрос «СОВА»

Статический сайт для GitHub Pages: публичная страница голосования — `/`. Результаты участникам не показываются; организатор смотрит их в Supabase.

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

## Скрыть результаты от участников

Одного удаления страницы `/results/` недостаточно: если раньше была создана политика чтения для `anon`, посетители всё ещё могут запрашивать строки таблицы напрямую. Чтобы результаты были доступны только организаторам через Supabase Dashboard, выполни:

```sql
drop policy if exists "Anyone can read votes" on public.votes;
revoke select on table public.votes from anon;
```

Публичная отправка голосов продолжит работать через разрешение `INSERT`. Не создавай для роли `anon` политику чтения, если не хочешь раскрывать результаты.

## Как очистить результаты голосования

В Supabase открой SQL Editor и выполни запрос для текущего опроса:

```sql
delete from public.votes
where poll_id = 'school-fun-2026';
```

Если поменял значение `id` в `poll-config.js`, подставь сюда новый ID. Запрос удаляет только голоса выбранного опроса, остальные опросы не затрагивает.

Чтобы участники, которые уже голосовали в этом браузере, могли проголосовать снова, нужно также очистить ключ в localStorage браузера (`sova-vote-school-fun-2026`) либо начать новый опрос с новым уникальным `id`. Для нового опроса лучше менять ID — тогда старые отметки о голосовании не помешают.

Результаты можно смотреть организатору в Supabase: **Table Editor → votes**. Не выдавай участникам доступ к таблице, если результаты должны оставаться закрытыми.

## Публикация на GitHub Pages

В репозитории открой **Settings → Pages**, в разделе **Build and deployment** выбери **Deploy from a branch**, ветку `main` и папку `/ (root)), затем сохрани. После публикации сайт будет доступен по адресу вида `https://446cova.github.io/newspaper/`.

Страницы:
- Голосование: `https://446cova.github.io/newspaper/`
- Результаты: `https://446cova.github.io/newspaper/results/`
