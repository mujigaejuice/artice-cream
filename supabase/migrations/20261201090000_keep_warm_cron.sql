-- Vercel 함수를 5분마다 깨워 콜드 스타트를 줄인다.
--
-- Hobby 플랜에는 미리 깨워 두기가 없어서, 한동안 요청이 없으면 첫 응답에서 함수가
-- 깨어나는 데만 1초 넘게 걸린다(2026-11-30·12-01 측정, Fluid compute를 켠 뒤에도 같다).
-- GitHub Actions 예약 실행은 13시간에 한 번만 돌아 효과가 없었다(7df514f에서 지움).
-- 그래서 DB의 pg_cron이 pg_net으로 읽기 API 두 개를 부른다.
--
-- 토큰 없이 부르므로 서버는 DB·인증 서버에 가지 않고 바로 답한다(/api/feed → onboarding,
-- /api/credits → 401). 비밀값이 필요 없고 데이터에도 닿지 않는다. 응답은 pg_net이
-- net._http_response에 잠깐 남겼다가 스스로 지운다.
--
-- 같은 이름으로 다시 등록하면 덮어쓰므로 여러 번 실행해도 된다.
-- 끄려면: select cron.unschedule('keep-vercel-warm');

begin;

create extension if not exists pg_net with schema extensions;
create extension if not exists pg_cron with schema pg_catalog;

select cron.schedule(
  'keep-vercel-warm',
  '*/5 * * * *',
  $job$select
    net.http_get(url := 'https://artice-cream.vercel.app/api/feed', timeout_milliseconds := 10000),
    net.http_get(url := 'https://artice-cream.vercel.app/api/credits', timeout_milliseconds := 10000)$job$
);

commit;
