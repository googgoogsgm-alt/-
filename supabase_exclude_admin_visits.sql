-- ============================================================================
--  독도국제무역.com 국제상품 3D 전시관 — 관리자(회장님) 본인 접속을 방문자 통계에서 제외
--  파일: supabase_exclude_admin_visits.sql   (Supabase SQL Editor 에서 한 번 실행)
-- ============================================================================
--  왜 필요한가
--   관리자 화면(🔐)의 오늘·누적·고유 인원·7일 추이·최근 입장 기록은
--   전부 admin_get_visit_stats(pin) 가 gallery_visits 표를 세어 만든다.
--   회장님이 전시관을 열어 볼 때마다 그 행이 표에 쌓여 '재롱둥이'가
--   고유 인원·입장 횟수에 그대로 들어간다(2026-12-05 기준 오늘 23회·고유 8명,
--   최근 30건 중 23건이 '재롱둥이').
--   → 이 파일은 그 행을 **지우지 않고** 세지 않게 만든다(되돌리기 쉬움).
--
--  무엇을 바꾸나
--   1) admin_get_visit_stats  — '재롱둥이'·'회장님' 행을 오늘/누적/고유/7일 추이/
--      최근 목록 **모두**에서 뺀다. 같은 visitor_id(같은 브라우저)로 남은 예전
--      '방문자' 행도 함께 뺀다(회장님 기기의 옛 기록이 남아 고유 인원에 섞이지 않게).
--   2) record_gallery_visit   — 닉네임이 '재롱둥이'·'회장님' 이면 애초에 행을 만들지 않는다.
--      (웹 쪽도 이미 안 보내지만, 다른 기기·옛 캐시로 들어와도 표에 남지 않게 하는 이중 잠금)
--   3) update_gallery_visit_name — 이름이 '재롱둥이'·'회장님' 으로 바뀌면 그 행은 위 1)에서
--      자동으로 빠진다(따로 손대지 않는다).
--
--  안전한 이유
--   · 표(gallery_visits)의 행을 하나도 지우지 않는다 — 숫자에서 빼기만 한다.
--     원래대로 돌리려면 supabase_upgrade_visitors.sql 을 다시 실행하면 된다.
--   · 여러 번 실행해도 안전하다(create or replace / drop 없음).
--   · RPC 의 반환 모양(ok·total_visits·total_unique·today_visits·today_unique·
--     daily[]·recent[])은 예전과 완전히 같다 — 전시관 코드를 고칠 필요가 없다.
--
--  실행 방법
--   Supabase 대시보드 → SQL Editor → New query → 아래 전체를 붙여넣고 Run
--
--  실행 뒤 확인 (아래 PIN 자리에 실제 관리자 PIN)
--   select public.admin_get_visit_stats('관리자PIN') -> 'today_visits';   -- 회장님 접속이 빠진 수
--   select public.admin_get_visit_stats('관리자PIN') -> 'total_unique';   -- 고유 인원
--   select count(*) from public.gallery_visits where btrim(visitor_name) in ('재롱둥이','회장님');
--     → 표에는 그대로 남아 있다(지우지 않았다). 통계에서만 빠진다.
-- ============================================================================

-- ── 1. 관리자 전용 통계 — 관리자 행 제외 ────────────────────────────────────
create or replace function public.admin_get_visit_stats(pin_input text)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_today timestamptz;      -- 한국시간 오늘 자정(절대시각)
  v_day0  date;             -- 한국시간 오늘 날짜
  v_out   jsonb;
  v_admin_names text[] := array['재롱둥이', '회장님'];
