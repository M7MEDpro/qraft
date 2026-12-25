-- Qraft: views and clicks for published link pages.
--
-- Run once: Supabase > SQL Editor > paste all of this > Run.
-- Safe to run again. It adds one table and two functions, and changes nothing
-- that is already there.
--
-- Only daily totals are kept: no addresses, devices, or anything about visitors.

create table if not exists public.qraft_daily_counts (
  page_id text not null,
  day date not null default (now() at time zone 'utc')::date,
  item_id text not null default '',  -- '' is a view of the page, otherwise the item clicked
  total bigint not null default 0,
  primary key (page_id, day, item_id)
);

-- No policies: the table can only be reached through the functions below.
alter table public.qraft_daily_counts enable row level security;
revoke all on public.qraft_daily_counts from anon, authenticated;

create or replace function public.qraft_track(p_id text, p_kind text, p_item text default '')
returns void
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  page jsonb;
begin
  p_id := lower(trim(p_id));
  select to_jsonb(t.data) into page from public.qraft_get_tree(p_id) as t limit 1;
  if page is null then
    return;
  end if;

  if p_kind = 'view' then
    p_item := '';
  elsif p_kind <> 'click' or coalesce(p_item, '') = '' or not exists (
    -- Only items that are on the page, so nobody can fill the table with made-up ids.
    select 1
    from jsonb_array_elements(
      coalesce(page -> 'links', '[]'::jsonb) || coalesce(page -> 'socials', '[]'::jsonb)
    ) as item
    where item ->> 'id' = p_item
  ) then
    return;
  end if;

  insert into public.qraft_daily_counts as c (page_id, item_id, total)
  values (p_id, p_item, 1)
  on conflict (page_id, day, item_id) do update set total = c.total + 1;
end;
$$;

create or replace function public.qraft_stats(p_id text, p_edit_token text, p_days integer default 30)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  page jsonb;
  allowed boolean := false;
  today date := (now() at time zone 'utc')::date;
  since date := today - (least(greatest(coalesce(p_days, 30), 1), 365) - 1);
begin
  p_id := lower(trim(p_id));
  select to_jsonb(t.data) into page from public.qraft_get_tree(p_id) as t limit 1;

  -- The existing update function knows how to check the private key. Save the page
  -- unchanged through it, note whether it was accepted, then roll that save back.
  if page is not null then
    begin
      -- Built as text so it works whether the page is stored as json or jsonb.
      execute format(
        'select count(u.id) > 0 from public.qraft_update_tree(p_id => %L, p_edit_token => %L, p_data => %L) as u',
        p_id, p_edit_token, page
      ) into allowed;
      raise exception using errcode = 'QR001';
    exception
      when sqlstate 'QR001' then null;
      when others then allowed := false;
    end;
  end if;

  if not allowed then
    raise exception 'This edit link does not match the page';
  end if;

  return jsonb_build_object(
    'views', (select coalesce(sum(total), 0) from public.qraft_daily_counts
              where page_id = p_id and item_id = '' and day >= since),
    'clicks', (select coalesce(sum(total), 0) from public.qraft_daily_counts
               where page_id = p_id and item_id <> '' and day >= since),
    'days', (
      select jsonb_agg(jsonb_build_object(
        'day', to_char(d.day, 'YYYY-MM-DD'),
        'views', coalesce((select sum(total) from public.qraft_daily_counts c
                           where c.page_id = p_id and c.item_id = '' and c.day = d.day::date), 0),
        'clicks', coalesce((select sum(total) from public.qraft_daily_counts c
                            where c.page_id = p_id and c.item_id <> '' and c.day = d.day::date), 0)
      ) order by d.day)
      from generate_series(since::timestamp, today::timestamp, interval '1 day') as d(day)
    ),
    'items', (
      select coalesce(jsonb_object_agg(item_id, clicks), '{}'::jsonb)
      from (
        select item_id, sum(total) as clicks from public.qraft_daily_counts
        where page_id = p_id and item_id <> '' and day >= since
        group by item_id
      ) as per_item
    )
  );
end;
$$;

grant execute on function public.qraft_track(text, text, text) to anon, authenticated;
grant execute on function public.qraft_stats(text, text, integer) to anon, authenticated;

-- Let the API see the new functions right away.
notify pgrst, 'reload schema';
