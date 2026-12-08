-- 콘 하나 = 한 달(정책.md §1). 꾸미기도 달마다 따로 입힌다.
-- 배경음악만은 콘이 아니라 앱 전체에 흐르므로 지금처럼 계정에 하나(user_cosmetics)로 둔다.
-- 분야별 스쿱 색(user_scoop_colors)도 계정 공통이다. 팔레트를 켜고 끄는 것만 달마다 다르다.
--
-- 어떤 달의 모습 = 그 달까지(그 달 포함) 가운데 가장 최근에 꾸민 달의 모습. 새 달은 지난 모습을 이어받는다.
-- 지난 달을 고칠 때는 그 다음 달이 같은 모습을 물려받고 있었다면 다음 달을 먼저 지금 모습으로 굳힌다.
-- 그래야 고친 내용이 뒤 달로 번지지 않는다(prepare_cone_look).
--
-- 달을 받지 않는 기존 함수(equip_cosmetic(uuid,text,text) 등)는 이번 달에 적용한다. 그래서 이 파일을
-- 새 웹 번들보다 먼저 올려도 지금 번들이 그대로 동작한다. 반대 순서(번들 먼저)는 새 함수가 없어 실패한다.
begin;

create table public.user_cone_looks (
  user_id uuid not null references public.profiles(id) on delete cascade,
  month text not null check (month ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'),
  created_at timestamptz not null default now(),
  primary key (user_id, month)
);

create table public.user_cone_look_items (
  user_id uuid not null,
  month text not null,
  slot text not null check (slot in ('palette','cone','topping','background','texture','bowl')),
  item_id text not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, month, slot),
  foreign key (user_id, month) references public.user_cone_looks(user_id, month) on delete cascade,
  foreign key (user_id, item_id) references public.user_unlocks(user_id, item_id) on delete cascade
);
create index user_cone_look_items_owned_idx on public.user_cone_look_items (user_id, item_id);

alter table public.user_cone_looks enable row level security;
alter table public.user_cone_look_items enable row level security;
revoke all on public.user_cone_looks, public.user_cone_look_items from public, anon, authenticated;
grant select, insert, update, delete on public.user_cone_looks, public.user_cone_look_items to service_role;
grant select on public.user_cone_looks, public.user_cone_look_items to authenticated;
create policy "own cone looks readable" on public.user_cone_looks for select to authenticated
  using (user_id = (select auth.uid()) and
    coalesce((select auth.jwt())->>'is_anonymous', 'false') <> 'true');
create policy "own cone look items readable" on public.user_cone_look_items for select to authenticated
  using (user_id = (select auth.uid()) and
    coalesce((select auth.jwt())->>'is_anonymous', 'false') <> 'true');

/** 이번 달(KST) — 콘의 달은 lib/day.ts처럼 한국 시간으로 나눈다. */
create function public.cone_current_month()
returns text language sql stable security invoker set search_path = '' as $$
  select to_char(now() at time zone 'Asia/Seoul', 'YYYY-MM');
$$;

/** p_month의 모습을 정하는 달: p_month까지 가운데 가장 최근에 꾸민 달. 없으면 null(기본 콘). */
create function public.cone_look_source(p_user_id uuid, p_month text)
returns text language sql stable security invoker set search_path = '' as $$
  select max(l.month) from public.user_cone_looks l
  where l.user_id = p_user_id and l.month <= p_month;
$$;

create function public.get_cone_look(p_user_id uuid, p_month text)
returns jsonb language sql stable security invoker set search_path = '' as $$
  select coalesce(jsonb_object_agg(i.slot, i.item_id), '{}'::jsonb)
  from public.user_cone_look_items i
  where i.user_id = p_user_id and i.month = public.cone_look_source(p_user_id, p_month);
$$;

-- 기존 계정 공통 꾸미기(배경음악 제외)는 계정을 만든 달의 모습으로 옮긴다. 그 뒤 달은 모두 이 모습을
-- 이어받으므로 지금 화면과 똑같이 보인다. 계정보다 먼저 끝낸 학습 기록이 있으면 그 달부터.
insert into public.user_cone_looks(user_id, month)
  select p.id, least(
    coalesce(to_char(p.created_at at time zone 'Asia/Seoul', 'YYYY-MM'), public.cone_current_month()),
    coalesce((select to_char(min(g.completed_at) at time zone 'Asia/Seoul', 'YYYY-MM')
      from public.user_article_progress g where g.user_id = p.id), public.cone_current_month()))
  from public.profiles p
  where exists (select 1 from public.user_cosmetics c where c.user_id = p.id and c.slot <> 'music');
insert into public.user_cone_look_items(user_id, month, slot, item_id)
  select c.user_id, l.month, c.slot, c.item_id
  from public.user_cosmetics c join public.user_cone_looks l on l.user_id = c.user_id
  where c.slot <> 'music';
