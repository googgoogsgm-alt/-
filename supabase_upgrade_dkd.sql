-- ============================================================================
--  🪙 독도코인(DKD) 방문객 지급 기록 + 관리자 집계  (2026-12-05 · 전시관 ?v=62)
--  ────────────────────────────────────────────────────────────────────────────
--  · 방문객이 출석·보물찾기·오락실·챌린지·상점으로 받고 쓴 DKD를 서버에 남깁니다.
--  · 회장님/관리자(is_admin = true)는 집계에서 제외됩니다.
--  · 표가 없거나 SQL을 아직 실행하지 않아도 전시관 지갑(localStorage)은 그대로 동작합니다.
--  · Supabase 대시보드 → SQL Editor 에 이 파일 전체를 붙여넣고 한 번 실행하세요.
--    (다시 실행해도 안전합니다 — create ... if not exists / create or replace)
-- ============================================================================

-- 1) 표 ---------------------------------------------------------------------
create table if not exists public.gallery_dkd_events (
  id          bigserial   primary key,
  visitor_id  text        not null,
  session_id  text,
  is_admin    boolean     not null default false,
  delta       integer     not null,
  reason      text,
  created_at  timestamptz not null default now()
);

create index if not exists gallery_dkd_events_created_idx
  on public.gallery_dkd_events (created_at desc);
create index if not exists gallery_dkd_events_admin_idx
  on public.gallery_dkd_events (is_admin, created_at desc);

-- 2) 직접 접근 차단 — 기록·집계는 아래 SECURITY DEFINER 함수로만 -----------------
alter table public.gallery_dkd_events enable row level security;
revoke all on public.gallery_dkd_events from anon, authenticated;
revoke all on sequence public.gallery_dkd_events_id_seq from anon, authenticated;

-- 3) 기록 RPC — 방문객 지갑이 바뀔 때마다 한 줄 --------------------------------
create or replace function public.record_dkd_event(
  p_visitor_id text,
  p_session_id text,
  p_is_admin   boolean,
  p_delta      integer,
  p_reason     text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_recent int;
begin
  if p_delta is null or p_delta = 0 then
    return jsonb_build_object('ok', true, 'skipped', true);
  end if;
  -- 한 번에 ±1,000 DKD 밖은 받지 않는다(비정상 호출 방어)
  if abs(p_delta) > 1000 then
    return jsonb_build_object('ok', false, 'error', 'range');
  end if;

  -- 같은 세션에서 하루 300건까지만 기록한다(도배 방어)
  select count(*) into v_recent
    from public.gallery_dkd_events
   where session_id = p_session_id
     and created_at > now() - interval '1 day';
  if v_recent >= 300 then
    return jsonb_build_object('ok', false, 'error', 'rate');
  end if;

  insert into public.gallery_dkd_events (visitor_id, session_id, is_admin, delta, reason)
  values (
    coalesce(nullif(btrim(p_visitor_id), ''), 'unknown'),
    nullif(btrim(p_session_id), ''),
    coalesce(p_is_admin, false),
    p_delta,
    left(coalesce(p_reason, ''), 120)
  );

  return jsonb_build_object('ok', true);
end;
$$;

revoke all on function public.record_dkd_event(text, text, boolean, integer, text) from public;
grant execute on function public.record_dkd_event(text, text, boolean, integer, text) to anon, authenticated;

-- 4) 관리자 집계 RPC — PIN 확인 뒤 방문객(회장님 제외) 지급 현황 ----------------
create or replace function public.admin_get_dkd_stats(pin_input text)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_today    date := (now() at time zone 'Asia/Seoul')::date;
  v_total    bigint;
  v_today_sum bigint;
  v_net      bigint;
  v_people   bigint;
  v_rows     jsonb;
begin
  if not public.gallery_pin_ok(pin_input) then
    return jsonb_build_object('ok', false, 'error', 'pin');
  end if;

  select coalesce(sum(delta) filter (where delta > 0), 0),
         coalesce(sum(delta), 0),
         count(distinct visitor_id) filter (where delta > 0)
    into v_total, v_net, v_people
    from public.gallery_dkd_events
   where is_admin = false;

  select coalesce(sum(delta) filter (where delta > 0), 0)
    into v_today_sum
    from public.gallery_dkd_events
   where is_admin = false
     and (created_at at time zone 'Asia/Seoul')::date = v_today;

  select coalesce(jsonb_agg(row_to_json(t) order by t.created_at desc), '[]'::jsonb)
    into v_rows
    from (
      select created_at,
             delta,
             reason,
             case when length(visitor_id) > 6 then '…' || right(visitor_id, 6)
                  else visitor_id end as visitor
        from public.gallery_dkd_events
       where is_admin = false
       order by created_at desc
       limit 20
    ) t;

  return jsonb_build_object(
    'ok', true,
    'total_granted',  v_total,
    'today_granted',  v_today_sum,
    'net_circulation', v_net,
    'recipients',     v_people,
    'recent',         v_rows,
    'asof',           to_char(now() at time zone 'Asia/Seoul', 'YYYY-MM-DD HH24:MI')
  );
end;
$$;

revoke all on function public.admin_get_dkd_stats(text) from public;
grant execute on function public.admin_get_dkd_stats(text) to anon, authenticated;

-- ============================================================================
--  확인용 (선택)
--   1) 표·함수 확인:
--      select count(*) from public.gallery_dkd_events;
--      select proname from pg_proc
--       where proname in ('record_dkd_event','admin_get_dkd_stats');
--   2) 전시관에서 출석(+10)을 받은 뒤:
--      select * from public.gallery_dkd_events order by created_at desc limit 5;
--   3) 🔐 관리자 화면 → "🪙 방문객 지급 독도코인" 카드에 합계가 보이면 완료.
-- ============================================================================