begin
  if not public.gallery_pin_ok(pin_input) then
    return jsonb_build_object('ok', false, 'error', 'pin');
  end if;

  v_today := date_trunc('day', (now() at time zone 'Asia/Seoul')) at time zone 'Asia/Seoul';
  v_day0  := (now() at time zone 'Asia/Seoul')::date;

  -- base = 통계에 세는 행 — 관리자 이름 행과, 관리자 이름을 쓴 적 있는 브라우저(visitor_id)의 행을 뺀다
  with base as (
    select v.id, v.session_id, v.visitor_id, v.visitor_name,
           v.device_kind, v.entry_zone, v.created_at
      from public.gallery_visits v
     where btrim(v.visitor_name) <> all (v_admin_names)
       and not exists (
             select 1
               from public.gallery_visits a
              where a.visitor_id = v.visitor_id
                and btrim(a.visitor_name) = any (v_admin_names)
           )
  )
  select jsonb_build_object(
    'ok', true,
    'total_visits', (select count(*) from base),
    'total_unique', (select count(distinct visitor_id) from base),
    'today_visits', (select count(*) from base where created_at >= v_today),
    'today_unique', (select count(distinct visitor_id) from base where created_at >= v_today),
    'daily', coalesce((
      select jsonb_agg(jsonb_build_object(
               'date',   to_char(d.day, 'YYYY-MM-DD'),
               'visits', coalesce(x.visits, 0),
               'unique', coalesce(x.uniq, 0)) order by d.day)
        from (select v_day0 - off as day from generate_series(0, 6) as off) d
        left join (
          select (created_at at time zone 'Asia/Seoul')::date as day,
                 count(*)                    as visits,
                 count(distinct visitor_id)  as uniq
            from base
           where created_at >= v_today - interval '6 days'
           group by 1
        ) x on x.day = d.day
    ), '[]'::jsonb),
    'recent', coalesce((
      select jsonb_agg(jsonb_build_object(
               'id',         r.id,
               'name',       r.visitor_name,
               'device',     r.device_kind,
               'zone',       r.entry_zone,
               'created_at', r.created_at) order by r.created_at desc)
        from (select id, visitor_name, device_kind, entry_zone, created_at
                from base
               order by created_at desc
               limit 30) r
    ), '[]'::jsonb)
  ) into v_out;

  return v_out;
end;
$$;

-- ── 2. 입장 기록 — 관리자 이름으로는 행을 만들지 않는다 ────────────────────
create or replace function public.record_gallery_visit(
  p_session_id text,
  p_visitor_id text,
  p_name       text default '방문자',
  p_device     text default 'mobile',
  p_zone       text default 'hall'
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if p_session_id is null or length(btrim(p_session_id)) = 0 then
    return jsonb_build_object('ok', true);          -- 조용히 넘어간다(오류도 알리지 않음)
  end if;

  -- 관리자(회장님) 본인 접속은 표에 남기지 않는다 — 방문자에게는 늘 {"ok":true} 뿐
  if btrim(coalesce(p_name, '')) = any (array['재롱둥이', '회장님']) then
    return jsonb_build_object('ok', true);
  end if;

  insert into public.gallery_visits (session_id, visitor_id, visitor_name, device_kind, entry_zone)
  values (
    left(btrim(p_session_id), 80),
    left(coalesce(nullif(btrim(p_visitor_id), ''), 'unknown'), 80),
    left(coalesce(nullif(btrim(p_name), ''), '방문자'), 12),
    case when lower(coalesce(btrim(p_device), '')) = 'desktop' then 'desktop' else 'mobile' end,
    left(coalesce(nullif(btrim(p_zone), ''), 'hall'), 40)
  )
  on conflict (session_id) do nothing;               -- 같은 세션은 한 번만

  return jsonb_build_object('ok', true);
exception when others then
  return jsonb_build_object('ok', true);             -- 실패해도 방문자에게는 아무 것도 알리지 않는다
end;
$$;

-- ── 3. 실행 권한 (create or replace 뒤에도 그대로 두기 위해 다시 준다) ───────
revoke all on function public.admin_get_visit_stats(text) from public, anon, authenticated;
revoke all on function public.record_gallery_visit(text, text, text, text, text) from public, anon, authenticated;

grant execute on function public.admin_get_visit_stats(text) to anon, authenticated;
grant execute on function public.record_gallery_visit(text, text, text, text, text) to anon, authenticated;

-- ============================================================================
--  [선택 · 지우지 않습니다] 표에서 회장님 행을 아예 정리하고 싶을 때만, 아래 두 줄을
--  직접 확인한 뒤 실행하세요. (위 통계는 이미 빠져 있으므로 필요 없습니다.)
--    select count(*) from public.gallery_visits where btrim(visitor_name) in ('재롱둥이','회장님');
--    delete from public.gallery_visits where btrim(visitor_name) in ('재롱둥이','회장님');
-- ============================================================================