delete from public.user_cosmetics where slot <> 'music';
alter table public.user_cosmetics drop constraint user_cosmetics_slot_check;
alter table public.user_cosmetics add constraint user_cosmetics_slot_check check (slot = 'music');

create function public.get_cosmetic_state(p_user_id uuid, p_month text)
returns jsonb language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object(
    'ownedItems', coalesce((select jsonb_agg(u.item_id order by u.acquired_at, u.item_id)
      from public.user_unlocks u where u.user_id = p_user_id), '[]'::jsonb),
    'equipped', public.get_cone_look(p_user_id, p_month) ||
      coalesce((select jsonb_object_agg(c.slot, c.item_id)
        from public.user_cosmetics c where c.user_id = p_user_id and c.slot = 'music'), '{}'::jsonb),
    'scoopColors', coalesce((select jsonb_object_agg(c.domain_slug, c.color_hex)
      from public.user_scoop_colors c where c.user_id = p_user_id), '{}'::jsonb)
  );
$$;

-- get_credit_snapshot·get_shop_snapshot(uuid)가 부르는 기존 이름. 이번 달 모습을 읽는다.
create or replace function public.get_cosmetic_state(p_user_id uuid)
returns jsonb language sql stable security invoker set search_path = '' as $$
  select public.get_cosmetic_state(p_user_id, public.cone_current_month());
$$;

-- 본문은 20261026071437_quiz_only_spending.sql과 같고, 꾸미기 상태만 고른 달의 것을 붙인다.
create function public.get_shop_snapshot(p_user_id uuid, p_month text)
returns jsonb language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object(
    'balance', coalesce((select sum(e.amount) from public.credit_events e
      where e.user_id = p_user_id), 0)::text,
    'spendableBalance', public.get_quiz_spendable_balance(p_user_id)::text,
    'spendingEnabled', p.spending_enabled,
    'items', coalesce((select jsonb_agg(jsonb_build_object(
      'id', i.id, 'slot', i.slot, 'nameKo', i.name_ko,
      'price', i.price, 'assetKey', i.asset_key,
      'catalogVersion', i.catalog_version, 'isActive', i.is_active,
      'owned', u.item_id is not null) order by i.slot, i.sort_order, i.id)
      from public.cosmetic_items i
      left join public.user_unlocks u on u.user_id = p_user_id and u.item_id = i.id), '[]'::jsonb)
  ) || public.get_cosmetic_state(p_user_id, p_month)
  from public.credit_policy p
  where p.id = 1 and exists (select 1 from public.profiles where id = p_user_id);
$$;

create or replace function public.get_shop_snapshot(p_user_id uuid)
returns jsonb language sql stable security invoker set search_path = '' as $$
  select public.get_shop_snapshot(p_user_id, public.cone_current_month());
$$;

/**
 * p_month를 고치기 직전에 부른다(프로필 행 잠금 아래). 1) 지난 달이면 같은 모습을 물려받던 다음 달을
 * 지금 모습으로 굳힌다. 2) 처음 꾸미는 달이면 물려받던 모습을 그 달 몫으로 복사해 둔다.
 */
create function public.prepare_cone_look(p_user_id uuid, p_month text)
returns void language plpgsql security invoker set search_path = '' as $$
declare
  v_source text := public.cone_look_source(p_user_id, p_month);
  v_next text := to_char(to_date(p_month || '-01', 'YYYY-MM-DD') + interval '1 month', 'YYYY-MM');
begin
  if v_next <= public.cone_current_month() and not exists (select 1 from public.user_cone_looks
      where user_id = p_user_id and month = v_next) then
    insert into public.user_cone_looks(user_id, month) values (p_user_id, v_next);
    insert into public.user_cone_look_items(user_id, month, slot, item_id)
      select p_user_id, v_next, i.slot, i.item_id from public.user_cone_look_items i
      where i.user_id = p_user_id and i.month = v_source;
  end if;
  if v_source is distinct from p_month then
    insert into public.user_cone_looks(user_id, month) values (p_user_id, p_month);
    insert into public.user_cone_look_items(user_id, month, slot, item_id)
      select p_user_id, p_month, i.slot, i.item_id from public.user_cone_look_items i
      where i.user_id = p_user_id and i.month = v_source;
  end if;
end;
$$;

create function public.equip_cosmetic(p_user_id uuid, p_slot text, p_item_id text, p_month text)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare
  v_item_slot text;
begin
  if p_slot is null or p_slot not in ('palette','cone','topping','background','texture','music','bowl') then
    return jsonb_build_object('error','invalid_body');
  end if;
  if p_month is null or p_month !~ '^[0-9]{4}-(0[1-9]|1[0-2])$' or p_month > public.cone_current_month() then
    return jsonb_build_object('error','invalid_month');
  end if;
  perform id from public.profiles where id = p_user_id for update;
  if not found then return jsonb_build_object('error','unauthenticated'); end if;
  if p_item_id is not null then
    select i.slot into v_item_slot from public.user_unlocks u
      join public.cosmetic_items i on i.id = u.item_id
      where u.user_id = p_user_id and u.item_id = p_item_id;
    if not found then return jsonb_build_object('error','item_not_owned'); end if;
    if v_item_slot <> p_slot then return jsonb_build_object('error','wrong_slot'); end if;
  end if;

  if p_slot = 'music' then
    if p_item_id is null then
      delete from public.user_cosmetics where user_id = p_user_id and slot = 'music';
    else
      insert into public.user_cosmetics(user_id,slot,item_id)
        values(p_user_id,'music',p_item_id)
        on conflict (user_id,slot) do update set item_id = excluded.item_id,
          updated_at = clock_timestamp();
    end if;
  else
    perform public.prepare_cone_look(p_user_id, p_month);
    if p_item_id is null then
      delete from public.user_cone_look_items
        where user_id = p_user_id and month = p_month and slot = p_slot;
    else
      insert into public.user_cone_look_items(user_id,month,slot,item_id)
        values(p_user_id,p_month,p_slot,p_item_id)
        on conflict (user_id,month,slot) do update set item_id = excluded.item_id,
          updated_at = clock_timestamp();
    end if;
  end if;
  return jsonb_build_object('status','equipped',
    'equipped',public.get_cosmetic_state(p_user_id, p_month)->'equipped');
end;
$$;

create or replace function public.equip_cosmetic(p_user_id uuid, p_slot text, p_item_id text)
returns jsonb language sql security invoker set search_path = '' as $$
  select public.equip_cosmetic(p_user_id, p_slot, p_item_id, public.cone_current_month());
$$;

-- 검사 순서는 20261026192933_expanded_cone_cosmetics.sql과 같다. 팔레트는 고른 달에만 켠다.
create function public.set_scoop_colors(p_user_id uuid, p_colors jsonb, p_month text)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare
  v_entry record;
begin
  if p_colors is null or jsonb_typeof(p_colors) <> 'object' then
    return jsonb_build_object('error','invalid_body');
  end if;
  for v_entry in select key, value from jsonb_each(p_colors) loop
    if v_entry.key not in ('cloud','infra','data','cs-fundamentals','deep-learning',
        'llm','ai-security','security') or jsonb_typeof(v_entry.value) <> 'string'
        or (v_entry.value #>> '{}') !~ '^#[0-9a-fA-F]{6}$' then
      return jsonb_build_object('error','invalid_body');
    end if;
  end loop;
  if p_month is null or p_month !~ '^[0-9]{4}-(0[1-9]|1[0-2])$' or p_month > public.cone_current_month() then
    return jsonb_build_object('error','invalid_month');
  end if;

  perform id from public.profiles where id = p_user_id for update;
  if not found then return jsonb_build_object('error','unauthenticated'); end if;
  if not exists (select 1 from public.user_unlocks
    where user_id = p_user_id and item_id = 'berry-palette') then
    return jsonb_build_object('error','item_not_owned');
  end if;

  delete from public.user_scoop_colors where user_id = p_user_id;
  insert into public.user_scoop_colors(user_id,domain_slug,color_hex)
    select p_user_id, key, upper(value #>> '{}') from jsonb_each(p_colors);
  perform public.equip_cosmetic(p_user_id, 'palette', 'berry-palette', p_month);
  return jsonb_build_object('status','saved') || public.get_cosmetic_state(p_user_id, p_month);
end;
$$;

create or replace function public.set_scoop_colors(p_user_id uuid, p_colors jsonb)
returns jsonb language sql security invoker set search_path = '' as $$
  select public.set_scoop_colors(p_user_id, p_colors, public.cone_current_month());
$$;

revoke all on function public.cone_current_month(), public.cone_look_source(uuid,text),
  public.get_cone_look(uuid,text), public.get_cosmetic_state(uuid,text),
  public.get_shop_snapshot(uuid,text), public.prepare_cone_look(uuid,text),
  public.equip_cosmetic(uuid,text,text,text), public.set_scoop_colors(uuid,jsonb,text)
  from public, anon, authenticated;
grant execute on function public.cone_current_month(), public.cone_look_source(uuid,text),
  public.get_cone_look(uuid,text), public.get_cosmetic_state(uuid,text),
  public.get_shop_snapshot(uuid,text), public.prepare_cone_look(uuid,text),
  public.equip_cosmetic(uuid,text,text,text), public.set_scoop_colors(uuid,jsonb,text)
  to service_role;

notify pgrst, 'reload schema';
commit;
