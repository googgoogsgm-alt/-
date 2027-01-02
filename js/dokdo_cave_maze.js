/* dokdo_cave_maze.js — ?v=202 1단계-B 지연 로딩 청크 · 원본 src/dokdo_cave_maze.js · build.py 가 생성(직접 수정하지 말 것) */
(function () {
'use strict';
var G = window.__G;
/* ══════════════════════════════════════════════════════════════════════════
   🎬🐉 (?v=200) 한 장면 몰빵 2단계 — 독도 해식동굴 고화질 + 장면 분리 실측
   ──────────────────────────────────────────────────────────────────────────
   회장님 지시(2027-01-02): 「한 장면 몰빵(구역별 장면 분리 + GPU 100% 고화질)」 1→2→3 중 2단계.
   ① 장면 분리(Scene Isolation) — 동굴 체류 중 바깥 세계(본관 1~3F·국내상품관·바다·섬·연락선·갈매기·타워)는
      렌더 0 · 틱 0. 독도 섬에서 동굴 입장 직전 메인 씬 비용(드로우콜·삼각형·visible 오브젝트·조명 수)을
      CAVE.iso.base 에 기록하고, 동굴이 화면을 맡는 동안 본관 animate 는 caveMazeFrame() 에서 조기 반환
      (CAVE.iso.mainSkipFrames++). 퇴장(← 독도 섬으로)·숨김·종료 시 즉시 본관 100% 복원.
      ※ 본관 오브젝트의 visible 는 절대 건드리지 않는다(?v=198 사라짐 사고 재발 방지) — 렌더 자체를 안 한다.
      검증용 CAVE_API.iso()(절감 실측) · CAVE_API.isoProbe()(본관 씬을 한 프레임 그려 A/B 비용 실측 후 동굴로 복귀).
   ② 절감한 GPU 예산으로 한 장면 몰빵 — 해식동굴 시각·분위기 대업그레이드:
      · 젖은 현무암: 바닥 스페큘러 웻니스 맵(물웅덩이 반사) + 바닥·벽·천장 범프맵 + 높은 광택 · 물웅덩이 리플 애니메이션
      · 안개 FogExp2 색·밀도 강화(입구 청록 ↔ 보스방 열수 호박빛 대비)
      · 육각 수정 내부 코어 섬광 Points(1 draw) + 수정 코어 발광 맥동 + 크리스탈 3색 워시
      · 고대 물개 스위치: 켜지면 바닥 호박빛 풀 글로우 + 기존 빛기둥/후광 + 에미터 강화
      · 동굴 전용 포인트라이트 워시 4개 추가(기존 다이내믹 2 + 4 = 6개) — 가까운 발광체(청록·보라·호박·심해파랑)로 재배치
      · 보스방 해저 열수 균열(용암빛 균열 데칼 + 수증기 빛기둥 3~4곳 + 발광 에미터) · 천장 빛내림(god rays) 콘 3개
      · 떠다니는 불씨 + 심해 발광 플랑크톤 파티클 Points 164개(1 draw) — 플랑크톤은 플레이어 주위, 불씨는 열수 균열에서 상승
      · 성능 안전선: 추가 드로우콜 ~+15 · Points 2 draw · 포인트라이트 6개(저사양 4개) · 텍스처 베이크 — 갤럭시 S25 FE 60fps 지향
   ③ 절대 유지: ?v=195 퀴즈 450ms 유령 클릭 가드 · 퇴장 시 오디오 완전 정지(caveSfxStop) · ?v=198 ⚔️ 휘두르기 동굴 전용 ·
      ?v=199 국내상품관 장면 분리 · 3F U자 12패널 · 공용 엘리베이터 · 데이터 JSON 무변경 · build.py LAZY_VER 199→200.
   ══════════════════════════════════════════════════════════════════════════ */
/* ══════════════════════════════════════════════════════════════════════════
   ❓🔇 (?v=195) 해식동굴 상식 제단 '자동 선택' 터치 통과 버그 + 동굴 밖 동굴 소리 누수 — 근본 수정
   ──────────────────────────────────────────────────────────────────────────
   회장님 실기기 제보(2027-01-02):
     ① "내가 답을 선택 하지도 않았는데 스스로 답을 내고 맞았어 틀렸어 판단을 하네"
        (스크린샷: 모달이 열리자마자 「2. 2배」가 골라지고 오답 처리)
     ② "동굴 들어 갔다 나온 뒤 나갔다 들어오니 중앙홀에서도 동굴 소리가 나"
   ① 상식 제단 퀴즈 — 터치 통과(ghost click) 차단
      · 원인: 3D 화면에서 제단을 톡 터치하면 pointerup → caveTapAt → caveQuizOpen 으로 모달이 열리고,
        그 직후 브라우저가 같은 좌표에 합성하는 click(호환 마우스 이벤트)이 방금 그 자리에 나타난
        보기 버튼(.cq-opt) 위에 떨어져 사용자가 아무것도 고르지 않았는데 채점됐다.
      · 수정: ① 모달을 연 순간부터 450ms 동안 quizArmedAt 가드 — 어떤 click/pointerup/touchend 도
        보기 선택으로 인정하지 않고 preventDefault+stopPropagation(+stopImmediatePropagation)로 삼킨다.
        ② 그동안 #caveQuizOpts 는 pointer-events:none + .cq-locked, 450ms 뒤에만 auto 로 풀린다.
        ③ 제단 열기 트리거(3D 탭 pointerup·touchend / #caveAct click)에서 합성 클릭 유출을 끊는다
           (열린 직후의 같은 터치 touchend 는 preventDefault 로 click 합성 자체를 취소).
        ④ 열린 뒤 새로 시작하는 정상 탭(pointerdown → pointerup → click 쌍이 모두 armed 이후)만 정답 선택.
           키보드(Enter/Space, detail 0)는 armed 이후 + 해당 버튼이 포커스일 때만.
        ⑤ 모달을 열면 이전 포커스(제단 단추 등)를 blur() — 열자마자 Enter/Space 로 눌리는 일 0.
        ⑥ 닫기 단추(#caveQuizClose)도 450ms 가드 안에서는 무시.
   ② 동굴 오디오 생명주기(?v=191 Web Audio) — 동굴 밖 100% 무음
      · 원인: 동굴 AudioContext·노드가 정지 경로 밖에서도 살아남을 수 있었고(재입장 시 이전 ctx 를
        정지 없이 버림), 하나라도 남으면 중앙홀·백그라운드에서 물방울·바다 럼블이 계속 울렸다.
      · 수정: CAVE.audioActive 플래그 + caveAudioAlive() 가드(동굴 안·음향 켬·화면 표시·컨텍스트 살아 있음)
        를 모든 재생 함수 맨 앞에 두고, 살아 있는 모든 노드(owned/nodes/voices)와 타이머를 추적해
        caveSfxStop() 에서 마스터 게인 0 → 전부 stop(0)·disconnect() → ctx.close() → ctx=null.
        visibilitychange(숨김)·pagehide·freeze·동굴 퇴장·재입장·층 이동·텔레포트에서 즉시 정지하고
        동굴 밖으로 돌아오면 절대 재시작하지 않는다. 기존 ?v=194 3층 U자 패널·데이터 JSON 무변경.
   ══════════════════════════════════════════════════════════════════════════ */
/* ══════════════════════════════════════════════════════════════════════════
   🐉 (?v=191) 해식동굴 실감 업그레이드 — 몬스터·수정·음향·상식 퀴즈·캐릭터 축소
   ──────────────────────────────────────────────────────────────────────────
   ① 실감 몬스터 + 긴장감 — 현무암·흑요석·비늘 절차 텍스처(CanvasTexture)와 균열 발광(emissiveMap)·
      날카로운 슬릿 눈·겹겹 뿔/날개/발톱·속살 수정 코어. 무거운 호흡·부양·날갯짓·꼬리 흔들림 + 떠도는 불씨.
      8m 안(보스는 더 강하게) 위험 고리·화면 진동(포효·피격)·진홍-보랏빛 비네트 ¶. lunge 공격 모션.
      머리 위 HP 바 — 한 줄 반투명 알약(작은 이름+체력), 거리에 반비례해 화면 폭을 제한해 HUD 를 절대 가리지 않는다.
      보스가 12m 안이면 상단 중앙(우상단 버튼줄 아래·미니맵 오른쪽) 전용 컴팩트 보스 바를 띄운다.
   ② 절차 Web Audio 음향(동굴 전용 · 🔊/🔇 토글 · localStorage 'dokdo_cave_sfx_v1')
      — 저역 해저 럼블+먼 물방울(2.5~6s), 몬스터 7m 근접 심장박동·공명 드론, 무기 스윙·타격·포효·피격·파쇄·스위치·제단 차임.
      첫 터치(제스처)에 잠금 해제 · 동굴을 닫으면 컨텍스트를 즉시 중지·종료(섬·본관에서 소리 0).
   ③ 현실적인 육각 수정 클러스터 — caveBuildCrystalCluster(): 비대칭 6각 기둥+뾰족한 6각 피라미드 끝(5~9자루),
      석영 성장선 텍스처·강한 광택·내부 발광 코어·현무암 기저. 장식 벽/바닥 · 수정 장벽 · 거대 수호 수정에 일괄 적용.
   ④ 국제상품 일반상식 퀴즈(cave_quiz_bank.json 45문항 · ?v=191 로드) — 4개의 「❓ 상식 제단」.
      방문자 적응 난이도(1↔2↔3)·비반복 seenIds(localStorage 'dokdo_cave_quiz_v1')·정답 +15 DKD 하루 5회.
      매매 추천·비밀 산식·내부 기준가 없음 — 순수 교육용 일반상식.
   ⑤ 3인칭 아바타 0.64배 — 카메라 피벗·거리 미세 조정, 나가면 원래 크기·위치·회전·보이기 100% 복원.
   ══════════════════════════════════════════════════════════════════════════ */
/* ══════════════════════════════════════════════════════════════════════════
   🐉 ⚔️👾 (?v=190) 독도 해식동굴 대확장 · 자연 동굴 · 몬스터 전투 · DKD 보상
   ──────────────────────────────────────────────────────────────────────────
   회장님 지시(2027-01-01 21:2x):
     "동굴이 너무 작아 한사람 지나 가기도 어려워 크게 확장 하고 괴물도 등장 시켜서 싸움에서 이기면 보상도 지급 해"
     "동굴 모양도 복도 식으로 만들지 말고 자연 동굴로 바꿔"
   ① 대확장 — 칸 간격 CAVE_P 2.4→6.6m · 벽 두께 0.6m → 충돌 기준 복도 폭 6.0m(유기적 벽 굴곡 포함 최소 5.5m) · 천장 3.15→5.9m.
      스위치·상자·출구·수정 장벽·수호 수정·미니맵·충돌·레이캐스트 모두 새 좌표계로 일괄 확대 · 11×11 BFS 121/121 유지.
      · 3인칭 추격 카메라 3.6m 뒤 · 약 2.06m 위 · 벽 여유 0.42m(바위 굴곡 밖).
   ② 자연 해식동굴 — 평평한 상자 벽/천장 제거:
      · 소음 변위 유기적 바위 벽(InstancedMesh 3종 · 아래 3m 는 충돌면 ±0.22m 안에서만 울퉁불퉁, 위는 복도 안쪽으로 기울어 둥근 금고(vault))
      · 둥근 자연석 기둥(위로 퍼지는 플로스톤 기둥) · 굽은 모서리(코너 필렛) · 벽 밑동 바위·석순·종유석(InstancedMesh, 끝 높이 ≥ 4.55m) · 천장 곡면 돔(높이 요철 + 스위치·상자·출구·보스방 그로토 돔) · 간헐적 현무암 리브 아치 · 바닥 얕은 물결/물웅덩이 반짝임 · 청록빛 동굴 안개.
   ③ 몬스터 3종 + 보스 — 수정 골렘 · 해식 슬라임 · 번개 가오리 결정체(HP 90 · +15 DKD 1일 1회) + 수정 드래곤 군주 보스(HP 220 · +50 DKD 1일 1회).
      · 출구 직전 넓은 방(path[L-2])에 보스, 경로 20/46/70% 지점의 빈 칸에 일반 몬스터(스위치·상자·시작·출구·수호 수정 칸 제외).
      · 머리 위 캔버스 HP 바+이름(14m 안) · 직접 터치 또는 「⚔️ 공격 · Attack」 문맥 단추(사거리 5.8m) · 무기 등급 피해 20/32/50/80/120.
      · 반격: 3.2m 안에서 0.55초 붉은 예고 고리 뒤 타격(일반 8~12 · 보스 16, 1.8초 간격) · 플레이어 HP 100(전투 중에만 HUD 표시).
      · HP 0 → "잠시 후퇴! 입구에서 체력을 회복했어요 💖" 입구 귀환·100 HP · 처치한 몬스터는 유지.
      · 처치 연출: 무지개·금빛 파편 폭발 + 충격파 고리 + 축하 차임 + 토스트 · 저장 localStorage 'dokdo_cave_maze_v1' 의 mos[0..2]·boss(날짜 바뀌면 초기화) · HUD 「👾 n/4」.
      · 모든 전투 FX(피해 숫자·파편·고리·예고)는 벽시계 만료 + 나가기/구역전환/숨김 시 즉시 정리 · dokdo_low_fx=1 이면 파편 수·궤도 조각 축소.
   ══════════════════════════════════════════════════════════════════════════ */
/* ══════════════════════════════════════════════════════════════════════════
   💠 ⚔️ (?v=188) 수정 장벽 · 거대 수호 수정 베기 — 회장님 지시(2027-01-01 16:34~16:38)
     "🔥 1번(동굴 베기) + 2번(어디서든 휘두르기) 둘 다 한 번에 넣기!" · "성검 아닌 다른것도 단계별로 기와 임펙트가 휘황찬란하게 커지게 해"
     · 복도에 빛나는 「수정 장벽(Crystal Seal)」 2곳 + 출구 바로 앞 칸에 「거대 수호 수정(Guardian Crystal)」 1개를 세운다.
       — 수정 장벽은 통행을 막고, 부수면 길이 열린다. 수호 수정은 복도 한쪽으로 비켜 서서 통로를 막지 않는다.
       — 스위치 3 · 보물상자 3 · 출구 · 121/121 BFS 연결성은 100% 그대로(미로 데이터 무변경).
     · 2.0m 안으로 가면 문맥 단추 「⚔️ 베기 · Slash」 가 뜬다(먼 곳에서는 숨김 — 기존 스위치·상자·출구 단추와 같은 자리).
     · 베기: 장착 무기 등급(실버 완드 · 골드 셉터 · 프리즘 수정봉 · 신화 성검 — 없으면 기본 손빛)에 맞춘 4단계 스케일업 검기
       (메인 전시관과 같은 빌더·효과음·등급표를 window.__G.slashTools 로 공유) + 수정 파편 폭발 + 경쾌한 파쇄음.
     · 부수는 횟수 — 수정 장벽: 무기 보유 시 1방(신화는 화려한 일격) · 무기 없는 방문객도 최대 2방이면 확실히 부서져 막히지 않는다.
       거대 수호 수정: 신화 1방 · 다른 무기 2방 · 맨손 3방.
     · 보상(하루 1회 · localStorage 'dokdo_cave_maze_v1' 의 seal[0..1] · guard · KST 날짜 바뀌면 초기화):
       수정 장벽 +10 DKD(개당 1일 1회) · 거대 수호 수정 +20 DKD(1일 1회).
     · 저사양 dokdo_low_fx=1 — 파편 수·검기 파티클만 축소하고 정상 동작.
   ══════════════════════════════════════════════════════════════════════════ */
/* ══════════════════════════════════════════════════════════════════════════
   🕳️ (?v=186) 독도 해식동굴 횃불·보물 미로 — Dokdo Sea-Cave Torch & Treasure Maze
   ──────────────────────────────────────────────────────────────────────────
   회장님 지시(2027-01-01 10:00~10:03):
     "독도에 굴을  미로 처럼 만들어서 재미 있는 게임을 한번 구성 해"
     "두개를 함께 넣어" (① 보물찾기 & 스위치 탈출 · 제한시간 없음 힐링+탐험  ② 어둠 속 횃불 미로 · 손전등+야광 광석)
     "클릭 단추도  해당 위치에 맞춰 나타나게 해 나머지는 숨겨" · "스마트폰 이 버벅 거리지는 않지?"
   · 지연 로딩 청크(js/dokdo_cave_maze.js?v=186) — 독도 섬 입장 단추를 눌러 동굴에 들어갈 때만 로드.
   · 동굴이 열려 있는 동안 본관 animate() 는 caveMazeFrame() 이 화면을 맡아 본관 렌더·틱을 멈춘다(GPU 절약).
     닫으면 씬·렌더러를 dispose 하고 본관으로 즉시 복귀. 상시 루프 0.
   · 11×11 격자 완전 미로(재귀 백트래커 · KST 날짜 시드 → 매일 새 미로) · 100% 연결(BFS 검증).
   · 입구 → 고대 물개 스위치 3곳 → 숨겨진 보물상자 3곳 → 황금 출구. 스위치 3/3 → 황금 문 개방.
   · 보물상자 +10 DKD (1일 1회 · 상자별) · 탈출 +30 DKD (1일 1회) · clears · bestSteps 영구 저장(localStorage 'dokdo_cave_maze_v1').
   · 탈출 시 dokdo_quest_v1 의 '🏝️ 독도 섬 · 등대 탐방' 퀘스트 자동 완료(questEvent('dokdo')).
   · localStorage 'dokdo_low_fx' === '1' → 파티클·광원·해상도 축소(절전).
   · 무료 체험(0 DKD) · DKD는 전시관 내부 포인트 · 투자 권유 아님.
   ══════════════════════════════════════════════════════════════════════════ */

var CAVE_KEY = 'dokdo_cave_maze_v1';
var CAVE_N = 11;             /* 11×11 칸 */
var CAVE_P = 6.6;            /* 칸 간격(m) — ?v=190 대확장: 충돌 기준 복도 폭 = P - T = 6.0m */
var CAVE_U = CAVE_P / 2;     /* 격자 1칸(벽 격자) 폭(m) = 3.3 */
var CAVE_T = 0.6;            /* 바위 벽 기본 두께(m) — 충돌면 */
var CAVE_H = 5.9;            /* 천장 기본 높이(m) — 유기적 요철 ±0.38 → 최소 5.52m */
var CAVE_R = 0.34;           /* 플레이어 충돌 반지름(m) */
var CAVE_SPEED = 3.6;        /* 걷기 속도(m/s) */
var CAVE_TURN = 2.7;         /* 조이스틱 좌우 회전(rad/s) */
var CAVE_EYE = 1.62;         /* 1인칭 눈높이(m) */
var CAVE_NEAR = 2.1;         /* 문맥 단추가 뜨는 거리(m) — 스위치·상자·출구 */
var CAVE_STRIDE = 1.0;       /* 걸음 1보 = 1.0m */
var CAVE_CRY_RANGE = 3.5;    /* 수정 장벽·수호 수정 베기 문맥 단추 거리(m) */
var CAVE_MON_RANGE = 5.8;    /* 몬스터 공격 사거리(m) */
var CAVE_PAL = [0x22d3ee, 0x38bdf8, 0xa855f7, 0xe879f9, 0xf472b6, 0x2dd4bf, 0xfbbf24, 0x818cf8, 0x34d399];
var CAVE_FLASH_LABEL = ['🔦 불빛 · 보통 · Normal', '🔦 불빛 · 강하게 · Strong', '🔦 불빛 · 끔 · Off'];
var CAVE_VIEW_LABEL = ['👁 3인칭 · 3rd Person', '👁 1인칭 · 1st Person'];   /* 👁 (?v=189) 단추에 '누르면 바뀔 시점'을 적는다 */
var CAVE_VER = '200';
var CAVE_AV_SCALE = 0.64;    /* 🐇 (?v=191) 동굴 3인칭 — 빌려온 토끼 아바타 0.64배(거대한 동굴·몬스터 시야 확보) */
var CAVE_SFX_KEY = 'dokdo_cave_sfx_v1';
var CAVE_QUIZ_KEY = 'dokdo_cave_quiz_v1';
var CAVE_QUIZ_DAILY_CAP = 5, CAVE_QUIZ_REWARD = 15;   /* ❓ 상식 제단 — 정답 1개 +15 DKD · 하루 5회까지 */
var CAVE_AGGRO_DIST = 8;      /* 👾 8m 안 살아 있는 몬스터 → 긴장 연출(보스는 더 강하게) */
var CAVE_SFX_OFF_LABEL = '🔇 음향 끔 · Muted', CAVE_SFX_ON_LABEL = '🔊 음향 켬 · Sound';

var CAVE_SAVE = { loaded: false, day: '', chest: [false, false, false], exit: false, clears: 0, bestSteps: 0, seal: [false, false], guard: false, mos: [false, false, false], boss: false };

var CAVE = {
  open: false, built: false, bound: false, frames: 0, seq: 0,
  ymd: '', seed: 0, S: null,
  start: { r: 0, c: 0 }, exit: { r: 0, c: 0, dir: { dx: 0, dz: 1 } }, exitPos: { x: 0, z: 0, yaw: 0 },
  switches: [], chests: [],
  player: { x: 0, z: 0, yaw: 0, pitch: 0.04 },
  visited: {}, visitedN: 0, steps: 0, walked: 0, bob: 0,
  flash: 0, doorOpen: false, doorT: 0, won: false, switchesOn: 0, chestsOpened: 0,
  stick: { x: 0, y: 0, on: false, id: null, cx: 0, cy: 0 }, keys: {}, drag: null,
  near: null, actKey: '', hintUntil: 0, statsKey: '', miniDirty: true, miniLast: -1,
  lowFx: false,
  scene: null, camera: null, renderer: null, spot: null, p1: null, p2: null, cone: null, dust: null, dustBase: null, dustN: 0,
  rockTex: null, floorTex: null, haloTex: null, beamTex: null, portalTex: null, portalCtx: null, portalLast: -9,
  portalMat: null, bars: [], exitBeam: null, exitHalo: null, exitGroup: null,
  haloPts: null, haloMat: null, crystalMesh: null, crystalCount: 0, clusterCount: 0,
  lights: [], startRing: null, t0: 0, elapsed: 0,
  seals: [], guardian: null, path: [], fx: [], frags: [], slashCd: 0, shakeT: 0, shakeAmp: 0, sealOcta: null, sealTex: null, sealCount: 0, slashes: 0, lastSlash: null,
  monsters: [], popups: [], rings: [], playerHp: 100, lastHitAt: -9, combatOn: false, combatHold: -9, hpShown: -1, lastAttack: null, lastKill: null, lastDown: null,
  ceilSpecials: null, ceilMesh: null, ringGeo: null, orgStat: null, coneH: 5.4, wallMesh: null, puddleMesh: null,
  el: {}, miniCtx: null,
  view: 0, av: null, walk: 0, avSpeed: 0, avPrevX: null, avPrevZ: null, maxFx: 3, camClamped: false, lastPurge: null,
  sparkles: [], lastTap: null, ray: null, rayNdc: null, ac: null, crystalData: null, gemToastAt: -9,
  /* ?v=191 — 실감 몬스터·긴장·음향·육각 수정 클러스터·상식 제단 */
  tex: {}, crystalMeshes: [], crystalCore: null, aggro: { on: false, boss: false, dist: 99 }, shakeDur: 0.12,
  sfxOn: true, sfx: null, sfxUnlocked: false, bossHudShown: false, bossHudKey: '',
  /* 🔊 (?v=195) 동굴 오디오 생명주기 — audioActive 는 동굴 안에서 실제로 소리가 살아 있을 때만 true */
  audioActive: false, audioStats: { starts: 0, stops: 0, drops: 0, beats: 0, blocked: 0, timerFires: 0, lastStop: '' },
  /* ❓ (?v=195) 터치 통과 방지 — armedAt(이 시각 이후에 시작한 탭만 인정) · pressAt/pressUpAt(새 탭의 pointerdown/up) · blocked(삼킨 횟수) · openedBy(연 경로) */
  quiz: { bank: null, loading: null, loaded: false, source: '', state: null, cur: null, modalOpen: false, last: null, altars: [],
    armedAt: 0, openedAt: 0, armTimer: null, pressAt: 0, pressUpAt: 0, pressId: null, blocked: 0, openedBy: '', openCount: 0 },
  /* 🎬🐉 (?v=200) 한 장면 몰빵 2단계 — 장면 분리 실측 + 해식동굴 고화질(빛내림·열수 균열·발광 입자·수정 섬광·워시 조명) */
  iso: { on: false, since: 0, mainSkipFrames: 0, openCount: 0, closeCount: 0, base: null, last: null, lastClose: null, probe: null, probeCount: 0 },
  wash: [], hero: null, motes: null, motesData: null, flarePts: null, flareMat: null, floorMat: null, wallMat: null, ceilMat: null, pillarMat: null, boulderMat: null, archMat: null
};

/* ── 브리지 헬퍼 (메인 스코프 window.__G 의 getter) ─────────────────────── */
function caveBridge() { return (typeof window !== 'undefined' && window.__G) ? window.__G : {}; }
function caveToast(msg, ms) { try { var g = caveBridge(); if (g.toast) g.toast(msg, ms || 2600); } catch (e) {} }
function caveReward(amt, why) { try { var g = caveBridge(); if (g.dkdReward) return g.dkdReward(amt, why, true); } catch (e) {} return 0; }
function caveQuest(kind) { try { var g = caveBridge(); if (g.questEvent) return g.questEvent(kind); } catch (e) {} return false; }
function caveToday() {
  try { var g = caveBridge(); if (g.trKstDate) return g.trKstDate(); } catch (e) {}
  try {
    var n = new Date(), k = new Date(n.getTime() + (n.getTimezoneOffset() + 540) * 60000);
    return k.getFullYear() + '-' + ('0' + (k.getMonth() + 1)).slice(-2) + '-' + ('0' + k.getDate()).slice(-2);
  } catch (e2) { return '2027-01-01'; }
}
function caveLowFxRead() {
  try {
    var v = localStorage.getItem('dokdo_low_fx');
    if (v === '1') return true;
    if (v === '0') return false;
  } catch (e) {}
  try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e2) { return false; }
}
function caveRnd(seed) {
  var a = (seed >>> 0) || 1;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    var t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function caveSeedFromYmd(ymd) {
  var s = String(ymd || '2027-01-01'), h = 2166136261;
  for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0) || 101;
}
function caveR2(v) { return Math.round(v * 100) / 100; }
function caveLin(c, hex) { c.setHex(hex); if (c.convertSRGBToLinear) c.convertSRGBToLinear(); return c; }
function caveHexLin(hex) { return caveLin(new THREE.Color(), hex); }
function caveGxX(gx) { return (gx - CAVE_N) * CAVE_U; }
function caveGzZ(gz) { return (gz - CAVE_N) * CAVE_U; }
function caveCellX(c) { return caveGxX(2 * c + 1); }
function caveCellZ(r) { return caveGzZ(2 * r + 1); }
function caveCellOf(x, z) {
  var gx = Math.round(x / CAVE_U + CAVE_N), gz = Math.round(z / CAVE_U + CAVE_N);
  if (gx < 1 || gz < 1 || gx > 2 * CAVE_N - 1 || gz > 2 * CAVE_N - 1) return null;
  if ((gx % 2) !== 1 || (gz % 2) !== 1) return null;
  return { r: (gz - 1) / 2, c: (gx - 1) / 2 };
}

/* ══════════════════════════════════════════════════════════════════════════
   미로 생성 · 배치 · BFS 검증
   ══════════════════════════════════════════════════════════════════════════ */
function caveCarve(seed) {
  var N = CAVE_N, rnd = caveRnd(seed), gz, gx, r, c, i;
  var S = [];
  for (gz = 0; gz < 2 * N + 1; gz++) { S.push([]); for (gx = 0; gx < 2 * N + 1; gx++) S[gz].push(1); }
  var vis = [];
  for (r = 0; r < N; r++) { vis.push([]); for (c = 0; c < N; c++) vis[r].push(false); }
  var stack = [{ r: 0, c: 0 }];
  vis[0][0] = true; S[1][1] = 0;
  while (stack.length) {
    var cur = stack[stack.length - 1], nb = [];
    if (cur.r > 0 && !vis[cur.r - 1][cur.c]) nb.push({ r: cur.r - 1, c: cur.c, dr: -1, dc: 0 });
    if (cur.r < N - 1 && !vis[cur.r + 1][cur.c]) nb.push({ r: cur.r + 1, c: cur.c, dr: 1, dc: 0 });
    if (cur.c > 0 && !vis[cur.r][cur.c - 1]) nb.push({ r: cur.r, c: cur.c - 1, dr: 0, dc: -1 });
    if (cur.c < N - 1 && !vis[cur.r][cur.c + 1]) nb.push({ r: cur.r, c: cur.c + 1, dr: 0, dc: 1 });
    if (!nb.length) { stack.pop(); continue; }
    /* 살짝 직진 편향 — 너무 잘게 꺾이지 않는 긴 회랑이 섞이게 */
    var pick = nb[Math.floor(rnd() * nb.length)];
    if (nb.length > 1 && rnd() < 0.24) {
      for (i = 0; i < nb.length; i++) if (nb[i].dr === cur.lr && nb[i].dc === cur.lc) { pick = nb[i]; break; }
    }
    vis[pick.r][pick.c] = true;
    S[2 * pick.r + 1][2 * pick.c + 1] = 0;
    S[2 * cur.r + 1 + pick.dr][2 * cur.c + 1 + pick.dc] = 0;
    stack.push({ r: pick.r, c: pick.c, lr: pick.dr, lc: pick.dc });
  }
  return S;
}
function caveCellNeighbors(S, r, c) {
  var out = [], N = CAVE_N;
  if (c + 1 < N && S[2 * r + 1][2 * c + 2] === 0) out.push({ r: r, c: c + 1, dx: 1, dz: 0 });
  if (c - 1 >= 0 && S[2 * r + 1][2 * c] === 0) out.push({ r: r, c: c - 1, dx: -1, dz: 0 });
  if (r + 1 < N && S[2 * r + 2][2 * c + 1] === 0) out.push({ r: r + 1, c: c, dx: 0, dz: 1 });
  if (r - 1 >= 0 && S[2 * r][2 * c + 1] === 0) out.push({ r: r - 1, c: c, dx: 0, dz: -1 });
  return out;
}
function caveBfs(S, sr, sc) {
  var N = CAVE_N, dist = [], r, c;
  for (r = 0; r < N; r++) { dist.push([]); for (c = 0; c < N; c++) dist[r].push(-1); }
  var q = [{ r: sr, c: sc }], order = q;
  dist[sr][sc] = 0;
  for (var qi = 0; qi < q.length; qi++) {
    var cur = q[qi], nb = caveCellNeighbors(S, cur.r, cur.c);
    for (var i = 0; i < nb.length; i++) {
      if (dist[nb[i].r][nb[i].c] < 0) { dist[nb[i].r][nb[i].c] = dist[cur.r][cur.c] + 1; q.push({ r: nb[i].r, c: nb[i].c }); }
    }
  }
  return { dist: dist, order: order };
}
/* 시작 → 스위치 3 · 보물상자 3 · 출구 배치 — 모두 서로 다른 칸, BFS 로 100% 도달 보장 */
function cavePlan(S, seed) {
  var N = CAVE_N, r, c, i;
  var bfs = caveBfs(S, 0, 0), dist = bfs.dist, order = bfs.order, maxD = 0;
  for (i = 0; i < order.length; i++) { var d0 = dist[order[i].r][order[i].c]; if (d0 > maxD) maxD = d0; }
  var chosen = { '0,0': 1 };
  /* 출구 — 가장 먼 칸(동률이면 BFS 후순위) */
  var exit = { r: 0, c: 0 }, exitD = -1;
  for (i = 0; i < order.length; i++) {
    var cell = order[i], d = dist[cell.r][cell.c];
    if (d >= exitD) { exitD = d; exit = { r: cell.r, c: cell.c }; }
  }
  chosen[exit.r + ',' + exit.c] = 1;
  /* 출구가 바라볼 이웃(들어오는 방향) — 열린 이웃 중 아무 하나(가장 먼 쪽 = 부모) */
  var exitNb = caveCellNeighbors(S, exit.r, exit.c);
  var exitDir = exitNb.length ? { dx: exitNb[0].dx, dz: exitNb[0].dz } : { dx: 0, dz: 1 };
  /* 막다른 길 목록 (deg 1) */
  var dead = [];
  for (i = 0; i < order.length; i++) {
    var cc = order[i], dd = dist[cc.r][cc.c], deg = caveCellNeighbors(S, cc.r, cc.c).length;
    if (deg === 1 && dd >= 4 && !chosen[cc.r + ',' + cc.c]) dead.push({ r: cc.r, c: cc.c, d: dd });
  }
  var rnd = caveRnd((seed ^ 0x5bd1e995) >>> 0);
  function pick(target, list, minD) {
    var best = null, bd = 1e9;
    for (var j = 0; j < list.length; j++) {
      var it = list[j], k = it.r + ',' + it.c;
      if (chosen[k] || dist[it.r][it.c] < (minD || 0)) continue;
      var score = Math.abs(it.d - target) + rnd() * 1.2;
      if (score < bd) { bd = score; best = it; }
    }
    return best;
  }
  /* 고대 물개 스위치 3개 — 거리 3구간(초반·중반·후반)에 고르게 */
  var swTargets = [maxD * 0.30, maxD * 0.56, maxD * 0.80], swList = [];
  for (i = 0; i < swTargets.length; i++) {
    var sp = pick(swTargets[i], dead, 3);
    if (!sp) { /* 막다른 길이 모자라면 전체 칸에서 */
      var all = [];
      for (var oi = 0; oi < order.length; oi++) all.push({ r: order[oi].r, c: order[oi].c, d: dist[order[oi].r][order[oi].c] });
      sp = pick(swTargets[i], all, 3);
    }
    if (sp) { chosen[sp.r + ',' + sp.c] = 1; swList.push({ r: sp.r, c: sp.c, d: dist[sp.r][sp.c] }); }
  }
  /* 숨겨진 보물상자 3개 — 남은 막다른 길에서 거리 순으로 3개(고르게) */
  var chestList = [];
  var rest = [];
  for (i = 0; i < dead.length; i++) if (!chosen[dead[i].r + ',' + dead[i].c]) rest.push(dead[i]);
  rest.sort(function (a, b) { return a.d - b.d || (a.r - b.r) || (a.c - b.c); });
  if (rest.length >= 3) {
    chestList.push(rest[Math.floor((rest.length - 1) * 0.15)], rest[Math.floor((rest.length - 1) * 0.52)], rest[rest.length - 1]);
  } else {
    for (i = 0; i < rest.length; i++) chestList.push(rest[i]);
  }
  if (chestList.length < 3) {
    var all2 = [];
    for (i = 0; i < order.length; i++) all2.push({ r: order[i].r, c: order[i].c, d: dist[order[i].r][order[i].c] });
    var ct = [maxD * 0.45, maxD * 0.70, maxD * 0.95];
    for (i = 0; chestList.length < 3 && i < ct.length; i++) {
      var cp = pick(ct[i], all2, 3);
      if (cp) { chosen[cp.r + ',' + cp.c] = 1; chestList.push({ r: cp.r, c: cp.c, d: dist[cp.r][cp.c] }); }
    }
  }
  /* 중복 방지(안전) — 다시 고른 칸 표시 */
  for (i = 0; i < chestList.length; i++) chosen[chestList[i].r + ',' + chestList[i].c] = 1;
  return { start: { r: 0, c: 0 }, exit: exit, exitD: exitD, exitDir: exitDir, switches: swList.slice(0, 3), chests: chestList.slice(0, 3), maxD: maxD, dist: dist };
}
function caveBfsCheck(S, plan) {
  var N = CAVE_N, bfs = caveBfs(S, plan.start.r, plan.start.c), reach = 0, r, c;
  for (r = 0; r < N; r++) for (c = 0; c < N; c++) if (bfs.dist[r][c] >= 0) reach++;
  var targets = [], okAll = true, i;
  for (i = 0; i < plan.switches.length; i++) { var s = plan.switches[i], sd = bfs.dist[s.r][s.c]; targets.push({ kind: 'switch', r: s.r, c: s.c, dist: sd }); if (sd < 0) okAll = false; }
  for (i = 0; i < plan.chests.length; i++) { var ch = plan.chests[i], cd = bfs.dist[ch.r][ch.c]; targets.push({ kind: 'chest', r: ch.r, c: ch.c, dist: cd }); if (cd < 0) okAll = false; }
  var ed = bfs.dist[plan.exit.r][plan.exit.c]; targets.push({ kind: 'exit', r: plan.exit.r, c: plan.exit.c, dist: ed }); if (ed < 0) okAll = false;
  return { n: N * N, reachable: reach, connected: reach === N * N, allTargetsReachable: okAll && reach === N * N, targets: targets, sweeps: plan.switches.length === 3 && plan.chests.length === 3, seed: CAVE.seed, ymd: CAVE.ymd };
}

/* ══════════════════════════════════════════════════════════════════════════
   💠 (?v=188) 수정 장벽 · 거대 수호 수정 배치 계획 — 출구로 가는 BFS 최단 경로 위
   · 수정 장벽 2곳: 경로 34% · 70% 지점의 복도 입구(칸 사이 문턱) 중앙 — 길을 막는다
   · 거대 수호 수정 1개: 출구 바로 앞 칸(path[L-2])에서 진행 방향의 수직으로 0.62m 비켜 — 통로는 막지 않는다
   · 미로 데이터(S)는 건드리지 않으므로 121/121 연결·스위치 3·상자 3·출구는 그대로다.
   ══════════════════════════════════════════════════════════════════════════ */
function cavePath(S, sr, sc, er, ec) {
  var prev = {}, seen = {}, q = [{ r: sr, c: sc }]; seen[sr + ',' + sc] = 1;
  for (var qi = 0; qi < q.length; qi++) {
    var cur = q[qi];
    if (cur.r === er && cur.c === ec) break;
    var nb = caveCellNeighbors(S, cur.r, cur.c);
    for (var i = 0; i < nb.length; i++) {
      var k = nb[i].r + ',' + nb[i].c;
      if (seen[k]) continue;
      seen[k] = 1; prev[k] = cur.r + ',' + cur.c; q.push({ r: nb[i].r, c: nb[i].c });
    }
  }
  var out = [], k2 = er + ',' + ec, guard = 0;
  while (k2 && guard++ < 400) { var p = k2.split(','); out.push({ r: +p[0], c: +p[1] }); k2 = prev[k2]; }
  out.reverse();
  return out;
}
function cavePlanCrystals(S, plan) {
  var path = cavePath(S, plan.start.r, plan.start.c, plan.exit.r, plan.exit.c);
  var L = path.length, seals = [], guardian = null, i;
  function edgeAt(idx) {
    var a = path[idx], b = path[idx + 1];
    var ax = caveCellX(a.c), az = caveCellZ(a.r), bx = caveCellX(b.c), bz = caveCellZ(b.r);
    return { idx: idx, a: a, b: b, x: (ax + bx) / 2, z: (az + bz) / 2,
      dx: Math.sign(b.c - a.c), dz: Math.sign(b.r - a.r), yaw: Math.atan2(b.c - a.c, b.r - a.r) };
  }
  if (L >= 6) {
    var i1 = Math.max(1, Math.round((L - 1) * 0.34));
    var i2 = Math.round((L - 1) * 0.70);
    if (i2 <= i1) i2 = Math.min(L - 2, i1 + 2);
    if (i2 >= L - 1) i2 = L - 2;
    if (i2 <= i1) i2 = i1 + 1;
    if (i1 >= 1 && i1 <= L - 2) seals.push(edgeAt(i1));
    if (i2 >= 1 && i2 <= L - 2 && i2 !== i1) seals.push(edgeAt(i2));
  } else if (L >= 3) {
    seals.push(edgeAt(1));
  }
  if (L >= 2) {
    var gi = L - 2, gc = path[gi], nx = path[gi + 1];
    var gx = caveCellX(gc.c), gz = caveCellZ(gc.r);
    var ddx = Math.sign(nx.c - gc.c), ddz = Math.sign(nx.r - gc.r);
    var px = ddz, pz = -ddx;                      /* 진행 방향의 오른편 */
    guardian = { r: gc.r, c: gc.c, cellX: gx, cellZ: gz, x: gx + px * 1.55, z: gz + pz * 1.55 };
  } else {
    guardian = { r: plan.exit.r, c: plan.exit.c, cellX: caveCellX(plan.exit.c), cellZ: caveCellZ(plan.exit.r),
      x: caveCellX(plan.exit.c) + 1.55, z: caveCellZ(plan.exit.r) };
  }
  return { path: path, seals: seals, guardian: guardian };
}
/* 봉인 마법 평면 텍스처 — 다이아몬드 문양 + 수직 광선 */
function caveSealTex() {
  return caveCanvasTex(128, 160, function (c, w, h) {
    c.clearRect(0, 0, w, h);
    /* 배경을 꽉 채우는 발광 없이 — 얄은 문양선 + 광선만 또렷하게(벽에 바짝 붙어도 하얗게 날리지 않게) */
    c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = 2.6;
    c.beginPath(); c.moveTo(w / 2, 14); c.lineTo(w - 14, h / 2); c.lineTo(w / 2, h - 14); c.lineTo(14, h / 2); c.closePath(); c.stroke();
    c.lineWidth = 1.3;
    c.beginPath(); c.moveTo(w / 2, 30); c.lineTo(w - 30, h / 2); c.lineTo(w / 2, h - 30); c.lineTo(30, h / 2); c.closePath(); c.stroke();
    for (var i = 0; i < 5; i++) {
      var x = 18 + i * (w - 36) / 4;
      c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h);
      c.strokeStyle = 'rgba(255,255,255,' + (0.10 + 0.07 * (i % 2)) + ')'; c.lineWidth = 1.0; c.stroke();
    }
    c.fillStyle = 'rgba(255,255,255,0.95)'; c.beginPath(); c.arc(w / 2, h / 2, 6, 0, 6.29); c.fill();
    for (var k = 0; k < 6; k++) {
      var a = k * Math.PI / 3;
      c.beginPath(); c.moveTo(w / 2 + Math.cos(a) * 9, h / 2 + Math.sin(a) * 9); c.lineTo(w / 2 + Math.cos(a) * 22, h / 2 + Math.sin(a) * 22);
      c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 1.8; c.stroke();
    }
  });
}

/* ══════════════════════════════════════════════════════════════════════════
   저장 — localStorage 'dokdo_cave_maze_v1'
   · chest[0..2] · exit : KST 날짜가 바뀌면 오늘 몫만 초기화(1일 1회 중복 방지)
   · clears · bestSteps : 영구 기록
   ══════════════════════════════════════════════════════════════════════════ */
function caveSaveLoad() {
  var today = caveToday(), d = null;
  try { d = JSON.parse(localStorage.getItem(CAVE_KEY) || '{}'); } catch (e) { d = null; }
  if (!d || typeof d !== 'object') d = {};
  var ch = (d.chest && typeof d.chest === 'object') ? d.chest : {};
  var sl = (d.seal && typeof d.seal === 'object') ? d.seal : {};
  var ms = (d.mos && typeof d.mos === 'object') ? d.mos : {};
  CAVE_SAVE.day = typeof d.day === 'string' ? d.day : '';
  CAVE_SAVE.chest = [!!(ch[0] || ch['0']), !!(ch[1] || ch['1']), !!(ch[2] || ch['2'])];
  CAVE_SAVE.seal = [!!(sl[0] || sl['0']), !!(sl[1] || sl['1'])];
  CAVE_SAVE.mos = [!!(ms[0] || ms['0']), !!(ms[1] || ms['1']), !!(ms[2] || ms['2'])];
  CAVE_SAVE.boss = !!d.boss;
  CAVE_SAVE.guard = !!d.guard;
  CAVE_SAVE.exit = !!d.exit;
  CAVE_SAVE.clears = Math.max(0, Math.floor(+d.clears || 0));
  CAVE_SAVE.bestSteps = Math.max(0, Math.floor(+d.bestSteps || 0));
  CAVE_SAVE.loaded = true;
  if (CAVE_SAVE.day !== today) {
    CAVE_SAVE.day = today; CAVE_SAVE.chest = [false, false, false]; CAVE_SAVE.exit = false;
    CAVE_SAVE.seal = [false, false]; CAVE_SAVE.guard = false;
    CAVE_SAVE.mos = [false, false, false]; CAVE_SAVE.boss = false;
    caveSaveWrite();
  }
  return CAVE_SAVE;
}
function caveSaveWrite() {
  try {
    localStorage.setItem(CAVE_KEY, JSON.stringify({
      v: 1, day: CAVE_SAVE.day, chest: [!!CAVE_SAVE.chest[0], !!CAVE_SAVE.chest[1], !!CAVE_SAVE.chest[2]],
      seal: [!!CAVE_SAVE.seal[0], !!CAVE_SAVE.seal[1]], guard: !!CAVE_SAVE.guard,
      mos: [!!CAVE_SAVE.mos[0], !!CAVE_SAVE.mos[1], !!CAVE_SAVE.mos[2]], boss: !!CAVE_SAVE.boss,
      exit: !!CAVE_SAVE.exit, clears: CAVE_SAVE.clears, bestSteps: CAVE_SAVE.bestSteps
    }));
  } catch (e) {}
}
function caveChestClaimedN() {
  var n = 0;
  for (var i = 0; i < 3; i++) if (CAVE_SAVE.chest[i]) n++;
  return n;
}

/* ══════════════════════════════════════════════════════════════════════════
   절차 텍스처 (한 번만 생성 · 저비용 256px)
   ══════════════════════════════════════════════════════════════════════════ */
function caveCanvasTex(w, h, draw) {
  var cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  var c = cv.getContext('2d'); draw(c, w, h);
  var tex = new THREE.CanvasTexture(cv);
  tex.encoding = THREE.sRGBEncoding;
  try { var g = caveBridge(); tex.anisotropy = Math.min(4, (g && g.maxAniso) || 4); } catch (e) {}
  return tex;
}
function caveRockTex() {
  return caveCanvasTex(256, 256, function (c, w, h) {
    var rnd = caveRnd(90210), i, k, dx, dy;
    c.fillStyle = '#3d4658'; c.fillRect(0, 0, w, h);
    /* 넓은 밝고 어두운 암반 얼룩 — 타일 이음매 없이 3×3 되풀이 */
    for (i = 0; i < 150; i++) {
      var x = rnd() * w, y = rnd() * h, r = 8 + rnd() * 30, a = 0.12 + rnd() * 0.26, light = rnd() < 0.46;
      c.fillStyle = light ? 'rgba(170,192,222,' + a.toFixed(3) + ')' : 'rgba(6,10,20,' + a.toFixed(3) + ')';
      for (dx = -1; dx <= 1; dx++) for (dy = -1; dy <= 1; dy++) {
        c.beginPath(); c.ellipse(x + dx * w, y + dy * h, r, r * (0.40 + rnd() * 0.5), rnd() * 3.14, 0, 6.29); c.fill();
      }
    }
    /* 작은 광물 알갱이 반점 */
    for (i = 0; i < 420; i++) {
      var gx2 = rnd() * w, gy2 = rnd() * h, gr = 1 + rnd() * 2.4;
      c.fillStyle = rnd() < 0.5 ? 'rgba(190,215,240,0.18)' : 'rgba(4,8,16,0.22)';
      c.beginPath(); c.arc(gx2, gy2, gr, 0, 6.29); c.fill();
    }
    /* 지층 줄무늬 */
    for (i = 0; i < 18; i++) {
      var yy = rnd() * h;
      c.strokeStyle = rnd() < 0.5 ? 'rgba(6,10,18,' + (0.22 + rnd() * 0.28).toFixed(3) + ')' : 'rgba(150,175,205,' + (0.10 + rnd() * 0.16).toFixed(3) + ')';
      c.lineWidth = 1.2 + rnd() * 3.0;
      c.beginPath(); c.moveTo(0, yy);
      for (var xx = 16; xx <= w; xx += 16) c.lineTo(xx, yy + Math.sin(xx * 0.05 + i * 1.7) * 7 + (rnd() - 0.5) * 5);
      c.stroke();
    }
    /* 균열 */
    for (i = 0; i < 12; i++) {
      var cx = rnd() * w, cy = rnd() * h, ang = rnd() * 6.28;
      c.strokeStyle = 'rgba(2,4,10,0.72)'; c.lineWidth = 1.6 + rnd() * 1.2; c.beginPath(); c.moveTo(cx, cy);
      for (k = 0; k < 7; k++) { cx += Math.cos(ang + (rnd() - 0.5) * 1.0) * 10; cy += Math.sin(ang + (rnd() - 0.5) * 1.0) * 10; c.lineTo(cx, cy); }
      c.stroke();
    }
    /* 반짝이는 광석 가루 */
    for (i = 0; i < 42; i++) { c.fillStyle = 'rgba(150,235,255,' + (0.35 + rnd() * 0.5).toFixed(2) + ')'; c.fillRect(rnd() * w, rnd() * h, 1.6, 1.6); }
  });
}
function caveFloorTex() {
  return caveCanvasTex(256, 256, function (c, w, h) {
    var rnd = caveRnd(77123), i, dx, dy;
    c.fillStyle = '#262f3e'; c.fillRect(0, 0, w, h);
    for (i = 0; i < 150; i++) {
      var x = rnd() * w, y = rnd() * h, r = 6 + rnd() * 26, a = 0.10 + rnd() * 0.22, light = rnd() < 0.40;
      c.fillStyle = light ? 'rgba(120,165,198,' + a.toFixed(3) + ')' : 'rgba(4,8,16,' + a.toFixed(3) + ')';
      for (dx = -1; dx <= 1; dx++) for (dy = -1; dy <= 1; dy++) {
        c.beginPath(); c.ellipse(x + dx * w, y + dy * h, r, r * 0.55, rnd() * 3.14, 0, 6.29); c.fill();
      }
    }
    /* 젖은 바닥 물결 하이라이트 */
    for (i = 0; i < 30; i++) {
      c.strokeStyle = 'rgba(100,215,240,' + (0.10 + rnd() * 0.16).toFixed(3) + ')'; c.lineWidth = 1 + rnd() * 2;
      var yy = rnd() * h; c.beginPath(); c.moveTo(0, yy);
      for (var xx = 20; xx <= w; xx += 20) c.lineTo(xx, yy + Math.sin(xx * 0.06 + i) * 5);
      c.stroke();
    }
    for (i = 0; i < 26; i++) { c.fillStyle = 'rgba(160,235,255,' + (0.25 + rnd() * 0.35).toFixed(2) + ')'; c.fillRect(rnd() * w, rnd() * h, 1.5, 1.5); }
  });
}
function caveHaloTex() {
  var t = caveCanvasTex(64, 64, function (c, w, h) {
    var g = c.createRadialGradient(w / 2, h / 2, 1, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.28, 'rgba(255,255,255,0.6)');
    g.addColorStop(0.62, 'rgba(255,255,255,0.16)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
  });
  t.encoding = THREE.LinearEncoding || t.encoding;
  return t;
}
function caveBeamTex() {
  var cv = document.createElement('canvas'); cv.width = 8; cv.height = 128;
  var c = cv.getContext('2d');
  var g = c.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.42, 'rgba(255,255,255,0.55)');
  g.addColorStop(0.8, 'rgba(255,255,255,0.95)'); g.addColorStop(1, 'rgba(255,255,255,0.5)');
  c.fillStyle = g; c.fillRect(0, 0, 8, 128);
  var tex = new THREE.CanvasTexture(cv); tex.encoding = THREE.LinearEncoding || tex.encoding; return tex;
}
function caveGlyphTex() {
  return caveCanvasTex(128, 128, function (c, w, h) {
    c.clearRect(0, 0, w, h);
    c.translate(w / 2, h / 2);
    c.strokeStyle = '#ffffff'; c.lineWidth = 4; c.globalAlpha = 0.95;
    c.beginPath(); c.arc(0, 0, 46, 0, 6.29); c.stroke();
    c.beginPath(); c.arc(0, 0, 32, 0, 6.29); c.stroke();
    c.save(); c.rotate(0.785); c.strokeRect(-17, -17, 34, 34); c.restore();
    for (var i = 0; i < 8; i++) {
      var a = i * 0.7854; c.beginPath();
      c.moveTo(Math.cos(a) * 32, Math.sin(a) * 32); c.lineTo(Math.cos(a) * 46, Math.sin(a) * 46); c.stroke();
    }
    c.beginPath(); c.arc(0, 0, 9, 0, 6.29); c.fillStyle = '#ffffff'; c.fill();
  });
}

/* ══════════════════════════════════════════════════════════════════════════
   💠 (?v=191) 절차 텍스처 — 석영 수정 · 현무암/흑요석 · 용 비늘 · 균열 발광
   · 한 번만 만들어 재사용(CAVE.tex) · 256px 캔버스 · 모바일 저비용
   ══════════════════════════════════════════════════════════════════════════ */
function caveTexCache(key, fn) {
  if (!CAVE.tex) CAVE.tex = {};
  if (!CAVE.tex[key]) CAVE.tex[key] = fn();
  return CAVE.tex[key];
}
/* 석영 성장선 — 캔버스 위(uv.y=1 · 수정 끝)는 맑고 밝게, 아래(uv.y=0 · 기저)는 뿌옇게 */
function caveQuartzTex() {
  return caveTexCache('quartz', function () {
    return caveCanvasTex(256, 256, function (c, w, h) {
      var rnd = caveRnd(4711), i, x, y;
      var g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#ffffff'); g.addColorStop(0.42, '#eaf8ff'); g.addColorStop(0.78, '#cfe6f5'); g.addColorStop(1, '#a9c3d6');
      c.fillStyle = g; c.fillRect(0, 0, w, h);
      /* 가로 성장선(층층이 자란 자국) */
      for (i = 0; i < 30; i++) {
        y = rnd() * h;
        c.strokeStyle = rnd() < 0.5 ? 'rgba(255,255,255,' + (0.20 + rnd() * 0.35).toFixed(2) + ')' : 'rgba(90,130,170,' + (0.10 + rnd() * 0.18).toFixed(2) + ')';
        c.lineWidth = 0.8 + rnd() * 1.8;
        c.beginPath(); c.moveTo(0, y);
        for (x = 0; x <= w; x += 16) c.lineTo(x, y + Math.sin(x * 0.05 + i * 1.3) * 3.2 + (rnd() - 0.5) * 2.2);
        c.stroke();
      }
      /* 세로 결(성장 줄기) */
      for (i = 0; i < 46; i++) {
        x = rnd() * w;
        c.strokeStyle = rnd() < 0.55 ? 'rgba(255,255,255,' + (0.14 + rnd() * 0.30).toFixed(2) + ')' : 'rgba(70,110,150,' + (0.08 + rnd() * 0.16).toFixed(2) + ')';
        c.lineWidth = 0.6 + rnd() * 1.6;
        c.beginPath(); c.moveTo(x, 0);
        for (y = 0; y <= h; y += 16) c.lineTo(x + Math.sin(y * 0.04 + i) * 3.0, y);
        c.stroke();
      }
      /* 내포물(작은 결정·기포) */
      for (i = 0; i < 90; i++) {
        x = rnd() * w; y = rnd() * h;
        var rr = 0.6 + rnd() * 1.8;
        c.fillStyle = rnd() < 0.5 ? 'rgba(255,255,255,0.55)' : 'rgba(110,150,190,0.28)';
        c.beginPath(); c.arc(x, y, rr, 0, 6.29); c.fill();
      }
      /* 끝부분 반짝임 */
      for (i = 0; i < 26; i++) { c.fillStyle = 'rgba(255,255,255,' + (0.5 + rnd() * 0.5).toFixed(2) + ')'; c.fillRect(rnd() * w, rnd() * h * 0.5, 1.4, 1.4); }
    });
  });
}
/* 발광 마스크 — 수정 끝(캔버스 위)만 밝게, 기저는 검게 */
function caveQuartzEmisTex() {
  return caveTexCache('qemis', function () {
    return caveCanvasTex(128, 128, function (c, w, h) {
      var rnd = caveRnd(913), i, x, y;
      c.fillStyle = '#000000'; c.fillRect(0, 0, w, h);
      var g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(0.30, 'rgba(255,255,255,0.55)');
      g.addColorStop(0.62, 'rgba(255,255,255,0.14)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g; c.fillRect(0, 0, w, h);
      for (i = 0; i < 18; i++) {
        x = rnd() * w;
        c.strokeStyle = 'rgba(255,255,255,' + (0.18 + rnd() * 0.35).toFixed(2) + ')'; c.lineWidth = 1 + rnd() * 2.2;
        c.beginPath(); c.moveTo(x, 0);
        for (y = 0; y <= h * 0.72; y += 12) c.lineTo(x + Math.sin(y * 0.07 + i) * 3, y);
        c.stroke();
      }
    });
  });
}
/* 현무암/흑요석 — 어두운 암반 + 균열 + 광물 알갱이 (몬스터 바위 몸체 · bumpMap 공용) */
function caveBasaltTex() {
  return caveTexCache('basalt', function () {
    return caveCanvasTex(256, 256, function (c, w, h) {
      var rnd = caveRnd(31337), i, k, dx, dy;
      c.fillStyle = '#2b3549'; c.fillRect(0, 0, w, h);
      for (i = 0; i < 120; i++) {
        var x = rnd() * w, y = rnd() * h, r = 5 + rnd() * 22, a = 0.08 + rnd() * 0.16, light = rnd() < 0.38;
        c.fillStyle = light ? 'rgba(120,142,182,' + a.toFixed(3) + ')' : 'rgba(4,7,14,' + (a + 0.08).toFixed(3) + ')';
        for (dx = -1; dx <= 1; dx++) for (dy = -1; dy <= 1; dy++) {
          c.beginPath(); c.ellipse(x + dx * w, y + dy * h, r, r * (0.4 + rnd() * 0.5), rnd() * 3.14, 0, 6.29); c.fill();
        }
      }
      /* 각진 암편(흑요석 파편) */
      for (i = 0; i < 26; i++) {
        var px = rnd() * w, py = rnd() * h, pr = 6 + rnd() * 16;
        c.beginPath();
        for (k = 0; k < 5; k++) { var a2 = k * 1.257 + rnd() * 0.5; var rx = px + Math.cos(a2) * pr * (0.6 + rnd() * 0.5), ry = py + Math.sin(a2) * pr * (0.6 + rnd() * 0.5); if (k === 0) c.moveTo(rx, ry); else c.lineTo(rx, ry); }
        c.closePath();
        c.fillStyle = rnd() < 0.55 ? 'rgba(12,17,28,0.5)' : 'rgba(120,145,185,0.10)'; c.fill();
      }
      /* 균열 */
      for (i = 0; i < 16; i++) {
        var cx = rnd() * w, cy = rnd() * h, ang = rnd() * 6.28;
        c.strokeStyle = 'rgba(2,4,10,0.8)'; c.lineWidth = 1.4 + rnd() * 1.6; c.beginPath(); c.moveTo(cx, cy);
        for (k = 0; k < 8; k++) { cx += Math.cos(ang + (rnd() - 0.5) * 1.1) * 10; cy += Math.sin(ang + (rnd() - 0.5) * 1.1) * 10; c.lineTo(cx, cy); }
        c.stroke();
      }
      for (i = 0; i < 34; i++) { c.fillStyle = 'rgba(150,200,240,' + (0.18 + rnd() * 0.30).toFixed(2) + ')'; c.fillRect(rnd() * w, rnd() * h, 1.5, 1.5); }
    });
  });
}
/* 용 비늘 — 겹겹 비늘 + 마모된 테두리(보스 갑주 · 가오리 날개) */
function caveScaleTex() {
  return caveTexCache('scale', function () {
    return caveCanvasTex(256, 256, function (c, w, h) {
      var rnd = caveRnd(8842), i, row, col;
      c.fillStyle = '#241c4a'; c.fillRect(0, 0, w, h);
      var sw = 32, shh = 26;
      for (row = 0; row < 11; row++) {
        for (col = -1; col < 9; col++) {
          var cx = col * sw + (row % 2 ? sw / 2 : 0), cy = row * shh;
          var gr = c.createRadialGradient(cx, cy - 4, 2, cx, cy + 6, sw * 0.82);
          gr.addColorStop(0, 'rgba(150,120,240,0.55)'); gr.addColorStop(0.55, 'rgba(70,48,140,0.5)'); gr.addColorStop(1, 'rgba(12,8,30,0.85)');
          c.fillStyle = gr;
          c.beginPath(); c.moveTo(cx - sw / 2, cy + shh * 0.15);
          c.quadraticCurveTo(cx - sw / 2, cy - shh * 0.55, cx, cy - shh * 0.72);
          c.quadraticCurveTo(cx + sw / 2, cy - shh * 0.55, cx + sw / 2, cy + shh * 0.15);
          c.quadraticCurveTo(cx + sw * 0.28, cy + shh * 0.72, cx, cy + shh * 0.86);
          c.quadraticCurveTo(cx - sw * 0.28, cy + shh * 0.72, cx - sw / 2, cy + shh * 0.15);
          c.closePath(); c.fill();
          c.strokeStyle = 'rgba(190,170,255,' + (0.20 + rnd() * 0.22).toFixed(2) + ')'; c.lineWidth = 1.4; c.stroke();
        }
      }
      for (i = 0; i < 40; i++) { c.fillStyle = 'rgba(210,180,255,' + (0.2 + rnd() * 0.4).toFixed(2) + ')'; c.fillRect(rnd() * w, rnd() * h, 1.5, 1.5); }
    });
  });
}
/* 균열 발광 마스크 — 검은 바탕에 갈라진 틈만 밝게(emissiveMap · 색은 emissive 로 지정) */
function caveFissureTex() {
  return caveTexCache('fissure', function () {
    return caveCanvasTex(256, 256, function (c, w, h) {
      var rnd = caveRnd(6021), i, k;
      c.fillStyle = '#000000'; c.fillRect(0, 0, w, h);
      for (i = 0; i < 14; i++) {
        var x = rnd() * w, y = rnd() * h, ang = rnd() * 6.28;
        for (k = 0; k < 3; k++) {
          c.strokeStyle = 'rgba(255,255,255,' + (0.22 / (k + 1)).toFixed(2) + ')';
          c.lineWidth = (7 - k * 2); c.beginPath(); c.moveTo(x, y);
          var xx = x, yy = y, aa = ang;
          for (var s = 0; s < 7; s++) { aa += (rnd() - 0.5) * 0.9; xx += Math.cos(aa) * 12; yy += Math.sin(aa) * 12; c.lineTo(xx, yy); }
          c.stroke();
        }
        c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, y);
        var x2 = x, y2 = y, a2 = ang;
        for (var s2 = 0; s2 < 7; s2++) { a2 += (rnd() - 0.5) * 0.9; x2 += Math.cos(a2) * 12; y2 += Math.sin(a2) * 12; c.lineTo(x2, y2); }
        c.stroke();
      }
      for (i = 0; i < 18; i++) { var gx = rnd() * w, gy = rnd() * h, gr = 3 + rnd() * 8; var g2 = c.createRadialGradient(gx, gy, 0, gx, gy, gr); g2.addColorStop(0, 'rgba(255,255,255,0.75)'); g2.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g2; c.fillRect(gx - gr, gy - gr, gr * 2, gr * 2); }
    });
  });
}

/* ══════════════════════════════════════════════════════════════════════════
   💠 (?v=191) 육각 수정 클러스터 빌더 — 비대칭 6각 기둥 + 뾰족한 6각 피라미드 끝
   · caveQuartzPrismGeo() : 기둥(6각 원뿔대) + 끝(6각 피라미드) → 버텍스 컬러로 면마다 다른 각짐
   · caveCrystalClusterGeo() : 클러스터 1개 = 합성 지오메트리 1개(InstancedMesh 장식용 · 드로우콜 최소)
   · caveBuildCrystalCluster() : 색별 합성 메시 + 현무암 기저 + 속발광 코어 (수정 장벽 · 거대 수호 수정용)
   ══════════════════════════════════════════════════════════════════════════ */
function caveGeoMerge(list) {
  var THREE = window.THREE;
  var gs = [], total = 0, i, hasUv = true, hasCol = true, hasNor = true;
  for (i = 0; i < list.length; i++) {
    var src = list[i].g || list[i];
    var g = src.index ? src.toNonIndexed() : src;
    if (list[i].m) g.applyMatrix4(list[i].m);
    if (!g.attributes.uv) hasUv = false;
    if (!g.attributes.color) hasCol = false;
    if (!g.attributes.normal) hasNor = false;
    gs.push(g); total += g.attributes.position.count;
  }
  var pos = new Float32Array(total * 3), nor = hasNor ? new Float32Array(total * 3) : null;
  var uv = hasUv ? new Float32Array(total * 2) : null, col = hasCol ? new Float32Array(total * 3) : null;
  var off = 0;
  for (i = 0; i < gs.length; i++) {
    var a = gs[i].attributes;
    pos.set(a.position.array, off * 3);
    if (nor) nor.set(a.normal.array, off * 3);
    if (uv) uv.set(a.uv.array, off * 2);
    if (col) col.set(a.color.array, off * 3);
    off += a.position.count;
  }
  var out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  if (nor) out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  if (uv) out.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  if (col) out.setAttribute('color', new THREE.BufferAttribute(col, 3));
  if (!nor) out.computeVertexNormals();
  return out;
}
/* 6각 수정 기둥 1자루 — 아래(y=0)에서 위로 뻗어 6각 피라미드 끝으로 모난다 */
function caveQuartzPrismGeo(rBase, rTop, hBody, hTip, seed) {
  var THREE = window.THREE;
  var body = new THREE.CylinderGeometry(rTop, rBase, hBody, 6, 1, true);
  body.translate(0, hBody / 2, 0);
  var tip = new THREE.ConeGeometry(rTop, hTip, 6, 1, true);
  tip.translate(0, hBody + hTip / 2, 0);
  var g = caveGeoMerge([{ g: body }, { g: tip }]);
  var pos = g.attributes.position, uv = g.attributes.uv, n = pos.count, i;
  var total = (hBody + hTip) || 1;
  for (i = 0; i < n; i++) uv.setY(i, Math.max(0, Math.min(1, pos.getY(i) / total)));
  g.computeVertexNormals();      /* 비인덱스 → 면마다 각진 플랫 노멀 */
  var cols = new Float32Array(n * 3);
  var shade = [1.0, 0.80, 0.90, 0.70, 0.95, 0.84, 0.76, 0.88, 0.93, 0.72, 0.97, 0.82];
  for (i = 0; i < n; i += 3) {
    var cy = (pos.getY(i) + pos.getY(i + 1) + pos.getY(i + 2)) / 3;
    var f = shade[(((i / 3) * 7 + (seed || 0)) % shade.length + shade.length) % shade.length];
    var s = Math.min(1, f * (cy > hBody ? 1.10 : 1.0));
    for (var k = 0; k < 3; k++) { cols[(i + k) * 3] = s; cols[(i + k) * 3 + 1] = s; cols[(i + k) * 3 + 2] = s; }
  }
  g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  return g;
}
/* 현무암 기저(작은 어두운 바위 덩어리) — 클러스터 아래에 박혀 바닥/벽에서 자란 듯한 뿌리 */
function caveClusterBasePart(r, spread) {
  var THREE = window.THREE;
  var g = new THREE.IcosahedronGeometry(1, 1);
  var pos = g.attributes.position, n = pos.count, i, cols = new Float32Array(n * 3), uvs = new Float32Array(n * 2);
  for (i = 0; i < n; i++) {
    var x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    var d = 1 + caveN3(x * 1.7 + 3.1, y * 1.7, z * 1.7) * 0.28;
    pos.setXYZ(i, x * d, y * d * 0.5, z * d);
    var sh = 0.26 + caveN3(x * 2.4, y * 2.4 + 1.1, z * 2.4) * 0.09;
    cols[i * 3] = sh * 0.86; cols[i * 3 + 1] = sh * 0.94; cols[i * 3 + 2] = sh * 1.12;
    uvs[i * 2] = 0.5; uvs[i * 2 + 1] = 0.02;      /* 발광 마스크 맨 아래(어둠) */
  }
  g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  g.computeVertexNormals();
  var m = new THREE.Matrix4().compose(new THREE.Vector3(0, 0.02, 0), new THREE.Quaternion(), new THREE.Vector3(r + spread * 0.9, Math.max(r * 0.42, 0.075), r + spread * 0.9));
  return { g: g, m: m };
}
/* 클러스터 1개의 합성 지오메트리(장식용 InstancedMesh) — 5~9자루 비대칭 · 기저 포함 · 높이 약 1.0 단위 */
function caveCrystalClusterGeo(seed, opt) {
  var THREE = window.THREE;
  opt = opt || {};
  var rnd = caveRnd((seed >>> 0) || 1);
  var n = opt.prisms == null ? 6 : opt.prisms;
  var h = opt.h == null ? 1.0 : opt.h, r = opt.r == null ? 0.14 : opt.r, spread = opt.spread == null ? 0.30 : opt.spread;
  var parts = [], k;
  if (opt.matrix !== false) parts.push(caveClusterBasePart(r, spread));
  var up = new THREE.Vector3(0, 1, 0);
  for (k = 0; k < n; k++) {
    var main = (k === 0);
    var ang = (k * 2.39996) + rnd() * 1.2;
    var dist = main ? 0 : (0.18 + rnd() * 0.82) * spread;
    var hh = (main ? 0.82 + rnd() * 0.18 : 0.34 + rnd() * 0.58) * h;
    var rb = (main ? 1.05 : 0.48 + rnd() * 0.46) * r;
    var hBody = hh * (0.62 + rnd() * 0.12), hTip = Math.max(0.05, hh - hBody);
    var pg = caveQuartzPrismGeo(rb, rb * 0.80, hBody, hTip, (seed || 1) + k * 17);
    var dir = new THREE.Vector3(Math.cos(ang) * (main ? 0.06 : 0.62), 1, Math.sin(ang) * (main ? 0.06 : 0.62)).normalize();
    var q = new THREE.Quaternion().setFromUnitVectors(up, dir);
    q.multiply(new THREE.Quaternion().setFromAxisAngle(up, rnd() * 6.283));
    var m = new THREE.Matrix4().compose(new THREE.Vector3(Math.cos(ang) * dist, 0, Math.sin(ang) * dist), q, new THREE.Vector3(1, 1, 1));
    parts.push({ g: pg, m: m });
  }
  return caveGeoMerge(parts);
}
/* 석영 재질 — 성장선 텍스처 + 강한 광택 + 끝발광(emissiveMap) · 버텍스 컬러(면 각짐) */
function caveQuartzMaterial(hueHex, opt) {
  opt = opt || {};
  var hue = hueHex == null ? 0x9fe8ff : hueHex;
  var col = caveHexLin(opt.color == null ? 0xffffff : opt.color);
  if (opt.color == null && opt.tint !== false) {
    /* 몸체는 hue 를 어둡게 깔아 유리질 색을 살리고, 끝부분만 emissiveMap 으로 발광 */
    col = caveHexLin(hue); col.multiplyScalar(opt.body == null ? 0.6 : opt.body);
  }
  return new THREE.MeshPhongMaterial({
    map: caveQuartzTex(), emissiveMap: caveQuartzEmisTex(),
    color: col,
    emissive: caveHexLin(hue),
    emissiveIntensity: opt.emi == null ? 0.9 : opt.emi,
    shininess: opt.shin == null ? 120 : opt.shin, specular: caveHexLin(0xe8f8ff),
    transparent: true, opacity: opt.op == null ? 0.95 : opt.op,
    vertexColors: true, side: opt.double ? THREE.DoubleSide : THREE.FrontSide
  });
}
/* 수정 장벽 · 거대 수호 수정용 클러스터 그룹 — 색별 합성 메시 + 현무암 기저 + 속발광 코어 */
function caveBuildCrystalCluster(opts) {
  var THREE = window.THREE;
  opts = opts || {};
  var seed = opts.seed || 1, rnd = caveRnd(seed), i, k;
  var colors = (opts.colors && opts.colors.length) ? opts.colors : [0x7de8f7];
  var n = opts.prisms || 6, h = opts.h == null ? 1.0 : opts.h, r = opts.r == null ? 0.14 : opts.r, spread = opts.spread == null ? 0.3 : opts.spread;
  var up = new THREE.Vector3(0, 1, 0);
  var groups = {};
  function push(key, g, m) { if (!groups[key]) groups[key] = []; groups[key].push({ g: g, m: m }); }
  if (opts.matrix !== false) { var bp = caveClusterBasePart(r, spread); push('base', bp.g, bp.m); }
  for (k = 0; k < n; k++) {
    var main = (k === 0);
    var ang = (k * 2.39996) + rnd() * 1.0 + (opts.ang0 || 0);
    var dist = main ? 0 : (0.16 + rnd() * 0.84) * spread;
    var hh = (main ? (opts.mainH || 0.86) : (0.28 + rnd() * 0.56)) * h;
    var rb = (main ? (opts.mainR || 1.15) : 0.46 + rnd() * 0.44) * r;
    var hBody = hh * (0.62 + rnd() * 0.10), hTip = Math.max(0.05, hh - hBody);
    var pg = caveQuartzPrismGeo(rb, rb * 0.80, hBody, hTip, seed + k * 13);
    var dir = new THREE.Vector3(Math.cos(ang) * (main ? 0.05 : 0.58), 1, Math.sin(ang) * (main ? 0.05 : 0.58)).normalize();
    var q = new THREE.Quaternion().setFromUnitVectors(up, dir);
    q.multiply(new THREE.Quaternion().setFromAxisAngle(up, rnd() * 6.283));
    var m = new THREE.Matrix4().compose(new THREE.Vector3(Math.cos(ang) * dist, 0, Math.sin(ang) * dist), q, new THREE.Vector3(1, 1, 1));
    push(main ? 0 : (1 + (k % Math.max(1, colors.length - 1))), pg, m);
  }
  var group = new THREE.Group();
  for (var key in groups) {
    if (!groups.hasOwnProperty(key)) continue;
    var geo = caveGeoMerge(groups[key]);
    var mat;
    if (key === 'base') {
      mat = new THREE.MeshPhongMaterial({ map: caveBasaltTex(), bumpMap: caveBasaltTex(), bumpScale: 0.03, color: caveHexLin(0x8a98b4), vertexColors: true, shininess: 12, specular: caveHexLin(0x24324a) });
    } else {
      var ci = (+key) % colors.length;
      mat = caveQuartzMaterial(colors[ci], { emi: opts.emi == null ? 0.95 : opts.emi, op: opts.op == null ? 0.94 : opts.op });
    }
    var mesh = new THREE.Mesh(geo, mat);
    mesh.userData.clusterPart = key;
    group.add(mesh);
  }
  /* 속살 발광 코어 — 가산 반투명(값싼 기본 재질 · 내부에서 은은하게) */
  if (opts.core !== false) {
    var coreH = (opts.coreH == null ? h * 0.52 : opts.coreH);
    var core = new THREE.Mesh(new THREE.OctahedronGeometry(Math.max(0.06, r * 0.52), 0),
      new THREE.MeshBasicMaterial({ color: caveHexLin(colors[0]), transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
    core.position.y = coreH; core.scale.set(1, Math.max(1.4, opts.coreStretch || 2.6), 1);
    core.raycast = function () {};
    group.add(core);
    group.userData.core = core;
  }
  group.userData.prismCount = n;
  return group;
}

/* ══════════════════════════════════════════════════════════════════════════
   🪨 (?v=190) 유기적 자연 해식동굴 — 절차 지오메트리 빌더
   · 소음 변위 바위 벽(+위로 기우는 둥근 금고) · 위로 퍼지는 자연석 기둥 · 곡면 천장 돔
   · 벽 밑동 바위 · 석순 · 종유석 · 현무암 리브 아치 — 전부 InstancedMesh(드로우콜 최소)
   ══════════════════════════════════════════════════════════════════════════ */
function caveSstep(a, b, x) {
  var t = (x - a) / (b - a);
  if (t < 0) t = 0; else if (t > 1) t = 1;
  return t * t * (3 - 2 * t);
}
function caveN3(x, y, z) {
  return Math.sin(x * 1.31 + y * 1.73 + z * 0.91) * 0.52 +
         Math.sin(x * 0.67 - y * 1.13 + z * 1.91 + 1.7) * 0.30 +
         Math.sin(x * 2.47 + y * 0.83 - z * 1.67 + 4.2) * 0.18;
}
function caveColorAttr(g, fn) {
  var pos = g.attributes.position, n = pos.count, cols = new Float32Array(n * 3), i;
  for (i = 0; i < n; i++) {
    var c = fn(pos.getX(i), pos.getY(i), pos.getZ(i), i);
    cols[i * 3] = c[0]; cols[i * 3 + 1] = c[1]; cols[i * 3 + 2] = c[2];
  }
  g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  return g;
}
/* 바위 벽 슬래브 — x축 방향 길이 P · 두께 T · 높이 CAVE_H+2.0
   아래 3.0m 는 충돌면 ±0.22m 안에서만 울퉁불퉁(플레이어가 뚫고 못 감) · 그 위는 복도 안쪽으로 기울며 둥근 금고(vault)를 만든다 */
function caveWallGeo(seed) {
  var P = CAVE_P, T = CAVE_T, HH = CAVE_H + 2.0;
  var g = new THREE.BoxGeometry(P + 0.06, HH, T, 6, 8, 2);
  g.translate(0, HH / 2, 0);
  var pos = g.attributes.position, n = pos.count, i;
  var cols = new Float32Array(n * 3);
  for (i = 0; i < n; i++) {
    var x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    var s = z / (T / 2); if (s > 1) s = 1; else if (s < -1) s = -1;
    var af = Math.abs(s);
    var edge = caveSstep(P * 0.5, P * 0.5 - 1.15, Math.abs(x));
    var wob = caveN3(x * 0.42 + seed, y * 0.62 + seed * 1.3, seed * 0.7) * 0.13 +
              caveN3(x * 1.05 + seed * 2.1, y * 1.35 + seed, 2.3) * 0.055 +
              caveN3(x * 2.3 + seed, y * 2.4 + seed * 0.5, 5.1) * 0.03;
    var lean = caveSstep(3.0, CAVE_H - 0.25, y) * 1.18;
    var flare = Math.max(0, 1 - y / 0.7) * 0.08;
    pos.setZ(i, z + s * (wob * (0.45 + 0.55 * edge) + lean - flare * (1 - 0.4 * edge)));
    if (af > 0.05) pos.setX(i, x + caveN3(y * 0.5 + seed, z * 1.4 + seed, seed * 0.3) * 0.11 * edge);
    var sh = 0.84 + caveN3(x * 0.75 + seed, y * 0.85 + seed * 0.5, seed) * 0.10 - caveSstep(2.8, CAVE_H + 1.0, y) * 0.16;
    cols[i * 3] = sh * 0.94; cols[i * 3 + 1] = sh * 0.99; cols[i * 3 + 2] = sh * 1.08;
  }
  g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  g.computeVertexNormals();
  return g;
}
/* 자연석 기둥 — 밑동 반경 0.53m(충돌면 +0.23m 안: 복도 유지) · 위로 갈수록 퍼져 둥근 모서리·천장 금고를 메운다 */
function cavePillarGeo(seed) {
  var HH = CAVE_H + 2.0;
  var g = new THREE.CylinderGeometry(1, 1, HH, 6, 4, true);
  g.translate(0, HH / 2, 0);
  var pos = g.attributes.position, n = pos.count, i;
  var cols = new Float32Array(n * 3);
  for (i = 0; i < n; i++) {
    var x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    var rr = Math.sqrt(x * x + z * z);
    if (rr < 0.001) { cols[i * 3] = 0.5; cols[i * 3 + 1] = 0.56; cols[i * 3 + 2] = 0.66; continue; }
    var ang = Math.atan2(z, x);
    var lean = caveSstep(3.0, CAVE_H - 0.25, y) * 1.35;
    var nz = caveN3(Math.cos(ang) * 1.9 + seed, y * 0.75 + seed, Math.sin(ang) * 1.9 + seed * 0.6);
    var r = 0.53 + lean + nz * (0.04 + lean * 0.20);
    pos.setX(i, Math.cos(ang) * r); pos.setZ(i, Math.sin(ang) * r);
    var sh = 0.84 + nz * 0.09 - caveSstep(3.0, CAVE_H + 1.0, y) * 0.14;
    cols[i * 3] = sh * 0.94; cols[i * 3 + 1] = sh * 0.99; cols[i * 3 + 2] = sh * 1.08;
  }
  g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  g.computeVertexNormals();
  return g;
}
/* 둥근 해식 바위 — 울퉁불퉁한 구체(소음 변위) */
function caveBoulderGeo(seed) {
  var g = new THREE.IcosahedronGeometry(1, 1);
  var pos = g.attributes.position, n = pos.count, i;
  var cols = new Float32Array(n * 3);
  for (i = 0; i < n; i++) {
    var x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    var d = 1 + caveN3(x * 1.55 + seed, y * 1.55 + seed * 1.7, z * 1.55 + seed * 0.6) * 0.26;
    pos.setXYZ(i, x * d, y * d, z * d);
    var sh = 0.80 + caveN3(x * 2.1 + seed, y * 2.1, z * 2.1 + seed) * 0.13;
    cols[i * 3] = sh * 0.92; cols[i * 3 + 1] = sh * 0.98; cols[i * 3 + 2] = sh * 1.08;
  }
  g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  g.computeVertexNormals();
  return g;
}
/* 종유석(hang=true)/석순 — 뾰족한 결정형 원뿔(능선 변위) · 밑동 y=1, 끝 y=0(hang) 또는 밑동 y=0, 끝 y=1 */
function caveSpikeGeo(seed, hang) {
  var g = new THREE.ConeGeometry(1, 1, 5, 3, false);
  if (hang) g.rotateX(Math.PI);
  g.translate(0, 0.5, 0);
  var pos = g.attributes.position, n = pos.count, i;
  var cols = new Float32Array(n * 3);
  for (i = 0; i < n; i++) {
    var x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    var rr = Math.sqrt(x * x + z * z);
    if (rr > 0.001) {
      var ang = Math.atan2(z, x);
      var ridge = 1 + 0.24 * Math.sin(ang * 3 + seed + y * 4.0) + 0.11 * Math.sin(ang * 5 - y * 6.0 + seed * 2);
      pos.setX(i, Math.cos(ang) * rr * ridge); pos.setZ(i, Math.sin(ang) * rr * ridge);
    }
    var sh = 0.64 + y * 0.40 + caveN3(x * 2, y * 3 + seed, z * 2) * 0.06;
    cols[i * 3] = sh * 0.92; cols[i * 3 + 1] = sh * 0.98; cols[i * 3 + 2] = sh * 1.10;
  }
  g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  g.computeVertexNormals();
  return g;
}
/* 천장 높이 함수 — 요철 ±0.37m(최소 5.53m) + 특별한 칸(스위치·상자·입구·출구·보스방) 그로토 돔 */
function caveCeilHeight(x, z) {
  var y = CAVE_H + 0.21 * Math.sin(x * 0.42 + 1.3) * Math.sin(z * 0.38 + 0.7) +
                   0.10 * Math.sin(x * 0.95 + 2.1) * Math.cos(z * 0.83 + 0.4) +
                   0.06 * Math.sin((x + z) * 1.9 + 0.5);
  var sp = CAVE.ceilSpecials;
  if (sp) for (var i = 0; i < sp.length; i++) {
    var s = sp[i], dx = x - s.x, dz = z - s.z, d = Math.sqrt(dx * dx + dz * dz);
    if (d < s.r) { var t = 1 - d / s.r; y += s.h * t * t * (3 - 2 * t); }
  }
  return y;
}
/* 바닥 얕은 물결·물웅덩이 반짝임 텍스처(한 장 — 타일 반복 없음) */
function cavePuddleTex() {
  var cv = document.createElement('canvas'); cv.width = 512; cv.height = 512;
  var c = cv.getContext('2d'), rnd = caveRnd(4242), i, k;
  c.clearRect(0, 0, 512, 512);
  var n = CAVE.lowFx ? 30 : 74;
  for (i = 0; i < n; i++) {
    var x = rnd() * 512, y = rnd() * 512, r = 14 + rnd() * 30;
    var g = c.createRadialGradient(x, y, r * 0.1, x, y, r * 1.5);
    g.addColorStop(0, 'rgba(120,230,255,0.30)'); g.addColorStop(0.55, 'rgba(60,170,220,0.15)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g;
    c.beginPath(); c.ellipse(x, y, r * 1.5, r * (0.42 + rnd() * 0.3), rnd() * 3.14, 0, 6.29); c.fill();
    c.strokeStyle = 'rgba(190,245,255,' + (0.16 + rnd() * 0.20).toFixed(2) + ')';
    c.lineWidth = 1.2 + rnd() * 1.4;
    for (k = 0; k < 2; k++) {
      c.beginPath(); c.ellipse(x, y, r * (0.5 + k * 0.42), r * (0.2 + k * 0.19), 0, 0, 6.29); c.stroke();
    }
  }
  var tex = new THREE.CanvasTexture(cv); tex.encoding = THREE.sRGBEncoding;
  try { var g2 = caveBridge(); tex.anisotropy = Math.min(4, (g2 && g2.maxAniso) || 4); } catch (e) {}
  return tex;
}

/* ══════════════════════════════════════════════════════════════════════════
   🎬🐉 (?v=200) 한 장면 몰빵 2단계 — 해식동굴 고화질 헬퍼
   · caveWetTex()   : 젖은 현무암 스페큘러(반사) 맵 — 물웅덩이·물방울이 밝을수록 빛을 반사
   · caveBuildHeroFx(): 워시 포인트라이트 4개 · 천장 빛내림 3개 · 보스방 열수 균열 · 수정 섬광 · 발광 입자(불씨+플랑크톤)
   · caveHeroTick(dt): 빛내림·열수 균열·입자·물웅덩이 리플·수정 코어 맥동 · 스위치 바닥 글로우
   ══════════════════════════════════════════════════════════════════════════ */
function caveWetTex() {
  return caveTexCache('wet', function () {
    var t = caveCanvasTex(256, 256, function (c, w, h) {
      var rnd = caveRnd(20480), i, dx, dy;
      c.fillStyle = '#10181e'; c.fillRect(0, 0, w, h);
      /* 젖은 웅덩이 얼룩 — 밝을수록 반사가 강하다(타일 이음매 없이 3×3 되풀이) */
      for (i = 0; i < 64; i++) {
        var x = rnd() * w, y = rnd() * h, r = 10 + rnd() * 28, a = 0.30 + rnd() * 0.55;
        var g = c.createRadialGradient(x, y, 1, x, y, r);
        g.addColorStop(0, 'rgba(235,250,255,' + a.toFixed(2) + ')');
        g.addColorStop(0.55, 'rgba(150,220,240,' + (a * 0.45).toFixed(2) + ')');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = g;
        for (dx = -1; dx <= 1; dx++) for (dy = -1; dy <= 1; dy++) {
          c.beginPath(); c.ellipse(x + dx * w, y + dy * h, r, r * (0.45 + rnd() * 0.42), rnd() * 3.14, 0, 6.29); c.fill();
        }
      }
      /* 물방울 반점 */
      for (i = 0; i < 260; i++) {
        var rr = 0.8 + rnd() * 2.3;
        c.fillStyle = 'rgba(240,252,255,' + (0.30 + rnd() * 0.55).toFixed(2) + ')';
        c.beginPath(); c.arc(rnd() * w, rnd() * h, rr, 0, 6.29); c.fill();
      }
    });
    t.encoding = THREE.LinearEncoding || t.encoding;
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(17, 17);
    return t;
  });
}
/* 빛내림 콘 1개 — 정점 색으로 천장(밝음)→바닥(은은) 수직 그라데이션 · 가산 반투명 */
function caveShaftCone(rad, h, hex, op, segs) {
  var THREE = window.THREE;
  var geo = new THREE.ConeGeometry(rad, h, segs || 22, 4, true);
  var pos = geo.attributes.position, n = pos.count, cols = new Float32Array(n * 3), i;
  var col = caveHexLin(hex);
  for (i = 0; i < n; i++) {
    var t = (pos.getY(i) + h / 2) / h; if (t < 0) t = 0; else if (t > 1) t = 1;
    var b = 0.03 + 0.97 * Math.pow(t, 2.3);
    cols[i * 3] = col.r * b; cols[i * 3 + 1] = col.g * b; cols[i * 3 + 2] = col.b * b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  var mat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false });
  var mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = 5; mesh.raycast = function () {};
  return { mesh: mesh, mat: mat };
}
/* 해식동굴 고화질 한 장면 몰빵 — caveBuildScene 마지막에 호출 */
function caveBuildHeroFx(plan) {
  var THREE = window.THREE;
  if (!THREE || !CAVE.scene) return null;
  var sc = CAVE.scene, low = CAVE.lowFx, i;
  var rnd = caveRnd((CAVE.seed ^ 0x51ed270b) >>> 0);
  var tc = new THREE.Color();
  var hero = { built: false, rays: [], vents: [], wash: 0, motes: 0, plankton: 0, embers: 0, flares: 0, boss: null };
  CAVE.hero = hero;

  /* ① 동굴 전용 포인트라이트 워시 4개 추가(기존 다이내믹 2 + 4 = 6개) — 가까운 발광체 색으로 벽·바닥을 물들인다 */
  CAVE.wash = [];
  for (i = 0; i < 4; i++) {
    var wl = new THREE.PointLight(caveHexLin(0x22d3ee), 0, 13, 1.5);
    wl.position.set(0, 1.6, 0); sc.add(wl); CAVE.wash.push(wl);
  }
  hero.wash = CAVE.wash.length;

  /* ② 천장 빛내림(god rays) 3개 — 입구(청록) · 중반(옅은 청백) · 보스방(열수 호박빛) · 저사양은 2개 */
  var path = CAVE.path || [];
  var bossCell = path.length >= 2 ? path[path.length - 2] : null;
  var bossX = bossCell ? caveCellX(bossCell.c) : caveCellX(CAVE.exit.c);
  var bossZ = bossCell ? caveCellZ(bossCell.r) : caveCellZ(CAVE.exit.r);
  hero.boss = { x: caveR2(bossX), z: caveR2(bossZ) };
  var raySpots = [{ x: caveCellX(CAVE.start.c), z: caveCellZ(CAVE.start.r), color: 0x7fe8ff, k: 1.0, r: 1.85 }];
  if (path.length) { var mid = path[Math.floor(path.length * 0.5)]; raySpots.push({ x: caveCellX(mid.c), z: caveCellZ(mid.r), color: 0xbfe9ff, k: 0.78, r: 1.65 }); }
  raySpots.push({ x: bossX, z: bossZ, color: 0xffb066, k: 0.85, r: 2.15 });
  for (i = 0; i < raySpots.length; i++) {
    if (low && i === 1) continue;
    var rs = raySpots[i];
    var ch = Math.max(4.6, caveCeilHeight(rs.x, rs.z) - 0.2);
    var hgt = ch - 0.1;
    var outer = caveShaftCone(rs.r, hgt, rs.color, 0.0, low ? 14 : 22);
    outer.mesh.position.set(rs.x, hgt / 2 + 0.02, rs.z);
    sc.add(outer.mesh);
    var inner = caveShaftCone(rs.r * 0.52, hgt, 0xffffff, 0.0, low ? 10 : 16);
    inner.mesh.position.set(rs.x, hgt / 2 + 0.02, rs.z);
    sc.add(inner.mesh);
    hero.rays.push({ outer: outer.mesh, omat: outer.mat, inner: inner.mesh, imat: inner.mat, base: 0.075 * rs.k, ph: i * 1.9, x: rs.x, z: rs.z });
  }

  /* ③ 보스방 해저 열수 균열 — 용암빛 균열 데칼 + 수증기 빛기둥 + 발광 에미터(포인트라이트가 따라온다) */
  var ventOff = low
    ? [[-2.5, -1.2], [2.3, 1.4]]
    : [[-2.6, -1.3], [2.45, 1.35], [-0.3, 2.75], [1.7, -2.4]];
  for (i = 0; i < ventOff.length; i++) {
    var vx = bossX + ventOff[i][0], vz = bossZ + ventOff[i][1];
    var warm = (i !== 2);            /* 3번째(문 쪽)만 해저 청록 열수 — 나머지는 용암 호박·주황 */
    var vcol = warm ? (i === 1 ? 0xff8a2e : 0xff6a1f) : 0x3fe0ff;
    var fm = new THREE.MeshBasicMaterial({ map: caveFissureTex(), color: caveHexLin(vcol), transparent: true, opacity: 0.72, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
    var fgeo = new THREE.CircleGeometry(1.35 + rnd() * 0.45, low ? 16 : 26);
    var fd = new THREE.Mesh(fgeo, fm);
    fd.rotation.x = -Math.PI / 2; fd.rotation.z = rnd() * 6.283; fd.position.set(vx, 0.045, vz); fd.renderOrder = 2; fd.raycast = function () {};
    sc.add(fd);
    var vc = caveShaftCone(0.62 + rnd() * 0.18, 2.6, vcol, 0.0, low ? 8 : 12);
    vc.mesh.position.set(vx, 1.3, vz); vc.mesh.rotation.x = Math.PI;   /* 꼭지가 바닥(열수 구멍)을 향해 위로 퍼지는 수증기 기둥 */
    sc.add(vc.mesh);
    var ve = { x: vx, y: 0.95, z: vz, color: vcol, strength: 0.82 };
    CAVE.lights.push(ve);
    hero.vents.push({ decal: fd, dmat: fm, col: vc.mesh, cmat: vc.mat, emit: ve, ph: rnd() * 6.283, x: caveR2(vx), z: caveR2(vz), color: vcol });
  }

  /* ④ 육각 수정 내부 코어 섬광 — 수정 꼭지마다 작은 섬광 Points 1 draw(가산 · 색은 수정색) */
  var cd = CAVE.crystalData || [];
  if (cd.length) {
    var fpos = new Float32Array(cd.length * 3), fcol = new Float32Array(cd.length * 3);
    for (i = 0; i < cd.length; i++) {
      fpos[i * 3] = cd[i].x; fpos[i * 3 + 1] = cd[i].y; fpos[i * 3 + 2] = cd[i].z;
      caveLin(tc, cd[i].color); tc.multiplyScalar(1.35);
      fcol[i * 3] = tc.r; fcol[i * 3 + 1] = tc.g; fcol[i * 3 + 2] = tc.b;
    }
    var fg = new THREE.BufferGeometry();
    fg.setAttribute('position', new THREE.BufferAttribute(fpos, 3));
    fg.setAttribute('color', new THREE.BufferAttribute(fcol, 3));
    var fmat = new THREE.PointsMaterial({ size: 0.46, map: CAVE.haloTex, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true, sizeAttenuation: true, toneMapped: false });
    var fpts = new THREE.Points(fg, fmat); fpts.renderOrder = 4;
    sc.add(fpts); CAVE.flarePts = fpts;
    CAVE.flareMat = fmat; hero.flares = cd.length;
  } else { CAVE.flarePts = null; CAVE.flareMat = null; }

  /* ⑤ 떠다니는 불씨 + 심해 발광 플랑크톤 — Points 1 draw(164개) · 플랑크톤은 내 주위, 불씨는 열수 균열에서 상승 */
  var nPlank = low ? 36 : 116, nEmb = low ? 16 : 48;
  var total = nPlank + nEmb;
  var mpos = new Float32Array(total * 3), mcol = new Float32Array(total * 3), md = [];
  var pcols = [0x67e8f9, 0x22d3ee, 0xc084fc, 0xffd166, 0x7dd3fc];
  var ecols = [0xffb347, 0xff7a2a, 0xffd166, 0x22d3ee];
  function pushCol(o, hex, mul) { caveLin(tc, hex); tc.multiplyScalar(mul == null ? 1 : mul); o.cr = tc.r; o.cg = tc.g; o.cb = tc.b; }
  for (i = 0; i < nPlank; i++) {
    var po = { kind: 0, bx: (rnd() - 0.5) * 16, by: 0.35 + rnd() * 4.1, bz: (rnd() - 0.5) * 16, ph: rnd() * 6.283, sp: 0.22 + rnd() * 0.5, amp: 0.35 + rnd() * 0.7 };
    pushCol(po, pcols[i % pcols.length], 0.9); md.push(po);
  }
  for (i = 0; i < nEmb; i++) {
    var vent = hero.vents.length ? hero.vents[i % hero.vents.length] : { x: bossX, z: bossZ };
    var eo = { kind: 1, ax: vent.x + (rnd() - 0.5) * 1.4, az: vent.z + (rnd() - 0.5) * 1.4, ph: rnd() * 6.283, sp: 0.32 + rnd() * 0.5, r: 0.12 + rnd() * 0.4, y0: rnd() * 3.4 };
    pushCol(eo, ecols[i % ecols.length], 1.0); md.push(eo);
  }
  var mg = new THREE.BufferGeometry();
  mg.setAttribute('position', new THREE.BufferAttribute(mpos, 3));
  mg.setAttribute('color', new THREE.BufferAttribute(mcol, 3));
  var mmat = new THREE.PointsMaterial({ size: 0.2, map: CAVE.haloTex, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true, sizeAttenuation: true, toneMapped: false });
  var mpts = new THREE.Points(mg, mmat); mpts.frustumCulled = false; mpts.renderOrder = 4;
  sc.add(mpts);
  CAVE.motes = mpts; CAVE.motesData = md;
  hero.motes = total; hero.plankton = nPlank; hero.embers = nEmb;

  hero.built = true;
  return hero;
}
/* 불씨·플랑크톤 입자 틱 — 플랑크톤은 플레이어 주위를 느리게 떠돌고, 불씨는 열수 균열에서 피어올라 사라진다 */
function caveMotesTick(t) {
  var pts = CAVE.motes, md = CAVE.motesData;
  if (!pts || !md) return;
  var pos = pts.geometry.attributes.position.array, col = pts.geometry.attributes.color.array;
  var px = CAVE.player.x, pz = CAVE.player.z, i, o, x, y, z, b, ox, oz, w;
  for (i = 0; i < md.length; i++) {
    o = md[i];
    if (o.kind === 0) {
      ox = ((o.bx + Math.sin(t * o.sp + o.ph) * o.amp + 8) % 16 + 16) % 16 - 8;
      oz = ((o.bz + Math.cos(t * o.sp * 0.8 + o.ph * 1.3) * o.amp + 8) % 16 + 16) % 16 - 8;
      y = o.by + Math.sin(t * o.sp * 1.2 + o.ph) * 0.32;
      if (y < 0.12) y = 0.12; else if (y > 5.4) y = 5.4;
      x = px + ox; z = pz + oz;
      b = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.25 + o.ph * 1.7));
    } else {
      w = (o.y0 + t * o.sp) % 3.4;                     /* 상승 0→3.4m 반복 */
      y = 0.12 + w;
      x = o.ax + Math.sin(t * 0.7 + o.ph) * o.r;
      z = o.az + Math.cos(t * 0.55 + o.ph) * o.r;
      b = Math.sin(Math.PI * (w / 3.4));               /* 중간에서 밝고 양끝에서 흐려짐 */
      b = 0.12 + 0.88 * b;
    }
    pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
    col[i * 3] = o.cr * b; col[i * 3 + 1] = o.cg * b; col[i * 3 + 2] = o.cb * b;
  }
  pts.geometry.attributes.position.needsUpdate = true;
  pts.geometry.attributes.color.needsUpdate = true;
}
/* 한 장면 몰빵 틱 — 빛내림·열수 균열·수정 섬광·물웅덩이 리플·스위치 바닥 글로우 */
function caveHeroTick(dt) {
  var h = CAVE.hero, t = CAVE.elapsed, i, r, v, s;
  if (!h || !h.built) return;
  for (i = 0; i < h.rays.length; i++) {
    r = h.rays[i];
    var pulse = 0.78 + 0.22 * Math.sin(t * 0.55 + r.ph);
    r.omat.opacity = r.base * pulse;
    r.imat.opacity = r.base * 0.30 * (0.7 + 0.3 * Math.sin(t * 0.7 + r.ph * 1.7));
    var sway = Math.sin(t * 0.24 + r.ph) * 0.055, sway2 = Math.cos(t * 0.19 + r.ph * 0.7) * 0.04;
    r.outer.rotation.z = sway; r.outer.rotation.x = sway2;
    r.inner.rotation.z = -sway * 0.7; r.inner.rotation.x = -sway2 * 0.7;
  }
  for (i = 0; i < h.vents.length; i++) {
    v = h.vents[i];
    var vp = 0.55 + 0.35 * Math.sin(t * 2.1 + v.ph);
    v.dmat.opacity = 0.50 + vp * 0.42;
    v.cmat.opacity = 0.04 + vp * 0.07;
    v.emit.strength = 0.62 + vp * 0.42;
    var vs = 1 + 0.03 * Math.sin(t * 1.8 + v.ph);
    v.decal.scale.set(vs, vs, 1);
  }
  if (CAVE.flareMat) {
    CAVE.flareMat.size = 0.42 + 0.08 * Math.sin(t * 3.1);
    CAVE.flareMat.opacity = 0.74 + 0.2 * Math.sin(t * 2.3);
  }
  if (CAVE.crystalCore && CAVE.crystalCore.material) CAVE.crystalCore.material.opacity = 0.26 + 0.12 * Math.sin(t * 2.5);
  if (CAVE.puddleMesh && CAVE.puddleMesh.material) {
    CAVE.puddleMesh.material.opacity = 0.78 + 0.12 * Math.sin(t * 0.9);
    var pm = CAVE.puddleMesh.material.map;
    if (pm) { pm.offset.x = t * 0.0045 % 1; pm.offset.y = t * 0.0032 % 1; }
  }
  for (i = 0; i < CAVE.switches.length; i++) {
    s = CAVE.switches[i];
    if (s.glowMat && s.glowP && s.glowP.visible) s.glowMat.opacity = 0.34 + 0.14 * Math.sin(t * 2.7 + i * 1.3);
  }
  caveMotesTick(t);
}
/* 검증용 — 한 장면 몰빵 상태 스냅샷 */
function caveHeroState() {
  var h = CAVE.hero || {}, fog = CAVE.scene ? CAVE.scene.fog : null;
  var swOn = 0; for (var i = 0; i < CAVE.switches.length; i++) if (CAVE.switches[i].glowP && CAVE.switches[i].glowP.visible) swOn++;
  return {
    built: !!h.built, washLights: CAVE.wash ? CAVE.wash.length : 0, pointLights: 2 + (CAVE.wash ? CAVE.wash.length : 0),
    godRays: h.rays ? h.rays.length : 0, vents: h.vents ? h.vents.length : 0,
    motes: h.motes || 0, plankton: h.plankton || 0, embers: h.embers || 0, flares: h.flares || 0,
    fog: fog ? { hex: '0x' + fog.color.getHexString(), density: +fog.density.toFixed(4) } : null,
    wetFloor: !!(CAVE.floorMat && CAVE.floorMat.specularMap), bumpWalls: !!(CAVE.wallMat && CAVE.wallMat.bumpMap),
    floorShininess: CAVE.floorMat ? CAVE.floorMat.shininess : null, wallShininess: CAVE.wallMat ? CAVE.wallMat.shininess : null,
    puddle: CAVE.puddleMesh ? { opacity: +CAVE.puddleMesh.material.opacity.toFixed(3), offX: +CAVE.puddleMesh.material.map.offset.x.toFixed(4) } : null,
    switchGlowOn: swOn, boss: h.boss || null, lowFx: !!CAVE.lowFx,
    monsterDrawsMerged: (function () { var n = 0, ms = CAVE.monsters || []; for (var i = 0; i < ms.length; i++) n += (ms[i].mergedDraws || 0); return n; })(),
    monsterMergeErrs: (function () { var e = [], ms = CAVE.monsters || []; for (var i = 0; i < ms.length; i++) if (ms[i].mergeError) e.push(ms[i].mergeError); return e; })()
  };
}
/* 청크(4×4) 단위 InstancedMesh — 청크마다 지오메트리를 복제하고 실제 경계구를 심어 프러스텀 컬링이 되게 한다
   (한 메시에 모든 인스턴스를 넣으면 경계구가 동굴 전체가 되어 컬링이 안 되고 매 프레임 정점이 수만 개씩 그려진다) */
function caveAddInstanced(sc, geo, mat, items, opt) {
  if (!items || !items.length) return 0;
  opt = opt || {};
  var span = (2 * CAVE_N + 1) * CAVE_U;
  var cn = opt.chunks || 1, cs = span / cn;
  var groups = {}, k, i;
  for (i = 0; i < items.length; i++) {
    var it = items[i];
    var ci = Math.floor((it.x + span / 2) / cs), cj = Math.floor((it.z + span / 2) / cs);
    if (ci < 0) ci = 0; else if (ci >= cn) ci = cn - 1;
    if (cj < 0) cj = 0; else if (cj >= cn) cj = cn - 1;
    var key = ci + ',' + cj;
    if (!groups[key]) groups[key] = { ci: ci, cj: cj, list: [] };
    groups[key].list.push(it);
  }
  var made = 0, rad = opt.rad || 4, cy = opt.cy == null ? 3 : opt.cy;
  var m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), eul = new THREE.Euler(), vp = new THREE.Vector3(), vs = new THREE.Vector3(), col = new THREE.Color();
  for (k in groups) {
    if (!groups.hasOwnProperty(k)) continue;
    var g = groups[k];
    var ox = (g.ci + 0.5) * cs - span / 2, oz = (g.cj + 0.5) * cs - span / 2;
    var cg = geo.clone();
    var mr = 2;
    for (i = 0; i < g.list.length; i++) {
      var dd = Math.hypot(g.list[i].x - ox, g.list[i].z - oz) + rad;
      if (dd > mr) mr = dd;
    }
    cg.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, cy, 0), mr);
    var im = new THREE.InstancedMesh(cg, mat, g.list.length);
    for (i = 0; i < g.list.length; i++) {
      var it2 = g.list[i];
      eul.set(it2.rx || 0, it2.ry || 0, it2.rz || 0); q.setFromEuler(eul);
      var sx2 = it2.sx == null ? 1 : it2.sx, sy2 = it2.sy == null ? sx2 : it2.sy, sz2 = it2.sz == null ? sx2 : it2.sz;
      vp.set(it2.x - ox, it2.y || 0, it2.z - oz); vs.set(sx2, sy2, sz2);
      m4.compose(vp, q, vs); im.setMatrixAt(i, m4);
      if (opt.color && im.setColorAt) { var c = opt.color(it2, i); col.setRGB(c[0], c[1], c[2]); im.setColorAt(i, col); }
    }
    im.instanceMatrix.needsUpdate = true;
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
    im.position.set(ox, 0, oz);
    sc.add(im); made++;
  }
  return made;
}
/* 유기적 동굴 전체(천장·벽·기둥·바위·석순·종유석·아치) 생성 — caveBuildScene 에서 호출 */
function caveBuildCavern(plan) {
  var THREE = window.THREE;
  var N = CAVE_N, S = CAVE.S, U = CAVE_U;
  if (!THREE || !CAVE.scene || !S || !plan) return;
  var sc = CAVE.scene, low = CAVE.lowFx, i, k, gx, gz;
  var rnd = caveRnd((CAVE.seed ^ 0x9e3779b3) >>> 0);
  var span = (2 * N + 1) * U;

  /* 1) 그로토 돔 — 스위치·상자·입구·출구·보스방 천장을 높고 둥글게 */
  var specials = [];
  function dome(x, z, r, h) { specials.push({ x: x, z: z, r: r, h: h }); }
  dome(caveCellX(CAVE.start.c), caveCellZ(CAVE.start.r), 4.6, 0.55);
  for (i = 0; i < plan.switches.length; i++) dome(caveCellX(plan.switches[i].c), caveCellZ(plan.switches[i].r), 4.4, 0.85);
  for (i = 0; i < plan.chests.length; i++) dome(caveCellX(plan.chests[i].c), caveCellZ(plan.chests[i].r), 4.4, 0.90);
  dome(caveCellX(CAVE.exit.c), caveCellZ(CAVE.exit.r), 4.8, 1.0);
  if (CAVE.path && CAVE.path.length >= 2) { var bc = CAVE.path[CAVE.path.length - 2]; dome(caveCellX(bc.c), caveCellZ(bc.r), 5.4, 1.05); }
  CAVE.ceilSpecials = specials;

  /* 2) 곡면 천장 — 평평한 판 대신 소음 요철 + 그로토 돔 */
  var segs = low ? 44 : 64;
  var cx = new THREE.PlaneGeometry(span, span, segs, segs);
  cx.rotateX(Math.PI / 2);
  var cpos = cx.attributes.position, cn = cpos.count, ccols = new Float32Array(cn * 3);
  for (i = 0; i < cn; i++) {
    var vx = cpos.getX(i), vz = cpos.getZ(i);
    var vy = caveCeilHeight(vx, vz);
    cpos.setY(i, vy);
    var tt = Math.max(0, Math.min(1, (vy - CAVE_H) / 1.0));
    var shc = 0.62 + tt * 0.30 + caveN3(vx * 0.5, vz * 0.5, 2.2) * 0.08;
    ccols[i * 3] = shc * 0.84; ccols[i * 3 + 1] = shc * 0.94; ccols[i * 3 + 2] = shc * 1.12;
  }
  cx.setAttribute('color', new THREE.BufferAttribute(ccols, 3));
  cx.computeVertexNormals();
  var ceilTex = CAVE.rockTex.clone();
  ceilTex.wrapS = ceilTex.wrapT = THREE.RepeatWrapping; ceilTex.repeat.set(15, 15); ceilTex.needsUpdate = true;
  var ceilMat = new THREE.MeshPhongMaterial({ map: ceilTex, color: 0x6a7f97, vertexColors: true, shininess: low ? 8 : 26, specular: low ? 0x101a24 : 0x2c4a60, bumpMap: ceilTex, bumpScale: low ? 0.02 : 0.05 });
  CAVE.ceilMat = ceilMat;
  var ceilMesh = new THREE.Mesh(cx, ceilMat);
  sc.add(ceilMesh); CAVE.ceilMesh = ceilMesh;

  /* 3) 벽·기둥·열린 면(장식 기준점) 목록 */
  var wallAll = [], pillars = [], anchors = [];
  for (gz = 0; gz <= 2 * N; gz++) {
    for (gx = 0; gx <= 2 * N; gx++) {
      if (S[gz][gx] !== 1) continue;
      if (gx % 2 === 0 && gz % 2 === 0) { pillars.push([gx, gz]); continue; }
      var alongX = (gz % 2 === 0);
      var wx = caveGxX(gx), wz = caveGzZ(gz);
      wallAll.push({ x: wx, z: wz, ry: alongX ? 0 : Math.PI / 2 });
      var sides = [];
      if (alongX) {
        if (gz > 0 && S[gz - 1][gx] === 0) sides.push({ nx: 0, nz: -1 });
        if (gz < 2 * N && S[gz + 1][gx] === 0) sides.push({ nx: 0, nz: 1 });
      } else {
        if (gx > 0 && S[gz][gx - 1] === 0) sides.push({ nx: -1, nz: 0 });
        if (gx < 2 * N && S[gz][gx + 1] === 0) sides.push({ nx: 1, nz: 0 });
      }
      for (k = 0; k < sides.length; k++) anchors.push({ x: wx, z: wz, nx: sides[k].nx, nz: sides[k].nz });
    }
  }
  var m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), eul = new THREE.Euler(), vp = new THREE.Vector3(), vs = new THREE.Vector3(), col = new THREE.Color();

  /* 4) 바위 벽 — 변위 패턴 2~3종 + 4×4 청크 InstancedMesh(청크별 경계구 → 프러스텀 컬링으로 프레임 정점 대폭 감소) */
  /* (?v=200) 젖은 현무암 벽 — 광택·스페큘러 상향 + rocky 범프맵으로 손전등·워시 조명 아래 입체 요철 강조 */
  var wallMat = new THREE.MeshPhongMaterial({ map: CAVE.rockTex, vertexColors: true, color: 0x92a4bc, shininess: low ? 10 : 34, specular: low ? 0x1c2938 : 0x3e6d8a, bumpMap: CAVE.rockTex, bumpScale: low ? 0.03 : 0.055 });
  CAVE.wallMat = wallMat;
  var nVar = low ? 2 : 3;
  var wItems = [];
  for (var vv = 0; vv < nVar; vv++) wItems.push([]);
  for (i = 0; i < wallAll.length; i++) {
    var wo = wallAll[i];
    var wcol = 0.86 + rnd() * 0.2;
    wItems[Math.floor(rnd() * nVar) % nVar].push({ x: wo.x, y: 0, z: wo.z, ry: wo.ry + (rnd() < 0.5 ? Math.PI : 0), shade: [wcol, wcol, wcol * 1.03] });
  }
  for (var vi = 0; vi < nVar; vi++) {
    if (!wItems[vi].length) continue;
    caveAddInstanced(sc, caveWallGeo(3.1 + vi * 9.7), wallMat, wItems[vi], { rad: 5.8, cy: 3.8, color: function (it) { return it.shade; } });
  }

  /* 5) 자연석 기둥 — 90° 모서리 필렛 + 천장 금고 메움 */
  if (pillars.length) {
    var pMat = new THREE.MeshPhongMaterial({ map: CAVE.rockTex, vertexColors: true, color: 0x8b9db4, shininess: low ? 9 : 28, specular: low ? 0x192634 : 0x31546c, bumpMap: CAVE.rockTex, bumpScale: low ? 0.03 : 0.045 });
    CAVE.pillarMat = pMat;
    var pItems = [];
    for (i = 0; i < pillars.length; i++) {
      var pl = pillars[i], pcol = 0.86 + rnd() * 0.18, psc = 0.97 + rnd() * 0.03;
      pItems.push({ x: caveGxX(pl[0]), y: 0, z: caveGzZ(pl[1]), ry: rnd() * 6.28, sx: psc, sy: 1, sz: psc, shade: [pcol, pcol, pcol * 1.03] });
    }
    caveAddInstanced(sc, cavePillarGeo(5.3), pMat, pItems, { rad: 4.6, cy: 3.8, color: function (it) { return it.shade; } });
  }

  /* 6) 장식 목록 — 벽 밑동 바위 · 석순 · 종유석(끝 높이 ≥ 4.55m) · 리브 아치 */
  var boulders = [], stags = [], stacs = [], arches = [];
  for (i = 0; i < anchors.length; i++) {
    var a = anchors[i];
    var tx = a.nz, tz = -a.nx;
    var th = Math.atan2(a.nx, a.nz);
    var nb = low ? 1 : ((rnd() < 0.42) ? 2 : 1);
    for (k = 0; k < nb; k++) {
      var offb = (k === 0 ? -1.15 : 1.25) + (rnd() - 0.5) * 0.9;
      if (offb > 2.15) offb = 2.0; else if (offb < -2.15) offb = -2.0;
      var br = 0.32 + rnd() * 0.12;
      boulders.push({ x: a.x + tx * offb + a.nx * (rnd() - 0.5) * 0.08, z: a.z + tz * offb + a.nz * (rnd() - 0.5) * 0.08,
        y: br * 0.22, ry: th + (rnd() - 0.5) * 0.5, rx: (rnd() - 0.5) * 0.3, rz: (rnd() - 0.5) * 0.3,
        sx: br * 1.55, sy: br * (0.55 + rnd() * 0.18), sz: br * 0.92 });
    }
    if (rnd() < (low ? 0.12 : 0.26)) {
      var offs = (rnd() - 0.5) * 3.2;
      var sr = 0.16 + rnd() * 0.16;
      stags.push({ x: a.x + tx * offs + a.nx * 0.02, z: a.z + tz * offs + a.nz * 0.02, y: 0, ry: rnd() * 6.28, sx: sr, sy: 0.65 + rnd() * 1.45, sz: sr });
    }
    if (rnd() < (low ? 0.22 : 0.46)) {
      var offh = (rnd() - 0.5) * 3.4;
      var hx0 = a.x + tx * offh + a.nx * (1.3 + rnd() * 0.45), hz0 = a.z + tz * offh + a.nz * (1.3 + rnd() * 0.45);
      var cyh = caveCeilHeight(hx0, hz0), maxLh = cyh - 4.58;
      if (maxLh > 0.45) {
        var slh = 0.5 + rnd() * Math.min(0.95, maxLh - 0.45);
        if (slh > maxLh) slh = maxLh;
        var srh = 0.15 + rnd() * 0.17;
        stacs.push({ x: hx0, z: hz0, y: cyh - slh + 0.05, ry: rnd() * 6.28, sx: srh, sy: slh, sz: srh });
      }
    }
  }
  for (i = 0; i < pillars.length; i++) {
    var pl2 = pillars[i], px0 = caveGxX(pl2[0]), pz0 = caveGzZ(pl2[1]);
    if (rnd() < 0.6) {
      var pr = 0.30 + rnd() * 0.11;
      boulders.push({ x: px0 + (rnd() - 0.5) * 0.14, z: pz0 + (rnd() - 0.5) * 0.14, y: pr * 0.2, ry: rnd() * 6.28, rx: (rnd() - 0.5) * 0.3, rz: (rnd() - 0.5) * 0.3, sx: pr, sy: pr * 0.62, sz: pr });
    }
    if (rnd() < (low ? 0.12 : 0.30)) {
      var ang = rnd() * 6.28, offp = 0.26 + rnd() * 0.08;
      var pr2 = 0.13 + rnd() * 0.13;
      stags.push({ x: px0 + Math.sin(ang) * offp, z: pz0 + Math.cos(ang) * offp, y: 0, ry: rnd() * 6.28, sx: pr2, sy: 0.55 + rnd() * 1.1, sz: pr2 });
    }
    if (rnd() < (low ? 0.24 : 0.56)) {
      var ang2 = rnd() * 6.28, offp2 = 0.75 + rnd() * 0.6;
      var hx1 = px0 + Math.sin(ang2) * offp2, hz1 = pz0 + Math.cos(ang2) * offp2;
      var cy1 = caveCeilHeight(hx1, hz1), maxL1 = cy1 - 4.58;
      if (maxL1 > 0.45) {
        var sl1 = 0.5 + rnd() * Math.min(1.0, maxL1 - 0.45);
        if (sl1 > maxL1) sl1 = maxL1;
        var sr3 = 0.15 + rnd() * 0.16;
        stacs.push({ x: hx1, z: hz1, y: cy1 - sl1 + 0.05, ry: rnd() * 6.28, sx: sr3, sy: sl1, sz: sr3 });
      }
    }
  }
  for (i = 0; i < specials.length; i++) {
    var sd = specials[i], cnt = low ? 2 : 4;
    for (k = 0; k < cnt; k++) {
      var an = rnd() * 6.28, rad = 1.3 + rnd() * Math.max(0.4, sd.r - 2.0);
      var sx0 = sd.x + Math.cos(an) * rad, sz0 = sd.z + Math.sin(an) * rad;
      var cy2 = caveCeilHeight(sx0, sz0), maxL2 = cy2 - 4.7;
      if (maxL2 > 0.5) {
        var sl2 = 0.7 + rnd() * Math.min(1.4, maxL2 - 0.5);
        if (sl2 > maxL2) sl2 = maxL2;
        var sr4 = 0.17 + rnd() * 0.17;
        stacs.push({ x: sx0, z: sz0, y: cy2 - sl2 + 0.05, ry: rnd() * 6.28, sx: sr4, sy: sl2, sz: sr4 });
      }
    }
  }
  /* 현무암 리브 아치 — 양쪽 벽이 맞은편에 있는 칸 위로만 */
  for (var ar2 = 0; ar2 < N; ar2++) {
    for (var ac2 = 0; ac2 < N; ac2++) {
      gx = 2 * ac2 + 1; gz = 2 * ar2 + 1;
      if (S[gz][gx] !== 0) continue;
      var wN = S[gz - 1] && S[gz - 1][gx] === 1, wS = S[gz + 1] && S[gz + 1][gx] === 1;
      var wW = S[gz][gx - 1] === 1, wE = S[gz][gx + 1] === 1;
      if (rnd() < (low ? 0.12 : 0.26)) {
        if (wN && wS) arches.push({ x: caveGxX(gx), z: caveGzZ(gz), y: 2.72, ry: Math.PI / 2, sx: 2.95, sy: 2.8, sz: 2.95 });
        else if (wW && wE) arches.push({ x: caveGxX(gx), z: caveGzZ(gz), y: 2.72, ry: 0, sx: 2.95, sy: 2.8, sz: 2.95 });
      }
    }
  }

  /* 7) 인스턴스 생성 — 4×4 청크(프러스텀 컬링) · 인스턴스 색으로 명암 변화 */
  var bMat = new THREE.MeshPhongMaterial({ vertexColors: true, color: 0x93a5bb, shininess: low ? 14 : 30, specular: low ? 0x223240 : 0x3a6480 });
  CAVE.boulderMat = bMat;
  for (i = 0; i < boulders.length; i++) { var bcol = 0.84 + rnd() * 0.22; boulders[i].shade = [bcol, bcol, bcol * 1.04]; }
  caveAddInstanced(sc, caveBoulderGeo(11.3), bMat, boulders, { rad: 0.9, cy: 0.5, color: function (it) { return it.shade; } });
  for (i = 0; i < stags.length; i++) { var gcol = 0.84 + rnd() * 0.22; stags[i].shade = [gcol * 0.94, gcol, gcol * 1.08]; }
  caveAddInstanced(sc, caveSpikeGeo(7.7, false), bMat, stags, { rad: 2.3, cy: 1.0, color: function (it) { return it.shade; } });
  for (i = 0; i < stacs.length; i++) { var tcol = 0.84 + rnd() * 0.2; stacs[i].shade = [tcol * 0.9, tcol * 0.96, tcol * 1.12]; }
  caveAddInstanced(sc, caveSpikeGeo(13.9, true), bMat, stacs, { rad: 2.3, cy: 1.0, color: function (it) { return it.shade; } });
  if (arches.length) {
    var aMat = new THREE.MeshPhongMaterial({ map: CAVE.rockTex, color: 0x62748c, emissive: caveHexLin(0x081420), emissiveIntensity: 0.5, shininess: 6, specular: 0x16222e });
    caveAddInstanced(sc, new THREE.TorusGeometry(1, 0.105, 5, 14, Math.PI), aMat, arches, { rad: 3.4, cy: 2.7 });
  }
  CAVE.orgStat = { walls: wallAll.length, pillars: pillars.length, boulders: boulders.length, stalagmites: stags.length, stalactites: stacs.length, arches: arches.length, ceilSeg: segs };
  return CAVE.orgStat;
}

/* ══════════════════════════════════════════════════════════════════════════
   절차 3D 씬
   ══════════════════════════════════════════════════════════════════════════ */
function caveDisposeScene() {
  /* 👁 (?v=189) 빌려온 내 아바타는 씬을 버리기 전에 원래 자리로 복원 */
  try { caveAvatarRestore(); } catch (eAvD) {}
  /* 👆 (?v=189) 보석 반짝임 파티클 정리 */
  try { for (var sp0 = 0; sp0 < CAVE.sparkles.length; sp0++) caveRemoveSparkle(CAVE.sparkles[sp0]); CAVE.sparkles = []; } catch (eSpD) {}
  /* 👾 (?v=190) 전투 FX(피해 숫자·충격파 고리) 정리 */
  try { for (var pp0 = 0; pp0 < CAVE.popups.length; pp0++) caveRemovePopup(CAVE.popups[pp0]); CAVE.popups = []; } catch (ePpD) {}
  try { for (var rg0 = 0; rg0 < CAVE.rings.length; rg0++) caveRemoveRing(CAVE.rings[rg0]); CAVE.rings = []; } catch (eRgD) {}
  try { if (CAVE.ringGeo) { CAVE.ringGeo.dispose(); CAVE.ringGeo = null; } } catch (eRgG) {}
  CAVE.monsters = []; CAVE.combatOn = false; CAVE.ceilSpecials = null; CAVE.ceilMesh = null; CAVE.orgStat = null; CAVE.puddleMesh = null;
  /* 💠 ⚔️ (?v=188) 검기 FX(메인과 공유하는 지오메트리·텍스처)는 먼저 정리하고, 공유 표식이 붙은 오브젝트는 traverse dispose 에서 건너뛴다 */
  var tools = caveSlashTools(), i;
  for (i = 0; i < CAVE.fx.length; i++) { try { if (tools && tools.dispose) tools.dispose(CAVE.fx[i].u); } catch (eF) {} }
  CAVE.fx = [];
  for (i = 0; i < CAVE.frags.length; i++) { try { CAVE.frags[i].mat.dispose(); } catch (eG) {} }
  CAVE.frags = [];
  CAVE.seals = []; CAVE.guardian = null; CAVE.sealOcta = null; CAVE.path = []; CAVE.slashCd = 0; CAVE.shakeT = 0;
  try {
    if (CAVE.scene) {
      CAVE.scene.traverse(function (o) {
        if (o.userData && o.userData.sharedFx) return;
        if (o.geometry && o.geometry.dispose) { try { o.geometry.dispose(); } catch (e) {} }
        if (o.material) {
          var ms = Array.isArray(o.material) ? o.material : [o.material];
          for (var i = 0; i < ms.length; i++) {
            var m = ms[i];
            if (!m) continue;
            for (var k in m) { if (m[k] && m[k].isTexture) { try { m[k].dispose(); } catch (e2) {} } }
            try { if (m.dispose) m.dispose(); } catch (e3) {}
          }
        }
      });
    }
  } catch (e) {}
  CAVE.scene = null; CAVE.camera = null; CAVE.spot = null; CAVE.p1 = null; CAVE.p2 = null;
  CAVE.cone = null; CAVE.dust = null; CAVE.dustBase = null; CAVE.dustN = 0;
  CAVE.haloPts = null; CAVE.haloMat = null; CAVE.floorPts = null; CAVE.crystalMesh = null;
  CAVE.lights = []; CAVE.bars = []; CAVE.exitBeam = null; CAVE.exitHalo = null; CAVE.exitGroup = null;
  CAVE.portalMat = null; CAVE.portalTex = null; CAVE.portalCtx = null; CAVE.rockTex = null; CAVE.floorTex = null; CAVE.exitRune = null;
  CAVE.haloTex = null; CAVE.beamTex = null; CAVE.startRing = null; CAVE.sealTex = null; CAVE.inMap = null;
  CAVE.tex = {}; CAVE.crystalMeshes = []; CAVE.crystalCore = null; CAVE.crystalData = null; CAVE.crystalCount = 0; CAVE.clusterCount = 0;
  CAVE.quiz.altars = []; CAVE.aggro = { on: false, boss: false, dist: 99, level: 0 }; CAVE.bossHudShown = false; CAVE.bossHudKey = '';
  /* 🎬🐉 (?v=200) 한 장면 몰빵 2단계 자원 정리 — 조명·빛내림·열수 균열·발광 입자·재질 참조 */
  CAVE.wash = []; CAVE.hero = null; CAVE.motes = null; CAVE.motesData = null; CAVE.flarePts = null; CAVE.flareMat = null;
  CAVE.floorMat = null; CAVE.wallMat = null; CAVE.ceilMat = null; CAVE.pillarMat = null; CAVE.boulderMat = null; CAVE.archMat = null;
  CAVE.built = false;
}

function caveMainRenderer() {
  /* 본관 THREE.WebGLRenderer 를 그대로 쓴다(별도 WebGL 컨텍스트 0 → 모바일 GPU·컨텍스트 한도 안전).
     동굴이 열려 있는 동안 본관 animate 는 caveMazeFrame() 이 화면을 맡아 본관 씬은 렌더하지 않는다. */
  try { var g = caveBridge(); return (g.state && g.state.renderer) ? g.state.renderer : null; } catch (e) { return null; }
}
function caveBuildScene() {
  if (CAVE.built) return;
  var THREE = window.THREE;
  if (!THREE) return;
  CAVE.lowFx = caveLowFxRead();
  CAVE.ymd = caveToday();
  CAVE.seed = caveSeedFromYmd(CAVE.ymd);
  CAVE.S = caveCarve(CAVE.seed);
  var plan = cavePlan(CAVE.S, CAVE.seed);
  CAVE.plan = plan;
  CAVE.start = { r: plan.start.r, c: plan.start.c };
  CAVE.exit = { r: plan.exit.r, c: plan.exit.c, dir: plan.exitDir };
  CAVE.switches = []; CAVE.chests = [];

  var N = CAVE_N, S = CAVE.S, gx, gz, r, c, i;
  var renderer = caveMainRenderer();
  if (!renderer) return;
  CAVE.renderer = renderer;

  var scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x04161f, CAVE.lowFx ? 0.052 : 0.040);   /* (?v=190) 청록빛 해식동굴 안개 · (?v=200) 색·밀도 강화(입체 명암) */
  CAVE.scene = scene;
  var camera = new THREE.PerspectiveCamera(74, 1, 0.05, 170);
  camera.rotation.order = 'YXZ';
  CAVE.camera = camera;
  scene.add(camera);

  scene.add(new THREE.AmbientLight(caveHexLin(0x486690), CAVE.lowFx ? 5.0 : 4.2));

  /* 손전등(횃불) — 카메라에 붙은 원뿔형 스포트라이트 (?v=190 넓어진 동굴에 맞춰 밝고 멀리) */
  var spot = new THREE.SpotLight(caveHexLin(0xffdca8), 0.95, 40, 0.68, 0.78, 1.0);
  spot.position.set(0.14, -0.10, 0.05);
  spot.target.position.set(0, -0.30, -1);
  camera.add(spot); camera.add(spot.target);
  CAVE.spot = spot;

  /* 팔레트 빛을 내는 다이내믹 포인트 라이트 2개 — 매 프레임 가장 가까운 발광체로 재배치(발광체 수만큼 라이트를 늘리지 않는다) */
  var p1 = new THREE.PointLight(caveHexLin(0x22d3ee), 0, 12, 1.6); scene.add(p1); CAVE.p1 = p1;
  var p2 = new THREE.PointLight(caveHexLin(0xa855f7), 0, 12, 1.6); scene.add(p2); CAVE.p2 = p2;

  /* 텍스처 */
  CAVE.rockTex = caveRockTex(); CAVE.rockTex.wrapS = CAVE.rockTex.wrapT = THREE.RepeatWrapping; CAVE.rockTex.repeat.set(3.4, 2.6);
  CAVE.floorTex = caveFloorTex(); CAVE.floorTex.wrapS = CAVE.floorTex.wrapT = THREE.RepeatWrapping; CAVE.floorTex.repeat.set(29, 29);
  CAVE.haloTex = caveHaloTex();
  CAVE.beamTex = caveBeamTex();
  var glyphTex = caveGlyphTex();

  /* 바닥 · 유기적 천장/벽/기둥/종유석/석순/아치(?v=190 caveBuildCavern) */
  var span = (2 * N + 1) * CAVE_U;
  /* (?v=200) 젖은 현무암 바닥 — 스페큘러 웻니스 맵(물웅덩이 반사 하이라이트) + 범프맵 + 높은 광택 */
  var floorMat = new THREE.MeshPhongMaterial({ map: CAVE.floorTex, color: 0x516e88, shininess: 110, specular: 0x9be6ff,
    specularMap: caveWetTex(), bumpMap: CAVE.floorTex, bumpScale: CAVE.lowFx ? 0.02 : 0.045 });
  CAVE.floorMat = floorMat;
  var floor = new THREE.Mesh(new THREE.PlaneGeometry(span, span), floorMat);
  floor.rotation.x = -Math.PI / 2; floor.position.y = 0; scene.add(floor);
  /* 바닥 알은 물결·물웅덩이 반짝임(가산 평면 1장) */
  var puddleTex = cavePuddleTex();
  var puddle = new THREE.Mesh(new THREE.PlaneGeometry(span, span), new THREE.MeshBasicMaterial({ map: puddleTex, transparent: true, opacity: CAVE.lowFx ? 0.60 : 0.90, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  /* (?v=200) 물웅덩이 리플 애니메이션 — 텍스처를 되풀이 반복하며 천천히 흐른다 */
  try { puddleTex.wrapS = puddleTex.wrapT = THREE.RepeatWrapping; } catch (eWt) {}
  puddle.rotation.x = -Math.PI / 2; puddle.position.y = 0.03; puddle.renderOrder = 1; scene.add(puddle); CAVE.puddleMesh = puddle;

  /* 💠 (?v=191) 야광 육각 수정 클러스터 — 비대칭 6각 기둥 다발(InstancedMesh 3종 변형) + 가산 빛무리 Points */
  var objCells = {};
  objCells[(2 * CAVE.start.r + 1) + ',' + (2 * CAVE.start.c + 1)] = 1;
  objCells[(2 * CAVE.exit.r + 1) + ',' + (2 * CAVE.exit.c + 1)] = 1;
  for (i = 0; i < plan.switches.length; i++) objCells[(2 * plan.switches[i].r + 1) + ',' + (2 * plan.switches[i].c + 1)] = 1;
  for (i = 0; i < plan.chests.length; i++) objCells[(2 * plan.chests[i].r + 1) + ',' + (2 * plan.chests[i].c + 1)] = 1;
  var rnd = caveRnd((CAVE.seed ^ 0x2545f491) >>> 0);
  var m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), eul = new THREE.Euler(), vp = new THREE.Vector3(), vs = new THREE.Vector3(), col = new THREE.Color();
  var crystals = [], halos = [], upV = new THREE.Vector3(0, 1, 0);
  function addCluster(wx, wz, nx, nz) { /* (nx,nz) = 벽에서 복도 쪽으로 나오는 법선 — ?v=191 육각 석영 클러스터 */
    var baseC = CAVE_PAL[Math.floor(rnd() * CAVE_PAL.length)];
    if (rnd() < 0.34) baseC = CAVE_PAL[Math.floor(rnd() * CAVE_PAL.length)];
    var px = wx + nx * (CAVE_T / 2 + 0.05), pz = wz + nz * (CAVE_T / 2 + 0.05);
    var tx = nz, tz = -nx;
    var elevated = rnd() < 0.44;
    var sc = (elevated ? 0.72 + rnd() * 0.55 : 0.95 + rnd() * 0.68) * (CAVE.lowFx ? 0.92 : 1.0);
    var dir = elevated ? new THREE.Vector3(nx * 0.86, 0.58, nz * 0.86).normalize() : upV.clone();
    var q0 = new THREE.Quaternion().setFromUnitVectors(upV, dir);
    q0.multiply(new THREE.Quaternion().setFromAxisAngle(upV, rnd() * 6.283));
    var along = (elevated ? (rnd() - 0.5) * 1.6 : 0.25 + (rnd() - 0.5) * 0.8);
    var x = px + tx * along + nx * (elevated ? 0.06 : 0.10), z = pz + tz * along + nz * (elevated ? 0.06 : 0.10);
    var y = elevated ? 0.55 + rnd() * 1.45 : 0.0;
    crystals.push({ x: x, y: y, z: z, quat: q0, s: sc, color: baseC, variant: Math.floor(rnd() * 3) });
    halos.push({ x: x + nx * 0.22, y: y + 0.52 * sc, z: z + nz * 0.22, color: baseC, s: 1.85 * sc });
    CAVE.lights.push({ x: px + nx * 0.5, y: 1.3, z: pz + nz * 0.5, color: baseC, strength: 0.85 });
    CAVE.clusterCount++;
  }
  for (gz = 0; gz < 2 * N + 1; gz++) {
    for (gx = 0; gx < 2 * N + 1; gx++) {
      if (S[gz][gx] !== 1) continue;
      if (gx % 2 === 0 && gz % 2 === 0) continue;      /* 기둥 칸은 제외 */
      var isV = (gx % 2 === 0);                        /* 세로 벽(좌우에 복도) / 가로 벽(위아래에 복도) */
      var sides = [];
      if (isV) {
        if (gx - 1 >= 0 && S[gz][gx - 1] === 0 && objCells[(gx - 1) + ',' + gz] !== 1) sides.push({ nx: -1, nz: 0 });
        if (gx + 1 <= 2 * N && S[gz][gx + 1] === 0 && objCells[(gx + 1) + ',' + gz] !== 1) sides.push({ nx: 1, nz: 0 });
      } else {
        if (gz - 1 >= 0 && S[gz - 1][gx] === 0 && objCells[gx + ',' + (gz - 1)] !== 1) sides.push({ nx: 0, nz: -1 });
        if (gz + 1 <= 2 * N && S[gz + 1][gx] === 0 && objCells[gx + ',' + (gz + 1)] !== 1) sides.push({ nx: 0, nz: 1 });
      }
      if (!sides.length) continue;
      var chance = CAVE.lowFx ? 0.22 : 0.44;
      if (rnd() > chance) continue;
      var sideD = sides[Math.floor(rnd() * sides.length)];
      addCluster(caveGxX(gx), caveGzZ(gz), sideD.nx, sideD.nz);
    }
  }
  /* 변형 3종 합성 지오메트리(6각 기둥 5~7자루 + 현무암 기저) → InstancedMesh 3개(드로우콜 3) */
  var qMat = caveQuartzMaterial(0x9fe8ff, { emi: 0.62, op: 0.94, tint: false });
  CAVE.crystalMeshes = []; CAVE.crystalCore = null;
  var crVarGeos = [
    caveCrystalClusterGeo((CAVE.seed ^ 0x1111) >>> 0, { prisms: CAVE.lowFx ? 4 : 6, h: 1.0, r: 0.135, spread: 0.30 }),
    caveCrystalClusterGeo((CAVE.seed ^ 0x2222) >>> 0, { prisms: CAVE.lowFx ? 4 : 7, h: 1.26, r: 0.15, spread: 0.37 }),
    caveCrystalClusterGeo((CAVE.seed ^ 0x3333) >>> 0, { prisms: CAVE.lowFx ? 4 : 5, h: 0.86, r: 0.125, spread: 0.26 })
  ];
  var coreMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.32, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  var coreGeo = new THREE.OctahedronGeometry(0.15, 0);
  var flatGems = [], gIdx = 0;
  for (var vi2 = 0; vi2 < crVarGeos.length; vi2++) {
    var vlist = [];
    for (i = 0; i < crystals.length; i++) if (crystals[i].variant === vi2) vlist.push(crystals[i]);
    if (!vlist.length) continue;
    var im = new THREE.InstancedMesh(crVarGeos[vi2], qMat, vlist.length);
    im.userData.crystalData = [];
    var coreIm = null;
    if (!CAVE.lowFx) { coreIm = new THREE.InstancedMesh(coreGeo, coreMat, vlist.length); coreIm.renderOrder = 4; }
    for (i = 0; i < vlist.length; i++) {
      var cr = vlist[i];
      vp.set(cr.x, cr.y, cr.z); vs.set(cr.s, cr.s, cr.s);
      m4.compose(vp, cr.quat, vs); im.setMatrixAt(i, m4);
      caveLin(col, cr.color); if (im.setColorAt) im.setColorAt(i, col);
      var gemRec = { x: cr.x, y: cr.y + 0.42 * cr.s, z: cr.z, color: cr.color, mesh: im, inst: i };
      im.userData.crystalData.push(gemRec); flatGems.push(gemRec);
      if (coreIm) {
        var ax = new THREE.Vector3(0, 0.36, 0).applyQuaternion(cr.quat).multiplyScalar(cr.s);
        vp.set(cr.x + ax.x, cr.y + ax.y, cr.z + ax.z); vs.set(cr.s * 0.95, cr.s * 1.25, cr.s * 0.95);
        m4.compose(vp, cr.quat, vs); coreIm.setMatrixAt(i, m4);
        if (coreIm.setColorAt) coreIm.setColorAt(i, col);
      }
    }
    im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
    scene.add(im); CAVE.crystalMeshes.push(im);
    if (coreIm) { coreIm.instanceMatrix.needsUpdate = true; if (coreIm.instanceColor) coreIm.instanceColor.needsUpdate = true; scene.add(coreIm); CAVE.crystalCore = coreIm; }
  }
  CAVE.crystalData = flatGems; CAVE.crystalCount = flatGems.length; CAVE.crystalsN = flatGems.length;   /* 👆 (?v=189) 터치 반짝임용 */

  /* 빛무리(가산 Points) — 모든 수정 halo 를 1 드로우콜로 */
  var hg = new THREE.BufferGeometry();
  var hpos = new Float32Array(halos.length * 3), hcol = new Float32Array(halos.length * 3);
  var tmpC = new THREE.Color();
  for (i = 0; i < halos.length; i++) {
    hpos[i * 3] = halos[i].x; hpos[i * 3 + 1] = halos[i].y; hpos[i * 3 + 2] = halos[i].z;
    caveLin(tmpC, halos[i].color);
    hcol[i * 3] = tmpC.r; hcol[i * 3 + 1] = tmpC.g; hcol[i * 3 + 2] = tmpC.b;
  }
  hg.setAttribute('position', new THREE.BufferAttribute(hpos, 3));
  hg.setAttribute('color', new THREE.BufferAttribute(hcol, 3));
  var hm = new THREE.PointsMaterial({ size: 0.95, map: CAVE.haloTex, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true, sizeAttenuation: true, toneMapped: false });
  var hp = new THREE.Points(hg, hm);
  hp.renderOrder = 3;
  scene.add(hp); CAVE.haloPts = hp; CAVE.haloMat = hm;
  /* 바닥에 번지는 수정빛(가산 · 한 드로우콜) */
  var fpos = new Float32Array(halos.length * 3);
  for (i = 0; i < halos.length; i++) { fpos[i * 3] = halos[i].x; fpos[i * 3 + 1] = 0.07; fpos[i * 3 + 2] = halos[i].z; }
  var fg2 = new THREE.BufferGeometry();
  fg2.setAttribute('position', new THREE.BufferAttribute(fpos, 3));
  fg2.setAttribute('color', new THREE.BufferAttribute(hcol.slice(0), 3));
  var fm2 = new THREE.PointsMaterial({ size: 1.55, map: CAVE.haloTex, transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true, sizeAttenuation: true, toneMapped: false });
  var fp2 = new THREE.Points(fg2, fm2); fp2.renderOrder = 2; scene.add(fp2); CAVE.floorPts = fp2;

  /* 부유하는 먼지·빛가루 (플레이어 주위) */
  var dn = CAVE.lowFx ? 34 : 120;
  CAVE.dustN = dn; CAVE.dustBase = [];
  var dpos = new Float32Array(dn * 3);
  for (i = 0; i < dn; i++) CAVE.dustBase.push([(rnd() - 0.5) * 18, 0.4 + rnd() * 4.4, (rnd() - 0.5) * 18, rnd() * 6.28]);
  var dg = new THREE.BufferGeometry();
  dg.setAttribute('position', new THREE.BufferAttribute(dpos, 3));
  var dm = new THREE.PointsMaterial({ color: caveHexLin(0xbfe8ff), size: 0.055, map: CAVE.haloTex, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true, toneMapped: false });
  var dp = new THREE.Points(dg, dm); dp.frustumCulled = false; dp.renderOrder = 4;
  scene.add(dp); CAVE.dust = dp;

  /* 손전등 빛기둥 콘(가시화) — 카메라에 붙는다 (?v=190 넓어진 동굴에 맞춰 ) */
  var coneH = 5.4;
  CAVE.coneH = coneH;
  var coneGeo = new THREE.ConeGeometry(1.85, coneH, 20, 1, true);
  var coneMat = new THREE.MeshBasicMaterial({ map: CAVE.beamTex, color: caveHexLin(0xffe2b0), transparent: true, opacity: 0.085, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false });
  var cone = new THREE.Mesh(coneGeo, coneMat);
  cone.rotation.x = -Math.PI / 2 - 0.27;
  cone.position.set(0, -0.10, -coneH / 2 - 0.04);
  cone.renderOrder = 6;
  camera.add(cone); CAVE.cone = cone;

  /* ── 입구 바닥 링(출발점 표시) ── */
  var sr = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.06, 6, 24), new THREE.MeshBasicMaterial({ color: caveHexLin(0x38e8ff), transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  sr.rotation.x = Math.PI / 2; sr.position.set(caveCellX(CAVE.start.c), 0.05, caveCellZ(CAVE.start.r));
  scene.add(sr); CAVE.startRing = sr;

  /* ── 고대 물개 스위치 3개 (?v=190 확대) ── */
  var stoneMat = new THREE.MeshPhongMaterial({ color: caveHexLin(0x6d7a92), shininess: 6, specular: 0x1e2838 });
  for (i = 0; i < plan.switches.length; i++) {
    var sp = plan.switches[i], sx = caveCellX(sp.c), sz = caveCellZ(sp.r);
    var grp = new THREE.Group(); grp.position.set(sx, 0, sz);
    var ped = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.78, 1.0, 8), stoneMat); ped.position.y = 0.5; grp.add(ped);
    var ringMat = new THREE.MeshBasicMaterial({ color: caveHexLin(0x2c6b82), toneMapped: false });
    var ring = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.10, 8, 24), ringMat); ring.rotation.x = Math.PI / 2; ring.position.y = 1.10; grp.add(ring);
    var glyphMat = new THREE.MeshBasicMaterial({ map: glyphTex, color: caveHexLin(0x4d8ea6), transparent: true, depthWrite: false, toneMapped: false });
    var glyph = new THREE.Mesh(new THREE.CircleGeometry(0.36, 20), glyphMat); glyph.rotation.x = -Math.PI / 2; glyph.position.y = 1.11; grp.add(glyph);
    var beamMat = new THREE.MeshBasicMaterial({ map: CAVE.beamTex, color: caveHexLin(0xffdf8a), transparent: true, opacity: 0.16, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false });
    var beam = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.56, 4.0, 12, 1, true), beamMat); beam.position.y = 1.10 + 2.0; beam.visible = false; grp.add(beam);
    var halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: CAVE.haloTex, color: caveHexLin(0xffdf8a), transparent: true, opacity: 1.0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
    halo.scale.set(1.9, 1.9, 1); halo.position.y = 1.75; halo.visible = false; grp.add(halo);
    scene.add(grp);
    var emit = { x: sx, y: 1.5, z: sz, color: 0x2aa0c4, strength: 0.55 };
    CAVE.lights.push(emit);
    /* 🎬 (?v=200) 고대 물개 스위치 — 켜지면 바닥에 호박빛 풀 글로우가 번진다 */
    var swGlowMat = new THREE.MeshBasicMaterial({ map: CAVE.haloTex, color: caveHexLin(0xffd76a), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
    var swGlowP = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.6), swGlowMat);
    swGlowP.rotation.x = -Math.PI / 2; swGlowP.position.y = 0.06; swGlowP.visible = false; swGlowP.renderOrder = 2; swGlowP.raycast = function () {};
    grp.add(swGlowP);
    CAVE.switches.push({ r: sp.r, c: sp.c, x: sx, z: sz, on: false, grp: grp, ringMat: ringMat, glyphMat: glyphMat, beam: beam, halo: halo, emit: emit, glowP: swGlowP, glowMat: swGlowMat });
  }

  /* ── 숨겨진 DKD 보물상자 3개 (빛기둥으로 힌트 · ?v=190 확대) ── */
  var woodMat = new THREE.MeshPhongMaterial({ color: caveHexLin(0x8a5a2e), shininess: 5, specular: 0x1a1208 });
  var goldMat = new THREE.MeshPhongMaterial({ color: caveHexLin(0xe8b93a), emissive: caveHexLin(0x3a2806), emissiveIntensity: 0.9, shininess: 26, specular: caveHexLin(0x6b5726) });
  for (i = 0; i < plan.chests.length; i++) {
    var cp = plan.chests[i], cx = caveCellX(cp.c), cz = caveCellZ(cp.r);
    var cg = new THREE.Group(); cg.position.set(cx, 0, cz); cg.rotation.y = (i * 1.7) % 6.28;
    var box = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.66, 0.84), woodMat); box.position.y = 0.33; cg.add(box);
    var band = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.12, 0.90), goldMat); band.position.y = 0.67; cg.add(band);
    var lock = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 0.08), goldMat); lock.position.set(0, 0.54, 0.44); cg.add(lock);
    var lidG = new THREE.Group(); lidG.position.set(0, 0.72, -0.42);
    var lid = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.26, 0.86), goldMat); lid.position.set(0, 0.13, 0.43); lidG.add(lid);
    cg.add(lidG);
    var gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), new THREE.MeshBasicMaterial({ color: caveHexLin(0x67e8f9), toneMapped: false }));
    gem.position.y = 1.0; gem.visible = false; cg.add(gem);
    var pillarMat = new THREE.MeshBasicMaterial({ map: CAVE.beamTex, color: caveHexLin(0xffd166), transparent: true, opacity: 0.11, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false });
    var pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.66, 4.4, 14, 1, true), pillarMat); pillar.position.y = 0.95 + 2.2; cg.add(pillar);
    var chal = new THREE.Sprite(new THREE.SpriteMaterial({ map: CAVE.haloTex, color: caveHexLin(0xffd166), transparent: true, opacity: 0.60, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
    chal.scale.set(1.9, 1.9, 1); chal.position.y = 1.75; cg.add(chal);
    scene.add(cg);
    var em = { x: cx, y: 1.6, z: cz, color: 0xffc84a, strength: 0.55 };
    CAVE.lights.push(em);
    CAVE.chests.push({ r: cp.r, c: cp.c, x: cx, z: cz, on: false, lidT: 0, grp: cg, lidG: lidG, gem: gem, pillar: pillar, pillarMat: pillarMat, halo: chal, emit: em });
  }

  /* ── 황금 출구 문 (?v=190 확대 — 복도 전체를 아우르는 큰 황금 문) ── */
  var ex = caveCellX(CAVE.exit.c), ez = caveCellZ(CAVE.exit.r);
  var dir = CAVE.exit.dir || { dx: 0, dz: 1 };       /* 출구 칸으로 들어오는 열린 이웃 방향 */
  var yawIn = Math.atan2(dir.dx, dir.dz);            /* 이웃→출구로 들어오는 진행 방향 */
  var eg = new THREE.Group();
  var doorX = ex - dir.dx * 1.15, doorZ = ez - dir.dz * 1.15;
  eg.position.set(doorX, 0, doorZ);
  eg.rotation.y = yawIn;                              /* 문이 들어오는 길 쪽(+Z 로컬)을 바라본다 */
  var colMat = new THREE.MeshPhongMaterial({ color: caveHexLin(0xf0c14a), emissive: caveHexLin(0x6b4a0e), emissiveIntensity: 1.0, shininess: 30, specular: caveHexLin(0x6b5726) });
  var postL = new THREE.Mesh(new THREE.BoxGeometry(0.62, 4.2, 0.72), colMat); postL.position.set(-1.45, 2.1, 0); eg.add(postL);
  var postR = postL.clone(); postR.position.x = 1.45; eg.add(postR);
  var lintel = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.62, 0.82), colMat); lintel.position.set(0, 4.35, 0); eg.add(lintel);
  var crest = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.70, 4), colMat); crest.position.set(0, 5.0, 0); crest.rotation.y = 0.785; eg.add(crest);
  /* 문양 룬 — 앞면 작은 마법진 */
  var runeMat = new THREE.MeshBasicMaterial({ map: glyphTex, color: caveHexLin(0xffe9a0), transparent: true, opacity: 0.8, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending });
  var rune = new THREE.Mesh(new THREE.CircleGeometry(0.46, 20), runeMat); rune.position.set(0, 4.35, 0.44); eg.add(rune); CAVE.exitRune = rune;
  /* 무지개 프리즘 문(포탈) */
  var pcv = document.createElement('canvas'); pcv.width = 96; pcv.height = 144;
  CAVE.portalCtx = pcv.getContext('2d');
  var ptex = new THREE.CanvasTexture(pcv); ptex.encoding = THREE.sRGBEncoding;
  CAVE.portalTex = ptex;
  var pmat = new THREE.MeshBasicMaterial({ map: ptex, color: caveHexLin(0x3b4c62), transparent: true, opacity: 0.18, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false });
  CAVE.portalMat = pmat;
  var portal = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 3.9), pmat); portal.position.set(0, 2.02, 0.05); eg.add(portal);
  /* 잠금 황금 창살 3겹 */
  var barMat = new THREE.MeshPhongMaterial({ color: caveHexLin(0x9a7a34), emissive: caveHexLin(0x2a1e06), emissiveIntensity: 0.8, shininess: 20, specular: caveHexLin(0x443618) });
  CAVE.bars = [];
  for (i = 0; i < 3; i++) {
    var bar = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.16, 0.14), barMat); bar.position.set(0, 1.0 + i * 1.05, 0.16); eg.add(bar);
    CAVE.bars.push(bar);
  }
  /* 개방 빛기둥 + 빛무리 */
  var ebeamMat = new THREE.MeshBasicMaterial({ map: CAVE.beamTex, color: caveHexLin(0xffe08a), transparent: true, opacity: 0.0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false });
  var ebeam = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.8, 5.2, 16, 1, true), ebeamMat); ebeam.position.set(0, 2.6, -0.30); eg.add(ebeam); CAVE.exitBeam = ebeam;
  var ehalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: CAVE.haloTex, color: caveHexLin(0xffd166), transparent: true, opacity: 0.0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  ehalo.scale.set(2.8, 2.8, 1); ehalo.position.set(0, 2.4, -0.10); eg.add(ehalo); CAVE.exitHalo = ehalo;
  scene.add(eg); CAVE.exitGroup = eg;
  CAVE.exitPos = { x: doorX, z: doorZ, yaw: yawIn };
  var eemit = { x: ex, y: 1.8, z: ez, color: 0xffd166, strength: 0.7 };
  CAVE.lights.push(eemit); CAVE.exitEmit = eemit;

  cavePaintPortal(0);
  /* 💠 ⚔️ (?v=188) 수정 장벽 2곳 · 거대 수호 수정 1개 */
  try { caveBuildCrystals(plan); } catch (eCr) {}
  /* 🪨 (?v=190) 유기적 자연 해식동굴 — 곡면 천장·변위 바위 벽·기둥·종유석·석순·아치 */
  try { caveBuildCavern(plan); } catch (eCav) { CAVE.orgError = String(eCav && eCav.message || eCav); }
  /* 👾 (?v=190) 몬스터 3종 + 보스 */
  try { caveBuildMonsters(plan); } catch (eMon) { CAVE.monError = String(eMon && eMon.message || eMon); }
  /* ❓ (?v=191) 국제상품 일반상식 제단 4곳 + 문제은행(cave_quiz_bank.json) 미리 불러오기 */
  try { caveBuildQuizAltars(plan); } catch (eQz) { CAVE.quizError = String(eQz && eQz.message || eQz); }
  /* 🎬🐉 (?v=200) 절감한 GPU 예산으로 한 장면 몰빵 — 워시 조명·빛내림·열수 균열·수정 섬광·발광 입자 */
  try { caveBuildHeroFx(plan); } catch (eHfx) { CAVE.heroError = String(eHfx && eHfx.message || eHfx); }
  try { caveQuizLoadBank(); } catch (eQl) {}
  CAVE.built = true;
  CAVE.frames = 0;
}

function cavePaintPortal(t) {
  var c = CAVE.portalCtx; if (!c) return;
  var w = 96, h = 144, i, x, y;
  c.clearRect(0, 0, w, h);
  var cols = ['#ff4d6d', '#ff9f1c', '#ffe066', '#7cf5a4', '#3ae3ff', '#6d8bff', '#c77dff', '#ff7ce5'];
  for (i = 0; i < 13; i++) {
    y = (i / 13) * h;
    var ci = (i + Math.floor(t * 1.4)) % cols.length;
    c.fillStyle = cols[ci]; c.globalAlpha = 0.78;
    c.beginPath();
    for (x = 0; x <= w; x += 8) { var yy = y + Math.sin(x * 0.09 + t * 2.0 + i) * 8; if (x === 0) c.moveTo(x, yy); else c.lineTo(x, yy); }
    for (x = w; x >= 0; x -= 8) c.lineTo(x, y + 13 + Math.sin(x * 0.09 + t * 2.0 + i + 1.2) * 8);
    c.closePath(); c.fill();
  }
  c.globalAlpha = 1;
  var g = c.createRadialGradient(w / 2, h / 2, 3, w / 2, h / 2, w * 0.74);
  g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(0.42, 'rgba(255,255,255,0.26)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  if (CAVE.portalTex) CAVE.portalTex.needsUpdate = true;
}

/* ══════════════════════════════════════════════════════════════════════════
   💠 ⚔️ (?v=188) 수정 장벽 · 거대 수호 수정 — 생성 · 베기 · 파쇄 · 보상
   ══════════════════════════════════════════════════════════════════════════ */
function caveWeaponKind() {
  try { var g = caveBridge(); if (g.auraHandKind) return g.auraHandKind() || ''; } catch (e) {}
  return '';
}
function caveSlashTools() {
  try { var g = caveBridge(); return g.slashTools || null; } catch (e) {}
  return null;
}
function caveCrystalHpMax(wkind, isGuard) {
  if (isGuard) return wkind === 'mythic' ? 1 : (wkind ? 2 : 3);
  return wkind ? 1 : 2;      /* 수정 장벽 — 무기 보유 시 1방 · 맨손도 2방이면 부서져 막히지 않는다 */
}
function caveCrystalBlock(x, z) {
  var i;
  for (i = 0; i < CAVE.seals.length; i++) {
    var s = CAVE.seals[i];
    if (s.broken) continue;
    if (Math.hypot(x - s.x, z - s.z) < 2.85) return true;
  }
  var g = CAVE.guardian;
  if (g && !g.broken && Math.hypot(x - g.x, z - g.z) < 1.05) return true;
  return false;
}
function caveBuildCrystals(plan) {
  var THREE = window.THREE;
  if (!THREE || !plan) return;
  var pcs = cavePlanCrystals(CAVE.S, plan);
  CAVE.path = pcs.path;
  CAVE.seals = []; CAVE.guardian = null; CAVE.fx = []; CAVE.frags = [];
  var rnd = caveRnd((CAVE.seed ^ 0x7f4a7c15) >>> 0), i, k;
  var sealTex = caveSealTex(); CAVE.sealTex = sealTex;
  var octa = CAVE.sealOcta || new THREE.OctahedronGeometry(1, 0); CAVE.sealOcta = octa;

  for (i = 0; i < pcs.seals.length; i++) {
    var e = pcs.seals[i];
    var grp = new THREE.Group(); grp.position.set(e.x, 0, e.z); grp.rotation.y = e.yaw;
    var colBase = i === 0 ? 0x38bdf8 : 0xa855f7;
    var cols = i === 0 ? [0x22d3ee, 0x38bdf8, 0x818cf8, 0x2dd4bf] : [0xa855f7, 0xe879f9, 0x38bdf8, 0x2dd4bf];
    /* 💠 (?v=191) 육각 석영 클러스터 다발 — 가운데는 4.3m 우뚝, 양옆은 점점 낮게(비대칭) */
    var specs = CAVE.lowFx
      ? [{ x: 0, h: 4.3, r: 0.36, n: 4 }, { x: -1.45, h: 2.4, r: 0.27, n: 3 }, { x: 1.5, h: 2.1, r: 0.25, n: 3 }]
      : [{ x: 0.05, h: 4.3, r: 0.36, n: 6 }, { x: -1.30, h: 2.8, r: 0.28, n: 5 }, { x: 1.35, h: 2.5, r: 0.27, n: 5 },
         { x: -0.78, h: 1.95, r: 0.20, n: 4 }, { x: 0.84, h: 1.7, r: 0.19, n: 4 }, { x: -1.95, h: 1.2, r: 0.16, n: 3 }, { x: 2.0, h: 1.1, r: 0.15, n: 3 }];
    for (k = 0; k < specs.length; k++) {
      var sp = specs[k];
      var cl = caveBuildCrystalCluster({ seed: 900 + i * 100 + k * 7, colors: cols, h: sp.h, r: sp.r, prisms: sp.n, spread: Math.max(0.22, sp.r * 1.15),
        mainH: 0.88, mainR: 1.12, emi: 0.95, core: k < 2, coreH: sp.h * 0.42, coreStretch: 2.6, matrix: k < 3 });
      cl.position.set(sp.x, 0, (rnd() - 0.5) * 0.28);
      cl.rotation.y = rnd() * 6.283;
      grp.add(cl);
    }
    var em = new THREE.MeshBasicMaterial({ map: sealTex, color: 0x57b9ff, transparent: true, opacity: 0.30, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false });
    var plane = new THREE.Mesh(new THREE.PlaneGeometry(4.85, 4.5), em); plane.position.set(0, 2.25, 0); plane.renderOrder = 5; grp.add(plane);
    var halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: CAVE.haloTex, color: colBase, transparent: true, opacity: 0.36, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
    halo.scale.set(2.6, 2.6, 1); halo.position.set(0, 2.3, 0.05); grp.add(halo);
    var ringMat = new THREE.MeshBasicMaterial({ color: colBase, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false });
    var ring = new THREE.Mesh(new THREE.RingGeometry(0.86, 1.0, 44), ringMat); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.06; ring.scale.set(2.55, 2.55, 1); grp.add(ring);
    CAVE.scene.add(grp);
    var emit = { x: e.x, y: 2.2, z: e.z, color: colBase, strength: 0.6 };
    CAVE.lights.push(emit);
    CAVE.seals.push({ i: i, x: e.x, z: e.z, yaw: e.yaw, r1: e.a.r, c1: e.a.c, r2: e.b.r, c2: e.b.c, broken: false, hits: 0, hp: 0,
      grp: grp, plane: plane, planeMat: em, halo: halo, ringMat: ringMat, emit: emit, color: colBase, flash: 0 });
  }
  if (pcs.guardian) {
    var g = pcs.guardian;
    var gg = new THREE.Group(); gg.position.set(g.x, 0, g.z);
    var gcols = [0xffd166, 0xffb347, 0xffe08a, 0x67e8f9, 0xc084fc];
    /* 💠 (?v=191) 거대 수호 수정 — 육각 석영 클러스터(금빛 중심 + 청록·보라 곁가지) */
    var gcl = caveBuildCrystalCluster({ seed: 4242, colors: gcols, h: 3.35, r: 0.56, prisms: CAVE.lowFx ? 5 : 8, spread: 0.66,
      mainH: 0.90, mainR: 1.08, emi: 1.0, core: true, coreH: 1.25, coreStretch: 3.2 });
    gcl.rotation.y = 0.5;
    gg.add(gcl);
    var torMat = new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false });
    var tor = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.06, 6, 36), torMat); tor.rotation.x = Math.PI / 2 - 0.4; tor.position.y = 1.9; gg.add(tor);
    var gh = new THREE.Sprite(new THREE.SpriteMaterial({ map: CAVE.haloTex, color: 0xffd166, transparent: true, opacity: 0.38, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
    gh.scale.set(2.7, 2.7, 1); gh.position.set(0, 2.0, 0.05); gg.add(gh);
    var grMat2 = new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false });
    var gr2 = new THREE.Mesh(new THREE.RingGeometry(0.8, 1.0, 40), grMat2); gr2.rotation.x = -Math.PI / 2; gr2.position.y = 0.06; gr2.scale.set(1.95, 1.95, 1); gg.add(gr2);
    CAVE.scene.add(gg);
    var gemit = { x: g.x, y: 1.85, z: g.z, color: 0xffd166, strength: 0.7 };
    CAVE.lights.push(gemit);
    CAVE.guardian = { r: g.r, c: g.c, x: g.x, z: g.z, broken: false, hits: 0, hp: 0, grp: gg, tor: tor, torMat: torMat, halo: gh, ring2: gr2, ringMat2: grMat2, emit: gemit, color: 0xffd166, flash: 0 };
  }
  CAVE.sealCount = CAVE.seals.length + (CAVE.guardian ? 1 : 0);
}

/* 1인칭 검기 이펙트 — 메인 전시관과 같은 4단계 빌더(slashTools.build)·스텝·효과음 */
function caveSpawnSlashFx(tierId, obj) {
  var tools = caveSlashTools();
  if (!tools || !tools.build) return null;
  var fx;
  try { fx = tools.build(tierId, CAVE.lowFx); } catch (e) { return null; }
  var u = fx.obj, p = CAVE.player;
  var yaw = Math.atan2(obj.x - p.x, obj.z - p.z);
  var dx = Math.sin(yaw), dz = Math.cos(yaw);
  /* 1인칭 눈앞은 검기가 화면을 덮으므로 — 앞에 놓고 줄인다(?v=190 넓어진 동굴에 맞춰 1.5배 키움)
     👁 ⚔️ (?v=189) 3인칭에서는 카메라 뒤에서도 보이게 0.56배 · 2.7m 앞에 띄운다 */
  var SC = CAVE.view === 1 ? 0.56 : 0.34;
  var dist = CAVE.view === 1 ? 2.7 : 2.1;
  u.g = fx.group;                                   /* ⚔️ (?v=189) 그룹 역참조 — 스텝·제거가 이 그룹을 움직이고 지운다 */
  u.dirX = dx; u.dirZ = dz;
  u.baseX = p.x + dx * dist; u.baseY = 0; u.baseZ = p.z + dz * dist;
  u.travel = u.travel * SC;
  fx.group.position.set(u.baseX, CAVE.view === 1 ? 1.35 : 1.25, u.baseZ);
  fx.group.rotation.y = yaw;
  fx.group.scale.setScalar(SC);
  /* ?v=190 넓어진 복도 — 바닥 파동 링·광채 레이어를 키운 검기에 맞춰 조절 */
  var i;
  for (i = 0; i < u.rings.length; i++) { u.rings[i].s0 *= 0.8; u.rings[i].s1 *= 0.8; u.rings[i].op *= 0.85; }
  for (i = 0; i < u.crescents.length; i++) {
    var cmat = u.crescents[i].mesh.material;
    if (cmat && cmat.blending === THREE.AdditiveBlending) u.crescents[i].op *= 0.58;
    else u.crescents[i].op *= 0.94;
  }
  if (u.flash) u.flash.op *= 0.5;
  if (u.pillar) u.pillar.op *= 0.72;
  try { fx.group.traverse(function (o) { if (o.userData) o.userData.sharedFx = true; }); } catch (eSf) {}
  CAVE.scene.add(fx.group);
  /* ⚔️ (?v=189) 동시 검기 상한(3개) — 넘치면 가장 오래된 것부터 깨끗이 제거 */
  while (CAVE.fx.length >= (CAVE.maxFx || 3)) {
    var oldF = CAVE.fx.shift();
    try { if (oldF.u) oldF.u.g = oldF.u.g || oldF.g; if (tools && tools.dispose) tools.dispose(oldF.u); } catch (eOld) {}
    try { if (oldF.g && oldF.g.parent) oldF.g.parent.remove(oldF.g); } catch (eOldG) {}
  }
  CAVE.fx.push({ u: u, g: fx.group, age: 0, life: u.life, bornAt: caveWallNow() });
  if (u.lv >= 4 && !CAVE.lowFx) { CAVE.shakeT = 0.12; CAVE.shakeAmp = 0.05; }
  return u;
}
/* 수정 파편 폭발 — 작은 팔면체 조각이 튀어오르며 사라진다(저사양은 수 축소) */
function caveCrystalShatter(obj, mul) {
  var THREE = window.THREE;
  if (!THREE || !CAVE.scene || !obj.grp) return;
  var n = CAVE.lowFx ? 6 : 18, i;
  var base = obj.grp.position;
  for (i = 0; i < n; i++) {
    var col = (i % 3 === 1) ? 0xffffff : ((i % 3 === 2) ? 0x67e8f9 : (obj.color || 0x7fdcff));
    var mat = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.92, toneMapped: false });
    var m = new THREE.Mesh(CAVE.sealOcta, mat);
    var sx = (0.045 + Math.random() * 0.075) * mul;
    m.scale.set(sx, sx * (1.3 + Math.random() * 1.0), sx);
    m.position.set(base.x + (Math.random() - 0.5) * 1.25 * mul, 0.40 + Math.random() * 1.5 * mul, base.z + (Math.random() - 0.5) * 0.30);
    m.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
    CAVE.scene.add(m);
    CAVE.frags.push({ m: m, mat: mat, age: 0, life: 0.85 + Math.random() * 0.4, bornAt: caveWallNow(),
      vx: (Math.random() - 0.5) * 3.4 * mul, vy: 1.3 + Math.random() * 2.6, vz: (Math.random() - 0.5) * 3.4 * mul,
      rx: (Math.random() - 0.5) * 7, rz: (Math.random() - 0.5) * 7 });
  }
}
function caveCrystalSlash(kindKey, idx) {
  if (!CAVE.open || CAVE.won) return false;
  if (CAVE.slashCd > 0) return false;
  var obj = kindKey === 'guardian' ? CAVE.guardian : CAVE.seals[idx];
  if (!obj || obj.broken) return false;
  var wkind = caveWeaponKind();
  var tools = caveSlashTools();
  var tierId = (tools && tools.tier && tools.tier[wkind]) ? wkind : 'none';
  obj.hp = caveCrystalHpMax(wkind, kindKey === 'guardian');
  obj.hits++;
  obj.flash = 1;
  CAVE.slashCd = 0.42;
  CAVE.slashes++;
  CAVE.lastSlash = { kind: kindKey, idx: idx || 0, tier: tierId, hits: obj.hits, hp: obj.hp, at: Math.round(CAVE.elapsed * 100) / 100 };
  caveSpawnSlashFx(tierId, obj);
  if (tools && tools.sfx) { try { tools.sfx(tierId); } catch (e) {} }
  if (obj.hits >= obj.hp) {
    caveCrystalBreak(kindKey, idx, tierId);
  } else {
    caveToast('💠 수정에 금이 갔다! 한 번 더 베면 부서져요 (' + obj.hits + '/' + obj.hp + ') · Cracked — one more!', 2200);
  }
  CAVE.miniDirty = true;
  return true;
}
function caveCrystalBreak(kindKey, idx, tierId) {
  var obj = kindKey === 'guardian' ? CAVE.guardian : CAVE.seals[idx];
  if (!obj || obj.broken) return false;
  obj.broken = true;
  if (obj.grp) obj.grp.visible = false;
  if (obj.emit) obj.emit.strength = 0;
  var isG = kindKey === 'guardian';
  caveCrystalShatter(obj, isG ? 1.35 : 1.0);
  caveSaveLoad();
  var reward = 0, msg = '';
  if (isG) {
    if (!CAVE_SAVE.guard) { CAVE_SAVE.guard = true; caveSaveWrite(); reward = caveReward(20, '💠 해식동굴 거대 수호 수정 · Guardian Crystal'); }
    msg = reward ? ('💠 거대 수호 수정 격파! +' + reward + ' DKD · Guardian Crystal Shattered')
                 : '💠 거대 수호 수정 격파! (오늘 보상은 이미 받았어요 — 내일 다시 +20 DKD) · Guardian Crystal Shattered';
  } else {
    if (!CAVE_SAVE.seal[idx]) { CAVE_SAVE.seal[idx] = true; caveSaveWrite(); reward = caveReward(10, '💠 해식동굴 수정 장벽 · Crystal Seal'); }
    msg = reward ? ('💠 수정 장벽 파쇄! 길이 열렸어요 · +' + reward + ' DKD · Crystal Seal Broken')
                 : '💠 수정 장벽 파쇄! 길이 열렸어요 (오늘 보상은 이미 받았어요 — 내일 다시 +10 DKD) · Crystal Seal Broken';
  }
  caveToast(msg, 3200);
  cavePaintObjects(); caveHudPaint(true);
  return true;
}
function caveCrystalReset() {
  var i;
  for (i = 0; i < CAVE.seals.length; i++) {
    var s = CAVE.seals[i]; s.broken = false; s.hits = 0; s.hp = 0; s.flash = 0;
    if (s.grp) s.grp.visible = true;
    if (s.emit) s.emit.strength = 0.5;
  }
  var g = CAVE.guardian;
  if (g) { g.broken = false; g.hits = 0; g.hp = 0; g.flash = 0; if (g.grp) g.grp.visible = true; if (g.emit) g.emit.strength = 0.6; }
  for (i = 0; i < CAVE.frags.length; i++) { try { if (CAVE.frags[i].m.parent) CAVE.frags[i].m.parent.remove(CAVE.frags[i].m); CAVE.frags[i].mat.dispose(); } catch (e) {} }
  CAVE.frags = [];
  var tools = caveSlashTools();
  for (i = 0; i < CAVE.fx.length; i++) { try { if (tools && tools.dispose) tools.dispose(CAVE.fx[i].u); } catch (e2) {} }
  CAVE.fx = [];
  CAVE.slashCd = 0; CAVE.shakeT = 0;
}
function caveSlashTick(dt) {
  var i;
  if (CAVE.slashCd > 0) CAVE.slashCd = Math.max(0, CAVE.slashCd - dt);
  var tools = CAVE.fx.length ? caveSlashTools() : null;
  var nowMs = caveWallNow();
  for (i = CAVE.fx.length - 1; i >= 0; i--) {
    var f = CAVE.fx[i]; f.age += dt;
    var wallGone = f.bornAt && (nowMs - f.bornAt) >= (f.life + 0.25) * 1000;
    if (f.age >= f.life || wallGone) {
      try { if (f.u) f.u.g = f.u.g || f.g; if (tools && tools.dispose) tools.dispose(f.u); } catch (e1) {}
      try { if (f.g && f.g.parent) f.g.parent.remove(f.g); } catch (e1g) {}
      CAVE.fx.splice(i, 1); continue;
    }
    try { if (tools && tools.step) tools.step(f.u, f.age); } catch (e2) {}
  }
  for (i = CAVE.frags.length - 1; i >= 0; i--) {
    var fr = CAVE.frags[i]; fr.age += dt;
    if (fr.age >= fr.life) {
      try { if (fr.m.parent) fr.m.parent.remove(fr.m); fr.mat.dispose(); } catch (e3) {}
      CAVE.frags.splice(i, 1); continue;
    }
    fr.vy -= 6.4 * dt;
    fr.m.position.x += fr.vx * dt; fr.m.position.y += fr.vy * dt; fr.m.position.z += fr.vz * dt;
    if (fr.m.position.y < 0.08) { fr.m.position.y = 0.08; fr.vy = -fr.vy * 0.35; }
    fr.m.rotation.x += fr.rx * dt; fr.m.rotation.z += fr.rz * dt;
    fr.mat.opacity = Math.max(0, 1 - fr.age / fr.life);
  }
  /* 수정 숨쉬기 · 피격 섬광 */
  for (i = 0; i < CAVE.seals.length; i++) {
    var sl = CAVE.seals[i]; if (sl.broken) continue;
    if (sl.flash > 0) sl.flash = Math.max(0, sl.flash - dt * 3.0);
    var fl = sl.flash;
    if (sl.halo) {
      var hs = 2.5 + 0.22 * Math.sin(CAVE.elapsed * 2.6 + i * 1.7) + fl * 0.9;
      sl.halo.scale.set(hs, hs, 1);
      sl.halo.material.opacity = 0.28 + 0.08 * Math.sin(CAVE.elapsed * 3.1 + i) + fl * 0.3;
    }
    if (sl.planeMat) sl.planeMat.opacity = 0.24 + 0.08 * Math.sin(CAVE.elapsed * 2.2 + i * 1.3) + fl * 0.34;
    if (sl.ringMat) sl.ringMat.opacity = 0.36 + 0.14 * Math.sin(CAVE.elapsed * 2.8 + i) + fl * 0.3;
  }
  var gd = CAVE.guardian;
  if (gd && !gd.broken) {
    if (gd.flash > 0) gd.flash = Math.max(0, gd.flash - dt * 3.0);
    var gf = gd.flash;
    gd.tor.rotation.z = CAVE.elapsed * 0.8;
    gd.halo.material.opacity = 0.32 + 0.08 * Math.sin(CAVE.elapsed * 2.4) + gf * 0.3;
    var gsr = 1.9 + 0.16 * Math.sin(CAVE.elapsed * 2.0) + gf * 0.7;
    gd.ring2.scale.set(gsr, gsr, 1);
    gd.ringMat2.opacity = 0.40 + 0.14 * Math.sin(CAVE.elapsed * 2.9) + gf * 0.3;
    gd.torMat.opacity = 0.46 + 0.12 * Math.sin(CAVE.elapsed * 3.3) + gf * 0.2;
  }
}

/* ══════════════════════════════════════════════════════════════════════════
   👾 ⚔️ (?v=190) 동굴 몬스터 — 배치 · 3D 모델 · HP 바 · 전투 · 보상 · FX
   ══════════════════════════════════════════════════════════════════════════ */
var CAVE_MON_DMG = { none: 20, silver: 32, gold: 50, prism: 80, mythic: 120 };
var CAVE_MON_DEF = [
  { kind: 'golem', name: '수정 골렘 · Crystal Golem', short: '수정 골렘 · Golem', color: 0x22d3ee, hp: 90, reward: 15, radius: 0.85, barY: 3.15, barW: 1.35 },
  { kind: 'slime', name: '해식 슬라임 · Sea-Erosion Slime', short: '해식 슬라임 · Slime', color: 0xa855f7, hp: 90, reward: 15, radius: 0.95, barY: 2.42, barW: 1.35 },
  { kind: 'ray', name: '번개 가오리 결정체 · Thunder Ray', short: '번개 가오리 · Ray', color: 0x38bdf8, hp: 90, reward: 15, radius: 0.95, barY: 2.95, barW: 1.35 },
  { kind: 'dragon', name: '수정 드래곤 군주 · Crystal Dragon Lord', short: '수정 드래곤 군주 · Dragon Lord', color: 0xffd166, hp: 220, reward: 50, radius: 1.15, barY: 4.85, barW: 1.75, boss: true }
];
function caveMosDeadN() {
  var n = 0;
  for (var i = 0; i < CAVE.monsters.length; i++) if (CAVE.monsters[i] && CAVE.monsters[i].dead) n++;
  return n;
}
/* 몬스터 배치 계획 — 경로 20/46/70% 지점의 빈 칸(시작·출구·스위치·상자·수호수정·보스방 제외), 보스는 출구 직전 칸 */
function cavePlanMonsters(S, plan, path) {
  var L = path ? path.length : 0, reserved = {}, used = {}, out = [], i;
  function mark(r, c) { reserved[r + ',' + c] = 1; }
  mark(plan.start.r, plan.start.c);
  mark(plan.exit.r, plan.exit.c);
  for (i = 0; i < plan.switches.length; i++) mark(plan.switches[i].r, plan.switches[i].c);
  for (i = 0; i < plan.chests.length; i++) mark(plan.chests[i].r, plan.chests[i].c);
  if (L >= 2) mark(path[L - 2].r, path[L - 2].c);
  if (L >= 3) mark(path[L - 3].r, path[L - 3].c);
  var targets = [0.20, 0.46, 0.70];
  for (var ti = 0; ti < 3; ti++) {
    var pick = null, best = 1e9, idx = -1;
    if (L >= 5) {
      var want = targets[ti] * (L - 1);
      for (i = 2; i <= L - 3; i++) {
        var cc = path[i], kk = cc.r + ',' + cc.c;
        if (reserved[kk] || used[kk]) continue;
        var sc = Math.abs(i - want);
        if (sc < best) { best = sc; pick = cc; idx = i; }
      }
    }
    if (!pick) {
      var bf = caveBfs(S, plan.start.r, plan.start.c), order = bf.order;
      for (i = 0; i < order.length; i++) {
        var c2 = order[i], k2 = c2.r + ',' + c2.c;
        if (reserved[k2] || used[k2]) continue;
        if (bf.dist[c2.r][c2.c] < 3) continue;
        pick = c2; idx = -1; break;
      }
    }
    if (!pick) continue;
    used[pick.r + ',' + pick.c] = 1;
    out.push({ r: pick.r, c: pick.c, idx: idx });
  }
  return out;
}
/* ══════════════════════════════════════════════════════════════════════════
   👾 ⚔️ (?v=191) 실감 몬스터 모델 헬퍼 — 깎인 바위 · 뿔 · 발톱 · 날개
   ══════════════════════════════════════════════════════════════════════════ */
function caveCragGeo(radius, detail, seed, amp) {
  var g = new THREE.IcosahedronGeometry(radius, detail == null ? 1 : detail);
  var pos = g.attributes.position, n = pos.count, i;
  for (i = 0; i < n; i++) {
    var x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    var d = 1 + caveN3(x * 1.9 + seed, y * 1.9 + seed * 0.7, z * 1.9 + seed * 0.3) * (amp == null ? 0.24 : amp);
    pos.setXYZ(i, x * d, y * d, z * d);
  }
  g.computeVertexNormals();
  return g;
}
/* 겹겹 뾰족 뿔(2단) — 밑동에서 뻗어 끝이 앞으로 굽는다 */
function caveHornGeo(r, h, bend) {
  var b = new THREE.ConeGeometry(r, h * 0.62, 5, 1, false); b.translate(0, h * 0.31, 0);
  var t = new THREE.ConeGeometry(r * 0.60, h * 0.52, 5, 1, false); t.translate(0, h * 0.26, 0); t.rotateX(bend == null ? 0.38 : bend); t.translate(0, h * 0.55, 0);
  return caveGeoMerge([{ g: b }, { g: t }]);
}
/* 굽은 발톱 */
function caveClawGeo(r, h) {
  var g = new THREE.ConeGeometry(r, h, 5, 2, false);
  g.translate(0, h / 2, 0);
  var pos = g.attributes.position, n = pos.count, i;
  for (i = 0; i < n; i++) { var y = pos.getY(i); pos.setZ(i, pos.getZ(i) + (y * y) * 0.6 / Math.max(0.12, h)); }
  g.computeVertexNormals();
  return g;
}
/* 박쥐/용 날개 막 — 톱날처럼 패인 뒤 가장자리 (XY 평면 → rotateX(-90°)로 수평) */
function caveWingGeo(span, depth) {
  var s = new THREE.Shape();
  s.moveTo(0, 0.15 * depth);
  s.quadraticCurveTo(0.35 * span, 0.44 * depth, 0.68 * span, 0.30 * depth);
  s.quadraticCurveTo(0.86 * span, 0.24 * depth, span, 0.42 * depth);
  s.lineTo(0.72 * span, 0.02 * depth);
  s.quadraticCurveTo(0.62 * span, -0.10 * depth, 0.50 * span, -0.04 * depth);
  s.lineTo(0.42 * span, -0.30 * depth);
  s.quadraticCurveTo(0.32 * span, -0.42 * depth, 0.24 * span, -0.34 * depth);
  s.lineTo(0.14 * span, -0.56 * depth);
  s.quadraticCurveTo(0.05 * span, -0.52 * depth, 0, -0.25 * depth);
  s.closePath();
  var g = new THREE.ShapeGeometry(s, 8);
  var uv = g.attributes.uv, pos = g.attributes.position, n = uv.count, i;
  for (i = 0; i < n; i++) uv.setXY(i, pos.getX(i) / span, (pos.getY(i) / depth + 0.6) / 1.1);
  g.computeVertexNormals();
  return g;
}
/* 몬스터 3D 모델 — (?v=191) 조각된 다부위 + 현무암/비늘 텍스처 + 균열 발광 + 슬릿 눈 + 속살 수정 코어 */
function caveBuildMonsterModel(kind, low) {
  var THREE = window.THREE;
  var root = new THREE.Group();
  var body = new THREE.Group(); root.add(body);
  var mats = [], parts = {}, matCache = {};
  /* 🎬 (?v=200) 재질 공유 캐시 — 같은 재질의 정적 파트를 한 메시로 합쳐 드로우콜 절제(보스 100+ → 대폭 감소) */
  function reg(m) { for (var ri = 0; ri < mats.length; ri++) if (mats[ri].m === m) return m; mats.push({ m: m, e: m.emissive.clone(), i: m.emissiveIntensity }); return m; }
  /* 바위·비늘 재질 — map/bumpMap + 균열 emissiveMap */
  function rm(o) {
    o = o || {};
    var rk = 'r|' + (o.scale ? 1 : 0) + '|' + (o.quartz ? 1 : 0) + '|' + [o.bump, o.color, o.vein, o.veinInt, o.shin, o.spec, o.op].join(',');
    if (matCache[rk]) return matCache[rk];
    var tex = o.scale ? caveScaleTex() : (o.quartz ? caveQuartzTex() : caveBasaltTex());
    var m = new THREE.MeshPhongMaterial({
      map: tex, bumpMap: tex, bumpScale: o.bump == null ? 0.032 : o.bump,
      color: caveHexLin(o.color == null ? 0xc8d2e4 : o.color),
      emissive: caveHexLin(o.vein == null ? 0x000000 : o.vein),
      emissiveMap: o.vein == null ? null : caveFissureTex(), emissiveIntensity: o.veinInt == null ? 1.0 : o.veinInt,
      shininess: o.shin == null ? 18 : o.shin, specular: caveHexLin(o.spec == null ? 0x3e5270 : o.spec),
      transparent: o.op != null && o.op < 1, opacity: o.op == null ? 1 : o.op
    });
    return (matCache[rk] = reg(m));
  }
  /* 수정 재질 — 석영 성장선 + 끝발광 */
  function qm(hue, o) {
    o = o || {};
    /* (?v=200) 재질 키를 소폭 양자화 — 비슷한 발광/투명도 수정 조각이 재질을 공유해 드로우콜 합체가 되게 */
    var qk = 'q|' + hue + '|' + Math.round((o.body == null ? 0.62 : o.body) * 20) + '|' + Math.round((o.emi == null ? 0.95 : o.emi) * 10) + '|' + Math.round((o.op == null ? 0.86 : o.op) * 25);
    if (matCache[qk]) return matCache[qk];
    /* 수정 몸체는 hue 를 어둡게 깔고(색 있는 유리질) 끝부분만 emissiveMap 으로 발광 */
    var cc = caveHexLin(hue); cc.multiplyScalar(o.body == null ? 0.62 : o.body);
    var m = new THREE.MeshPhongMaterial({
      map: caveQuartzTex(), emissiveMap: caveQuartzEmisTex(), vertexColors: true,
      color: cc, emissive: caveHexLin(hue), emissiveIntensity: o.emi == null ? 0.95 : o.emi,
      shininess: 130, specular: caveHexLin(0xe8f8ff), transparent: true, opacity: o.op == null ? 0.86 : o.op
    });
    return (matCache[qk] = reg(m));
  }
  function glow(c, op) {
    var gk = 'g|' + c + '|' + Math.round((op == null ? 1 : op) * 20);
    if (matCache[gk]) return matCache[gk];
    return (matCache[gk] = new THREE.MeshBasicMaterial({ color: caveHexLin(c), transparent: op != null && op < 1, opacity: op == null ? 1 : op, toneMapped: false }));
  }
  function add(parent, geo, mat, x, y, z, sx, sy, sz, rx, ry, rz) {
    var mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x || 0, y || 0, z || 0);
    if (sx != null) mesh.scale.set(sx, sy == null ? sx : sy, sz == null ? sx : sz);
    if (rx) mesh.rotation.x = rx; if (ry) mesh.rotation.y = ry; if (rz) mesh.rotation.z = rz;
    parent.add(mesh); return mesh;
  }
  /* 수정 기둥 조각 1자루(작은 육각 기둥 + 끝) — 꽂거나 뻗은 결정 */
  function shard(parent, hue, r, h, x, y, z, rx, ry, rz, emi, op) {
    var g = caveQuartzPrismGeo(r, r * 0.78, h * 0.64, h * 0.36, 5 + Math.round(x * 10 + y * 7));
    return add(parent, g, qm(hue, { emi: emi, op: op }), x, y, z, 1, 1, 1, rx, ry, rz);
  }
  /* 슬릿 눈 — 밝은 발광 안구 + 어두운 세로 동공 + 화난 눈썹 돌기 */
  function slitEye(parent, x, y, z, s, col, dark, browMat, flip) {
    add(parent, new THREE.SphereGeometry(0.1 * s, 12, 9), glow(col), x, y, z, 1.0, 1.05, 0.62);
    add(parent, new THREE.SphereGeometry(0.1 * s, 8, 8), dark, x, y, z + 0.045 * s, 0.20, 0.92, 0.34);
    if (browMat) add(parent, new THREE.ConeGeometry(0.11 * s, 0.26 * s, 4), browMat, x + (flip ? -0.03 : 0.03) * s, y + 0.13 * s, z + 0.03 * s, 1, 1, 0.6, 0.2, 0, flip ? 0.55 : -0.55);
  }
  /* 떠도는 불씨·수정가루 — 작은 가산 스프라이트 궤도(저사양은 생략) */
  function embers(parent, colors, n, rad, y0, size) {
    if (low) return null;
    var arr = [], em = new THREE.Group(); parent.add(em);
    for (var i = 0; i < n; i++) {
      var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: CAVE.haloTex, color: caveHexLin(colors[i % colors.length]), transparent: true, opacity: 0.75, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
      var sz = size * (0.55 + (i % 3) * 0.28);
      sp.scale.set(sz, sz, 1); sp.raycast = function () {};
      em.add(sp);
      arr.push({ sp: sp, r: rad * (0.55 + 0.45 * ((i * 37) % 10) / 10), y: y0 + ((i * 53) % 10) / 10 * 1.2, sp0: 0.6 + (i % 4) * 0.28, ph: i * 1.7, sz: sz });
    }
    parts.embers = arr; parts.emberGrp = em;
    return em;
  }
  function halo(parent, color, size, y, op) {
    if (low) return null;
    var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: CAVE.haloTex, color: caveHexLin(color), transparent: true, opacity: op || 0.55, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
    sp.scale.set(size, size, 1); sp.position.y = y || 0; sp.raycast = function () {}; parent.add(sp); return sp;
  }
  var model = { root: root, body: body, mats: mats, parts: parts, orbit: null, halo: null, color: 0x7fdcff };
  var s, sg;
  if (kind === 'golem') {
    /* ── 수정 골렘 — 현무암 거신 · 가슴에 청록 수정 심장 · 균열에서 새는 빛 ── */
    var rock = rm({ color: 0x6f7d95, vein: 0x22d3ee, veinInt: 1.0, shin: 16, bump: 0.04, spec: 0x3a4e6c });
    var dark = rm({ color: 0x505c74, vein: 0x1aa7c8, veinInt: 0.8, shin: 12, bump: 0.034, spec: 0x30405a });
    var hornM = rm({ color: 0x7e8ba2, vein: 0x67e8f9, veinInt: 0.85, shin: 30, bump: 0.02, spec: 0x7e9cc0 });
    var clawM = rm({ color: 0x8f9cb2, vein: 0x22d3ee, veinInt: 0.7, shin: 38, bump: 0.015, spec: 0x8aa8c8 });
    var eyeB = glow(0xd8fbff), eyeD = glow(0x061826);
    add(body, caveCragGeo(0.78, 1, 3.3, 0.24), rock, 0, 1.30, 0, 1.26, 1.12, 0.94);
    add(body, caveCragGeo(0.46, 1, 7.7, 0.26), dark, -0.30, 0.86, 0.30, 1.0, 0.78, 0.82);
    add(body, caveCragGeo(0.46, 1, 9.1, 0.26), dark, 0.30, 0.86, 0.30, 1.0, 0.78, 0.82);
    add(body, caveCragGeo(0.40, 1, 4.4, 0.22), rock, 0, 1.86, -0.10, 1.35, 0.62, 0.95);
    /* 가슴 수정 심장(속살 코어) + 앞으로 뻗은 균열 결정 */
    parts.core = shard(body, 0x22d3ee, 0.21, 0.72, 0, 1.30, 0.54, 0.22, 0, 0, 1.7, 0.9);
    parts.core2 = shard(body, 0x67e8f9, 0.13, 0.42, -0.22, 1.16, 0.58, 0.10, 0, 0.35, 1.5, 0.85);
    parts.core3 = shard(body, 0x67e8f9, 0.12, 0.38, 0.22, 1.16, 0.58, 0.10, 0, -0.35, 1.5, 0.85);
    add(body, new THREE.OctahedronGeometry(0.17, 0), glow(0x67e8f9, 0.42), 0, 1.32, 0.66, 0.85, 1.2, 0.62);
    /* 등줄기 수정 능선 */
    shard(body, 0x38e8ff, 0.16, 0.85, 0, 1.86, -0.50, -0.62, 0, 0, 1.25, 0.88);
    shard(body, 0x22d3ee, 0.13, 0.62, -0.34, 1.62, -0.46, -0.78, 0, 0.32, 1.15, 0.88);
    shard(body, 0x22d3ee, 0.13, 0.66, 0.34, 1.60, -0.48, -0.78, 0, -0.32, 1.15, 0.88);
    /* 어깨 바위 + 어깨 수정 뿔 */
    add(body, caveCragGeo(0.36, 1, 12.5, 0.26), rock, -0.88, 1.80, 0.02, 1.05, 0.94, 1.0);
    add(body, caveCragGeo(0.36, 1, 14.9, 0.26), rock, 0.88, 1.80, 0.02, 1.05, 0.94, 1.0);
    shard(body, 0x67e8f9, 0.12, 0.58, -0.98, 2.02, -0.05, 0.15, 0, 0.62, 1.3, 0.9);
    shard(body, 0x67e8f9, 0.12, 0.56, 0.98, 2.02, -0.05, 0.15, 0, -0.62, 1.3, 0.9);
    /* 머리 — 바위 두개골 + 턱 + 이빨 + 슬릿 눈 + 왕관 뿔 */
    var hd = new THREE.Group(); hd.position.set(0, 2.10, 0.12); body.add(hd); parts.head = hd;
    add(hd, caveCragGeo(0.33, 1, 21.3, 0.20), dark, 0, 0.02, 0, 1.22, 0.98, 1.06);
    add(hd, caveCragGeo(0.20, 1, 22.7, 0.22), rock, 0, 0.20, -0.04, 1.5, 0.55, 1.15);
    parts.jaw = new THREE.Group(); parts.jaw.position.set(0, -0.16, 0.16); hd.add(parts.jaw);
    add(parts.jaw, new THREE.BoxGeometry(0.42, 0.15, 0.34), rock, 0, -0.02, 0.02, 1, 1, 1, 0.12, 0, 0);
    for (s = -1; s <= 1; s += 2) {
      add(parts.jaw, new THREE.ConeGeometry(0.045, 0.16, 5), clawM, s * 0.11, 0.09, 0.14, 1, 1, 1, 0.12, 0, 0);
      add(hd, new THREE.ConeGeometry(0.05, 0.19, 5), clawM, s * 0.13, -0.09, 0.25, 1, 1, 1, Math.PI - 0.15, 0, 0);
      slitEye(hd, s * 0.155, 0.06, 0.30, 1.12, 0xc8f4ff, eyeD, dark, s > 0);
    }
    add(hd, caveHornGeo(0.10, 0.62, 0.42), hornM, -0.28, 0.20, 0.0, 1, 1, 1, -0.12, 0, 0.55);
    add(hd, caveHornGeo(0.10, 0.62, 0.42), hornM, 0.28, 0.20, 0.0, 1, 1, 1, -0.12, 0, -0.55);
    add(hd, caveHornGeo(0.075, 0.42, 0.36), hornM, -0.14, 0.28, 0.06, 1, 1, 1, -0.05, 0, 0.24);
    add(hd, caveHornGeo(0.075, 0.42, 0.36), hornM, 0.14, 0.28, 0.06, 1, 1, 1, -0.05, 0, -0.24);
    shard(hd, 0x67e8f9, 0.09, 0.46, 0, 0.30, -0.10, -0.18, 0, 0, 1.4, 0.9);
    /* 팔 — 어깨·팔꿈치·거대 주먹 + 발톱 + 팔뚝 수정 */
    for (s = -1; s <= 1; s += 2) {
      var arm = new THREE.Group(); arm.position.set(s * 0.92, 1.66, 0); body.add(arm);
      add(arm, caveCragGeo(0.25, 1, 31 + s, 0.24), rock, 0, -0.30, 0, 0.95, 1.12, 0.95);
      add(arm, caveCragGeo(0.30, 1, 37 + s, 0.26), dark, 0, -0.82, 0.04, 1.06, 1.0, 1.02);
      add(arm, caveCragGeo(0.33, 1, 43 + s, 0.26), rock, 0, -1.26, 0.06, 1.08, 0.92, 1.08);
      for (var c = -1; c <= 1; c++) add(arm, caveClawGeo(0.065, 0.30), clawM, c * 0.15, -1.48, 0.18, 1, 1, 1, 2.55, 0, 0);
      shard(arm, 0x38e8ff, 0.09, 0.44, s * 0.14, -0.66, -0.08, -0.3, 0, s * 0.5, 1.3, 0.9);
      if (s < 0) parts.armL = arm; else parts.armR = arm;
    }
    /* 다리 */
    for (s = -1; s <= 1; s += 2) {
      add(body, caveCragGeo(0.26, 1, 51 + s, 0.22), dark, s * 0.38, 0.52, 0, 0.92, 1.1, 0.95);
      add(body, caveCragGeo(0.32, 1, 57 + s, 0.22), rock, s * 0.40, 0.16, 0.10, 1.05, 0.56, 1.32);
    }
    parts.coreGlow = add(body, new THREE.SphereGeometry(0.30, 10, 8), glow(0x38e8ff, 0.22), 0, 1.32, 0.24);
    embers(body, [0x22d3ee, 0x67e8f9, 0x818cf8], low ? 0 : 5, 1.15, 0.9, 0.22);
    model.halo = halo(body, 0x38e8ff, 2.4, 1.4, 0.30);
    model.color = 0x22d3ee;
  } else if (kind === 'slime') {
    /* ── 해식 슬라임 — 반투명 보랏빛 젤리 · 속살 마젠타 코어 · 이빨 달린 아가리 · 등 수정 ── */
    var gel = rm({ color: 0x7f66d8, vein: 0xc084fc, veinInt: 0.8, shin: 110, bump: 0.014, op: 0.80, quartz: true, spec: 0xcdb4ff });
    var gelB = rm({ color: 0x5d48b0, vein: 0xa855f7, veinInt: 0.7, shin: 80, bump: 0.014, op: 0.72, quartz: true, spec: 0xa98cff });
    var coreM = qm(0xf472b6, { emi: 1.7, op: 0.9 });
    var toothM = rm({ color: 0xb9b6d4, vein: null, shin: 80, bump: 0.008, spec: 0xe6e2ff });
    var eyeW = glow(0xfff6ff), eyeD = glow(0x180a34);
    var blobG = new THREE.SphereGeometry(0.86, 22, 14);
    (function () {
      var p = blobG.attributes.position, n = p.count, i;
      for (i = 0; i < n; i++) {
        var x = p.getX(i), y = p.getY(i), z = p.getZ(i);
        var d = 1 + caveN3(x * 2.3 + 2.2, y * 2.3, z * 2.3) * 0.10;
        var yy = y * d; if (yy < 0) yy *= 0.78;
        p.setXYZ(i, x * d * 1.06, yy * 0.86, z * d * 1.06);
      }
      blobG.computeVertexNormals();
    })();
    parts.blob = add(body, blobG, gel, 0, 0.74, 0, 1, 1, 1);
    parts.blob2 = add(body, new THREE.SphereGeometry(0.55, 14, 10), gelB, 0, 0.96, -0.10, 1.1, 0.62, 1.05);
    parts.core = add(body, new THREE.IcosahedronGeometry(0.34, 1), coreM, 0, 0.68, 0.02, 1, 1.08, 1);
    parts.coreGlow = add(body, new THREE.SphereGeometry(0.42, 12, 9), glow(0xf472b6, 0.20), 0, 0.68, 0.02);
    /* 속 추가 코어(떠다니는 작은 보석) */
    parts.orbL = add(body, new THREE.OctahedronGeometry(0.10, 0), coreM, -0.34, 0.78, 0.28, 1, 1.5, 1);
    parts.orbR = add(body, new THREE.OctahedronGeometry(0.10, 0), coreM, 0.34, 0.74, 0.28, 1, 1.5, 1);
    /* 아가리 + 이빨 */
    parts.mouth = new THREE.Group(); parts.mouth.position.set(0, 0.56, 0.76); body.add(parts.mouth);
    add(parts.mouth, new THREE.SphereGeometry(0.26, 12, 8), glow(0x2a0b48, 0.92), 0, 0, 0, 1.45, 0.62, 0.42);
    for (var ti = -2; ti <= 2; ti++) {
      if (ti === 0) continue;
      add(parts.mouth, new THREE.ConeGeometry(0.05, 0.18, 5), toothM, ti * 0.115, 0.075, 0.10, 1, 1, 1, 0.15, 0, 0);
      add(parts.mouth, new THREE.ConeGeometry(0.045, 0.15, 5), toothM, ti * 0.115, -0.07, 0.10, 1, 1, 1, Math.PI - 0.15, 0, 0);
    }
    /* 눈 — 큰 슬릿 눈 2개 + 작은 눈 2개 + 눈썹 */
    for (s = -1; s <= 1; s += 2) {
      slitEye(body, s * 0.28, 0.98, 0.62, 1.75, 0xfff6ff, eyeD, gelB, s > 0);
      slitEye(body, s * 0.48, 1.10, 0.50, 0.95, 0xfff6ff, eyeD, null, s > 0);
    }
    /* 등 수정 가시 */
    shard(body, 0x67e8f9, 0.13, 0.62, 0, 1.32, -0.24, -0.32, 0, 0, 1.35, 0.9);
    shard(body, 0x7de8f7, 0.11, 0.50, -0.34, 1.22, -0.18, -0.34, 0, 0.42, 1.3, 0.9);
    shard(body, 0x7de8f7, 0.11, 0.52, 0.34, 1.22, -0.18, -0.34, 0, -0.42, 1.3, 0.9);
    shard(body, 0xe879f9, 0.09, 0.38, -0.14, 1.24, 0.14, 0.05, 0, 0.22, 1.2, 0.88);
    shard(body, 0xe879f9, 0.09, 0.36, 0.16, 1.22, 0.14, 0.05, 0, -0.22, 1.2, 0.88);
    /* 옆 촉수(젤리 팔) */
    parts.podL = add(body, new THREE.SphereGeometry(0.30, 12, 9), gelB, -0.82, 0.56, 0.06, 1.0, 0.72, 1.22);
    parts.podR = add(body, new THREE.SphereGeometry(0.30, 12, 9), gelB, 0.82, 0.56, 0.06, 1.0, 0.72, 1.22);
    embers(body, [0xe879f9, 0xf472b6, 0x67e8f9], low ? 0 : 5, 1.25, 0.7, 0.24);
    model.halo = halo(body, 0xd985ff, 2.7, 0.85, 0.34);
    model.color = 0xa855f7;
  } else if (kind === 'ray') {
    /* ── 번개 가오리 결정체 — 비늘 날개 · 균열 번개 · 톱니 꼬리 · 슬릿 눈 ── */
    var rm1 = rm({ color: 0x6a5cb4, vein: 0x67e8f9, veinInt: 1.05, shin: 36, bump: 0.015, scale: true, spec: 0x7f9ccc });
    var rm2 = rm({ color: 0x4f66ba, vein: 0x38bdf8, veinInt: 1.1, shin: 46, bump: 0.015, scale: true, spec: 0x7f9ccc, op: 0.94 });
    var rsp = null;
    var rey = glow(0xe6fbff), rd = glow(0x081b3a);
    var hover = new THREE.Group(); hover.position.y = 1.85; body.add(hover); parts.hover = hover;
    add(hover, caveCragGeo(0.60, 1, 61.2, 0.20), rm1, 0, 0, 0.05, 0.95, 0.26, 1.24);
    add(hover, new THREE.SphereGeometry(0.25, 12, 9), rm1, 0, 0.06, 0.44, 1.0, 0.62, 1.35);
    /* 머리 — 두 개의 두툼한 앞돌기 + 슬릿 눈 + 이마 수정 뿔 */
    for (s = -1; s <= 1; s += 2) {
      add(hover, new THREE.ConeGeometry(0.12, 0.42, 6), rm1, s * 0.19, 0.02, 0.82, 1, 1, 1, Math.PI / 2, 0, s * 0.18);
      slitEye(hover, s * 0.20, 0.12, 0.62, 1.0, 0xe6fbff, rd, rm1, s > 0);
    }
    shard(hover, 0x67e8f9, 0.12, 0.62, 0, 0.20, -0.05, -0.22, 0, 0, 1.5, 0.9);
    shard(hover, 0x38bdf8, 0.09, 0.44, 0, 0.20, -0.42, -0.55, 0, 0, 1.3, 0.9);
    /* 날개 — 톱날 막 + 앞날개 뼈대 가시 + 끝 수정 */
    for (s = -1; s <= 1; s += 2) {
      var wg = new THREE.Group(); wg.position.set(s * 0.30, 0.03, -0.02); hover.add(wg);
      var wgeo = caveWingGeo(1.55, 1.5);
      wgeo.rotateX(-Math.PI / 2);
      var wm = new THREE.MeshPhongMaterial({ map: caveScaleTex(), bumpMap: caveScaleTex(), bumpScale: 0.02, color: caveHexLin(0x5c6cc4), emissive: caveHexLin(0x38bdf8), emissiveMap: caveFissureTex(), emissiveIntensity: 1.05, shininess: 46, specular: caveHexLin(0x7f9ecc), transparent: true, opacity: 0.93, side: THREE.DoubleSide });
      reg(wm);
      var wmesh = new THREE.Mesh(wgeo, wm);
      if (s < 0) wmesh.scale.x = -1;
      wg.add(wmesh);
      for (var rb2 = 0; rb2 < 3; rb2++) {
        var bx = s * (0.42 + rb2 * 0.38), bz = 0.30 - rb2 * 0.16;
        add(wg, new THREE.ConeGeometry(0.05, 0.72 - rb2 * 0.12, 5), rm1, bx, 0.02, bz, 1, 1, 1, Math.PI / 2 - 0.1 + rb2 * 0.12, 0, s * (0.20 - rb2 * 0.06));
      }
      shard(wg, 0x67e8f9, 0.085, 0.44, s * 1.52, 0.04, 0.36, 0.65, 0, s * 0.55, 1.3, 0.9);
      if (s < 0) parts.wingL = wg; else parts.wingR = wg;
    }
    /* 꼬리 — 마디 + 톱니 가시 + 수정 칼끝 */
    var tail = new THREE.Group(); tail.position.set(0, -0.02, -0.62); hover.add(tail); parts.tail = tail;
    add(tail, new THREE.CylinderGeometry(0.05, 0.028, 1.5, 6), rm1, 0, -0.06, -0.72, 1, 1, 1, 1.32, 0, 0);
    for (var sp2 = 0; sp2 < 3; sp2++) add(tail, new THREE.ConeGeometry(0.045, 0.16, 5), rm2, 0, 0.01 - sp2 * 0.04, -0.34 - sp2 * 0.36, 1, 1, 1, -0.5, 0, 0);
    shard(tail, 0x7de8f7, 0.10, 0.58, 0, -0.20, -1.48, 1.85, 0, 0, 1.4, 0.9);
    /* 번개 아크 멍울(속발광) */
    parts.coreGlow = add(hover, new THREE.SphereGeometry(0.22, 10, 8), glow(0x67e8f9, 0.38), 0, 0.08, 0.05, 1.2, 0.55, 1.4);
    embers(hover, [0x38bdf8, 0x67e8f9, 0xa78bfa, 0xffffff], low ? 0 : 6, 1.4, -0.1, 0.20);
    model.halo = halo(hover, 0x4fd6ff, 2.5, 0.05, 0.36);
    model.color = 0x38bdf8;
  } else {
    /* ── 보스 · 수정 드래곤 군주 — 비늘 갑주 · 균열 마그마 · 겹겹 뿔 · 톱날 날개 · 발톱 ── */
    var bone = rm({ color: 0x687690, vein: 0x8b5cf6, veinInt: 0.95, shin: 18, bump: 0.04, spec: 0x4a5c7a });
    var armor = rm({ color: 0x7f74c0, vein: 0xff7a3a, veinInt: 1.05, shin: 34, bump: 0.035, scale: true, spec: 0x9c8cd8 });
    var wingM = null;
    var goldM = rm({ color: 0xb8882c, vein: 0xffb020, veinInt: 1.0, shin: 60, bump: 0.02, spec: 0xffe2a0 });
    var deye = glow(0xfff2a8), dd = glow(0x240a2e);
    var crysHue = 0x22d3ee;
    add(body, caveCragGeo(0.95, 1, 3.7, 0.22), bone, 0, 2.02, 0, 1.22, 1.14, 1.06);
    add(body, caveCragGeo(0.52, 1, 5.2, 0.22), armor, 0, 2.62, 0.02, 1.42, 0.54, 1.15);
    add(body, caveCragGeo(0.44, 1, 8.8, 0.24), armor, -0.58, 1.72, 0.14, 0.92, 0.92, 0.9);
    add(body, caveCragGeo(0.44, 1, 9.9, 0.24), armor, 0.58, 1.72, 0.14, 0.92, 0.92, 0.9);
    /* 가슴 수정 심장 + 갈비뼈 발광 틈 */
    parts.core = shard(body, crysHue, 0.26, 0.82, 0, 2.02, 0.84, 0.20, 0, 0, 1.25, 0.85);
    parts.core2 = shard(body, 0xf472b6, 0.13, 0.44, -0.30, 1.82, 0.90, 0.10, 0, 0.35, 1.15, 0.85);
    parts.core3 = shard(body, 0xf472b6, 0.13, 0.44, 0.30, 1.82, 0.90, 0.10, 0, -0.35, 1.15, 0.85);
    add(body, new THREE.OctahedronGeometry(0.24, 0), glow(0x67e8f9, 0.40), 0, 2.04, 1.02, 0.85, 1.2, 0.62);
    parts.coreGlow = add(body, new THREE.SphereGeometry(0.44, 10, 8), glow(0x67e8f9, 0.20), 0, 2.02, 0.4);
    /* 목 */
    add(body, new THREE.CylinderGeometry(0.30, 0.52, 0.95, 8), bone, 0, 2.92, 0.32, 1, 1, 1, -0.45, 0, 0);
    add(body, new THREE.BoxGeometry(0.30, 0.20, 0.44), armor, 0, 2.86, 0.56, 1, 1, 1, -0.4, 0, 0);
    /* 머리 — 두개골·주둥이·턱·이빨·슬릿 눈·겹겹 뿔·왕관 */
    var hd = new THREE.Group(); hd.position.set(0, 3.22, 0.78); body.add(hd); parts.head = hd;
    add(hd, caveCragGeo(0.46, 1, 17.3, 0.18), bone, 0, 0.02, -0.05, 1.42, 1.08, 1.42);
    add(hd, caveCragGeo(0.30, 1, 19.8, 0.16), armor, 0, 0.05, 0.44, 1.15, 0.78, 1.55);
    add(hd, new THREE.ConeGeometry(0.16, 0.52, 6), bone, 0, -0.02, 0.86, 1, 0.78, 1.35, Math.PI / 2 + 0.12, 0, 0);
    parts.jaw = new THREE.Group(); parts.jaw.position.set(0, -0.24, 0.26); hd.add(parts.jaw);
    add(parts.jaw, new THREE.BoxGeometry(0.42, 0.14, 0.78), bone, 0, -0.04, 0.34, 1, 1, 1, 0.12, 0, 0);
    for (s = -1; s <= 1; s += 2) {
      for (var tt = 0; tt < 3; tt++) add(parts.jaw, new THREE.ConeGeometry(0.045, 0.19, 5), goldM, s * 0.16, 0.06, 0.24 + tt * 0.20, 1, 1, 1, 0.12, 0, 0);
      for (var tt2 = 0; tt2 < 3; tt2++) add(hd, new THREE.ConeGeometry(0.05, 0.22, 5), goldM, s * 0.17, -0.12, 0.34 + tt2 * 0.19, 1, 1, 1, Math.PI - 0.12, 0, 0);
      slitEye(hd, s * 0.27, 0.12, 0.40, 1.85, 0xffe98a, dd, armor, s > 0);
      /* 겹겹 뿔 — 큰 뿔 + 곁 뿔 + 이마 뿔 */
      add(hd, caveHornGeo(0.14, 1.15, 0.42), goldM, s * 0.34, 0.30, -0.06, 1, 1, 1, -0.16, 0, -s * 0.62);
      add(hd, caveHornGeo(0.10, 0.72, 0.36), goldM, s * 0.46, 0.14, -0.10, 1, 1, 1, -0.22, 0, -s * 0.95);
      add(hd, caveHornGeo(0.065, 0.42, 0.3), goldM, s * 0.16, 0.34, 0.16, 1, 1, 1, 0.12, 0, -s * 0.22);
    }
    shard(hd, crysHue, 0.14, 0.62, 0, 0.40, -0.16, -0.30, 0, 0, 1.25, 0.85);
    shard(hd, 0xf472b6, 0.09, 0.38, 0, 0.30, 0.18, 0.02, 0, 0, 1.15, 0.85);
    /* 날개 — 비늘 막 + 앞날개 뼈 + 발톱 + 끝 수정 */
    for (sg = -1; sg <= 1; sg += 2) {
      var wg = new THREE.Group(); wg.position.set(sg * 0.72, 2.66, -0.34); body.add(wg);
      var wgeo2 = caveWingGeo(2.45, 2.15);
      wgeo2.rotateX(-Math.PI / 2);
      var wm2 = new THREE.MeshPhongMaterial({ map: caveScaleTex(), bumpMap: caveScaleTex(), bumpScale: 0.025, color: caveHexLin(0x8a76cc), emissive: caveHexLin(0xff7a3a), emissiveMap: caveFissureTex(), emissiveIntensity: 0.95, shininess: 40, specular: caveHexLin(0xc8a8c8), transparent: true, opacity: 0.94, side: THREE.DoubleSide });
      reg(wm2);
      var wmesh2 = new THREE.Mesh(wgeo2, wm2);
      if (sg < 0) wmesh2.scale.x = -1;
      wg.add(wmesh2);
      for (var rb3 = 0; rb3 < 4; rb3++) {
        var lx = sg * (0.36 + rb3 * 0.62), lz = 0.42 - rb3 * 0.22, lh = 1.15 - rb3 * 0.16;
        add(wg, new THREE.CylinderGeometry(0.05, 0.075, lh, 5), bone, lx, 0.03, lz, 1, 1, 1, Math.PI / 2 - 0.1 + rb3 * 0.10, 0, sg * 0.28);
        add(wg, caveClawGeo(0.06, 0.34), goldM, lx + sg * 0.20, 0.03, lz - lh * 0.42, 1, 1, 1, Math.PI / 2 + 0.4, 0, 0);
      }
      shard(wg, crysHue, 0.12, 0.58, sg * 2.36, 0.08, 0.50, 0.75, 0, sg * 0.6, 1.05, 0.85);
      if (sg < 0) parts.wingL = wg; else parts.wingR = wg;
    }
    /* 팔 — 어깨 갑주 + 팔 + 갈퀴 발톱 */
    for (sg = -1; sg <= 1; sg += 2) {
      var ag = new THREE.Group(); ag.position.set(sg * 1.02, 2.42, 0.26); body.add(ag);
      add(ag, caveCragGeo(0.34, 1, 71 + sg, 0.22), armor, 0, -0.04, 0, 1.18, 1.06, 1.06);
      add(ag, new THREE.CylinderGeometry(0.22, 0.29, 0.92, 7), bone, 0, -0.48, 0, 1, 1, 1);
      add(ag, caveCragGeo(0.27, 1, 77 + sg, 0.2), armor, 0, -0.98, 0.05, 1.18, 0.78, 1.22);
      for (var cl2 = -1; cl2 <= 1; cl2++) add(ag, caveClawGeo(0.075, 0.5), goldM, cl2 * 0.15, -1.22, 0.20, 1, 1, 1, 2.7, 0, 0);
      shard(ag, 0xf472b6, 0.10, 0.5, sg * 0.18, -0.5, -0.12, -0.4, 0, sg * 0.5, 1.3, 0.9);
      if (sg < 0) parts.armL = ag; else parts.armR = ag;
    }
    /* 다리 */
    for (sg = -1; sg <= 1; sg += 2) {
      add(body, new THREE.CylinderGeometry(0.28, 0.40, 1.05, 7), bone, sg * 0.66, 0.56, 0, 1, 1, 1);
      add(body, caveCragGeo(0.34, 1, 81 + sg, 0.2), armor, sg * 0.66, 0.16, 0.22, 1.12, 0.52, 1.62);
      for (var tc = -1; tc <= 1; tc++) add(body, caveClawGeo(0.085, 0.42), goldM, sg * 0.66 + tc * 0.19, 0.10, 0.66, 1, 1, 1, Math.PI / 2, 0, 0);
    }
    /* 꼬리 — 비늘 마디 + 등 가시 + 끝 수정 */
    var tail = new THREE.Group(); tail.position.set(0, 1.36, -0.86); body.add(tail); parts.tail = tail;
    add(tail, caveCragGeo(0.34, 1, 91.2, 0.18), bone, 0, 0.0, -0.42, 0.95, 0.92, 1.9, 0.22, 0, 0);
    add(tail, caveCragGeo(0.29, 1, 93.4, 0.18), armor, 0, -0.24, -1.25, 0.9, 0.86, 1.9, 0.42, 0, 0);
    add(tail, caveCragGeo(0.22, 1, 95.6, 0.18), bone, 0, -0.52, -1.92, 0.85, 0.82, 1.9, 0.55, 0, 0);
    for (var ts = 0; ts < 4; ts++) add(tail, new THREE.ConeGeometry(0.085, 0.38, 5), goldM, 0, 0.16 - ts * 0.14, -0.20 - ts * 0.46, 1, 1, 1, -0.55, 0, 0);
    shard(tail, crysHue, 0.15, 0.85, 0, -0.72, -2.62, 1.05, 0, 0, 1.6, 0.9);
    if (!low) {
      var orb = new THREE.Group(); orb.position.set(0, 2.15, 0); root.add(orb); parts.orbit = orb; model.orbit = orb;
      var ocols = [0xffd166, 0x22d3ee, 0xa855f7, 0xf472b6, 0x7cf5a4];
      for (var oi = 0; oi < ocols.length; oi++) {
        var oa = oi / ocols.length * Math.PI * 2;
        var shardM = add(orb, caveQuartzPrismGeo(0.12, 0.09, 0.2, 0.12, oi + 3), qm(ocols[oi], { emi: 1.6, op: 0.95 }), Math.cos(oa) * 2.05, Math.sin(oa * 2) * 0.35, Math.sin(oa) * 2.05, 1, 1, 1, 0, oa, 0);
        shardM.raycast = function () {};
      }
    }
    embers(body, [0xffd166, 0x22d3ee, 0xf472b6, 0xff9f1c], low ? 0 : 7, 1.9, 1.4, 0.30);
    model.halo = halo(body, 0xffc94a, 4.0, 2.3, 0.34);
    model.color = 0xffd166;
  }
  /* 🎬 (?v=200) 드로우콜 절제 — 같은 재질의 정적 메시를 그룹별로 하나로 합친다(애니메이션되는 parts 메시·그룹은 그대로 둔다) */
  try {
    var keepM = [], kk;
    for (kk in parts) { if (parts.hasOwnProperty(kk) && parts[kk] && parts[kk].isMesh) keepM.push(parts[kk]); }
    var groupsToMerge = [body, parts.head, parts.jaw, parts.armL, parts.armR, parts.wingL, parts.wingR, parts.tail, parts.hover, parts.mouth];
    var savedDraws = 0;
    for (kk = 0; kk < groupsToMerge.length; kk++) savedDraws += caveMonsterMergeGroup(groupsToMerge[kk], keepM);
    model.mergedDraws = savedDraws;
  } catch (eMrg) { model.mergeError = String(eMrg && eMrg.message || eMrg); }
  return model;
}
/* 그룹의 정적 메시 중 같은 재질끼리 합성 지오메트리 1개로 합체 — 절감한 드로우콜 수를 돌려준다 */
function caveMonsterMergeGroup(group, keepM) {
  if (!group || !group.children || !group.add) return 0;
  var buckets = {}, order = [], i, k, ch, mat, key;
  for (i = 0; i < group.children.length; i++) {
    ch = group.children[i];
    if (!ch || !ch.isMesh) continue;
    if (keepM && keepM.indexOf(ch) >= 0) continue;
    var g = ch.geometry;
    if (!g || !g.attributes || !g.attributes.position || !g.attributes.normal || !g.attributes.uv) continue;
    mat = ch.material;
    if (!mat || Array.isArray(mat)) continue;
    key = 'm' + (mat.uuid || '') + '|c' + (g.attributes.color ? 1 : 0);
    if (!buckets[key]) { buckets[key] = { mat: mat, list: [] }; order.push(key); }
    buckets[key].list.push(ch);
  }
  var saved = 0;
  for (k = 0; k < order.length; k++) {
    var b = buckets[order[k]];
    if (b.list.length < 2) continue;
    var partsList = [];
    for (i = 0; i < b.list.length; i++) {
      var m = b.list[i];
      m.updateMatrix();
      var geo = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
      partsList.push({ g: geo, m: m.matrix.clone() });
    }
    var mg = caveGeoMerge(partsList);
    var merged = new window.THREE.Mesh(mg, b.mat);
    merged.renderOrder = b.list[0].renderOrder || 0;
    merged.frustumCulled = b.list[0].frustumCulled;
    for (i = 0; i < b.list.length; i++) { try { group.remove(b.list[i]); b.list[i].geometry.dispose(); } catch (eDg) {} }
    group.add(merged);
    saved += b.list.length - 1;
  }
  return saved;
}
/* 머리 위 HP 바 스프라이트(?v=191) — 한 줄 반투명 알약(이름 + 체력) · 체력 변할 때만 다시 그림 */
function caveMonBarInit(m) {
  var THREE = window.THREE;
  var w = m.boss ? 512 : 384, h = m.boss ? 96 : 80;
  var cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  var tex = new THREE.CanvasTexture(cv); tex.encoding = THREE.sRGBEncoding;
  var mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false });
  var sp = new THREE.Sprite(mat);
  sp.scale.set(m.barW, m.barW * h / w, 1);
  sp.position.set(0, m.barY, 0);
  sp.renderOrder = 30;
  sp.raycast = function () {};
  m.bar = sp; m.barCtx = cv.getContext('2d'); m.barTex = tex; m.barW2 = w; m.barH2 = h; m.barDirty = true;
  caveMonBarDraw(m);
}
function caveMonBarDraw(m) {
  var ctx = m.barCtx, w = m.barW2, h = m.barH2;
  if (!ctx) return;
  var boss = !!m.boss;
  ctx.clearRect(0, 0, w, h);
  function rrPath(x, y, ww, hh, rad) {
    ctx.beginPath();
    if (ctx.roundRect) { ctx.roundRect(x, y, ww, hh, rad); return; }
    ctx.moveTo(x + rad, y); ctx.lineTo(x + ww - rad, y); ctx.arc(x + ww - rad, y + rad, rad, -Math.PI / 2, Math.PI / 2);
    ctx.lineTo(x + rad, y + hh); ctx.arc(x + rad, y + rad, rad, Math.PI / 2, Math.PI * 1.5); ctx.closePath();
  }
  /* 알약 배경 */
  var padY = 6, ph = h - padY * 2;
  ctx.fillStyle = 'rgba(3,10,20,0.80)'; rrPath(4, padY, w - 8, ph, ph * 0.42); ctx.fill();
  ctx.strokeStyle = boss ? 'rgba(255,224,138,0.92)' : 'rgba(150,225,255,0.72)'; ctx.lineWidth = boss ? 3 : 2.4;
  rrPath(4, padY, w - 8, ph, ph * 0.42); ctx.stroke();
  /* 한 줄 — 왼쪽 이름 · 오른쪽 체력 */
  var hpTxt = Math.max(0, Math.round(m.hp)) + '/' + m.hpMax;
  var hpFs = boss ? 28 : 24;
  ctx.font = '900 ' + hpFs + 'px system-ui,"Noto Sans KR",sans-serif';
  ctx.textBaseline = 'middle';
  var hpW = ctx.measureText(hpTxt).width;
  var name = m.short || m.name;
  var fs = boss ? 30 : 26, maxName = w - 40 - hpW;
  ctx.textAlign = 'left';
  do {
    ctx.font = '900 ' + fs + 'px "Noto Sans KR","Apple SD Gothic Neo",system-ui,sans-serif';
    if (ctx.measureText(name).width <= maxName) break;
    fs -= 2;
  } while (fs > 14);
  var ty = h * 0.40;
  ctx.lineJoin = 'round'; ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(2,8,18,0.92)';
  ctx.strokeText(name, 20, ty); ctx.fillStyle = boss ? '#ffe9a8' : '#e6f7ff'; ctx.fillText(name, 20, ty);
  ctx.textAlign = 'right'; ctx.font = '900 ' + hpFs + 'px system-ui,sans-serif';
  ctx.strokeText(hpTxt, w - 20, ty); ctx.fillStyle = '#ffffff'; ctx.fillText(hpTxt, w - 20, ty);
  /* 얇은 체력 막대 */
  var bx = 20, bw = w - 40, by = h * 0.68, bh = Math.max(8, h * 0.17), rr = bh / 2;
  ctx.fillStyle = 'rgba(3,10,20,0.9)'; rrPath(bx, by, bw, bh, rr); ctx.fill();
  var f = m.hpMax > 0 ? Math.max(0, Math.min(1, m.hp / m.hpMax)) : 0;
  if (f > 0.004) {
    ctx.save(); rrPath(bx + 2, by + 2, Math.max(bh - 4, (bw - 4) * f), bh - 4, (bh - 4) / 2);
    if (boss) {
      var gr = ctx.createLinearGradient(bx, 0, bx + bw, 0);
      gr.addColorStop(0, '#ff4d6d'); gr.addColorStop(0.22, '#ff9f1c'); gr.addColorStop(0.42, '#ffe066');
      gr.addColorStop(0.6, '#7cf5a4'); gr.addColorStop(0.78, '#3ae3ff'); gr.addColorStop(1, '#c77dff');
      ctx.fillStyle = gr;
    } else ctx.fillStyle = f > 0.55 ? '#5ff2b0' : (f > 0.28 ? '#ffd166' : '#ff6b6b');
    ctx.fill(); ctx.restore();
  }
  ctx.strokeStyle = boss ? 'rgba(255,224,138,0.9)' : 'rgba(150,225,255,0.65)'; ctx.lineWidth = 2;
  rrPath(bx, by, bw, bh, rr); ctx.stroke();
  if (m.barTex) m.barTex.needsUpdate = true;
  m.barDirty = false;
}
/* 몬스터 생성 — caveBuildScene 에서 수정 장벽·경로(CAVE.path) 만든 뒤 호출 */
function caveBuildMonsters(plan) {
  var THREE = window.THREE;
  if (!THREE || !CAVE.scene) return;
  caveSaveLoad();
  CAVE.monsters = []; CAVE.popups = []; CAVE.rings = [];
  CAVE.playerHp = 100; CAVE.lastHitAt = -9; CAVE.combatOn = false; CAVE.combatHold = -9; CAVE.hpShown = -1;
  var path = CAVE.path || [];
  var spots = cavePlanMonsters(CAVE.S, plan, path);
  for (var k = 0; k < 4; k++) {
    var d = CAVE_MON_DEF[k], boss = !!d.boss;
    var r = 0, c = 0, dirx = 0, dirz = 1, idxInPath = -1;
    if (boss) {
      if (path.length >= 2) {
        var bc = path[path.length - 2], nx = path[path.length - 1];
        r = bc.r; c = bc.c; idxInPath = path.length - 2;
        dirx = Math.sign(nx.c - bc.c); dirz = Math.sign(nx.r - bc.r);
        if (!dirx && !dirz) { dirz = 1; }
      } else { r = plan.exit.r; c = plan.exit.c; }
    } else {
      var sp = spots[k];
      if (!sp) continue;
      r = sp.r; c = sp.c; idxInPath = sp.idx;
      if (sp.idx >= 0 && path.length > sp.idx + 1) {
        var pa = path[Math.max(0, sp.idx - 1)], pb = path[Math.min(path.length - 1, sp.idx + 1)];
        dirx = Math.sign(pb.c - pa.c); dirz = Math.sign(pb.r - pa.r);
      }
      if (!dirx && !dirz) { dirx = 1; }
    }
    var cx = caveCellX(c), cz = caveCellZ(r);
    var x = cx, z = cz;
    if (boss && CAVE.guardian && CAVE.guardian.r === r && CAVE.guardian.c === c) {
      /* 수호 수정(진행 방향 오른쪽) 반대쪽으로 비켜 — 가운데 통로는 비워 둔다 */
      x = cx - dirz * 1.35; z = cz + dirx * 1.35;
    }
    var model = caveBuildMonsterModel(d.kind, CAVE.lowFx);
    model.root.position.set(x, 0, z);
    var yaw0 = Math.atan2(dirx, dirz);
    model.root.rotation.y = yaw0;
    CAVE.scene.add(model.root);
    var m = {
      i: k, kind: d.kind, boss: boss, name: d.name, short: d.short || d.name, color: d.color, r: r, c: c,
      x: x, z: z, hx: x, hz: z, cx: cx, cz: cz, yaw0: yaw0, dirx: dirx, dirz: dirz, pathIdx: idxInPath,
      hpMax: d.hp, hp: d.hp, reward: d.reward, radius: d.radius, barY: d.barY, barW: d.barW,
      grp: model.root, body: model.body, mats: model.mats, parts: model.parts, orbit: model.orbit,
      flash: 0, telegraph: 0, atkCd: 0.9, dead: false, dying: 0, deadAt: 0, glowOn: false, recoil: 0, rx: 0, rz: 0,
      phase: k * 1.7 + 0.4, patrolA: boss ? 0 : 0.85, bar: null, barCtx: null, barTex: null, barDirty: true, telRing: null, emit: null,
      lunge: 0, aggroRing: null, aggroMat: null, mergedDraws: model.mergedDraws || 0, mergeError: model.mergeError || null
    };
    /* 예고 고리(붉은·주황 발광) — 텔레그래프 동안만 표시 */
    var ringMat = new THREE.MeshBasicMaterial({ color: caveHexLin(boss ? 0xff3d6a : 0xff5a2e), transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false });
    var ring = new THREE.Mesh(new THREE.RingGeometry(0.84, 1.0, 32), ringMat);
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.07; ring.visible = false; ring.raycast = function () {};
    model.root.add(ring); m.telRing = ring;
    /* 👾 (?v=191) 위험 고리 — 가까우면(8m · 보스 9m) 맥동하는 진홍·보랏빛 바닥 링 */
    var agMat = new THREE.MeshBasicMaterial({ color: caveHexLin(boss ? 0xff2d8f : 0xff3d6a), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false });
    var agRing = new THREE.Mesh(new THREE.RingGeometry(0.58, 1.0, 40), agMat);
    agRing.rotation.x = -Math.PI / 2; agRing.position.y = 0.05; agRing.visible = false; agRing.raycast = function () {};
    model.root.add(agRing); m.aggroRing = agRing; m.aggroMat = agMat;
    caveMonBarInit(m);
    model.root.add(m.bar);
    /* 발광 에미터 — 가까우면 동굴 포인트 라이트가 몬스터를 따라온다 */
    m.emit = { x: x, y: boss ? 2.4 : 1.5, z: z, color: d.color, strength: boss ? 0.85 : 0.7 };
    CAVE.lights.push(m.emit);
    var prevDead = boss ? !!CAVE_SAVE.boss : !!CAVE_SAVE.mos[k];
    if (prevDead) { m.dead = true; m.hp = 0; model.root.visible = false; m.emit.strength = 0; }
    else if (m.bar) m.bar.visible = false;
    CAVE.monsters.push(m);
  }
  CAVE.mosPlan = spots;
  caveHudPaint(true);
  caveHpPaint(true);
  return CAVE.monsters.length;
}
/* 몬스터 피격 섬광 · 예고 발광 (재질 emissive 를 잠시 희게/붉게) */
function caveMonGlow(m, dt) {
  var white = CAVE._whiteCol || (CAVE._whiteCol = new THREE.Color(1, 1, 1));
  var red = CAVE._redCol || (CAVE._redCol = new THREE.Color(1, 0.22, 0.06));
  var tmp = CAVE._tmpCol || (CAVE._tmpCol = new THREE.Color());
  var dirty = (m.flash > 0 || m.glowOn);
  if (m.flash > 0) m.flash = Math.max(0, m.flash - dt * 4.5);
  var tel = m.telegraph > 0 ? (0.45 + 0.35 * Math.sin(CAVE.elapsed * 30)) : 0;
  if (!dirty && tel <= 0) return;
  var i, e;
  for (i = 0; i < m.mats.length; i++) {
    e = m.mats[i];
    tmp.copy(e.e);
    if (m.flash > 0) tmp.lerp(white, Math.min(1, m.flash * 1.15));
    if (tel > 0) tmp.lerp(red, tel * 0.85);
    e.m.emissive.copy(tmp);
    e.m.emissiveIntensity = e.i + m.flash * 2.4 + tel * 1.6;
  }
  if (tel <= 0 && m.flash <= 0) {
    for (i = 0; i < m.mats.length; i++) { e = m.mats[i]; e.m.emissive.copy(e.e); e.m.emissiveIntensity = e.i; }
    m.glowOn = false;
  } else m.glowOn = true;
}
function caveMonAnim(m, t) {
  var p = m.parts, w, i;
  /* 공격 돌진(lunge) — 예고·타격 때 앞으로 확 파고들었다 돌아온다 */
  var lg = m.lunge > 0 ? Math.sin(Math.max(0, Math.min(1, 1 - m.lunge / 0.36)) * Math.PI) : 0;
  if (m.kind === 'golem') {
    var br = Math.sin(t * 1.55 + m.phase);
    m.body.position.y = br * 0.06 + 0.02;
    m.body.scale.set(1 + br * 0.018, 1 - br * 0.022, 1 + br * 0.018);
    if (p.head) p.head.rotation.x = -0.05 + Math.sin(t * 1.3 + m.phase) * 0.07;
    if (p.jaw) p.jaw.rotation.x = 0.10 + Math.max(0, Math.sin(t * 1.1 + m.phase)) * 0.20 + lg * 0.42;
    if (p.armL) { p.armL.rotation.x = Math.sin(t * 1.45 + m.phase) * 0.24 - lg * 1.55; p.armL.rotation.z = 0.10; }
    if (p.armR) { p.armR.rotation.x = -Math.sin(t * 1.45 + m.phase) * 0.24 - lg * 1.55; p.armR.rotation.z = -0.10; }
    if (p.core) p.core.scale.set(1 + 0.08 * Math.sin(t * 3.4 + m.phase), 1 + 0.12 * Math.sin(t * 3.4 + m.phase), 1);
    if (p.coreGlow) p.coreGlow.material.opacity = 0.16 + 0.10 * Math.sin(t * 3.1 + m.phase);
    m.body.rotation.z = Math.sin(t * 0.85 + m.phase) * 0.035;
    m.body.position.z = lg * 0.85; m.body.rotation.x = -lg * 0.28;
  } else if (m.kind === 'slime') {
    w = Math.sin(t * 2.4 + m.phase);
    if (p.blob) p.blob.scale.set(1.06 + 0.07 * w, 0.86 - 0.10 * w, 1.06 + 0.07 * w);
    if (p.blob2) { p.blob2.position.y = 0.96 + 0.05 * w; p.blob2.rotation.y = t * 0.5; }
    if (p.core) { p.core.rotation.y = t * 1.5; p.core.rotation.x = t * 0.7; p.core.scale.setScalar(1 + 0.14 * Math.sin(t * 3.6 + m.phase)); }
    if (p.coreGlow) p.coreGlow.material.opacity = 0.14 + 0.12 * Math.sin(t * 3.3 + m.phase);
    if (p.orbL) { p.orbL.position.y = 0.78 + Math.sin(t * 2.9) * 0.10; p.orbL.rotation.y = t * 2.2; }
    if (p.orbR) { p.orbR.position.y = 0.74 + Math.cos(t * 2.6) * 0.10; p.orbR.rotation.y = -t * 2.2; }
    if (p.podL) { p.podL.position.y = 0.56 + 0.08 * Math.sin(t * 2.2 + 0.6); p.podL.position.x = -0.84 - 0.06 * Math.sin(t * 1.7); }
    if (p.podR) { p.podR.position.y = 0.56 + 0.08 * Math.sin(t * 2.2 + 2.2); p.podR.position.x = 0.84 + 0.06 * Math.sin(t * 1.7 + 0.8); }
    if (p.mouth) { var mo = 1 + 0.16 * Math.max(0, Math.sin(t * 1.6 + m.phase)) + lg * 0.5; p.mouth.scale.set(mo, mo, 1); }
    m.body.position.y = Math.abs(Math.sin(t * 1.2 + m.phase)) * 0.13;
    m.body.position.z = lg * 0.7; m.body.scale.set(1 - lg * 0.06, 1 + lg * 0.10, 1 + lg * 0.16);
    m.body.rotation.x = -lg * 0.16;
  } else if (m.kind === 'ray') {
    if (p.hover) { p.hover.position.y = 1.86 + Math.sin(t * 2.1 + m.phase) * 0.16; p.hover.rotation.z = Math.sin(t * 1.3 + m.phase) * 0.06; }
    w = Math.sin(t * 3.2 + m.phase);
    if (p.wingL) p.wingL.rotation.z = -(0.34 + w * 0.26 + lg * 0.34);
    if (p.wingR) p.wingR.rotation.z = (0.34 + w * 0.26 + lg * 0.34);
    if (p.tail) { p.tail.rotation.y = Math.sin(t * 2.3 + m.phase) * 0.28; p.tail.rotation.x = Math.sin(t * 1.7) * 0.10 - lg * 0.4; }
    if (p.coreGlow) p.coreGlow.material.opacity = 0.26 + 0.18 * Math.sin(t * 6.5 + m.phase);
    m.body.position.z = lg * 1.0; m.body.rotation.x = -lg * 0.30;
    m.body.position.y = 0.05 * Math.sin(t * 1.1);
  } else if (m.kind === 'dragon') {
    var hb = Math.sin(t * 1.35 + m.phase);
    m.body.position.y = hb * 0.07;
    m.body.scale.set(1 + hb * 0.014, 1 - hb * 0.018, 1 + hb * 0.014);
    w = Math.sin(t * 1.75 + m.phase);
    if (p.wingL) p.wingL.rotation.z = -(0.40 + w * 0.18 + lg * 0.30);
    if (p.wingR) p.wingR.rotation.z = (0.40 + w * 0.18 + lg * 0.30);
    if (p.head) { p.head.rotation.x = Math.sin(t * 1.2 + m.phase) * 0.07 - lg * 0.20; p.head.rotation.y = Math.sin(t * 0.7 + m.phase) * 0.10; }
    if (p.jaw) p.jaw.rotation.x = 0.08 + Math.max(0, Math.sin(t * 1.05 + m.phase)) * 0.24 + Math.max(0, lg) * 0.55;
    if (p.orbit) p.orbit.rotation.y = t * 1.15;
    if (p.armL) p.armL.rotation.x = Math.sin(t * 1.6) * 0.14 - lg * 1.30;
    if (p.armR) p.armR.rotation.x = -Math.sin(t * 1.6) * 0.14 - lg * 1.30;
    if (p.tail) { p.tail.rotation.y = Math.sin(t * 1.25 + m.phase) * 0.22; p.tail.rotation.x = Math.sin(t * 0.9) * 0.08; }
    if (p.core) p.core.scale.set(1 + 0.06 * Math.sin(t * 3.0 + m.phase), 1 + 0.10 * Math.sin(t * 3.0 + m.phase), 1);
    if (p.coreGlow) p.coreGlow.material.opacity = 0.14 + 0.10 * Math.sin(t * 2.8 + m.phase);
    m.body.position.z = lg * 1.15; m.body.rotation.x = -lg * 0.30;
  }
  /* 떠도는 불씨·수정가루 궤도 */
  if (p.embers) {
    for (i = 0; i < p.embers.length; i++) {
      var e = p.embers[i], a = t * e.sp0 + e.ph;
      e.sp.position.set(Math.cos(a) * e.r, e.y + Math.sin(t * 1.7 + e.ph) * 0.22, Math.sin(a) * e.r);
      e.sp.material.opacity = 0.42 + 0.34 * Math.sin(t * 3.1 + e.ph);
    }
  }
}
function caveMonWeaponTier() {
  var wkind = caveWeaponKind();
  var tools = caveSlashTools();
  var tierId = (tools && tools.tier && tools.tier[wkind]) ? wkind : 'none';
  var lv = (tools && tools.tier && tools.tier[tierId]) ? tools.tier[tierId].lv : 0;
  return { wk: wkind || '', tier: tierId, dmg: CAVE_MON_DMG[tierId] || 20, lv: lv };
}
/* 몬스터 공격 — 탭 또는 「⚔️ 공격」 단추 · 무기 등급별 피해 · 넉백·섬광·숫자·소리 */
function caveMonsterAttack(idx) {
  if (!CAVE.open || CAVE.won) return false;
  var m = CAVE.monsters[idx];
  if (!m || m.dead) return false;
  if (CAVE.slashCd > 0) { caveToast('⚔️ 잠깐 — 칼을 다시 들 준비 중이에요! · One moment', 900); return false; }
  var p = CAVE.player, d = Math.hypot(m.x - p.x, m.z - p.z);
  if (d > CAVE_MON_RANGE) { caveToast('조금 더 가까이 다가가서 공격하세요! ⚔️ · Come closer', 1900); return false; }
  var w = caveMonWeaponTier();
  caveSpawnSlashFx(w.tier, m);
  var tools = caveSlashTools();
  if (tools && tools.sfx) { try { tools.sfx(w.tier); } catch (e) {} }
  caveSfxWhoosh(w.lv);
  CAVE.slashCd = 0.42; CAVE.slashes++;
  var crit = w.lv >= 4;
  m.hp = Math.max(0, m.hp - w.dmg);
  m.flash = 1; m.recoil = 1;
  m.rx = (m.x - p.x) / (d || 1); m.rz = (m.z - p.z) / (d || 1);
  m.barDirty = true;
  CAVE.lastSlash = { kind: 'monster', idx: idx, tier: w.tier, dmg: w.dmg, hp: m.hp, hpMax: m.hpMax, at: Math.round(CAVE.elapsed * 100) / 100 };
  CAVE.lastAttack = { idx: idx, dmg: w.dmg, crit: crit, hp: m.hp, dist: Math.round(d * 100) / 100, at: Math.round(CAVE.elapsed * 100) / 100 };
  caveHitSpark(m.x, 1.3, m.z, m.color, crit);
  caveDamagePopup(m.x, m.barY - 0.75, m.z, '-' + w.dmg + (crit ? '!' : ''), crit);
  caveHitSound(crit);
  if (crit && !CAVE.lowFx) { CAVE.shakeT = 0.14; CAVE.shakeDur = 0.14; CAVE.shakeAmp = 0.06; }
  if (m.hp <= 0) caveMonsterDie(idx);
  return true;
}
/* 몬스터 처치 — 파편 폭발·충격파 고리·축하 차임·DKD 보상(1일 1회) */
function caveMonsterDie(idx) {
  var m = CAVE.monsters[idx];
  if (!m || m.dead) return false;
  m.dead = true; m.hp = 0; m.telegraph = 0; m.atkCd = 0; m.barDirty = true;
  m.dying = 0.42; m.deadAt = caveWallNow();
  if (m.bar) m.bar.visible = false;
  if (m.telRing) m.telRing.visible = false;
  if (m.aggroRing) m.aggroRing.visible = false;
  m.lunge = 0;
  if (m.emit) m.emit.strength = 0;
  if (m.boss) { try { caveBossHudPaint(null); } catch (eBh) {} }
  caveSfxShatter(m.boss ? 1.5 : 1.0);
  caveMonsterBurst(m.x, m.z, m.color, m.boss ? 1.5 : 1.0, false);
  caveVictoryChime(m.boss);
  caveSaveLoad();
  var reward = 0, msg;
  if (m.boss) {
    if (!CAVE_SAVE.boss) { CAVE_SAVE.boss = true; caveSaveWrite(); reward = caveReward(m.reward, '👾 해식동굴 보스 · Cave Boss'); }
    msg = reward ? ('🏆 보스 처치! +' + reward + ' DKD · Boss defeated')
                 : '🏆 보스 처치! (오늘 보상은 이미 받았어요 — 내일 다시 +50 DKD) · Boss defeated';
  } else {
    if (!CAVE_SAVE.mos[idx]) { CAVE_SAVE.mos[idx] = true; caveSaveWrite(); reward = caveReward(m.reward, '👾 해식동굴 몬스터 · Cave Monster'); }
    msg = reward ? ('🎉 몬스터 처치! +' + reward + ' DKD · Defeated')
                 : '🎉 몬스터 처치! (오늘 보상은 이미 받았어요 — 내일 다시 +15 DKD) · Defeated';
  }
  CAVE.lastKill = { idx: idx, boss: !!m.boss, reward: reward, at: Math.round(CAVE.elapsed * 100) / 100 };
  caveToast(msg, 3400);
  caveHudPaint(true);
  return true;
}
/* 플레이어 피격 · HP 0 → 입구 귀환 */
function cavePlayerHurt(dmg, m) {
  if (!CAVE.open || CAVE.won) return 0;
  var d = Math.max(1, Math.round(dmg || 0));
  CAVE.playerHp = Math.max(0, CAVE.playerHp - d);
  CAVE.lastHitAt = CAVE.elapsed;
  try { var el = CAVE.el.vig; if (el) { el.classList.add('hurt'); setTimeout(function () { try { el.classList.remove('hurt'); } catch (e) {} }, 260); } } catch (e2) {}
  if (!CAVE.lowFx) { CAVE.shakeT = 0.16; CAVE.shakeDur = 0.16; CAVE.shakeAmp = 0.07; }
  caveHurtSound();
  caveDamagePopup(CAVE.player.x, 2.0, CAVE.player.z, '-' + d, false, '#ff6b6b');
  caveHpPaint(true);
  if (CAVE.playerHp <= 0) cavePlayerDown();
  return CAVE.playerHp;
}
function cavePlayerDown() {
  CAVE.playerHp = 100;
  CAVE.combatHold = CAVE.elapsed + 2.2;
  var p = CAVE.player;
  p.x = caveCellX(CAVE.start.c); p.z = caveCellZ(CAVE.start.r);
  var nb = caveCellNeighbors(CAVE.S, CAVE.start.r, CAVE.start.c);
  var dir = nb.length ? nb[0] : { dx: 0, dz: 1 };
  p.yaw = Math.atan2(dir.dx, dir.dz); p.pitch = 0.03;
  if (CAVE.av && CAVE.av.grp) { CAVE.avPrevX = p.x; CAVE.avPrevZ = p.z; CAVE.av.grp.position.set(p.x, 0, p.z); CAVE.av.grp.rotation.set(0, p.yaw, 0); }
  for (var i = 0; i < CAVE.monsters.length; i++) {
    var m = CAVE.monsters[i];
    if (m.dead) continue;
    m.telegraph = 0; m.atkCd = 1.4; m.flash = 0; m.recoil = 0;
    m.hp = m.hpMax; m.barDirty = true;
  }
  CAVE.lastDown = { at: Math.round(CAVE.elapsed * 100) / 100 };
  caveToast('잠시 후퇴! 입구에서 체력을 회복했어요 💖 · Retreat! HP restored at the entrance', 3200);
  CAVE.miniDirty = true;
  caveHpPaint(true);
  try { cavePurgeFx('player-down'); } catch (e) {}
  return true;
}
/* 몬스터 리셋 — 오늘 이미 처치한 몬스터는 그대로 처치 상태(보상 중복 지급 없음) */
function caveMonsterReset() {
  caveSaveLoad();
  for (var i = 0; i < CAVE.monsters.length; i++) {
    var m = CAVE.monsters[i];
    m.telegraph = 0; m.atkCd = 0.9; m.flash = 0; m.recoil = 0; m.dying = 0; m.glowOn = false; m.lunge = 0;
    m.x = m.hx; m.z = m.hz; m.grp.position.set(m.x, 0, m.z); m.grp.scale.setScalar(1); m.grp.rotation.set(0, m.yaw0, 0);
    if (m.body) { m.body.position.z = 0; m.body.rotation.x = 0; }
    if (m.orbit) m.orbit.rotation.set(0, 0, 0);
    if (m.aggroRing) m.aggroRing.visible = false;
    var prevDead = m.boss ? !!CAVE_SAVE.boss : !!CAVE_SAVE.mos[i];
    m.dead = prevDead; m.hp = prevDead ? 0 : m.hpMax; m.barDirty = true;
    m.grp.visible = !prevDead;
    if (m.bar) m.bar.visible = false;
    if (m.telRing) m.telRing.visible = false;
    if (m.aggroRing) m.aggroRing.visible = false;
    if (m.emit) { m.emit.x = m.x; m.emit.z = m.z; m.emit.strength = prevDead ? 0 : (m.boss ? 0.85 : 0.7); }
    for (var k = 0; k < m.mats.length; k++) { m.mats[k].m.emissive.copy(m.mats[k].e); m.mats[k].m.emissiveIntensity = m.mats[k].i; }
  }
  CAVE.playerHp = 100; CAVE.lastHitAt = -9; CAVE.combatOn = false; CAVE.combatHold = -9;
  CAVE.aggro = { on: false, boss: false, dist: 99, level: 0 }; CAVE.monBarMaxPx = 0;
  caveAggroPaint(0, false); caveBossHudPaint(null);
  caveHpPaint(true);
  caveHudPaint(true);
}
/* 👾 (?v=191) 긴장 비네트 — 진홍·보랏빛 맥동(보스는 더 강하게) */
function caveAggroPaint(level, boss) {
  try {
    var el = CAVE.el.vig; if (!el) return;
    var on = level > 0;
    var wantA = on && !boss, wantB = on && !!boss;
    if (el.classList.contains('aggro') !== wantA) el.classList.toggle('aggro', wantA);
    if (el.classList.contains('aggroBoss') !== wantB) el.classList.toggle('aggroBoss', wantB);
  } catch (e) {}
}
/* 👾 (?v=191) 보스 전용 컴팩트 HUD 바 — 상단 중앙(버튼줄·미니맵과 겹치지 않는 자리) */
function caveBossHudPaint(m) {
  var bar = CAVE.el && CAVE.el.bossBar; if (!bar) return;
  if (!m) {
    if (CAVE.bossHudShown) { CAVE.bossHudShown = false; CAVE.bossHudKey = ''; try { bar.classList.add('hidden'); } catch (e) {} }
    return;
  }
  var key = Math.max(0, Math.round(m.hp)) + '/' + m.hpMax;
  if (CAVE.bossHudShown && key === CAVE.bossHudKey) return;
  CAVE.bossHudShown = true; CAVE.bossHudKey = key;
  try { bar.classList.remove('hidden'); } catch (e2) {}
  if (CAVE.el.bossName) CAVE.el.bossName.textContent = '🐉 ' + (m.short || m.name);
  if (CAVE.el.bossHp) CAVE.el.bossHp.textContent = '❤ ' + Math.max(0, Math.round(m.hp)) + ' / ' + m.hpMax;
  if (CAVE.el.bossFill) CAVE.el.bossFill.style.width = Math.max(0, Math.min(100, m.hp / m.hpMax * 100)) + '%';
}
/* 매 프레임 몬스터 틱 — 순찰·호흡·시선·예고·반격·긴장·HP 바(거리 보정) */
function caveMonsterTick(dt) {
  if (!CAVE.monsters.length) { CAVE.combatOn = false; if (CAVE.aggro.on) { CAVE.aggro.on = false; CAVE.aggro.boss = false; caveAggroPaint(0, false); } caveBossHudPaint(null); return; }
  var p = CAVE.player, t = CAVE.elapsed, i, anyNear = false, nowMs = caveWallNow();
  var nearest = 999, nearestBoss = false, bossM = null;
  for (i = 0; i < CAVE.monsters.length; i++) {
    var m = CAVE.monsters[i];
    if (m.dead) {
      if (m.aggroRing) m.aggroRing.visible = false;
      if (m.dying > 0) {
        m.dying = Math.max(0, m.dying - dt);
        var kk = m.dying / 0.42;
        m.grp.scale.setScalar(Math.max(0.02, kk));
        m.grp.rotation.y += dt * 5.5;
        if (m.dying <= 0 || (m.deadAt && nowMs - m.deadAt > 900)) { m.grp.visible = false; m.grp.scale.setScalar(1); }
      } else if (m.grp.visible) m.grp.visible = false;
      continue;
    }
    var dx = p.x - m.x, dz = p.z - m.z, dist = Math.sqrt(dx * dx + dz * dz);
    if (dist < nearest) { nearest = dist; if (m.boss) nearestBoss = true; }
    if (dist > 36) { if (m.grp.visible) m.grp.visible = false; if (m.bar) m.bar.visible = false; if (m.aggroRing) m.aggroRing.visible = false; if (m.emit) m.emit.strength = 0; continue; }
    if (!m.grp.visible) m.grp.visible = true;
    if (dist < 12) anyNear = true;
    /* 위치 — 제자리 순찰(보스는 고정) + 피격 넉백(튀었다 돌아온다) */
    var tx = m.hx, tz = m.hz;
    if (m.patrolA > 0) {
      var along = Math.sin(t * 0.55 + m.phase) * m.patrolA;
      tx = m.hx + m.dirz * along; tz = m.hz - m.dirx * along;
    }
    var rec = 0;
    if (m.recoil > 0) { m.recoil = Math.max(0, m.recoil - dt * 4.2); rec = Math.sin((1 - m.recoil) * Math.PI) * 0.55; }
    m.x = tx + m.rx * rec; m.z = tz + m.rz * rec;
    m.grp.position.set(m.x, 0, m.z);
    /* 바라보기 — 10m 안이면 플레이어 쪽으로 천천히 */
    var wantYaw = m.yaw0;
    if (dist < 10) wantYaw = Math.atan2(dx, dz);
    var dy = wantYaw - m.grp.rotation.y;
    while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2;
    m.grp.rotation.y += dy * Math.min(1, dt * 5);
    /* 돌진 타이머·부위 애니메이션 */
    if (m.lunge > 0) m.lunge = Math.max(0, m.lunge - dt);
    caveMonAnim(m, t);
    /* 👾 (?v=191) 위험 고리 — 8m 안(보스 9m)에서 맥동 */
    var aggroD = m.boss ? (CAVE_AGGRO_DIST + 1) : CAVE_AGGRO_DIST;
    var ag = dist < aggroD ? Math.max(0, 1 - dist / aggroD) : 0;
    if (m.aggroRing) {
      var showAg = ag > 0 && dist < 16;
      if (m.aggroRing.visible !== showAg) m.aggroRing.visible = showAg;
      if (showAg) {
        var pulse = 0.70 + 0.30 * Math.sin(t * (m.boss ? 7.6 : 6.0) + m.phase);
        var rBase = (m.boss ? 2.55 : 1.55) * (0.86 + 0.14 * Math.sin(t * 2.4 + m.phase));
        m.aggroRing.scale.set(rBase, rBase, 1);
        m.aggroMat.opacity = (0.16 + 0.36 * ag) * pulse;
      }
    }
    /* 반격 — 3.2m 안에서 0.55초 예고 뒤 타격(일반 8~12 · 보스 16, 1.8초 간격) */
    if (!CAVE.won && CAVE.playerHp > 0) {
      if (m.atkCd > 0) m.atkCd = Math.max(0, m.atkCd - dt);
      if (m.telegraph > 0) {
        m.telegraph -= dt;
        if (m.telegraph <= 0) {
          m.telegraph = 0; m.lunge = 0.36;
          if (dist < 3.9) cavePlayerHurt(m.boss ? 16 : (8 + Math.floor(Math.random() * 5)), m);
          m.atkCd = 1.8;
        }
      } else if (dist < 3.2 && m.atkCd <= 0) {
        m.telegraph = 0.55; m.lunge = 0.36;
        caveTelSound(m.boss);
        if (!CAVE.lowFx) { CAVE.shakeT = m.boss ? 0.26 : 0.17; CAVE.shakeDur = CAVE.shakeT; CAVE.shakeAmp = m.boss ? 0.08 : 0.045; }
      }
    } else { m.telegraph = 0; }
    /* 피격 섬광 · 예고 발광 */
    caveMonGlow(m, dt);
    /* 머리 위 HP 바 — 14m 안 · 한 줄 알약 · 거리 보정으로 화면 폭 제한(최대 128~150px) */
    var showBar = dist < 14;
    if (m.boss && dist < 12 && !CAVE.won) { showBar = false; bossM = m; }
    if (m.bar) {
      if (m.bar.visible !== showBar) m.bar.visible = showBar;
      if (m.barDirty) caveMonBarDraw(m);
      if (showBar) {
        m.bar.position.y = m.barY + Math.sin(t * 2.2 + m.phase) * 0.05;
        var vh = window.innerHeight || 844;
        var tanH = Math.tan((CAVE.camera ? CAVE.camera.fov : 74) * Math.PI / 360);
        var camD = Math.max(1.3, dist + 0.6);
        var capPx = m.boss ? 150 : 128;
        var wWrap = Math.min(m.barW, capPx * 2 * tanH * camD / vh);
        m.bar.scale.set(wWrap, wWrap * m.barH2 / m.barW2, 1);
        var pxW = wWrap * vh / (2 * tanH * camD);
        if (pxW > (CAVE.monBarMaxPx || 0)) CAVE.monBarMaxPx = Math.round(pxW);
      }
    }
    /* 예고 고리 */
    if (m.telRing) {
      var show = m.telegraph > 0;
      if (m.telRing.visible !== show) m.telRing.visible = show;
      if (show) {
        var tp = 1 - Math.max(0, Math.min(1, m.telegraph / 0.55));
        var rs = (m.boss ? 1.7 : 1.2) * (0.55 + 0.8 * tp);
        m.telRing.scale.set(rs, rs, 1);
        m.telRing.material.opacity = 0.55 + 0.4 * Math.sin(t * 28);
      }
    }
    if (m.emit) { m.emit.x = m.x; m.emit.z = m.z; m.emit.strength = dist < 24 ? (m.boss ? 0.85 : 0.7) : 0; }
  }
  /* 긴장 상태 — 8m 안 살아 있는 몬스터(보스가 더 강함) → 비네트 맥동 */
  var tg = nearest < CAVE_AGGRO_DIST ? Math.max(0, 1 - nearest / CAVE_AGGRO_DIST) : 0;
  if (tg > 0 && nearestBoss) tg = Math.min(1, tg * 1.35);
  var agOn = tg > 0;
  if (CAVE.aggro.on !== agOn || CAVE.aggro.boss !== (agOn && nearestBoss)) {
    CAVE.aggro.on = agOn; CAVE.aggro.boss = agOn && nearestBoss;
    caveAggroPaint(agOn ? Math.max(0.2, tg) : 0, nearestBoss);
  }
  CAVE.aggro.dist = Math.round(nearest * 10) / 10; CAVE.aggro.level = Math.round(Math.min(1, tg) * 100) / 100;
  /* 보스 HUD 바 — 12m 안 살아 있는 보스 */
  if (bossM !== null || CAVE.bossHudShown) caveBossHudPaint(CAVE.won ? null : bossM);
  CAVE.combatOn = anyNear || (t - CAVE.lastHitAt < 2.5) || (t < (CAVE.combatHold || -9));
  caveHpPaint(false);
}
/* 전투 FX 틱 — 피해 숫자 팝업 · 충격파 고리 (벽시계 만료 포함) */
function caveCombatFxTick(dt) {
  var i, nowMs = caveWallNow();
  for (i = CAVE.popups.length - 1; i >= 0; i--) {
    var pp = CAVE.popups[i]; pp.age += dt;
    if (pp.age >= pp.life || (pp.bornAt && nowMs - pp.bornAt >= (pp.life + 0.25) * 1000)) { caveRemovePopup(pp); CAVE.popups.splice(i, 1); continue; }
    var t = pp.age / pp.life;
    pp.sp.position.y = pp.y0 + t * (pp.crit ? 1.9 : 1.35);
    pp.sp.material.opacity = Math.max(0, 1 - t * t * t);
    var sc = pp.s0 * (0.7 + 0.5 * Math.min(1, t * 4));
    pp.sp.scale.set(sc, sc * 0.52, 1);
  }
  for (i = CAVE.rings.length - 1; i >= 0; i--) {
    var r = CAVE.rings[i]; r.age += dt;
    if (r.age >= r.life || (r.bornAt && nowMs - r.bornAt >= (r.life + 0.25) * 1000)) { caveRemoveRing(r); CAVE.rings.splice(i, 1); continue; }
    var t2 = r.age / r.life, e = 1 - Math.pow(1 - t2, 2.4);
    var sc2 = 0.4 + (r.rMax - 0.4) * e;
    r.m.scale.set(sc2, sc2, 1);
    r.mat.opacity = Math.max(0, 0.85 * (1 - t2));
  }
}
function caveDamagePopup(x, y, z, text, crit, colorCss) {
  var THREE = window.THREE;
  if (!THREE || !CAVE.scene) return;
  var w = crit ? 256 : 192, h = crit ? 128 : 96;
  var cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  var c = cv.getContext('2d');
  c.font = '900 ' + (crit ? 76 : 60) + 'px "Noto Sans KR",system-ui,sans-serif';
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  c.lineWidth = crit ? 14 : 11; c.strokeStyle = 'rgba(30,8,0,0.9)';
  c.strokeText(text, w / 2, h / 2);
  if (crit) {
    var g = c.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, '#ff4d6d'); g.addColorStop(0.25, '#ff9f1c'); g.addColorStop(0.5, '#ffe066'); g.addColorStop(0.75, '#7cf5a4'); g.addColorStop(1, '#3ae3ff');
    c.fillStyle = g;
  } else c.fillStyle = colorCss || '#ffffff';
  c.fillText(text, w / 2, h / 2);
  var tex = new THREE.CanvasTexture(cv); tex.encoding = THREE.sRGBEncoding;
  var mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false });
  var sp = new THREE.Sprite(mat);
  var s0 = crit ? 2.5 : 1.7;
  sp.scale.set(s0, s0 * h / w, 1);
  sp.position.set(x + (Math.random() - 0.5) * 0.4, y, z + (Math.random() - 0.5) * 0.4);
  sp.renderOrder = 40; sp.raycast = function () {};
  CAVE.scene.add(sp);
  CAVE.popups.push({ sp: sp, mat: mat, tex: tex, age: 0, life: 0.9, bornAt: caveWallNow(), y0: y, s0: s0, crit: !!crit });
  while (CAVE.popups.length > 8) { var old = CAVE.popups.shift(); caveRemovePopup(old); }
}
function caveRemovePopup(pp) {
  if (!pp) return;
  try { if (pp.sp && pp.sp.parent) pp.sp.parent.remove(pp.sp); } catch (e) {}
  try { if (pp.mat && pp.mat.dispose) pp.mat.dispose(); } catch (e2) {}
  try { if (pp.tex && pp.tex.dispose) pp.tex.dispose(); } catch (e3) {}
}
function caveRemoveRing(r) {
  if (!r) return;
  try { if (r.m && r.m.parent) r.m.parent.remove(r.m); } catch (e) {}
  try { if (r.mat && r.mat.dispose) r.mat.dispose(); } catch (e2) {}
}
function caveShockRing(x, y, z, rMax, color, life) {
  var THREE = window.THREE;
  if (!THREE || !CAVE.scene) return null;
  if (!CAVE.ringGeo) CAVE.ringGeo = new THREE.RingGeometry(0.82, 1.0, 36);
  var mat = new THREE.MeshBasicMaterial({ color: caveHexLin(color || 0xffe08a), transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false });
  var m = new THREE.Mesh(CAVE.ringGeo, mat);
  m.rotation.x = -Math.PI / 2; m.position.set(x, y || 0.12, z); m.scale.set(0.4, 0.4, 1); m.renderOrder = 8; m.raycast = function () {};
  CAVE.scene.add(m);
  CAVE.rings.push({ m: m, mat: mat, age: 0, life: life || 0.6, bornAt: caveWallNow(), rMax: rMax || 3.2 });
  return m;
}
/* 무지개·금빛 파편 폭발 — 몬스터 처치/피격 */
function caveMonsterBurst(x, z, color, mul, small) {
  var THREE = window.THREE;
  if (!THREE || !CAVE.scene) return;
  var low = CAVE.lowFx;
  var n = small ? (low ? 3 : 9) : (low ? 8 : 28);
  var pal = [0xff4d6d, 0xff9f1c, 0xffe066, 0x7cf5a4, 0x3ae3ff, 0x818cf8, 0xe879f9, 0xffffff, color || 0x67e8f9, 0xffd166];
  var geo = CAVE.sealOcta || (CAVE.sealOcta = new THREE.OctahedronGeometry(1, 0));
  var i;
  for (i = 0; i < n; i++) {
    var add = (i % 3 === 0);
    var mat = new THREE.MeshBasicMaterial({ color: caveHexLin(pal[i % pal.length]), transparent: true, opacity: 0.95, toneMapped: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, depthWrite: !add });
    var m = new THREE.Mesh(geo, mat);
    var sx = (0.07 + Math.random() * 0.12) * mul;
    m.scale.set(sx, sx * (1.2 + Math.random()), sx);
    m.position.set(x + (Math.random() - 0.5) * 1.6 * mul, 0.5 + Math.random() * 1.9 * mul, z + (Math.random() - 0.5) * 1.6 * mul);
    m.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
    CAVE.scene.add(m);
    var a = Math.random() * 6.283, sp = 1.2 + Math.random() * 3.2;
    CAVE.frags.push({ m: m, mat: mat, age: 0, life: 0.8 + Math.random() * 0.45, bornAt: caveWallNow(),
      vx: Math.cos(a) * sp * mul, vy: 2.0 + Math.random() * 3.4, vz: Math.sin(a) * sp * mul,
      rx: (Math.random() - 0.5) * 8, rz: (Math.random() - 0.5) * 8 });
  }
  if (!low) caveShockRing(x, 0.16, z, small ? 1.9 : 4.8, small ? 0x9fe8ff : 0xffe08a, small ? 0.4 : 0.66);
}
/* 피격 스파크 — 맞은 자리에서 작은 조각·별빛 */
function caveHitSpark(x, y, z, color, crit) {
  var THREE = window.THREE;
  if (!THREE || !CAVE.scene) return;
  var low = CAVE.lowFx, n = crit ? (low ? 5 : 14) : (low ? 3 : 7);
  var geo = CAVE.sealOcta || (CAVE.sealOcta = new THREE.OctahedronGeometry(1, 0));
  var pal = crit ? [0xffd700, 0xff4d6d, 0xff9f1c, 0xffe066, 0x7cf5a4, 0x3ae3ff, 0xc77dff, 0xffffff] : [0xffffff, 0x9fe8ff, color || 0x67e8f9, 0xffe066];
  for (var i = 0; i < n; i++) {
    var mat = new THREE.MeshBasicMaterial({ color: caveHexLin(pal[i % pal.length]), transparent: true, opacity: 0.95, toneMapped: false, blending: THREE.AdditiveBlending, depthWrite: false });
    var m = new THREE.Mesh(geo, mat);
    var sx = (crit ? 0.08 : 0.055) + Math.random() * 0.06;
    m.scale.set(sx, sx * 1.6, sx);
    m.position.set(x + (Math.random() - 0.5) * 0.5, y + (Math.random() - 0.5) * 0.5, z + (Math.random() - 0.5) * 0.5);
    CAVE.scene.add(m);
    var a = Math.random() * 6.283, sp = 1.0 + Math.random() * 2.6;
    CAVE.frags.push({ m: m, mat: mat, age: 0, life: 0.42 + Math.random() * 0.25, bornAt: caveWallNow(),
      vx: Math.cos(a) * sp, vy: 1.2 + Math.random() * 2.2, vz: Math.sin(a) * sp, rx: (Math.random() - 0.5) * 9, rz: (Math.random() - 0.5) * 9 });
  }
  if (crit && !low) caveShockRing(x, y - 0.6, z, 2.4, 0xffe066, 0.38);
}
/* ══════════════════════════════════════════════════════════════════════════
   🔊 (?v=191) 절차 Web Audio 음향 엔진 — 동굴 전용 · 외부 음원 0
   · 첫 터치(제스처)에 잠금 해제 · 🔊/🔇 토글(localStorage 'dokdo_cave_sfx_v1')
   · 동굴을 닫으면 즉시 정지·종료(섬·본관에서 소리 0)
   ══════════════════════════════════════════════════════════════════════════ */
/* ══════════════════════════════════════════════════════════════════════════
   🔊 (?v=191 → ?v=195) 절차 Web Audio 음향 엔진 — 동굴 전용 · 외부 음원 0
   · 첫 터치(제스처)에 잠금 해제 · 🔊/🔇 토글(localStorage 'dokdo_cave_sfx_v1')
   · (?v=195) 회장님 실기기 제보(2027-01-02) "동굴 들어 갔다 나온 뒤 나갔다 들어오니 중앙홀에서도 동굴 소리가 나"
     → 동굴 오디오 생명주기 전면 재정비:
       ① 동굴 밖(CAVE.open=false) · 백그라운드(document.hidden) · 음향 끔(CAVE.sfxOn=false) ·
          정지 상태(CAVE.audioActive=false)에서는 어떤 재생 함수도 소리를 만들지 못한다(caveAudioAlive 가드).
       ② 살아 있는 모든 오실레이터·버퍼 소스·GainNode·필터·딜레이(owned/nodes/voices)와
          setTimeout/setInterval(timers)을 추적하고 caveSfxStop() 한 곳에서
          마스터 게인 0 → 전부 stop(0)·disconnect() → AudioContext.close() → ctx=null 로 끝낸다.
       ③ visibilitychange(숨김) · pagehide · freeze · 동굴 퇴장에서 즉시 정지.
          동굴 밖으로 돌아오면 절대 재시작하지 않는다(동굴 안에서는 다음 터치에만 다시 켜진다).
   ══════════════════════════════════════════════════════════════════════════ */
function caveSfxPrefRead() { try { return localStorage.getItem(CAVE_SFX_KEY) !== '0'; } catch (e) { return true; } }
function caveSfxPrefWrite(on) { try { localStorage.setItem(CAVE_SFX_KEY, on ? '1' : '0'); } catch (e) {} }
function caveAudioStats() { return CAVE.audioStats || (CAVE.audioStats = { starts: 0, stops: 0, drops: 0, beats: 0, blocked: 0, timerFires: 0, lastStop: '' }); }
/* 🔊 (?v=195) 지금 소리를 내도 되는가 — 동굴 안 + 음향 켬 + 화면 표시 중 + 오디오 활성 + 살아 있는 컨텍스트 */
function caveAudioAlive() {
  var s = CAVE.sfx;
  return !!(CAVE.open && CAVE.sfxOn && !document.hidden && CAVE.audioActive && s && s.ctx && s.ctx.state !== 'closed');
}
function caveAudioBlocked(why) { try { caveAudioStats().blocked++; } catch (e) {} return false; }
function caveSfxState() {
  var s = CAVE.sfx || {};
  return { pref: caveSfxPrefRead(), on: !!CAVE.sfxOn, started: !!s.started, ctx: s.ctx ? s.ctx.state : 'none', ambient: !!s.amb, tension: s.tension || 0, unlocked: !!CAVE.sfxUnlocked, label: CAVE.el && CAVE.el.sfx ? CAVE.el.sfx.textContent : '', drops: s.drops || 0, beats: s.beats || 0,
    active: !!CAVE.audioActive, alive: caveAudioAlive(), hidden: !!document.hidden, hasCtx: !!s.ctx, voices: s.voices ? s.voices.length : 0, timers: s.timers ? Object.keys(s.timers).length : 0, stats: JSON.parse(JSON.stringify(caveAudioStats())) };
}
function caveSfxLabel() {
  var b = CAVE.el && CAVE.el.sfx; if (!b) return;
  b.textContent = CAVE.sfxOn ? CAVE_SFX_ON_LABEL : CAVE_SFX_OFF_LABEL;
  b.classList.toggle('off', !CAVE.sfxOn);
}
/* 🔊 (?v=195) 추적 타이머 — 동굴 오디오가 거는 모든 setTimeout/setInterval 은 반드시 이 두 함수를 지난다.
   콜백이 실행될 때 동굴 밖이면 소리를 내지 않고 버린다(남은 타이머가 밖에서 울리는 일 0). */
function caveAudioTimer(s, fn, ms, repeat) {
  if (!s || !s.timers) return 0;
  var fire = function () {
    try { caveAudioStats().timerFires++; } catch (e1) {}
    if (!repeat) { try { delete s.timers[id]; } catch (e0) {} }
    if (!caveAudioAlive()) { caveAudioBlocked('timer'); if (repeat) caveAudioTimerClear(s); return; }
    try { fn(); } catch (e2) {}
  };
  var id = repeat ? setInterval(fire, ms) : setTimeout(fire, ms);
  s.timers[id] = repeat ? 'i' : 't';
  return id;
}
function caveAudioTimerClear(s) {
  if (!s || !s.timers) return 0;
  var n = 0, k;
  for (k in s.timers) {
    if (!Object.prototype.hasOwnProperty.call(s.timers, k)) continue;
    try { clearTimeout(+k); } catch (e1) {}
    try { clearInterval(+k); } catch (e2) {}
    n++;
  }
  s.timers = {};
  return n;
}
/* 한 번 울리고 마는 소리(물방울·심장박동·효과음)의 노드 기록 — 정지할 때 전부 stop·disconnect 하기 위해 */
function caveAudioVoice(s, nodes) {
  if (!s || !s.voices) return;
  var now = caveWallNow(), v = s.voices, i;
  for (i = v.length - 1; i >= 0; i--) { if (now - v[i].at > 8000) v.splice(i, 1); }
  v.push({ at: now, nodes: nodes });
}
function caveAudioCut(n) { try { if (n && n.stop) n.stop(0); } catch (e1) {} try { if (n && n.disconnect) n.disconnect(); } catch (e2) {} }
/* 🔊 (?v=195) 동굴 오디오 완전 정지 — ctx.close() 가 늦거나 실패해도 소리는 즉시 0 이 되게 못 박는다 */
function caveAudioStopAll(s) {
  if (!s) return 0;
  var n = caveAudioTimerClear(s), i, j, k;
  try { if (s.master && s.master.gain) { if (s.ctx && s.ctx.currentTime != null) s.master.gain.setValueAtTime(0, s.ctx.currentTime); s.master.gain.value = 0; } } catch (e0) {}
  try { for (i = 0; i < s.owned.length; i++) caveAudioCut(s.owned[i]); } catch (e1) {}
  try { for (i = 0; i < s.nodes.length; i++) caveAudioCut(s.nodes[i]); } catch (e3) {}
  try { for (i = 0; i < s.voices.length; i++) { var vn = s.voices[i].nodes || []; for (j = 0; j < vn.length; j++) caveAudioCut(vn[j]); } } catch (e5) {}
  try { if (s.amb) { var amb = s.amb; for (k in amb) { if (Object.prototype.hasOwnProperty.call(amb, k)) caveAudioCut(amb[k]); } } } catch (e7) {}
  try { if (s.droneGain) caveAudioCut(s.droneGain); } catch (e7b) {}
  try { if (s.echo) caveAudioCut(s.echo); } catch (e8) {}
  try { if (s.master) caveAudioCut(s.master); } catch (e9) {}
  try {
    var ctx = s.ctx; s.ctx = null;
    if (ctx && ctx.state !== 'closed' && ctx.close) { var pr = ctx.close(); if (pr && pr.catch) pr.catch(function () {}); }
  } catch (e10) {}
  s.owned = []; s.nodes = []; s.voices = []; s.amb = null; s.echo = null; s.master = null; s.droneGain = null; s.noiseBuf = null; s.started = false;
  return n;
}
function caveSfxCtxBuild() {
  /* 🔊 (?v=195) 동굴 밖·백그라운드·음향 끔에서는 AudioContext 를 새로 만들지 않는다 */
  if (!CAVE.open || !CAVE.sfxOn || document.hidden) { return caveAudioBlocked('ctx'); }
  if (CAVE.sfx && CAVE.sfx.ctx) return CAVE.sfx.ctx;
  try {
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    var ctx = new AC();
    var master = ctx.createGain(); master.gain.value = 0.9; master.connect(ctx.destination);
    var s = { ctx: ctx, master: master, started: false, nodes: [], owned: [master], voices: [], timers: {}, amb: null, droneGain: null, tension: 0, dropAt: 1.4, beatAt: 0.5, drops: 0, beats: 0, echo: null, noiseBuf: null, bornAt: caveWallNow() };
    /* 2초 브라운 노이즈 버퍼 — 바다 럼블·타격·파쇄 공용 */
    try {
      var len = Math.floor(ctx.sampleRate * 2), buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0), last = 0, i;
      for (i = 0; i < len; i++) { var w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2; }
      s.noiseBuf = buf;
    } catch (eN) {}
    /* 에코 버스 — 먼 동굴 메아리(물방울) */
    try {
      var dl = ctx.createDelay ? ctx.createDelay(1.0) : null;
      if (dl) {
        dl.delayTime.value = 0.34;
        var fb = ctx.createGain(); fb.gain.value = 0.30;
        var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1500;
        dl.connect(lp); lp.connect(fb); fb.connect(dl);
        var out = ctx.createGain(); out.gain.value = 0.6; lp.connect(out); out.connect(master);
        s.echo = dl; s.owned.push(dl, fb, lp, out);
      }
    } catch (eE) {}
    CAVE.sfx = s;
    return ctx;
  } catch (e) { return null; }
}
function caveSfxStart() {
  if (!CAVE.open || !CAVE.sfxOn || document.hidden) { return caveAudioBlocked('start'); }
  var ctx = caveSfxCtxBuild(); if (!ctx) return false;
  var s = CAVE.sfx; if (!s || s.ctx !== ctx) return false;
  try { if (ctx.state === 'suspended' && ctx.resume) { var pr = ctx.resume(); if (pr && pr.catch) pr.catch(function () {}); } } catch (eR) {}
  if (s.started) { CAVE.audioActive = true; return true; }
  try {
    /* ① 해저 럼블 — 저역 통과 브라운 노이즈 + 아주 느린 파도 LFO */
    var src = ctx.createBufferSource(); src.buffer = s.noiseBuf; src.loop = true;
    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 190; lp.Q.value = 0.7;
    var g = ctx.createGain(); g.gain.value = 0.16;
    var lfo = ctx.createOscillator(); lfo.type = 'sine'; lfo.frequency.value = 0.085;
    var lfoG = ctx.createGain(); lfoG.gain.value = 70; lfo.connect(lfoG); lfoG.connect(lp.frequency);
    var lfo2 = ctx.createOscillator(); lfo2.type = 'sine'; lfo2.frequency.value = 0.13;
    var lfo2G = ctx.createGain(); lfo2G.gain.value = 0.05; lfo2.connect(lfo2G); lfo2G.connect(g.gain);
    src.connect(lp); lp.connect(g); g.connect(s.master);
    src.start(0); lfo.start(0); lfo2.start(0);
    /* ② 먼 바다 거품 — 밴드패스 노이즈 아주 작게 */
    var src2 = ctx.createBufferSource(); src2.buffer = s.noiseBuf; src2.loop = true;
    var bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 520; bp.Q.value = 0.45;
    var g2 = ctx.createGain(); g2.gain.value = 0.035;
    src2.connect(bp); bp.connect(g2); g2.connect(s.master); src2.start(0, 0.7);
    /* ③ 근접 공명 드론 — 7m 안 몬스터가 있을 때만 볼륨 상승 */
    var dg = ctx.createGain(); dg.gain.value = 0; dg.connect(s.master);
    var dlp = ctx.createBiquadFilter(); dlp.type = 'lowpass'; dlp.frequency.value = 240; dlp.connect(dg);
    var freqs = [55, 82.4, 110.5];
    for (var k = 0; k < freqs.length; k++) {
      var o = ctx.createOscillator(); o.type = k === 2 ? 'triangle' : 'sine'; o.frequency.value = freqs[k];
      var og = ctx.createGain(); og.gain.value = k === 0 ? 0.6 : (k === 1 ? 0.3 : 0.16);
      o.connect(og); og.connect(dlp); o.start(0); s.nodes.push(o); s.owned.push(og);
    }
    s.droneGain = dg; s.amb = { src: src, src2: src2, lfo: lfo, lfo2: lfo2, g: g };
    s.nodes.push(src, src2, lfo, lfo2);
    s.owned.push(lp, g, lfoG, lfo2G, bp, g2, dg, dlp);
    s.started = true; CAVE.sfxUnlocked = true; CAVE.audioActive = true;
    caveAudioStats().starts++;
    return true;
  } catch (eS) { return false; }
}
function caveSfxStop(why) {
  var s = CAVE.sfx; CAVE.sfx = null;
  CAVE.audioActive = false; CAVE.sfxUnlocked = false;
  var st = caveAudioStats(); st.stops++; st.lastStop = String(why || 'stop');
  if (!s) return false;
  try { caveAudioStopAll(s); } catch (e0) {}
  return true;
}
function caveSfxToggle() {
  CAVE.sfxOn = !CAVE.sfxOn;
  caveSfxPrefWrite(CAVE.sfxOn);
  caveSfxLabel();
  if (CAVE.sfxOn) { if (CAVE.open && !document.hidden) { CAVE.sfxUnlocked = false; caveSfxUnlock(); } caveToast('🔊 동굴 음향 켬 — 해저 럼블·물방울·전투 효과음 · Sound on', 2000); }
  else { caveSfxStop('toggle-off'); caveToast('🔇 동굴 음향 끔 · Sound muted', 1800); }
  return CAVE.sfxOn;
}
function caveSfxUnlock() {
  if (!CAVE.open || !CAVE.sfxOn || document.hidden) { caveAudioBlocked('unlock'); return false; }
  if (CAVE.sfxUnlocked && caveAudioAlive()) return true;
  CAVE.sfxUnlocked = false;
  return caveSfxStart();
}
function caveSfxTick(dt) {
  if (!CAVE.open || !CAVE.sfxOn || document.hidden) return;
  /* 근접 긴장 — 7m 안 살아 있는 몬스터(보스는 더 멀리·더 깊게) */
  var p = CAVE.player, near = 999, i;
  for (i = 0; i < CAVE.monsters.length; i++) {
    var m = CAVE.monsters[i]; if (!m || m.dead) continue;
    var d = Math.hypot(p.x - m.x, p.z - m.z);
    if (m.boss && d < 8.5) d *= 0.82;
    if (d < near) near = d;
  }
  var tension = near < 7 ? Math.max(0, Math.min(1, 1 - near / 7)) : 0;
  if (CAVE.sfx) CAVE.sfx.tension = Math.round(tension * 100) / 100;
  var s = CAVE.sfx; if (!s || !s.started || !s.ctx) return;
  if (!caveAudioAlive()) return;
  var ctx = s.ctx, now = ctx.currentTime;
  if (s.droneGain) { try { s.droneGain.gain.setTargetAtTime(0.16 * tension, now, 0.35); } catch (e1) {} }
  /* 물방울 — 2.5~6초 간격 */
  s.dropAt -= dt;
  if (s.dropAt <= 0) { s.dropAt = 2.5 + Math.random() * 3.5; caveSfxDrop(); }
  /* 심장박동 — 긴장 시 0.82~1.11초 간격 */
  if (tension > 0.05) {
    s.beatAt -= dt;
    if (s.beatAt <= 0) { s.beatAt = 1.16 - 0.34 * tension; caveSfxHeart(tension); }
  } else if (s.beatAt < 0.25) s.beatAt = 0.25;
}
/* ── 소리 합성 헬퍼 ─────────────────────────────────────────────────────── */
function caveSfxNoise(ctx, dest, t0, dur, vol, fType, f0, f1, q) {
  try {
    var s = CAVE.sfx; if (!s || !s.noiseBuf || s.ctx !== ctx || !caveAudioAlive()) { caveAudioBlocked('noise'); return; }
    var src = ctx.createBufferSource(); src.buffer = s.noiseBuf; src.loop = true;
    var f = ctx.createBiquadFilter(); f.type = fType || 'lowpass'; f.frequency.setValueAtTime(f0 || 800, t0);
    if (f1 && f1 !== f0) f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t0 + dur);
    f.Q.value = q == null ? 0.8 : q;
    var g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t0 + Math.min(0.02, dur * 0.3));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(f); f.connect(g); g.connect(dest || ctx.destination);
    src.start(t0, Math.random() * 1.4); src.stop(t0 + dur + 0.03);
    caveAudioVoice(s, [src, f, g]);
  } catch (e) {}
}
function caveSfxDrop() {
  try {
    var s = CAVE.sfx, ctx = s && s.ctx; if (!ctx || !caveAudioAlive()) { caveAudioBlocked('drop'); return false; }
    var t0 = ctx.currentTime + 0.01;
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(1050 + Math.random() * 420, t0);
    o.frequency.exponentialRampToValueAtTime(480 + Math.random() * 120, t0 + 0.10);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.035, t0 + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.26);
    o.connect(g); if (s.echo) g.connect(s.echo); g.connect(s.master);
    o.start(t0); o.stop(t0 + 0.3);
    caveAudioVoice(s, [o, g]);
    s.drops = (s.drops || 0) + 1; caveAudioStats().drops++;
    return true;
  } catch (e) { return false; }
}
function caveSfxHeart(level) {
  try {
    var s = CAVE.sfx, ctx = s && s.ctx; if (!ctx || !caveAudioAlive()) { caveAudioBlocked('heart'); return false; }
    var t0 = ctx.currentTime + 0.005, v = 0.05 + 0.11 * level;
    for (var k = 0; k < 2; k++) {
      var tt = t0 + k * 0.21, o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(k ? 58 : 68, tt); o.frequency.exponentialRampToValueAtTime(k ? 34 : 40, tt + 0.16);
      g.gain.setValueAtTime(0.0001, tt); g.gain.exponentialRampToValueAtTime(v * (k ? 0.62 : 1), tt + 0.018); g.gain.exponentialRampToValueAtTime(0.0001, tt + 0.20);
      o.connect(g); g.connect(s.master); o.start(tt); o.stop(tt + 0.22);
      caveAudioVoice(s, [o, g]);
    }
    s.beats = (s.beats || 0) + 1; caveAudioStats().beats++;
    return true;
  } catch (e) { return false; }
}
/* 🔊 (?v=195) 일회성 효과음 공통 시작 — 동굴 밖·백그라운드·음향 끔이면 false, 아니면 ctx·s 를 돌려준다 */
function caveSfxOneShot(why) {
  if (!CAVE.open || !CAVE.sfxOn || document.hidden) { return caveAudioBlocked(why); }
  var ctx = caveSfxCtxBuild(); if (!ctx) return false;
  var s = CAVE.sfx; if (!s || s.ctx !== ctx) return false;
  if (!s.started) caveSfxStart();
  if (!caveAudioAlive()) return caveAudioBlocked(why);
  if (ctx.state === 'suspended' && ctx.resume) { try { var pr = ctx.resume(); if (pr && pr.catch) pr.catch(function () {}); } catch (eR) {} }
  return { ctx: ctx, s: CAVE.sfx };
}
function caveSfxWhoosh(lv) {
  try {
    var H = caveSfxOneShot('whoosh'); if (!H) return false;
    var ctx = H.ctx, s = H.s;
    var t0 = ctx.currentTime + 0.005, L = lv || 0;
    caveSfxNoise(ctx, s.master, t0, 0.18 + 0.02 * L, 0.16 + 0.035 * L, 'bandpass', 420 + L * 180, 1500 + L * 420, 1.1);
    caveTone(ctx, 'triangle', 340 + L * 60, 130, t0, 0.16 + 0.03 * L, 0.05 + 0.012 * L);
    return true;
  } catch (e) { return false; }
}
function caveSfxShatter(mul) {
  try {
    var H = caveSfxOneShot('shatter'); if (!H) return false;
    var ctx = H.ctx, s = H.s;
    var t0 = ctx.currentTime + 0.005, m = mul || 1, i;
    caveSfxNoise(ctx, s.master, t0, 0.22, 0.15 * m, 'highpass', 1800, 5200, 0.8);
    for (i = 0; i < 8; i++) {
      var f = (2200 + Math.random() * 2600) / Math.sqrt(m);
      var tt = t0 + Math.random() * 0.14;
      caveTone(ctx, 'sine', f, f * 0.72, tt, 0.10 + Math.random() * 0.10, 0.035);
    }
    return true;
  } catch (e) { return false; }
}
function caveSfxRumble() {
  try {
    var H = caveSfxOneShot('rumble'); if (!H) return false;
    var ctx = H.ctx, s = H.s;
    var t0 = ctx.currentTime + 0.005;
    caveSfxNoise(ctx, s.master, t0, 0.55, 0.16, 'lowpass', 180, 70, 1.2);
    caveTone(ctx, 'sine', 96, 46, t0, 0.42, 0.10);
    return true;
  } catch (e) { return false; }
}
function caveSfxQuiz(ok) {
  try {
    var H = caveSfxOneShot('quiz'); if (!H) return false;
    var ctx = H.ctx, s = H.s;
    var t0 = ctx.currentTime + 0.01, i;
    if (ok) {
      var notes = [783.99, 987.77, 1174.66, 1567.98];
      for (i = 0; i < notes.length; i++) {
        caveTone(ctx, 'triangle', notes[i], notes[i], t0 + i * 0.065, 0.26, 0.075);
        caveTone(ctx, 'sine', notes[i] * 2, notes[i] * 2, t0 + i * 0.065, 0.18, 0.03);
      }
      caveSfxNoise(ctx, s.master, t0, 0.25, 0.03, 'highpass', 4000, 7000, 0.7);
    } else {
      caveTone(ctx, 'square', 246.9, 185, t0, 0.16, 0.055);
      caveTone(ctx, 'sine', 164.8, 123.5, t0 + 0.12, 0.24, 0.07);
    }
    return true;
  } catch (e) { return false; }
}
function caveTone(ctx, type, f0, f1, t0, dur, vol) {
  try {
    var s = CAVE.sfx;
    if (!ctx || !caveAudioAlive() || !s || s.ctx !== ctx) { caveAudioBlocked('tone'); return; }
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(f0, t0);
    if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(s.master || ctx.destination);
    o.start(t0); o.stop(t0 + dur + 0.02);
    caveAudioVoice(s, [o, g]);
  } catch (e) {}
}
function caveHitSound(crit) {
  try {
    var H = caveSfxOneShot('hit'); if (!H) return false;
    var ctx = H.ctx, s = H.s;
    var t0 = ctx.currentTime + 0.005;
    /* 묵직한 타격 + 결정 깨지는 금속성 */
    caveSfxNoise(ctx, s.master, t0, 0.11, crit ? 0.20 : 0.15, 'lowpass', crit ? 1400 : 950, 220, 0.9);
    caveTone(ctx, 'triangle', crit ? 190 : 150, 58, t0, 0.15, crit ? 0.17 : 0.13);
    caveTone(ctx, 'sine', crit ? 2250 : 1680, crit ? 3100 : 1900, t0 + 0.012, 0.10, crit ? 0.05 : 0.03);
    if (crit) { caveTone(ctx, 'sine', 1320, 1980, t0 + 0.02, 0.18, 0.06); caveTone(ctx, 'sine', 1980, 2640, t0 + 0.06, 0.16, 0.05); }
    return true;
  } catch (e) { return false; }
}
function caveVictoryChime(boss) {
  try {
    var H = caveSfxOneShot('victory'); if (!H) return false;
    var ctx = H.ctx;
    var t0 = ctx.currentTime + 0.01;
    var notes = boss ? [523.25, 659.25, 783.99, 1046.5, 1318.5, 1568, 2093] : [659.25, 830.61, 987.77, 1318.5];
    var gap = boss ? 0.09 : 0.07;
    for (var i = 0; i < notes.length; i++) {
      caveTone(ctx, 'triangle', notes[i], notes[i], t0 + i * gap, 0.34, boss ? 0.09 : 0.075);
      caveTone(ctx, 'sine', notes[i] * 2, notes[i] * 2, t0 + i * gap, 0.22, 0.035);
    }
    caveSfxShatter(boss ? 1.4 : 0.9);
    if (boss) caveTone(ctx, 'sine', 110, 44, t0, 0.55, 0.16);
    return true;
  } catch (e) { return false; }
}
function caveHurtSound() {
  try {
    var H = caveSfxOneShot('hurt'); if (!H) return false;
    var ctx = H.ctx, s = H.s;
    var t0 = ctx.currentTime + 0.005;
    caveSfxNoise(ctx, s.master, t0, 0.14, 0.18, 'lowpass', 420, 120, 1.0);
    caveTone(ctx, 'sawtooth', 220, 70, t0, 0.22, 0.10);
    caveTone(ctx, 'sine', 120, 48, t0, 0.2, 0.10);
    return true;
  } catch (e) { return false; }
}
function caveTelSound(boss) {
  try {
    var H = caveSfxOneShot('tel'); if (!H) return false;
    var ctx = H.ctx, s = H.s;
    var t0 = ctx.currentTime + 0.005;
    /* 낮게 으르렁대는 포효 — 톱니파 + 거친 노이즈 */
    caveTone(ctx, 'sawtooth', boss ? 88 : 150, boss ? 190 : 260, t0, 0.30, 0.075);
    caveTone(ctx, 'square', boss ? 62 : 110, boss ? 96 : 150, t0, 0.30, 0.045);
    caveSfxNoise(ctx, s.master, t0, 0.30, 0.09, 'bandpass', boss ? 280 : 420, boss ? 620 : 800, 1.4);
    return true;
  } catch (e) { return false; }
}
/* 🔊 (?v=195) 동굴 오디오 생명주기 핸들러 — 숨김·이탈 즉시 정지, 동굴 밖 복귀 시 재시작 금지 */
function caveAudioVisibility() {
  if (document.hidden) { caveSfxStop('hidden'); return; }
  /* 동굴 밖에서 화면이 돌아오면 — 남은 동굴 오디오를 한 번 더 정리하고 절대 재시작하지 않는다 */
  if (!CAVE.open) { caveSfxStop('visible-outside'); return; }
  /* 동굴 안 — 숨김에서 멈춘 뒤 돌아왔으면 정지 상태를 유지하고 다음 터치에만 다시 켠다(살아 있으면 건드리지 않는다) */
  if (CAVE.sfx && caveAudioAlive()) return;
  if (CAVE.sfx) { caveSfxStop('visible-in-cave'); return; }
  CAVE.sfxUnlocked = false; CAVE.audioActive = false;
}
function caveAudioPageHide() { caveSfxStop('pagehide'); }
function caveAudioPageShow() { if (!CAVE.open) caveSfxStop('pageshow-outside'); }
function caveAudioFreeze() { caveSfxStop('freeze'); }
function caveAudioReturn() { caveAudioVisibility(); return caveSfxState(); }

/* ══════════════════════════════════════════════════════════════════════════
   ❓ (?v=191) 국제상품 일반상식 제단 — cave_quiz_bank.json (45문항) · 적응 난이도 · 비반복 · +15 DKD(하루 5회)
   · 순수 교육용 일반상식 — 매매 추천·투자 조언·비밀 산식 없음
   ══════════════════════════════════════════════════════════════════════════ */
var CAVE_QUIZ_FALLBACK = [
  { id: 'fb01', difficulty: 1, category: '계약·틱', q_ko: 'COMEX 금 선물(GC) 1계약의 표준 수량은?', q_en: 'What is the standard size of one COMEX Gold futures (GC) contract?', options_ko: ['10 트로이온스', '100 트로이온스', '1,000 트로이온스', '5,000 트로이온스'], options_en: ['10 troy ounces', '100 troy ounces', '1,000 troy ounces', '5,000 troy ounces'], answer: 1, explanation_ko: '금 선물(GC) 1계약은 100 트로이온스입니다.', explanation_en: 'One Gold futures (GC) contract covers 100 troy ounces.' },
  { id: 'fb02', difficulty: 1, category: '계약·틱', q_ko: 'NYMEX WTI 원유 선물(CL) 1계약은 몇 배럴인가요?', q_en: 'How many barrels are in one NYMEX WTI Crude Oil futures (CL) contract?', options_ko: ['10배럴', '100배럴', '1,000배럴', '10,000배럴'], options_en: ['10 barrels', '100 barrels', '1,000 barrels', '10,000 barrels'], answer: 2, explanation_ko: 'WTI 원유(CL) 1계약은 1,000배럴입니다.', explanation_en: 'One WTI Crude Oil (CL) contract is 1,000 barrels.' },
  { id: 'fb03', difficulty: 1, category: '시장구조', q_ko: '선물 계약의 만기(Expiry)가 뜻하는 것은?', q_en: 'What does the expiry of a futures contract mean?', options_ko: ['거래소가 문을 닫는 날', '정해진 최종 거래일이 지나면 계약이 종료되는 것', '가격이 두 배가 되는 날', '증거금이 면제되는 날'], options_en: ['The day the exchange closes', 'The contract ends after its last trading day', 'The day prices double', 'The day margin is waived'], answer: 1, explanation_ko: '만기 이후 계약은 인수도나 현금결제로 종료됩니다.', explanation_en: 'After expiry the contract ends by delivery or cash settlement.' },
  { id: 'fb04', difficulty: 1, category: '거시지표', q_ko: '미국 CPI(소비자물가지수)를 발표하는 기관은?', q_en: 'Which U.S. agency publishes the CPI?', options_ko: ['연방준비제도(Fed)', '노동통계국(BLS)', '에너지정보청(EIA)', '농무부(USDA)'], options_en: ['Federal Reserve', 'Bureau of Labor Statistics (BLS)', 'Energy Information Administration (EIA)', 'Department of Agriculture (USDA)'], answer: 1, explanation_ko: 'CPI는 노동통계국(BLS)이 매달 발표합니다.', explanation_en: 'CPI is released monthly by the Bureau of Labor Statistics.' },
  { id: 'fb05', difficulty: 2, category: '커브·베이시스', q_ko: '콘탱고(Contango)란?', q_en: 'What is contango?', options_ko: ['먼 달 선물가격이 근월보다 높은 상태', '먼 달이 근월보다 낮은 상태', '현물이 선물보다 항상 높은 상태', '가격이 고정된 상태'], options_en: ['Distant-month futures trade above near-month futures', 'Distant months trade below the near month', 'Spot is always above futures', 'Prices are fixed'], answer: 0, explanation_ko: '콘탱고는 먼 달이 더 비싼 우상향 커브입니다.', explanation_en: 'Contango means later-dated futures are more expensive.' },
  { id: 'fb06', difficulty: 2, category: '수급·지표', q_ko: '미결제약정(Open Interest)의 뜻은?', q_en: 'What does open interest mean?', options_ko: ['시장에 아직 청산되지 않고 남아 있는 계약 수', '하루 동안 체결된 거래량', '거래소 수수료 총액', '창고 재고량'], options_en: ['Contracts still open and not yet closed', 'Trades in a single day', 'Total exchange fees', 'Warehouse inventory'], answer: 0, explanation_ko: '미결제약정은 열려 있는 미청산 계약 수입니다.', explanation_en: 'Open interest counts contracts that remain open.' },
  { id: 'fb07', difficulty: 2, category: '만기·롤오버', q_ko: '롤오버(Rollover)란?', q_en: 'What is a rollover?', options_ko: ['만기 전 근월을 청산하고 차월로 옮기는 것', '계약을 두 배로 늘리는 것', '증거금을 돌려받는 것', '현물을 창고에 넣는 것'], options_en: ['Closing the expiring month and reopening in a later month', 'Doubling the position', 'Getting a margin refund', 'Storing physical goods'], answer: 0, explanation_ko: '선물은 만기가 있어 계속 보유하려면 롤오버가 필요합니다.', explanation_en: 'Futures expire, so staying in a position requires rolling.' },
  { id: 'fb08', difficulty: 3, category: '계약·틱', q_ko: '금 선물 가격이 $2,000일 때 1계약(100온스)의 명목가치는?', q_en: 'At $2,000 gold, what is the notional value of one 100-ounce contract?', options_ko: ['$2,000', '$20,000', '$200,000', '$2,000,000'], options_en: ['$2,000', '$20,000', '$200,000', '$2,000,000'], answer: 2, explanation_ko: '명목가치 = $2,000 × 100온스 = $200,000입니다.', explanation_en: 'Notional = $2,000 × 100 oz = $200,000.' }
];
function caveQuizIconTex() {
  return caveTexCache('quizIcon', function () {
    return caveCanvasTex(128, 128, function (c, w, h) {
      var g = c.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2);
      g.addColorStop(0, 'rgba(255,240,170,0.95)'); g.addColorStop(0.45, 'rgba(255,200,70,0.45)'); g.addColorStop(1, 'rgba(255,180,40,0)');
      c.fillStyle = g; c.fillRect(0, 0, w, h);
      c.font = '900 88px "Noto Sans KR",system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.lineJoin = 'round'; c.lineWidth = 12; c.strokeStyle = 'rgba(40,20,0,0.9)';
      c.strokeText('?', w / 2, h / 2 + 4);
      c.fillStyle = '#fff6c8'; c.fillText('?', w / 2, h / 2 + 4);
    });
  });
}
function caveQuizLoadBank() {
  var qz = CAVE.quiz;
  if (qz.loaded && qz.bank) return Promise.resolve(qz.bank);
  if (qz.loading) return qz.loading;
  function useFallback() {
    qz.bank = { meta: { version: 'fallback', updated_at: caveToday(), count: CAVE_QUIZ_FALLBACK.length }, questions: CAVE_QUIZ_FALLBACK.slice() };
    qz.loaded = true; qz.source = 'fallback'; return qz.bank;
  }
  function validate(j) {
    if (!j || !j.questions || !j.questions.length) return false;
    var out = [], i, q;
    for (i = 0; i < j.questions.length; i++) {
      q = j.questions[i];
      if (!q || !q.id || !q.q_ko || !q.q_en) continue;
      if (!q.options_ko || !q.options_en || q.options_ko.length !== 4 || q.options_en.length !== 4) continue;
      if (!(q.answer >= 0 && q.answer <= 3)) continue;
      out.push(q);
    }
    if (!out.length) return false;
    j.questions = out; j.meta = j.meta || {}; j.meta.count = out.length;
    return true;
  }
  try {
    qz.loading = fetch('cave_quiz_bank.json?v=' + CAVE_VER).then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); }).then(function (j) {
      if (!validate(j)) throw new Error('invalid');
      qz.bank = j; qz.loaded = true; qz.source = 'json'; return j;
    }).catch(function () { return useFallback(); });
  } catch (e0) { return Promise.resolve(useFallback()); }
  return qz.loading;
}
function caveQuizStateLoad() {
  var st = { seenIds: [], correctCount: 0, attemptCount: 0, streak: 0, bestStreak: 0, difficulty: 1, day: '', dailyCorrect: 0, totalReward: 0 };
  try {
    var d = JSON.parse(localStorage.getItem(CAVE_QUIZ_KEY) || '{}');
    if (d && typeof d === 'object') {
      if (Array.isArray(d.seenIds)) st.seenIds = d.seenIds.filter(function (x) { return typeof x === 'string'; }).slice(-400);
      st.correctCount = Math.max(0, Math.floor(+d.correctCount || 0));
      st.attemptCount = Math.max(0, Math.floor(+d.attemptCount || 0));
      st.streak = Math.max(0, Math.floor(+d.streak || 0));
      st.bestStreak = Math.max(0, Math.floor(+d.bestStreak || 0));
      st.difficulty = Math.max(1, Math.min(3, Math.floor(+d.difficulty || 1)));
      st.day = typeof d.day === 'string' ? d.day : '';
      st.dailyCorrect = Math.max(0, Math.floor(+d.dailyCorrect || 0));
      st.totalReward = Math.max(0, Math.floor(+d.totalReward || 0));
    }
  } catch (e) {}
  var today = caveToday();
  if (st.day !== today) { st.day = today; st.dailyCorrect = 0; }
  CAVE.quiz.state = st;
  return st;
}
function caveQuizStateSave() { try { localStorage.setItem(CAVE_QUIZ_KEY, JSON.stringify(CAVE.quiz.state)); } catch (e) {} }
/* 다음 문제 고르기 — 현재 난이도에서 안 본 문제 우선, 없으면 ±1 난이도, 다 풀면 회전 */
function caveQuizPick() {
  var bank = CAVE.quiz.bank, st = CAVE.quiz.state;
  if (!bank || !bank.questions || !st) return null;
  var qs = bank.questions, seen = {}, i, rotated = false;
  for (i = 0; i < st.seenIds.length; i++) seen[st.seenIds[i]] = 1;
  var d = Math.max(1, Math.min(3, st.difficulty || 1));
  function byDiff(dd) { var out = []; for (var k = 0; k < qs.length; k++) if (qs[k].difficulty === dd && !seen[qs[k].id]) out.push(qs[k]); return out; }
  var pool = byDiff(d);
  if (!pool.length) pool = byDiff(d - 1).concat(byDiff(d + 1));
  if (!pool.length) { var all = []; for (i = 0; i < qs.length; i++) if (!seen[qs[i].id]) all.push(qs[i]); pool = all; }
  if (!pool.length) { st.seenIds = []; rotated = true; pool = byDiff(d); if (!pool.length) pool = qs.slice(); }
  var pick = pool[Math.floor(Math.random() * pool.length)];
  if (CAVE.quiz.lastId && pool.length > 1 && pick.id === CAVE.quiz.lastId) pick = pool[(pool.indexOf(pick) + 1) % pool.length];
  CAVE.quiz.lastId = pick.id;
  return { q: pick, rotated: rotated };
}
function caveQuizBadge(d) { return d === 1 ? '🌱 입문 · Easy' : (d === 2 ? '🔥 중급 · Medium' : '💎 심화 · Hard'); }
function caveQuizRender() {
  var cur = CAVE.quiz.cur, st = CAVE.quiz.state, el = CAVE.el;
  if (!cur || !st || !el) return;
  var q = cur.q;
  if (el.quizBadge) el.quizBadge.textContent = caveQuizBadge(q.difficulty || 1);
  if (el.quizCat) el.quizCat.textContent = q.category || '국제상품 상식';
  if (el.quizStreak) el.quizStreak.textContent = '🔥 연속 ' + st.streak + ' · 오늘 +' + st.dailyCorrect + '/' + CAVE_QUIZ_DAILY_CAP;
  if (el.quizQ) el.quizQ.textContent = q.q_ko;
  if (el.quizQEn) el.quizQEn.textContent = q.q_en;
  if (el.quizExp) { el.quizExp.classList.add('hidden'); el.quizExp.innerHTML = ''; }
  if (el.quizReward) { el.quizReward.textContent = ''; el.quizReward.className = ''; }
  if (el.quizClose) el.quizClose.textContent = '다음에도 도전! · Close';
  if (el.quizOpts) {
    var html = '', i;
    for (i = 0; i < 4; i++) {
      html += '<button type="button" class="cq-opt" data-i="' + i + '"><b>' + (i + 1) + '. ' + caveEsc(q.options_ko[i]) + '</b><em>' + caveEsc(q.options_en[i]) + '</em></button>';
    }
    el.quizOpts.innerHTML = html;
  }
  var box = el.quiz; if (box) box.classList.remove('hidden');
}
function caveEsc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
/* ❓ (?v=195) 퀴즈 터치 통과(ghost click) 가드 — 열린 직후 450ms 동안은 어떤 입력도 보기 선택으로 인정하지 않는다 */
var CAVE_QUIZ_ARM_MS = 450;
function caveQuizGuardActive() { return !!(CAVE.quiz.modalOpen && caveWallNow() < (CAVE.quiz.armedAt || 0)); }
function caveQuizArmed() { return !!(CAVE.quiz.modalOpen && caveWallNow() >= (CAVE.quiz.armedAt || 0)); }
function caveQuizGuardRelease() {
  var qz = CAVE.quiz, el = CAVE.el;
  if (qz.armTimer) { try { clearTimeout(qz.armTimer); } catch (e0) {} qz.armTimer = null; }
  if (el && el.quizOpts) {
    try { el.quizOpts.style.pointerEvents = ''; } catch (e1) {}
    try { el.quizOpts.classList.remove('cq-locked'); } catch (e2) {}
  }
}
function caveQuizArmGuard() {
  var qz = CAVE.quiz, el = CAVE.el;
  qz.openedAt = caveWallNow(); qz.armedAt = qz.openedAt + CAVE_QUIZ_ARM_MS;
  qz.pressAt = 0; qz.pressUpAt = 0; qz.pressId = null; qz.blocked = 0; qz.openCount = (qz.openCount || 0) + 1;
  /* ② 보기 영역은 450ms 동안 pointer-events:none — 열자마자 떨어지는 유령 click 이 애초에 닿지 못한다 */
  if (el && el.quizOpts) { try { el.quizOpts.classList.add('cq-locked'); el.quizOpts.style.pointerEvents = 'none'; } catch (e0) {} }
  /* ⑤ 이전 포커스(제단 단추·3D 화면)를 해제 — 열린 직후 Enter/Space 로 눌리는 일 0 */
  try { var ae = document.activeElement; if (ae && ae !== document.body && ae.blur) ae.blur(); } catch (e1) {}
  if (qz.armTimer) { try { clearTimeout(qz.armTimer); } catch (e2) {} qz.armTimer = null; }
  function tick() {
    qz.armTimer = null;
    if (!qz.modalOpen) { caveQuizGuardRelease(); return; }
    var left = qz.armedAt - caveWallNow();
    if (left > 0) { qz.armTimer = setTimeout(tick, left + 30); return; }
    caveQuizGuardRelease();   /* 450ms 경과 — 보기 영역 pointer-events auto 복귀 */
  }
  qz.armTimer = setTimeout(tick, CAVE_QUIZ_ARM_MS + 30);
}
function caveQuizOpen(idx, by) {
  if (!CAVE.open || CAVE.won) return false;
  if (CAVE.quiz.modalOpen) return true;
  caveQuizStateLoad();
  if (!CAVE.quiz.loaded || !CAVE.quiz.bank) {
    caveToast('❓ 상식 문제를 불러오는 중… · Loading quiz', 1200);
    return 'loading';
  }
  var res = caveQuizPick(); if (!res) return false;
  CAVE.quiz.cur = { q: res.q, answered: false, chosen: -1, correct: false, rotated: res.rotated, altarIdx: idx || 0, reward: 0, capped: false };
  CAVE.quiz.modalOpen = true;
  CAVE.quiz.openedBy = by || 'api';
  CAVE.quiz.last = { id: res.q.id, difficulty: res.q.difficulty, at: Math.round(CAVE.elapsed * 100) / 100, answered: false };
  caveQuizRender();
  caveQuizArmGuard();   /* ❓ (?v=195) 열림 시각 기준 450ms 가드 시작 · 보기 영역 잠금 */
  CAVE.actKey = '~'; if (CAVE.el.act) CAVE.el.act.classList.add('hidden');
  if (res.rotated) caveToast('📚 문제은행을 한 바퀴 다 풀었어요 — 처음부터 다시 출제! · Question bank rotated', 2400);
  try { caveGemChime(0x33ccff); } catch (e) {}
  return true;
}
function caveQuizShowResult() {
  var cur = CAVE.quiz.cur, st = CAVE.quiz.state, el = CAVE.el, q = cur && cur.q;
  if (!cur || !q || !el) return;
  var i, btns = el.quizOpts ? el.quizOpts.querySelectorAll('button.cq-opt') : [];
  for (i = 0; i < btns.length; i++) {
    var bi = +btns[i].getAttribute('data-i');
    btns[i].disabled = true;
    if (bi === q.answer) btns[i].classList.add('correct');
    if (bi === cur.chosen && cur.chosen !== q.answer) btns[i].classList.add('wrong');
  }
  if (el.quizExp) {
    el.quizExp.innerHTML = '<div class="cq-exp-k">' + (cur.correct ? '✅ 정답! · Correct' : ('❌ 아쉬워요! 정답은 ' + (q.answer + 1) + '번 · Not quite — answer is #' + (q.answer + 1))) + '</div>' +
      '<div class="cq-exp-ko">' + caveEsc(q.explanation_ko) + '</div>' +
      '<div class="cq-exp-en">' + caveEsc(q.explanation_en) + '</div>';
    el.quizExp.classList.remove('hidden');
  }
  if (el.quizReward) {
    if (cur.correct && cur.reward > 0) { el.quizReward.textContent = '🪙 +' + cur.reward + ' DKD 적립! · 오늘 ' + st.dailyCorrect + '/' + CAVE_QUIZ_DAILY_CAP; el.quizReward.className = 'gain'; }
    else if (cur.correct && cur.capped) { el.quizReward.textContent = '🪙 오늘 퀴즈 보상 ' + CAVE_QUIZ_DAILY_CAP + '/' + CAVE_QUIZ_DAILY_CAP + ' 모두 받았어요 — 내일 다시 +' + CAVE_QUIZ_REWARD + ' DKD'; el.quizReward.className = 'cap'; }
    else { el.quizReward.textContent = '다음 문제에서 다시 도전해요! · Try the next one!'; el.quizReward.className = 'miss'; }
  }
  if (el.quizBadge) el.quizBadge.textContent = caveQuizBadge(st.difficulty);
  if (el.quizStreak) el.quizStreak.textContent = '🔥 연속 ' + st.streak + ' · 오늘 +' + st.dailyCorrect + '/' + CAVE_QUIZ_DAILY_CAP;
  if (el.quizClose) el.quizClose.textContent = '다음에도 도전! · Close';
}
function caveQuizAnswer(choice) {
  var cur = CAVE.quiz.cur; if (!cur || cur.answered) return null;
  var q = cur.q, st = CAVE.quiz.state;
  choice = Math.max(0, Math.min(3, Math.floor(+choice)));
  var ok = choice === q.answer;
  cur.answered = true; cur.chosen = choice; cur.correct = ok;
  st.attemptCount++;
  if (st.seenIds.indexOf(q.id) < 0) st.seenIds.push(q.id);
  var reward = 0, capped = false;
  if (ok) {
    st.correctCount++; st.streak++; if (st.streak > st.bestStreak) st.bestStreak = st.streak;
    if (st.streak >= 2 && st.difficulty < 3) st.difficulty++;
    if (st.dailyCorrect < CAVE_QUIZ_DAILY_CAP) {
      st.dailyCorrect++;
      try { reward = caveReward(CAVE_QUIZ_REWARD, '❓ 해식동굴 상식 제단 · Cave Quiz Altar'); } catch (e) { reward = 0; }
      st.totalReward += reward;
    } else capped = true;
  } else {
    st.streak = 0; if (st.difficulty > 1) st.difficulty--;
  }
  cur.reward = reward; cur.capped = capped;
  CAVE.quiz.last = { id: q.id, difficulty: q.difficulty, chosen: choice, answer: q.answer, ok: ok, reward: reward, capped: capped, difficultyAfter: st.difficulty, streak: st.streak, seenN: st.seenIds.length, at: Math.round(CAVE.elapsed * 100) / 100 };
  caveQuizStateSave();
  try { caveSfxQuiz(ok); } catch (eS) {}
  caveQuizShowResult();
  return { ok: ok, reward: reward, capped: capped, answer: q.answer, state: JSON.parse(JSON.stringify(st)) };
}
function caveQuizClose() {
  if (!CAVE.quiz.modalOpen) return false;
  CAVE.quiz.modalOpen = false; CAVE.quiz.cur = null;
  CAVE.quiz.armedAt = 0; CAVE.quiz.pressAt = 0; CAVE.quiz.pressUpAt = 0; CAVE.quiz.pressId = null;
  caveQuizGuardRelease();
  var el = CAVE.el && CAVE.el.quiz; if (el) el.classList.add('hidden');
  CAVE.actKey = '~';
  return true;
}
/* 제단 배치 계획 — 경로 10/32/56/84% 지점(스위치·상자·수호수정·수정장벽 양끝·몬스터·시작·출구 제외) */
function cavePlanQuiz(S, plan, path) {
  var L = path ? path.length : 0, reserved = {}, out = [], i;
  function mark(r, c) { reserved[r + ',' + c] = 1; }
  mark(plan.start.r, plan.start.c); mark(plan.exit.r, plan.exit.c);
  for (i = 0; i < plan.switches.length; i++) mark(plan.switches[i].r, plan.switches[i].c);
  for (i = 0; i < plan.chests.length; i++) mark(plan.chests[i].r, plan.chests[i].c);
  for (i = 0; i < CAVE.seals.length; i++) { var sl = CAVE.seals[i]; mark(sl.r1, sl.c1); mark(sl.r2, sl.c2); }
  if (CAVE.guardian) mark(CAVE.guardian.r, CAVE.guardian.c);
  for (i = 0; i < CAVE.monsters.length; i++) { if (CAVE.monsters[i]) mark(CAVE.monsters[i].r, CAVE.monsters[i].c); }
  if (L >= 2) mark(path[L - 2].r, path[L - 2].c);
  if (L >= 2) mark(path[1].r, path[1].c);
  var targets = [0.10, 0.32, 0.56, 0.84], used = [];
  for (var ti = 0; ti < targets.length; ti++) {
    var want = targets[ti] * (L - 1), pick = -1, best = 1e9;
    for (i = 1; i < L - 1; i++) {
      var cc = path[i], kk = cc.r + ',' + cc.c;
      if (reserved[kk]) continue;
      var clash = false;
      for (var u = 0; u < used.length; u++) { if (Math.abs(used[u] - i) <= 2) { clash = true; break; } }
      if (clash) continue;
      var sc = Math.abs(i - want);
      if (sc < best) { best = sc; pick = i; }
    }
    if (pick < 0) {
      for (i = 1; i < L - 1; i++) { var c4 = path[i], k4 = c4.r + ',' + c4.c; if (reserved[k4]) continue; pick = i; break; }
    }
    if (pick < 0) continue;
    used.push(pick); reserved[path[pick].r + ',' + path[pick].c] = 1;
    out.push({ idx: pick, r: path[pick].r, c: path[pick].c });
  }
  return out;
}
function caveBuildQuizAltars(plan) {
  var THREE = window.THREE; if (!THREE || !CAVE.scene || !plan) return;
  CAVE.quiz.altars = [];
  var path = CAVE.path || []; if (path.length < 5) return;
  var picks = cavePlanQuiz(CAVE.S, plan, path), i;
  var stoneMat = new THREE.MeshPhongMaterial({ map: caveBasaltTex(), bumpMap: caveBasaltTex(), bumpScale: 0.035, color: caveHexLin(0x9eacc8), shininess: 22, specular: caveHexLin(0x2c3c54) });
  var glyphTex = CAVE.glyphTex || (CAVE.glyphTex = caveGlyphTex());
  var iconTex = caveQuizIconTex();
  for (i = 0; i < picks.length; i++) {
    var p = picks[i], pc = path[p.idx];
    var prev = path[p.idx - 1], next = path[p.idx + 1];
    var dirx = 1, dirz = 0;
    if (prev && next) { dirx = Math.sign(next.c - prev.c); dirz = Math.sign(next.r - prev.r); }
    var nextStep = path[p.idx + 1], prevStep = path[p.idx - 1];
    if (nextStep && prevStep) { dirx = Math.sign(nextStep.c - prevStep.c); dirz = Math.sign(nextStep.r - prevStep.r); }
    else if (nextStep) { dirx = Math.sign(nextStep.c - p.c); dirz = Math.sign(nextStep.r - p.r); }
    else if (prevStep) { dirx = Math.sign(p.c - prevStep.c); dirz = Math.sign(p.r - prevStep.r); }
    if (!dirx && !dirz) dirx = 1;
    /* 4방향 이웃 중 '벽'이면서 진행 방향과 수직에 가장 가까운 쪽으로 비켜 세운다(복도 가운데 통행 방해 0) */
    var cands = [{ dx: 1, dz: 0 }, { dx: -1, dz: 0 }, { dx: 0, dz: 1 }, { dx: 0, dz: -1 }], pick = null, bestSc = -99;
    function isWall(rr, cc) { return rr < 0 || rr >= CAVE_N || cc < 0 || cc >= CAVE_N || (CAVE.S[2 * rr + 1] && CAVE.S[2 * rr + 1][2 * cc + 1] === 1); }
    for (var ci = 0; ci < 4; ci++) {
      var cd = cands[ci], wall = isWall(p.r + cd.dz, p.c + cd.dx);
      var perp = Math.abs(cd.dx * (-dirz) + cd.dz * dirx) + (cd.dx * dirx + cd.dz * dirz === 0 ? 0.4 : 0);
      var sc = (wall ? 10 : 0) + perp;
      if (sc > bestSc) { bestSc = sc; pick = cd; }
    }
    var off = (bestSc >= 10) ? 1.85 : 1.35;
    var ax = caveCellX(p.c) + pick.dx * off, az = caveCellZ(p.r) + pick.dz * off;
    var grp = new THREE.Group(); grp.position.set(ax, 0, az);
    grp.rotation.y = Math.atan2(-pick.dx, -pick.dz);
    /* 현무암 6각 받침대 + 상판 */
    var ped = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.58, 0.92, 6), stoneMat); ped.position.y = 0.46; grp.add(ped);
    var cap = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.44, 0.14, 6), stoneMat); cap.position.y = 0.98; grp.add(cap);
    /* 마법진 링 + 글리프 */
    var ringMat = new THREE.MeshBasicMaterial({ color: caveHexLin(0xffd166), transparent: true, opacity: 0.75, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false });
    var ring = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.56, 28), ringMat); ring.rotation.x = -Math.PI / 2; ring.position.y = 1.07; grp.add(ring);
    var gMat = new THREE.MeshBasicMaterial({ map: glyphTex, color: caveHexLin(0xffe9a0), transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
    var glyph = new THREE.Mesh(new THREE.CircleGeometry(0.36, 20), gMat); glyph.rotation.x = -Math.PI / 2; glyph.position.y = 1.08; grp.add(glyph);
    /* 떠 있는 육각 수정 + ❓ 오브 + 빛기둥 */
    var gem = caveBuildCrystalCluster({ seed: 7100 + i * 31, colors: [0xffd166, 0x67e8f9, 0xc084fc], h: 0.66, r: 0.105, prisms: CAVE.lowFx ? 4 : 5, spread: 0.17, matrix: false, emi: 1.05, core: true, coreH: 0.22, coreStretch: 2.2 });
    gem.position.y = 1.42; grp.add(gem);
    var orb = new THREE.Sprite(new THREE.SpriteMaterial({ map: iconTex, color: 0xffffff, transparent: true, opacity: 0.95, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
    orb.scale.set(0.95, 0.95, 1); orb.position.y = 2.42; orb.raycast = function () {}; grp.add(orb);
    var halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: CAVE.haloTex, color: caveHexLin(0xffd166), transparent: true, opacity: 0.42, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
    halo.scale.set(2.0, 2.0, 1); halo.position.y = 2.1; grp.add(halo);
    var beamMat = new THREE.MeshBasicMaterial({ map: CAVE.beamTex, color: caveHexLin(0xffe08a), transparent: true, opacity: 0.10, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false });
    var beam = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.44, 3.0, 10, 1, true), beamMat); beam.position.y = 2.5; grp.add(beam);
    CAVE.scene.add(grp);
    var emit = { x: ax, y: 1.8, z: az, color: 0xffd166, strength: 0.55 };
    CAVE.lights.push(emit);
    CAVE.quiz.altars.push({ i: i, r: p.r, c: p.c, x: ax, z: az, idx: p.idx, grp: grp, gem: gem, orb: orb, halo: halo, ring: ring, ringMat: ringMat, gMat: gMat, beam: beam, beamMat: beamMat, emit: emit, phase: i * 1.3 });
  }
}
function caveQuizAltarTick(t) {
  var al = CAVE.quiz.altars; if (!al || !al.length) return;
  for (var i = 0; i < al.length; i++) {
    var a = al[i];
    if (a.gem) { a.gem.rotation.y = t * 0.9 + a.phase; a.gem.position.y = 1.42 + Math.sin(t * 1.8 + a.phase) * 0.07; }
    if (a.orb) { var os = 0.92 + 0.10 * Math.sin(t * 2.6 + a.phase); a.orb.scale.set(os, os, 1); a.orb.position.y = 2.42 + Math.sin(t * 1.5 + a.phase) * 0.08; a.orb.material.opacity = 0.82 + 0.16 * Math.sin(t * 3.1 + a.phase); }
    if (a.halo) { var hs = 1.9 + 0.25 * Math.sin(t * 2.2 + a.phase); a.halo.scale.set(hs, hs, 1); }
    if (a.ring) { a.ring.rotation.z = t * 0.6 + a.phase; a.ringMat.opacity = 0.55 + 0.25 * Math.sin(t * 2.4 + a.phase); }
    if (a.beamMat) a.beamMat.opacity = 0.08 + 0.03 * Math.sin(t * 1.9 + a.phase);
  }
}

/* ══════════════════════════════════════════════════════════════════════════
   충돌 · 이동
   ══════════════════════════════════════════════════════════════════════════ */
function caveSolidCell(gx, gz) {
  if (gx < 0 || gz < 0 || gx > 2 * CAVE_N || gz > 2 * CAVE_N) return true;
  return CAVE.S[gz][gx] === 1;
}
function caveHitAt(px, pz) {
  var N = CAVE_N, P = CAVE_P, U = CAVE_U, r = CAVE_R, S = CAVE.S;
  var cgx = Math.floor(px / U + N + 0.5), cgz = Math.floor(pz / U + N + 0.5), gx, gz;
  for (gz = cgz - 1; gz <= cgz + 1; gz++) for (gx = cgx - 1; gx <= cgx + 1; gx++) {
    if (!caveSolidCell(gx, gz)) continue;
    var cx = caveGxX(gx), cz = caveGzZ(gz);
    var hx = (gx % 2 === 0) ? CAVE_T / 2 : P / 2;
    var hz = (gz % 2 === 0) ? CAVE_T / 2 : P / 2;
    var dx = Math.abs(px - cx) - hx, dz = Math.abs(pz - cz) - hz;
    if (dx < 0) dx = 0; if (dz < 0) dz = 0;
    if (dx * dx + dz * dz < r * r) return true;
  }
  return false;
}
function caveMove(dx, dz) {
  var p = CAVE.player, moved = 0;
  if (dx) { if (!caveHitAt(p.x + dx, p.z) && !caveCrystalBlock(p.x + dx, p.z)) { p.x += dx; moved += Math.abs(dx); } }
  if (dz) { if (!caveHitAt(p.x, p.z + dz) && !caveCrystalBlock(p.x, p.z + dz)) { p.z += dz; moved += Math.abs(dz); } }
  if (moved > 0) {
    CAVE.walked += moved; CAVE.bob += moved * 2.4;
    var ns = Math.floor(CAVE.walked / CAVE_STRIDE);
    if (ns !== CAVE.steps) { CAVE.steps = ns; caveHudPaint(); }
    var cc = caveCellOf(p.x, p.z);
    if (cc) {
      var k = cc.r + ',' + cc.c;
      if (!CAVE.visited[k]) { CAVE.visited[k] = 1; CAVE.visitedN++; CAVE.miniDirty = true; }
    }
  }
  return moved;
}

/* ══════════════════════════════════════════════════════════════════════════
   상태 → 3D 비주얼
   ══════════════════════════════════════════════════════════════════════════ */
function cavePaintObjects() {
  if (!CAVE.built) return;
  var i;
  for (i = 0; i < CAVE.switches.length; i++) {
    var s = CAVE.switches[i], on = !!s.on;
    caveLin(s.ringMat.color, on ? 0xffd76a : 0x2c6b82);
    caveLin(s.glyphMat.color, on ? 0xfff3c4 : 0x4d8ea6);
    s.glyphMat.opacity = on ? 1 : 0.8;
    s.beam.visible = on; s.halo.visible = on;
    if (s.glowP) { s.glowP.visible = on; if (s.glowMat) s.glowMat.opacity = on ? 0.42 : 0; }
    s.emit.color = on ? 0xffd76a : 0x2aa0c4; s.emit.strength = on ? 1.05 : 0.5;
  }
  for (i = 0; i < CAVE.chests.length; i++) {
    var ch = CAVE.chests[i], o = !!ch.on;
    ch.pillar.visible = !o;
    ch.gem.visible = o;
    ch.lidG.rotation.x = o ? -1.9 : 0;
    caveLin(ch.halo.material.color, o ? 0x7ef0ff : 0xffd166);
    ch.halo.material.opacity = o ? 0.75 : 0.60;
    ch.halo.scale.set(o ? 1.65 : 1.9, o ? 1.65 : 1.9, 1);
    ch.halo.position.y = o ? 1.45 : 1.75;
    ch.emit.color = o ? 0x5fe2ff : 0xffc84a; ch.emit.strength = o ? 0.5 : 0.55;
  }
  /* 💠 (?v=188) 수정 장벽 · 거대 수호 수정 — 부서진 것은 숨기고 빛을 거둔다 */
  for (i = 0; i < CAVE.seals.length; i++) {
    var sl = CAVE.seals[i];
    if (sl.grp) sl.grp.visible = !sl.broken;
    if (sl.emit) sl.emit.strength = sl.broken ? 0 : 0.5;
  }
  if (CAVE.guardian) {
    if (CAVE.guardian.grp) CAVE.guardian.grp.visible = !CAVE.guardian.broken;
    if (CAVE.guardian.emit) CAVE.guardian.emit.strength = CAVE.guardian.broken ? 0 : 0.6;
  }
  /* 출구 문 */
  var open = !!CAVE.doorOpen;
  if (CAVE.exitBeam) CAVE.exitBeam.material.opacity = open ? 0.10 : 0.0;
  if (CAVE.exitHalo) CAVE.exitHalo.material.opacity = open ? 0.50 : 0.0;
  if (CAVE.portalMat) { caveLin(CAVE.portalMat.color, open ? 0xffffff : 0x3b4c62); CAVE.portalMat.opacity = open ? 0.70 : 0.18; }
  for (i = 0; i < CAVE.bars.length; i++) { CAVE.bars[i].visible = !open; CAVE.bars[i].scale.x = 1; }
  if (CAVE.exitEmit) { CAVE.exitEmit.color = open ? 0xffe08a : 0x997a3c; CAVE.exitEmit.strength = open ? 1.0 : 0.7; }
  if (CAVE.startRing) CAVE.startRing.material.opacity = 0.8;
}

/* ══════════════════════════════════════════════════════════════════════════
   문맥 단추(가까운 위치에서만) · 행동
   ══════════════════════════════════════════════════════════════════════════ */
function caveFindNear() {
  var p = CAVE.player, best = null, bs = 1e9, i, d, k;
  function race(score, cand) { if (score < bs) { bs = score; best = cand; } }
  for (i = 0; i < CAVE.switches.length; i++) {
    var s = CAVE.switches[i]; if (s.on) continue;
    d = Math.hypot(p.x - s.x, p.z - s.z);
    if (d < CAVE_NEAR) race(d / CAVE_NEAR, { kind: 'switch', idx: i, key: 'sw' + i, label: '🔘 스위치 켜기 · Switch', off: false });
  }
  for (i = 0; i < CAVE.chests.length; i++) {
    var c = CAVE.chests[i]; if (c.on) continue;
    d = Math.hypot(p.x - c.x, p.z - c.z);
    if (d < CAVE_NEAR) race(d / CAVE_NEAR, { kind: 'chest', idx: i, key: 'ch' + i, label: '💎 상자 열기 · Open', off: false });
  }
  d = Math.hypot(p.x - CAVE.exitPos.x, p.z - CAVE.exitPos.z);
  if (d < CAVE_NEAR + 0.4) {
    k = CAVE.doorOpen ? 'exit-open' : ('exit-lock-' + CAVE.switchesOn);
    race(d / (CAVE_NEAR + 0.4), { kind: 'exit', idx: 0, key: k, label: CAVE.doorOpen ? '🚪 황금 문 통과 · Enter' : ('🔒 황금 문 · 스위치 ' + CAVE.switchesOn + '/3'), off: !CAVE.doorOpen });
  }
  /* 💠 ⚔️ (?v=190) 수정 장벽 · 거대 수호 수정 — 3.5m 안이면 「⚔️ 베기 · Slash」 */
  for (i = 0; i < CAVE.seals.length; i++) {
    var sl = CAVE.seals[i]; if (sl.broken) continue;
    d = Math.hypot(p.x - sl.x, p.z - sl.z);
    if (d < CAVE_CRY_RANGE) race(d / CAVE_CRY_RANGE, { kind: 'seal', idx: i, key: 'seal' + i, label: '⚔️ 베기 · Slash', off: false });
  }
  if (CAVE.guardian && !CAVE.guardian.broken) {
    d = Math.hypot(p.x - CAVE.guardian.x, p.z - CAVE.guardian.z);
    if (d < CAVE_CRY_RANGE) race(d / CAVE_CRY_RANGE, { kind: 'guardian', idx: 0, key: 'guardian', label: '⚔️ 베기 · Slash', off: false });
  }
  /* ❓ (?v=191) 상식 제단 — 가까우면 「❓ 상식 제단 · Quiz Altar」 */
  for (i = 0; i < CAVE.quiz.altars.length; i++) {
    var qa = CAVE.quiz.altars[i];
    d = Math.hypot(p.x - qa.x, p.z - qa.z);
    if (d < CAVE_NEAR + 0.4) race(d / (CAVE_NEAR + 0.4), { kind: 'quiz', idx: i, key: 'quiz' + i, label: '❓ 상식 제단 · Quiz Altar', off: false });
  }
  /* 👾 (?v=190) 몬스터 — 5.8m 안이면 「⚔️ 공격 · Attack」 (거리 비율로 가장 적절한 하나) */
  for (i = 0; i < CAVE.monsters.length; i++) {
    var mm = CAVE.monsters[i]; if (mm.dead) continue;
    d = Math.hypot(p.x - mm.x, p.z - mm.z);
    if (d < CAVE_MON_RANGE) race(d / CAVE_MON_RANGE, { kind: 'monster', idx: i, key: 'mon' + i, label: mm.boss ? '⚔️ 보스 공격 · Attack Boss' : '⚔️ 공격 · Attack', off: false });
  }
  return best;
}
function caveNearChanged(nr) {
  var el = CAVE.el.act; if (!el) return;
  var key = nr ? nr.key : '';
  if (key === CAVE.actKey) return;
  CAVE.actKey = key;
  if (!nr) { el.classList.add('hidden'); return; }
  el.classList.remove('hidden');
  el.setAttribute('data-kind', nr.kind);
  el.setAttribute('data-key', nr.key);
  el.classList.toggle('off', !!nr.off);
  el.textContent = nr.label;
}
function caveSwitchOn(idx) {
  var s = CAVE.switches[idx]; if (!s || s.on) return false;
  s.on = true; CAVE.switchesOn++;
  CAVE.lightsDirty = true;
  cavePaintObjects(); caveHudPaint(); CAVE.miniDirty = true;
  if (CAVE.switchesOn >= 3 && !CAVE.doorOpen) {
    CAVE.doorOpen = true; CAVE.doorT = 0;
    caveToast('✨ 스위치 3/3 — 황금 문이 열렸어요! 이제 황금 출구로! · Golden gate open', 3600);
    caveHudPaint();
  } else {
    caveToast('🔘 고대 물개 스위치 ' + CAVE.switchesOn + '/3 켜짐 · Ancient seal ' + CAVE.switchesOn + '/3', 2400);
  }
  return true;
}
function caveChestOpen(idx) {
  var c = CAVE.chests[idx]; if (!c || c.on) return false;
  c.on = true; CAVE.chestsOpened++;
  CAVE.lightsDirty = true;
  caveSaveLoad();
  if (!CAVE_SAVE.chest[idx]) {
    CAVE_SAVE.chest[idx] = true; caveSaveWrite();
    caveReward(10, '💎 해식동굴 보물상자 · Sea-Cave Treasure');
    caveToast('💎 보물상자 +10 DKD · 오늘 ' + caveChestClaimedN() + '/3 · Treasure +10 DKD', 3200);
  } else {
    caveToast('💎 오늘 몫은 이미 받은 보물상자예요 — DKD는 내일 다시 (+0 DKD)', 3000);
  }
  cavePaintObjects(); caveHudPaint(); CAVE.miniDirty = true;
  return true;
}
function caveContextAct() {
  if (!CAVE.open || CAVE.won || CAVE.quiz.modalOpen) return false;
  var nr = caveFindNear();
  if (!nr) return false;
  if (nr.kind === 'switch') return caveSwitchOn(nr.idx);
  if (nr.kind === 'chest') return caveChestOpen(nr.idx);
  if (nr.kind === 'seal') return caveCrystalSlash('seal', nr.idx);
  if (nr.kind === 'guardian') return caveCrystalSlash('guardian', 0);
  if (nr.kind === 'monster') return caveMonsterAttack(nr.idx);
  if (nr.kind === 'quiz') return caveQuizOpen(nr.idx, 'act');
  if (nr.kind === 'exit') {
    if (!CAVE.doorOpen) {
      caveToast('🔒 황금 문이 잠겨 있어요 — 고대 물개 스위치를 3개 모두 켜세요 (' + CAVE.switchesOn + '/3)', 2800);
      return false;
    }
    caveWin();
    return true;
  }
  return false;
}

/* ══════════════════════════════════════════════════════════════════════════
   탈출 성공 — 무지개 프리즘 축하 · +30 DKD(1일 1회) · clears/bestSteps · 퀘스트 연동
   ══════════════════════════════════════════════════════════════════════════ */
function caveConfettiBuild() {
  var el = CAVE.el.confetti; if (!el) return;
  el.innerHTML = '';
  if (CAVE.lowFx) return;
  var cols = ['#ff4d6d', '#ff9f1c', '#ffe066', '#7cf5a4', '#3ae3ff', '#6d8bff', '#c77dff', '#ff7ce5', '#ffd166'];
  var html = '', i;
  for (i = 0; i < 34; i++) {
    var l = (i * 37) % 100, dl = (i % 9) * 0.12, dur = 2.2 + (i % 5) * 0.45, c = cols[i % cols.length];
    var w = 6 + (i % 4) * 3, h = 9 + (i % 3) * 4, r = (i * 53) % 360;
    html += '<i style="left:' + l + '%;background:' + c + ';width:' + w + 'px;height:' + h + 'px;animation-delay:' + dl.toFixed(2) + 's;animation-duration:' + dur.toFixed(2) + 's;--rot:' + r + 'deg"></i>';
  }
  el.innerHTML = html;
}
function caveWin() {
  if (CAVE.won) return false;
  CAVE.won = true;
  CAVE.stick.x = 0; CAVE.stick.y = 0; CAVE.stick.on = false; CAVE.keys = {};
  caveSaveLoad();
  var first = !CAVE_SAVE.exit, reward = 0;
  if (first) { CAVE_SAVE.exit = true; reward = caveReward(30, '🕳️ 해식동굴 탈출 보상 · Sea-Cave Escape'); }
  CAVE_SAVE.clears = Math.max(0, CAVE_SAVE.clears) + 1;
  var newBest = false;
  if (!CAVE_SAVE.bestSteps || CAVE.steps < CAVE_SAVE.bestSteps) { CAVE_SAVE.bestSteps = CAVE.steps; newBest = true; }
  caveSaveWrite();
  try { caveQuest('dokdo'); } catch (e) {}
  var st = CAVE.el.winStats, rw = CAVE.el.winReward;
  if (st) {
    st.innerHTML =
      '<span class="cw-pill"><b>🚶</b> ' + CAVE.steps + '걸음 <em>steps</em></span>' +
      '<span class="cw-pill"><b>🔘</b> 스위치 3/3 <em>seals</em></span>' +
      '<span class="cw-pill"><b>💎</b> 보물상자 ' + CAVE.chestsOpened + '/3 <em>chests</em></span>' +
      '<span class="cw-pill"><b>👾</b> 몬스터 ' + caveMosDeadN() + '/4 <em>monsters</em></span>';
  }
  if (rw) {
    rw.innerHTML =
      '<div class="cw-reward-main">' + (reward ? ('🌈 +' + reward + ' DKD · 이번 탈출 보상') : '🌈 탈출 보상은 오늘 이미 받았어요 (내일 다시 +30 DKD)') + '</div>' +
      '<div class="cw-reward-sub">🏆 클리어 ' + CAVE_SAVE.clears + '회 · 최고 기록 ' + CAVE_SAVE.bestSteps + '걸음' + (newBest ? ' · ✨ 신기록!' : '') + ' · 오늘 보물상자 ' + caveChestClaimedN() + '/3</div>';
  }
  if (CAVE.el.win) CAVE.el.win.classList.remove('hidden');
  caveConfettiBuild();
  if (reward) caveToast('🎉 해식동굴 탈출 성공! +' + reward + ' DKD · 🚶 ' + CAVE.steps + '걸음', 4200);
  else caveToast('🎉 해식동굴 탈출 성공! 🚶 ' + CAVE.steps + '걸음 · 오늘 탈출 보상은 이미 수령', 3600);
  return true;
}

/* ══════════════════════════════════════════════════════════════════════════
   라운드 리셋 · HUD · 미니맵
   ══════════════════════════════════════════════════════════════════════════ */
function caveRunReset() {
  var i, N = CAVE_N;
  for (i = 0; i < CAVE.switches.length; i++) CAVE.switches[i].on = false;
  for (i = 0; i < CAVE.chests.length; i++) { CAVE.chests[i].on = false; CAVE.chests[i].lidT = 0; }
  CAVE.switchesOn = 0; CAVE.chestsOpened = 0; CAVE.doorOpen = false; CAVE.doorT = 0; CAVE.won = false;
  CAVE.steps = 0; CAVE.walked = 0; CAVE.bob = 0;
  CAVE.visited = {}; CAVE.visitedN = 0; CAVE.miniDirty = true;
  var p = CAVE.player;
  p.x = caveCellX(CAVE.start.c); p.z = caveCellZ(CAVE.start.r);
  var nb = caveCellNeighbors(CAVE.S, CAVE.start.r, CAVE.start.c);
  var dir = nb.length ? nb[0] : { dx: 0, dz: 1 };
  p.yaw = Math.atan2(dir.dx, dir.dz); p.pitch = 0.03;
  CAVE.visited[CAVE.start.r + ',' + CAVE.start.c] = 1; CAVE.visitedN = 1;
  CAVE.stick.x = 0; CAVE.stick.y = 0; CAVE.stick.on = false; CAVE.keys = {}; CAVE.drag = null;
  CAVE.near = null; CAVE.actKey = '';
  if (CAVE.el.win) CAVE.el.win.classList.add('hidden');
  if (CAVE.el.act) CAVE.el.act.classList.add('hidden');
  try { caveQuizClose(); } catch (eQc2) {}
  try { caveBossHudPaint(null); caveAggroPaint(0, false); } catch (eAg2) {}
  if (CAVE.el.stickKnob) CAVE.el.stickKnob.style.transform = 'translate(-50%,-50%)';
  caveCrystalReset();
  try { caveMonsterReset(); } catch (eMr) {}
  cavePaintObjects();
  caveHudPaint(true);
  /* 👁 ⚔️ (?v=189) 다시 도전 — 검기 정리 · 빌려온 아바타를 시작 칸으로 */
  try { cavePurgeFx('run-reset'); } catch (ePr) {}
  if (CAVE.av) {
    CAVE.avPrevX = CAVE.player.x; CAVE.avPrevZ = CAVE.player.z; CAVE.avSpeed = 0; CAVE.walk = 0;
    if (CAVE.av.grp) { CAVE.av.grp.position.set(CAVE.player.x, 0, CAVE.player.z); CAVE.av.grp.rotation.set(0, CAVE.player.yaw, 0); }
  }
}
function caveHudPaint(force) {
  var el = CAVE.el;
  var slN = 0, si;
  for (si = 0; si < CAVE.seals.length; si++) if (CAVE.seals[si].broken) slN++;
  if (CAVE.guardian && CAVE.guardian.broken) slN++;
  var mosN = caveMosDeadN();
  var key = CAVE.switchesOn + '|' + CAVE.chestsOpened + '|' + CAVE.steps + '|' + (CAVE.doorOpen ? 1 : 0) + '|' + slN + '|' + mosN;
  if (!force && key === CAVE.statsKey) return;
  CAVE.statsKey = key;
  if (el.swN) el.swN.textContent = '🔘 ' + CAVE.switchesOn + '/3';
  if (el.chN) el.chN.textContent = '💎 ' + CAVE.chestsOpened + '/3';
  if (el.slN) el.slN.textContent = '💠 ' + slN + '/' + CAVE.sealCount;
  if (el.mosN) el.mosN.textContent = '👾 ' + mosN + '/4';
  if (el.stN) el.stN.textContent = '🚶 ' + CAVE.steps;
  if (el.flash) el.flash.textContent = CAVE_FLASH_LABEL[CAVE.flash] + '';
  if (el.title) el.title.textContent = '🕳️ 독도 해식동굴 미궁 · Dokdo Sea-Cave Maze';
}
/* 👾 (?v=190) 플레이어 체력 바 — 전투 중(또는 체력이 줄었을 때)에만 표시 */
function caveHpPaint(force) {
  var elw = CAVE.el.hp, fill = CAVE.el.hpFill, lab = CAVE.el.hpLabel;
  if (!elw) return;
  var hp = Math.max(0, Math.min(100, Math.round(CAVE.playerHp)));
  if (force || hp !== CAVE.hpShown) {
    CAVE.hpShown = hp;
    if (fill) {
      fill.style.width = hp + '%';
      fill.style.background = hp > 50 ? 'linear-gradient(90deg,#ff5d7a,#ff8fa8)' : (hp > 25 ? 'linear-gradient(90deg,#ff9f1c,#ffd166)' : 'linear-gradient(90deg,#ff3b3b,#ff6b6b)');
    }
    if (lab) lab.textContent = '❤️ ' + hp + ' / 100';
  }
  var show = !!CAVE.combatOn || hp < 100;
  if (show === CAVE.hpShownOn && !force) return;
  CAVE.hpShownOn = show;
  elw.classList.toggle('hidden', !show);
}
function caveMiniDraw() {
  var cv = CAVE.el.mini, c = CAVE.miniCtx;
  if (!cv || !c || !CAVE.S) return;
  var W = cv.width, H = cv.height, N = CAVE_N, S = CAVE.S;
  var pad = 12, span = W - pad * 2, pitch = span / (2 * N + 1), i, r, cc, gx, gz;
  c.clearRect(0, 0, W, H);
  /* 내가 지나간 길 — 방문한 칸 바닥 + 그 칸을 둘러싼 벽선만 (안개 걷힘) */
  for (var key in CAVE.visited) {
    if (!CAVE.visited.hasOwnProperty(key)) continue;
    var pr = key.split(','), vr = +pr[0], vc = +pr[1];
    gx = 2 * vc + 1; gz = 2 * vr + 1;
    c.fillStyle = 'rgba(62,214,255,0.26)';
    c.fillRect(pad + gx * pitch, pad + gz * pitch, pitch, pitch);
    /* 4방향 벽선 */
    c.strokeStyle = 'rgba(255,216,122,0.95)'; c.lineWidth = 2;
    var x0 = pad + gx * pitch, y0 = pad + gz * pitch, x1 = x0 + pitch, y1 = y0 + pitch;
    if (S[gz][gx - 1] === 1) { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0, y1); c.stroke(); }
    if (S[gz][gx + 1] === 1) { c.beginPath(); c.moveTo(x1, y0); c.lineTo(x1, y1); c.stroke(); }
    if (S[gz - 1][gx] === 1) { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y0); c.stroke(); }
    if (S[gz + 1][gx] === 1) { c.beginPath(); c.moveTo(x0, y1); c.lineTo(x1, y1); c.stroke(); }
  }
  /* 시작점 */
  c.fillStyle = '#7cf5a4';
  c.beginPath(); c.arc(pad + (2 * CAVE.start.c + 1 + 0.5) * pitch, pad + (2 * CAVE.start.r + 1 + 0.5) * pitch, pitch * 0.62, 0, 6.29); c.fill();
  /* 켠 스위치 · 연 상자만 표시 */
  for (i = 0; i < CAVE.switches.length; i++) if (CAVE.switches[i].on) {
    c.fillStyle = '#ffd76a';
    c.beginPath(); c.arc(pad + (2 * CAVE.switches[i].c + 1.5) * pitch, pad + (2 * CAVE.switches[i].r + 1.5) * pitch, pitch * 0.82, 0, 6.29); c.fill();
  }
  for (i = 0; i < CAVE.chests.length; i++) if (CAVE.chests[i].on) {
    c.fillStyle = '#67e8f9';
    var mx = pad + (2 * CAVE.chests[i].c + 1.5) * pitch, my = pad + (2 * CAVE.chests[i].r + 1.5) * pitch, d = pitch * 0.9;
    c.beginPath(); c.moveTo(mx, my - d); c.lineTo(mx + d, my); c.lineTo(mx, my + d); c.lineTo(mx - d, my); c.closePath(); c.fill();
  }
  /* 황금 출구 — 문이 열렸거나 출구 칸을 찾았을 때 */
  if (CAVE.doorOpen || CAVE.visited[CAVE.exit.r + ',' + CAVE.exit.c]) {
    c.fillStyle = CAVE.doorOpen ? '#ffe066' : 'rgba(255,224,102,0.7)';
    c.beginPath(); c.arc(pad + (2 * CAVE.exit.c + 1.5) * pitch, pad + (2 * CAVE.exit.r + 1.5) * pitch, pitch * 1.0, 0, 6.29); c.fill();
  }
  /* 👾 (?v=190) 몬스터 — 방문한 칸에 보이면 빨간 점(보스는 큰 주황 점) */
  for (i = 0; i < CAVE.monsters.length; i++) {
    var mm = CAVE.monsters[i];
    if (!mm || mm.dead) continue;
    if (!CAVE.visited[mm.r + ',' + mm.c]) continue;
    c.fillStyle = mm.boss ? '#ff8a3d' : '#ff4d6d';
    c.beginPath(); c.arc(pad + (2 * mm.c + 1.5) * pitch, pad + (2 * mm.r + 1.5) * pitch, pitch * (mm.boss ? 1.05 : 0.72), 0, 6.29); c.fill();
  }
  /* ❓ (?v=191) 상식 제단 — 방문한 칸에 보이면 황금 점 */
  for (i = 0; i < CAVE.quiz.altars.length; i++) {
    var qa = CAVE.quiz.altars[i];
    if (!CAVE.visited[qa.r + ',' + qa.c]) continue;
    c.fillStyle = '#ffd166'; c.strokeStyle = 'rgba(40,20,0,0.85)'; c.lineWidth = 1.6;
    c.beginPath(); c.arc(pad + (2 * qa.c + 1.5) * pitch, pad + (2 * qa.r + 1.5) * pitch, pitch * 0.88, 0, 6.29); c.fill(); c.stroke();
  }
  /* 플레이어 화살표 */
  var p = CAVE.player;
  var gpx = p.x / CAVE_U + N, gpz = p.z / CAVE_U + N;
  var sx = pad + (gpx + 0.5) * pitch, sy = pad + (gpz + 0.5) * pitch;
  var fx = Math.sin(p.yaw), fz = Math.cos(p.yaw);
  c.fillStyle = '#ffffff';
  c.beginPath(); c.arc(sx, sy, pitch * 0.72, 0, 6.29); c.fill();
  c.strokeStyle = '#2aa0c4'; c.lineWidth = 2.4;
  c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + fx * pitch * 2.2, sy + fz * pitch * 2.2); c.stroke();
  c.fillStyle = '#ffffff';
  c.beginPath(); c.arc(sx + fx * pitch * 2.2, sy + fz * pitch * 2.2, pitch * 0.42, 0, 6.29); c.fill();
}

/* ══════════════════════════════════════════════════════════════════════════
   프레임 (본관 animate 가 대신 호출) — 열려 있을 때만 구동
   ══════════════════════════════════════════════════════════════════════════ */
function caveMazeFrame(dt) {
  if (!CAVE.open) return false;
  /* 🎬 (?v=200) 장면 분리 실측 — 동굴이 화면을 맡는 동안 본관 animate 는 여기서 조기 반환(본관 렌더·틱 0) */
  try { CAVE.iso.mainSkipFrames++; } catch (eIsoS) {}
  try { caveFxWallCheck(); } catch (eWc) {}   /* ⚔️ (?v=189) 벽시계 만료 — 프레임이 멈춰도 검기·파편이 남지 않는다 */
  if (document.hidden) return true;
  if (!CAVE.built || !CAVE.renderer) return true;
  dt = Math.min(dt || 0.016, 0.05);
  CAVE.elapsed += dt; CAVE.frames++;
  caveUpdate(dt);
  try { CAVE.renderer.render(CAVE.scene, CAVE.camera); } catch (e) {}
  try { var rio = CAVE.renderer.info.render; CAVE.iso.last = { calls: rio.calls, tris: rio.triangles, frame: CAVE.frames }; } catch (eIsoR) {}
  return true;
}
function caveUpdate(dt) {
  var p = CAVE.player, st = CAVE.stick, k = CAVE.keys, i;
  /* ── 입력 → 이동/회전 ── */
  if (!CAVE.won && !CAVE.quiz.modalOpen) {
    var fwd = (st.y || 0) + ((k.w || k.arrowup) ? 1 : 0) - ((k.s || k.arrowdown) ? 1 : 0);
    var turn = (st.x || 0) + ((k.d || k.arrowright) ? 1 : 0) - ((k.a || k.arrowleft) ? 1 : 0);
    if (fwd > 1) fwd = 1; if (fwd < -1) fwd = -1;
    if (turn > 1) turn = 1; if (turn < -1) turn = -1;
    if (turn) p.yaw -= turn * CAVE_TURN * dt;
    if (Math.abs(fwd) > 0.02) {
      var sp = CAVE_SPEED * (fwd < 0 ? 0.72 : 1) * fwd;
      caveMove(Math.sin(p.yaw) * sp * dt, Math.cos(p.yaw) * sp * dt);
    }
  }
  /* ── 카메라 — 1인칭(기본) ↔ 3인칭 추격(👁 단추 · ?v=189) ── */
  if (CAVE.view === 1) {
    caveUpdateThirdPerson(dt);
  } else {
    if (CAVE.av && CAVE.av.grp) CAVE.av.grp.visible = false;
    var bobY = Math.sin(CAVE.bob) * 0.032;
    CAVE.camera.position.set(p.x, CAVE_EYE + bobY, p.z);
    CAVE.camera.rotation.y = p.yaw + Math.PI;
    CAVE.camera.rotation.x = p.pitch;
    CAVE.camera.rotation.z = 0;
    CAVE.camClamped = false;
  }
  /* ⚔️ (?v=188) 신화 성검 일격 · 👾 (?v=191) 몬스터 포효·피격 — 가벼운 화면 진동 */
  if (CAVE.shakeT > 0) {
    CAVE.shakeT = Math.max(0, CAVE.shakeT - dt);
    var shk = CAVE.shakeAmp * (CAVE.shakeT / Math.max(0.06, CAVE.shakeDur || 0.12));
    CAVE.camera.position.x += Math.sin(CAVE.elapsed * 93) * shk;
    CAVE.camera.position.y += Math.cos(CAVE.elapsed * 79) * shk * 0.7;
  }
  /* 💠 ⚔️ (?v=188) 수정 장벽 · 거대 수호 수정 — 검기 FX · 파편 · 숨쉬기 */
  caveSlashTick(dt);
  /* 👆 (?v=189) 보석 터치 반짝임 파티클 */
  caveSparkleTick(dt);
  /* 👾 ⚔️ (?v=190) 몬스터 전투 틱 · 피해 숫자/고리 FX */
  caveMonsterTick(dt);
  caveCombatFxTick(dt);
  /* 🔊 (?v=191) 절차 음향 — 근접 긴장 심장박동·물방울 · ❓ 상식 제단 연출 */
  try { caveSfxTick(dt); } catch (eSt) {}
  try { caveQuizAltarTick(CAVE.elapsed); } catch (eQt) {}
  /* ── 손전등(횃불) ── */
  var fl = 1 + 0.045 * Math.sin(CAVE.elapsed * 17.3) + 0.03 * Math.sin(CAVE.elapsed * 7.1 + 1.3);
  var spot = CAVE.spot;
  if (spot) {
    if (CAVE.flash === 2) { spot.intensity = 0; }
    else if (CAVE.flash === 1) { spot.intensity = 1.5 * fl; spot.angle = 0.78; spot.distance = 48; }
    else { spot.intensity = 0.95 * fl; spot.angle = 0.68; spot.distance = 40; }
    if (CAVE.cone) { CAVE.cone.visible = CAVE.flash !== 2 && !CAVE.lowFx; CAVE.cone.material.opacity = CAVE.flash === 1 ? 0.135 * fl : 0.085 * fl; }
  }
  /* 👁 (?v=189) 3인칭 — 손전등을 카메라(내 뒤)가 아니라 내 몸 앞에서 앞쪽으로 비춘다(가까이 있는 내 등을 태워 하얗게 날리지 않게) */
  var chh = CAVE.coneH || 5.4;
  if (CAVE.view === 1) {
    if (spot) { spot.position.set(0.08, -0.06, -3.35); spot.target.position.set(0, -0.22, -8.2); }
    if (CAVE.cone) CAVE.cone.position.set(0.04, -0.09, -(chh / 2 + 3.4));
  } else {
    if (spot) { spot.position.set(0.14, -0.10, 0.05); spot.target.position.set(0, -0.30, -1); }
    if (CAVE.cone) CAVE.cone.position.set(0, -0.10, -(chh / 2 + 0.04));
  }
  /* ── 황금 문 개방 애니메이션 ── */
  if (CAVE.doorOpen && CAVE.doorT < 1) {
    CAVE.doorT = Math.min(1, CAVE.doorT + dt * 1.15);
    for (i = 0; i < CAVE.bars.length; i++) {
      var b = CAVE.bars[i];
      b.scale.x = Math.max(0.02, 1 - CAVE.doorT);
      b.position.y = 1.0 + i * 1.05 + CAVE.doorT * 0.55;
      if (CAVE.doorT >= 1) b.visible = false;
    }
    if (CAVE.exitBeam) CAVE.exitBeam.material.opacity = 0.10 * CAVE.doorT;
    if (CAVE.exitHalo) CAVE.exitHalo.material.opacity = 0.50 * CAVE.doorT;
    if (CAVE.portalMat) CAVE.portalMat.opacity = 0.18 + 0.52 * CAVE.doorT;
  }
  /* ── 포탈 무지개 프리즘 캔버스 ── */
  var pt = (CAVE.lowFx ? 0.28 : 0.11);
  if (CAVE.elapsed - CAVE.portalLast > pt) { CAVE.portalLast = CAVE.elapsed; cavePaintPortal(CAVE.elapsed); }
  /* ── 빛무리 숨쉬기 ── */
  if (CAVE.haloMat) CAVE.haloMat.opacity = 0.80 + 0.10 * Math.sin(CAVE.elapsed * 2.2);
  if (CAVE.exitRune) CAVE.exitRune.material.opacity = 0.6 + 0.3 * Math.sin(CAVE.elapsed * 2.6);
  /* ── 스위치·상자 미세 연출 ── */
  for (i = 0; i < CAVE.switches.length; i++) {
    var s = CAVE.switches[i];
    if (s.halo.visible) { var hs = 1.8 + 0.25 * Math.sin(CAVE.elapsed * 3.2 + i); s.halo.scale.set(hs, hs, 1); }
  }
  for (i = 0; i < CAVE.chests.length; i++) {
    var ch = CAVE.chests[i];
    if (ch.on) {
      if (ch.lidT < 1) ch.lidT = Math.min(1, ch.lidT + dt * 3.2);
      ch.lidG.rotation.x = -1.9 * (0.5 - 0.5 * Math.cos(Math.PI * ch.lidT));
      ch.gem.position.y = 1.12 + 0.10 * Math.sin(CAVE.elapsed * 3.1 + i);
      ch.gem.rotation.y = CAVE.elapsed * 1.6 + i;
    } else {
      ch.pillarMat.opacity = 0.09 + 0.03 * Math.sin(CAVE.elapsed * 2.4 + i * 1.4);
    }
  }
  /* ── 다이내믹 포인트 라이트 — (?v=200) 기존 2 + 워시 4 = 6개, 가까운 발광체 색으로 벽·바닥을 물들인다 ── */
  if (CAVE.p1) {
    var near = [], L = CAVE.lights;
    var maxLt = (CAVE.wash && CAVE.wash.length) ? (2 + CAVE.wash.length) : 2;
    for (i = 0; i < L.length; i++) {
      var e = L[i], dx = e.x - p.x, dz = e.z - p.z, d2 = dx * dx + dz * dz;
      if (d2 < 169) near.push({ e: e, d2: d2 });
    }
    near.sort(function (a, b) { return a.d2 - b.d2; });
    for (i = 0; i < maxLt; i++) {
      var lt = i === 0 ? CAVE.p1 : (i === 1 ? CAVE.p2 : CAVE.wash[i - 2]);
      if (!lt) continue;
      if (CAVE.lowFx && i >= 4) { lt.intensity = 0; continue; }
      var ne = near[i];
      if (!ne) { lt.intensity = 0; continue; }
      var dd = Math.sqrt(ne.d2);
      lt.position.set(ne.e.x, ne.e.y || 1.6, ne.e.z);
      caveLin(lt.color, ne.e.color);
      var reach = i < 2 ? 12 : 13;
      lt.intensity = (ne.e.strength || 0.8) * Math.max(0, 1 - dd / reach) * (CAVE.lowFx ? 1.4 : (i < 2 ? 2.0 : 1.5));
    }
  }
  /* 🎬🐉 (?v=200) 한 장면 몰빵 틱 — 빛내림·열수 균열·수정 섬광·물웅덩이 리플·발광 입자·스위치 글로우 */
  try { caveHeroTick(dt); } catch (eHt) {}
  /* ── 먼지·빛가루 ── */
  if (CAVE.dust && CAVE.dustBase) {
    var arr = CAVE.dust.geometry.attributes.position.array, n = CAVE.dustN;
    for (i = 0; i < n; i++) {
      var b0 = CAVE.dustBase[i], ph = b0[3] + CAVE.elapsed * 0.35;
      var ox = ((b0[0] + Math.sin(ph + i) * 0.5 + 9) % 18 + 18) % 18 - 9;
      var oz = ((b0[2] + Math.cos(ph * 0.8 + i * 0.7) * 0.5 + 9) % 18 + 18) % 18 - 9;
      var oy = b0[1] + Math.sin(ph * 1.3 + i * 0.3) * 0.25;
      arr[i * 3] = p.x + ox; arr[i * 3 + 1] = oy; arr[i * 3 + 2] = p.z + oz;
    }
    CAVE.dust.geometry.attributes.position.needsUpdate = true;
  }
  /* ── 가까운 오브젝트 문맥 단추 ── */
  if (!CAVE.won && !CAVE.quiz.modalOpen) {
    var nr = caveFindNear();
    CAVE.near = nr;
    caveNearChanged(nr);
  }
  /* ── 미니맵 · HUD ── */
  if (CAVE.miniDirty || CAVE.elapsed - CAVE.miniLast > 0.14) { CAVE.miniDirty = false; CAVE.miniLast = CAVE.elapsed; caveMiniDraw(); }
  caveHudPaint();
  /* ── 안내 문구 자동 숨김 ── */
  if (CAVE.el.hint && CAVE.el.hint.classList.contains('show') && CAVE.elapsed > CAVE.hintUntil) CAVE.el.hint.classList.remove('show');
}

/* ══════════════════════════════════════════════════════════════════════════
   입력 (조이스틱 · 드래그 시점 · 키보드) — 동굴이 열려 있을 때만
   ══════════════════════════════════════════════════════════════════════════ */
function caveStickSet(ev) {
  var st = CAVE.stick, el = CAVE.el.stick;
  var r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  var max = r.width * 0.34;
  var dx = ev.clientX - cx, dy = ev.clientY - cy, d = Math.hypot(dx, dy);
  if (d > max) { dx = dx / d * max; dy = dy / d * max; d = max; }
  st.x = dx / max; st.y = -dy / max;
  if (CAVE.el.stickKnob) CAVE.el.stickKnob.style.transform = 'translate(calc(-50% + ' + dx.toFixed(1) + 'px), calc(-50% + ' + dy.toFixed(1) + 'px))';
}
function caveOnStickDown(ev) {
  ev.preventDefault(); ev.stopPropagation();
  var st = CAVE.stick; st.on = true; st.id = ev.pointerId;
  try { CAVE.el.stick.setPointerCapture(ev.pointerId); } catch (e) {}
  caveStickSet(ev);
}
function caveOnStickMove(ev) { if (!CAVE.stick.on || ev.pointerId !== CAVE.stick.id) return; ev.preventDefault(); caveStickSet(ev); }
function caveOnStickUp(ev) {
  if (ev.pointerId !== CAVE.stick.id) return;
  var st = CAVE.stick; st.on = false; st.id = null; st.x = 0; st.y = 0;
  if (CAVE.el.stickKnob) CAVE.el.stickKnob.style.transform = 'translate(-50%,-50%)';
}
function caveOnCvDown(ev) {
  var t = ev.target;
  if (t !== CAVE.el.root && !(t && t.id === 'caveVignette')) return;
  /* 👆 (?v=189) 탭/드래그 구분 — 12px 넘게 움직여야 시점 회전(드래그) 시작, 짧게 톡 누르면 3D 터치 */
  CAVE.drag = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, sx: ev.clientX, sy: ev.clientY, t: caveWallNow(), moved: false };
  try { CAVE.el.root.setPointerCapture(ev.pointerId); } catch (e) {}
}
function caveOnCvMove(ev) {
  var d = CAVE.drag; if (!d || ev.pointerId !== d.id) return;
  var dx = ev.clientX - d.x, dy = ev.clientY - d.y; d.x = ev.clientX; d.y = ev.clientY;
  if (!d.moved && Math.hypot(ev.clientX - d.sx, ev.clientY - d.sy) > CAVE_TAP_MOVE) d.moved = true;
  if (!d.moved) return;
  CAVE.player.yaw -= dx * 0.0048;
  CAVE.player.pitch = Math.max(-0.7, Math.min(0.7, CAVE.player.pitch - dy * 0.0032));
}
function caveOnCvUp(ev) {
  var d = CAVE.drag; if (!d || ev.pointerId !== d.id) return;
  CAVE.drag = null;
  var moved = Math.hypot(ev.clientX - d.sx, ev.clientY - d.sy);
  var held = caveWallNow() - d.t;
  if (!d.moved && moved < CAVE_TAP_MOVE && held < CAVE_TAP_MS) {
    try {
      var tapRes = caveTapAt(ev.clientX, ev.clientY);
      /* ❓ (?v=195) 3D 제단 탭으로 퀴즈 모달이 열린 순간 — 이 pointerup 이 브라우저 호환 click 으로 새지 않게 차단 */
      if (tapRes === 'quiz' || caveQuizGuardActive()) { ev.preventDefault(); ev.stopPropagation(); }
    } catch (eT) {}
  }
}
function caveOnKeyDown(ev) {
  if (!CAVE.open) return;
  var k = String(ev.key || '').toLowerCase();
  if (CAVE.quiz.modalOpen) { if (k === 'escape') { caveQuizClose(); ev.preventDefault(); } return; }
  if (k === 'escape') { caveMazeClose(); return; }
  if (k === 'f') { caveFlashCycle(); return; }
  if (k === 'v') { caveViewToggle(); return; }
  if (k === ' ' || k === 'enter') { if (!CAVE.won) { caveContextAct(); ev.preventDefault(); } return; }
  if (k === 'w' || k === 'a' || k === 's' || k === 'd' || k === 'arrowup' || k === 'arrowdown' || k === 'arrowleft' || k === 'arrowright') {
    CAVE.keys[k] = true; ev.preventDefault();
  }
}
function caveOnKeyUp(ev) { var k = String(ev.key || '').toLowerCase(); if (CAVE.keys[k]) delete CAVE.keys[k]; }
function caveBindInput() {
  var el = CAVE.el;
  if (!CAVE.bound) {
    CAVE.bound = true;
    el.root.addEventListener('pointerdown', caveSfxGesture, true);
    el.root.addEventListener('keydown', caveSfxGesture, true);
    if (el.sfx) el.sfx.addEventListener('click', function (ev) { ev.stopPropagation(); caveSfxGesture(); caveSfxToggle(); });
    /* ❓ (?v=195) 보기 선택 — ④ 모달이 열린 뒤 새로 시작한 정상 탭(pointerdown → pointerup → click 쌍이 모두 armed 이후)만 인정.
       열림 직후 450ms 가드 안이거나, 새 탭의 pointerdown 이 보기 위에서 시작되지 않았으면(유령 click) 삼킨다. */
    if (el.quizOpts) el.quizOpts.addEventListener('pointerdown', function (ev) {
      var qz = CAVE.quiz;
      if (!qz.modalOpen || !caveQuizArmed()) { qz.blocked++; qz.pressAt = 0; qz.pressId = null; ev.preventDefault(); ev.stopPropagation(); return; }
      qz.pressAt = caveWallNow(); qz.pressId = ev.pointerId; qz.pressUpAt = 0;
    }, true);
    if (el.quizOpts) el.quizOpts.addEventListener('pointerup', function (ev) {
      var qz = CAVE.quiz;
      if (qz.pressAt && qz.pressId === ev.pointerId) qz.pressUpAt = caveWallNow();
    }, true);
    if (el.quizOpts) el.quizOpts.addEventListener('pointercancel', function () { CAVE.quiz.pressAt = 0; CAVE.quiz.pressId = null; CAVE.quiz.pressUpAt = 0; }, true);
    if (el.quizOpts) el.quizOpts.addEventListener('click', function (ev) {
      var t = ev.target, guard = 0;
      while (t && t !== el.quizOpts && guard++ < 5) { if (t.getAttribute && t.getAttribute('data-i') != null) break; t = t.parentNode; }
      if (!t || t === el.quizOpts || !t.getAttribute || t.getAttribute('data-i') == null) return;
      var qz = CAVE.quiz, now = caveWallNow(), keyboard = (ev.detail === 0);
      ev.preventDefault(); ev.stopPropagation();
      if (!qz.modalOpen || !qz.cur) return;
      if (!caveQuizArmed()) { qz.blocked++; return; }                       /* ① 열림 직후 450ms 가드 */
      if (keyboard) {
        /* 키보드(Enter/Space) — armed 이후 + 그 보기에 실제 포커스가 있을 때만 */
        if (!(document.activeElement === t || (t.contains && t.contains(document.activeElement)))) { qz.blocked++; return; }
      } else {
        /* ④ 새 탭 쌍 확인 — pointerdown·pointerup 모두 armed 이후에 보기 위에서 시작·종료했어야 한다 */
        if (!(qz.pressAt >= qz.armedAt && qz.pressId != null && qz.pressUpAt >= qz.pressAt && qz.pressUpAt <= now + 80)) { qz.blocked++; return; }
      }
      qz.pressAt = 0; qz.pressId = null; qz.pressUpAt = 0;
      /* e.isTrusted 가 아닌 스크립트 합성 클릭은 무시 */
      if (ev.isTrusted === false) { qz.blocked++; return; }
      caveQuizAnswer(+t.getAttribute('data-i'));
    });
    if (el.quizClose) el.quizClose.addEventListener('click', function (ev) {
      ev.stopPropagation();
      if (caveQuizGuardActive()) { ev.preventDefault(); CAVE.quiz.blocked++; return; }   /* ⑥ 열리자마자 닫히는 유령 click 도 차단 */
      caveQuizClose();
    });
    if (el.quiz) el.quiz.addEventListener('pointerdown', function (ev) { ev.stopPropagation(); });
    /* ❓ (?v=195) 모달 위로 떨어지는 모든 입력 — 가드(450ms) 동안은 capture 단계에서 전부 삼킨다 */
    if (el.quiz) {
      ['click', 'pointerup', 'touchend', 'mousedown', 'mouseup'].forEach(function (tp) {
        el.quiz.addEventListener(tp, function (ev) {
          if (!caveQuizGuardActive()) return;
          ev.preventDefault(); ev.stopPropagation();
          try { ev.stopImmediatePropagation(); } catch (e0) {}
          CAVE.quiz.blocked++;
        }, true);
      });
    }
    /* ❓ (?v=195) ③ 3D 제단 탭으로 열린 직후 — 그 터치의 touchend 기본동작(click 합성)을 취소해 유령 click 자체를 막는다.
       실제 버튼(#caveAct 등)의 touchend 는 건드리지 않는다(버튼 click 이 필요하므로). */
    el.root.addEventListener('touchend', function (ev) {
      if (!CAVE.quiz.modalOpen || CAVE.quiz.openedBy !== 'tap') return;
      if (!caveQuizGuardActive()) return;
      var t = ev.target;
      if (!(t === el.root || (t && t.id === 'caveVignette'))) return;
      ev.preventDefault(); ev.stopPropagation();
      try { ev.stopImmediatePropagation(); } catch (e1) {}
      CAVE.quiz.blocked++;
    }, true);
    el.root.addEventListener('pointerdown', caveOnCvDown);
    el.root.addEventListener('pointermove', caveOnCvMove);
    el.root.addEventListener('pointerup', caveOnCvUp);
    el.root.addEventListener('pointercancel', caveOnCvUp);
    el.stick.addEventListener('pointerdown', caveOnStickDown);
    el.stick.addEventListener('pointermove', caveOnStickMove);
    el.stick.addEventListener('pointerup', caveOnStickUp);
    el.stick.addEventListener('pointercancel', caveOnStickUp);
    el.close.addEventListener('click', caveMazeClose);
    el.flash.addEventListener('click', function (ev) { ev.stopPropagation(); caveFlashCycle(); });
    if (el.view) el.view.addEventListener('click', function (ev) { ev.stopPropagation(); caveViewToggle(); });
    el.act.addEventListener('click', function (ev) {
      ev.stopPropagation();
      caveContextAct();
      /* ❓ (?v=195) ③ 제단 단추로 모달을 연 click — 같은 click 이 모달 안으로 전파·재합성되지 않게 막고 포커스 해제 */
      if (CAVE.quiz.modalOpen) { ev.preventDefault(); try { var ae = document.activeElement; if (ae && ae !== document.body && ae.blur) ae.blur(); } catch (e0) {} }
    });
    if (el.winAgain) el.winAgain.addEventListener('click', function () { caveRunReset(); });
    if (el.winClose) el.winClose.addEventListener('click', caveMazeClose);
    window.addEventListener('keydown', caveOnKeyDown);
    window.addEventListener('keyup', caveOnKeyUp);
    /* 🔊 (?v=195) 동굴 오디오 생명주기 — 탭 숨김·페이지 이탈에서 즉시 정지, 동굴 밖 복귀 시 재시작 금지 */
    document.addEventListener('visibilitychange', caveAudioVisibility);
    window.addEventListener('pagehide', caveAudioPageHide);
    window.addEventListener('pageshow', caveAudioPageShow);
    window.addEventListener('freeze', caveAudioFreeze);
  }
}
/* 🔊 (?v=191) 첫 사용자 제스처(터치·키)에 동굴 음향 잠금 해제 */
function caveSfxGesture(ev) {
  /* 🔊 (?v=195) 동굴 밖·백그라운드에서는 어떤 제스처도 동굴 소리를 켜지 않는다 */
  if (!CAVE.open || !CAVE.sfxOn || document.hidden) { caveAudioBlocked('gesture'); return; }
  try { caveSfxUnlock(); } catch (e) {}
}
function caveFlashCycle() {
  CAVE.flash = (CAVE.flash + 1) % 3;
  if (CAVE.el.flash) CAVE.el.flash.textContent = CAVE_FLASH_LABEL[CAVE.flash];
  caveToast(CAVE.flash === 2 ? '🔦 불빛을 껐어요 — 야광 광석빛만 보여요 · Torch off' : ('🔦 ' + CAVE_FLASH_LABEL[CAVE.flash]), 1800);
  return CAVE.flash;
}

/* ══════════════════════════════════════════════════════════════════════════
   👁 ⚔️ (?v=189) 동굴 1인칭 ↔ 3인칭 시점 + 검기 벽시계 정리
   · 회장님 제보(2027-01-01 19:38 실기기 캡처): "시점 버튼 없어" · "검기가 남아 안 없어져"
   · 우상단 「🔦 불빛」 아래 「👁 3인칭 / 1인칭」 단추로 전환(입장 기본 1인칭 그대로).
   · 3인칭: 본관의 내 아바타(회장님 토끼 + 신화 성검·오라)를 동굴 씬에 잠시 빌려와 플레이어 뒤 2.45m·위 약 1.7m
     추격 카메라로 따라간다. 벽 격자(0.20m 여유)에 걸리면 카메라를 벽 앞까지 당겨 절대 벽 밖으로 나가지 않는다.
     동굴을 닫을 때 아바타의 원래 부모·위치·회전·크기·보이기를 100% 복원한다.
   ══════════════════════════════════════════════════════════════════════════ */
function caveWallNow() {
  try { return (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now(); } catch (e) { return Date.now(); }
}
function caveViewLabel() {
  if (CAVE.el.view) CAVE.el.view.textContent = CAVE_VIEW_LABEL[CAVE.view === 1 ? 1 : 0];
}
function caveViewSet(v) {
  CAVE.view = (v === 1) ? 1 : 0;
  caveViewLabel();
  if (CAVE.av && CAVE.av.grp) { CAVE.av.grp.visible = (CAVE.view === 1); CAVE.av.grp.scale.setScalar(CAVE_AV_SCALE); }
  if (CAVE.view === 1) { CAVE.avPrevX = CAVE.player.x; CAVE.avPrevZ = CAVE.player.z; CAVE.avSpeed = 0; }
  CAVE.camClamped = false;
  return CAVE.view;
}
function caveViewToggle() {
  var v = caveViewSet(CAVE.view === 1 ? 0 : 1);
  caveToast(v === 1 ? '👁 3인칭 시점 — 내 캐릭터를 뒤에서 따라갑니다 · 3rd Person'
                     : '👁 1인칭 시점 — 내 눈으로 직접 봅니다 · 1st Person', 1700);
  return v;
}
/* 내 아바타를 동굴 씬에 잠시 빌려온다 — 보이는 모습(토끼·성검·오라) 그대로, 원래 상태는 av 에 저장 */
function caveAvatarBorrow() {
  if (CAVE.av) return CAVE.av;
  var g = caveBridge(), st = g.state;
  var fig = st && st.fig, grp = fig && fig.group;
  if (!grp || !CAVE.scene) return null;
  CAVE.av = { grp: grp, fig: fig, parts: st.avatarParts || (fig && fig.parts) || null, parent: grp.parent || st.scene,
    pos: grp.position.clone(), quat: grp.quaternion.clone(), scale: grp.scale.clone(), visible: grp.visible };
  try { grp.traverse(function (o) { if (o.userData) o.userData.sharedFx = true; }); } catch (e1) {}
  /* (?v=190) 본관 아바타 이름표("방문자") 스프라이트는 동굴 안에서 숨긴다 — 나갈 때 원래대로 복원 */
  var hiddenTags = [];
  try {
    grp.traverse(function (o) {
      if (o && o.isSprite && o.userData && o.userData.label != null) { hiddenTags.push({ sp: o, vis: o.visible }); o.visible = false; }
    });
  } catch (eTag) {}
  CAVE.avTags = hiddenTags;
  try { if (grp.parent) grp.parent.remove(grp); } catch (e2) {}
  try { CAVE.scene.add(grp); } catch (e3) {}
  grp.position.set(CAVE.player.x, 0, CAVE.player.z);
  grp.rotation.set(0, CAVE.player.yaw, 0);
  /* 🐇 (?v=191) 동굴 3인칭 — 아바타를 0.64배로 줄여 거대한 동굴·몬스터 시야 확보(나갈 때 av.scale 로 100% 복원) */
  grp.scale.setScalar(CAVE_AV_SCALE);
  grp.visible = (CAVE.view === 1);
  CAVE.avPrevX = CAVE.player.x; CAVE.avPrevZ = CAVE.player.z; CAVE.avSpeed = 0; CAVE.walk = 0;
  return CAVE.av;
}
/* 빌려온 아바타를 원래 자리(본관 씬·위치·회전·크기·보이기)로 100% 복원 */
function caveAvatarRestore() {
  var av = CAVE.av; if (!av) return false;
  CAVE.av = null;
  try { if (CAVE.avTags) { for (var ti = 0; ti < CAVE.avTags.length; ti++) { CAVE.avTags[ti].sp.visible = CAVE.avTags[ti].vis; } } } catch (eTagR) {}
  CAVE.avTags = null;
  try { if (av.grp.parent) av.grp.parent.remove(av.grp); } catch (e1) {}
  try {
    av.grp.position.copy(av.pos);
    av.grp.quaternion.copy(av.quat);
    av.grp.scale.copy(av.scale);
    av.grp.visible = av.visible;
    if (av.parent) av.parent.add(av.grp);
    else { var st = caveBridge().state; if (st && st.scene) st.scene.add(av.grp); }
  } catch (e2) {}
  return true;
}
/* ⚔️ (?v=189) 동굴 검기 벽시계 만료 — age 가 멈춰도(frames 0·탭 숨김) life+0.25초 뒤 반드시 지운다 */
function caveFxWallCheck() {
  if (!CAVE.fx.length && !CAVE.frags.length && !CAVE.popups.length && !CAVE.rings.length) return;
  var nowMs = caveWallNow(), i, tools = null;
  for (i = CAVE.fx.length - 1; i >= 0; i--) {
    var f = CAVE.fx[i];
    if (f.bornAt && (nowMs - f.bornAt) >= (f.life + 0.25) * 1000) {
      if (!tools) tools = caveSlashTools();
      try { if (f.u) f.u.g = f.u.g || f.g; if (tools && tools.dispose) tools.dispose(f.u); } catch (e1) {}
      try { if (f.g && f.g.parent) f.g.parent.remove(f.g); } catch (e2) {}
      CAVE.fx.splice(i, 1);
    }
  }
  for (i = CAVE.frags.length - 1; i >= 0; i--) {
    var fr = CAVE.frags[i];
    if (fr.bornAt && (nowMs - fr.bornAt) >= (fr.life + 0.25) * 1000) {
      try { if (fr.m && fr.m.parent) fr.m.parent.remove(fr.m); if (fr.mat && fr.mat.dispose) fr.mat.dispose(); } catch (e3) {}
      CAVE.frags.splice(i, 1);
    }
  }
  /* 👾 (?v=190) 피해 숫자 팝업·충격파 고리 — 프레임이 멈춰도 벽시계로 반드시 소멸 */
  for (i = CAVE.popups.length - 1; i >= 0; i--) {
    var ppw = CAVE.popups[i];
    if (ppw.bornAt && (nowMs - ppw.bornAt) >= (ppw.life + 0.25) * 1000) { caveRemovePopup(ppw); CAVE.popups.splice(i, 1); }
  }
  for (i = CAVE.rings.length - 1; i >= 0; i--) {
    var rgw = CAVE.rings[i];
    if (rgw.bornAt && (nowMs - rgw.bornAt) >= (rgw.life + 0.25) * 1000) { caveRemoveRing(rgw); CAVE.rings.splice(i, 1); }
  }
}
function cavePurgeFx(reason) {
  var i, tools = CAVE.fx.length ? caveSlashTools() : null;
  for (i = CAVE.fx.length - 1; i >= 0; i--) {
    var f = CAVE.fx[i];
    try { if (f.u) f.u.g = f.u.g || f.g; if (tools && tools.dispose) tools.dispose(f.u); } catch (e1) {}
    try { if (f.g && f.g.parent) f.g.parent.remove(f.g); } catch (e2) {}
  }
  CAVE.fx = [];
  for (i = CAVE.frags.length - 1; i >= 0; i--) {
    var fr = CAVE.frags[i];
    try { if (fr.m && fr.m.parent) fr.m.parent.remove(fr.m); if (fr.mat && fr.mat.dispose) fr.mat.dispose(); } catch (e3) {}
  }
  CAVE.frags = [];
  for (i = CAVE.sparkles.length - 1; i >= 0; i--) { try { caveRemoveSparkle(CAVE.sparkles[i]); } catch (eSp) {} }
  CAVE.sparkles = [];
  /* 👾 (?v=190) 피해 숫자·충격파 고리 정리 */
  for (i = CAVE.popups.length - 1; i >= 0; i--) { try { caveRemovePopup(CAVE.popups[i]); } catch (ePp) {} }
  CAVE.popups = [];
  for (i = CAVE.rings.length - 1; i >= 0; i--) { try { caveRemoveRing(CAVE.rings[i]); } catch (eRg) {} }
  CAVE.rings = [];
  CAVE.slashCd = 0; CAVE.shakeT = 0; CAVE.lastPurge = reason || '';
  return 0;
}
/* 3인칭 카메라 충돌 — 벽 격자 + 미로 밖(?v=190 바위 굴곡 밖으로 0.42m 여유) */
function caveCamBlocked(x, z) {
  var N = CAVE_N, U = CAVE_U, S = CAVE.S;
  if (!S) return true;
  var cgx = Math.floor(x / U + N + 0.5), cgz = Math.floor(z / U + N + 0.5), gx, gz;
  for (gz = cgz - 1; gz <= cgz + 1; gz++) for (gx = cgx - 1; gx <= cgx + 1; gx++) {
    if (gx < 0 || gz < 0 || gx > 2 * N || gz > 2 * N) return true;
    if (S[gz][gx] !== 1) continue;
    var cx = caveGxX(gx), cz = caveGzZ(gz);
    var hx = (gx % 2 === 0) ? CAVE_T / 2 : CAVE_P / 2;
    var hz = (gz % 2 === 0) ? CAVE_T / 2 : CAVE_P / 2;
    var dx = Math.abs(x - cx) - hx, dz = Math.abs(z - cz) - hz;
    if (dx < 0) dx = 0; if (dz < 0) dz = 0;
    if (dx * dx + dz * dz < 0.42 * 0.42) return true;
  }
  return false;
}
/* ══════════════════════════════════════════════════════════════════════════
   👆 (?v=189) 동굴 3D 직접 터치 — 화면에 보이는 수정·상자·스위치·보석을 손가락으로 톡
   · 회장님 제보(2027-01-01 20:46 실기기 캡처): "보석을 텃치해도 반응이 없어"
   · 짧은 탭(손가락 이동 < 12px · 350ms 미만)만 인식 — 시점 드래그(12px 넘게 움직임)와 구분.
   · 수정 장벽·거대 수호 수정: 4m 안이면 즉시 베기(⚔️) · 상자·스위치: 4m 안이면 즉시 열기/켜기 · 4m 밖이면 안내 토스트.
   · 장식 야광 수정(벽의 보석): 반짝이 파티클 + 은은한 차임 + "💎 영롱한 독도 수정이 반짝여요!"
   ══════════════════════════════════════════════════════════════════════════ */
var CAVE_TOUCH_REACH = 4.8;
var CAVE_TAP_MOVE = 12, CAVE_TAP_MS = 350;
function cavePickAt(cx, cy) {
  var THREE = window.THREE;
  if (!THREE || !CAVE.scene || !CAVE.camera || !CAVE.el.root) return null;
  if (!CAVE.ray) { CAVE.ray = new THREE.Raycaster(); CAVE.rayNdc = new THREE.Vector2(); }
  var rc = CAVE.el.root.getBoundingClientRect();
  if (!rc.width || !rc.height) return null;
  CAVE.rayNdc.set(((cx - rc.left) / rc.width) * 2 - 1, -((cy - rc.top) / rc.height) * 2 + 1);
  try { CAVE.ray.setFromCamera(CAVE.rayNdc, CAVE.camera); } catch (e) { return null; }
  var ray = CAVE.ray, i, j, hs, best = null;
  function consider(obj, kind, idx, recursive) {
    try { hs = ray.intersectObject(obj, recursive !== false); } catch (e2) { return; }
    for (j = 0; j < hs.length; j++) {
      var h = hs[j];
      if (!h || !isFinite(h.distance)) continue;
      if (!best || h.distance < best.distance) {
        var pt = h.point || { x: 0, y: 0, z: 0 };
        best = { kind: kind, idx: idx, mesh: obj, distance: h.distance, hx: pt.x, hy: pt.y, hz: pt.z, instanceId: (h.instanceId != null ? h.instanceId : -1) };
      }
      break;      /* 이 물체의 가장 가까운 교차점만 후보 */
    }
  }
  for (i = 0; i < CAVE.seals.length; i++) if (CAVE.seals[i].grp && CAVE.seals[i].grp.visible && !CAVE.seals[i].broken) consider(CAVE.seals[i].grp, 'seal', i, true);
  if (CAVE.guardian && CAVE.guardian.grp && CAVE.guardian.grp.visible && !CAVE.guardian.broken) consider(CAVE.guardian.grp, 'guardian', 0, true);
  for (i = 0; i < CAVE.switches.length; i++) if (CAVE.switches[i].grp) consider(CAVE.switches[i].grp, 'switch', i, true);
  for (i = 0; i < CAVE.chests.length; i++) if (CAVE.chests[i].grp) consider(CAVE.chests[i].grp, 'chest', i, true);
  /* 👾 (?v=190) 살아 있는 몬스터 — 직접 터치 공격 */
  for (i = 0; i < CAVE.monsters.length; i++) if (CAVE.monsters[i].grp && CAVE.monsters[i].grp.visible && !CAVE.monsters[i].dead) consider(CAVE.monsters[i].grp, 'monster', i, true);
  /* ❓ (?v=191) 상식 제단 직접 터치 */
  for (i = 0; i < CAVE.quiz.altars.length; i++) if (CAVE.quiz.altars[i].grp) consider(CAVE.quiz.altars[i].grp, 'quiz', i, true);
  /* 💠 (?v=191) 육각 수정 클러스터(변형 3종 InstancedMesh) — 직접 터치 반짝임 */
  for (i = 0; i < CAVE.crystalMeshes.length; i++) consider(CAVE.crystalMeshes[i], 'gem', -1, false);
  return best;
}
function caveRemoveSparkle(sp) {
  if (!sp) return;
  try { if (sp.pts && sp.pts.parent) sp.pts.parent.remove(sp.pts); } catch (e1) {}
  try { if (sp.pts && sp.pts.geometry) sp.pts.geometry.dispose(); } catch (e2) {}
  try { if (sp.mat && sp.mat.dispose) sp.mat.dispose(); } catch (e3) {}
}
/* 장식 야광 수정 터치 — 반짝이 파티클 폭발(작은 별가루가 피어오르며 사라진다) */
function caveGemSparkle(x, y, z, colorHex) {
  var THREE = window.THREE;
  if (!THREE || !CAVE.scene) return;
  try {
    var n = CAVE.lowFx ? 6 : 14, i;
    var pos = new Float32Array(n * 3), col = new Float32Array(n * 3), vel = new Float32Array(n * 3);
    var base = new THREE.Color(colorHex || 0xffe9a6);
    for (i = 0; i < n; i++) {
      pos[i * 3] = x + (Math.random() - 0.5) * 0.16;
      pos[i * 3 + 1] = y + (Math.random() - 0.5) * 0.16;
      pos[i * 3 + 2] = z + (Math.random() - 0.5) * 0.16;
      var a = Math.random() * 6.2832, sp = 0.35 + Math.random() * 0.9;
      vel[i * 3] = Math.cos(a) * sp; vel[i * 3 + 1] = 0.55 + Math.random() * 1.15; vel[i * 3 + 2] = Math.sin(a) * sp;
      var cc = (i % 3 === 0) ? new THREE.Color(0xffffff) : base;
      col[i * 3] = cc.r; col[i * 3 + 1] = cc.g; col[i * 3 + 2] = cc.b;
    }
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    var m = new THREE.PointsMaterial({ size: 0.17, map: CAVE.haloTex, vertexColors: true, transparent: true, opacity: 1.0,
      blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true, toneMapped: false });
    var pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.renderOrder = 9;
    CAVE.scene.add(pts);
    CAVE.sparkles.push({ pts: pts, mat: m, pos: pos, vel: vel, n: n, age: 0, life: 0.75, bornAt: caveWallNow() });
    while (CAVE.sparkles.length > 8) { caveRemoveSparkle(CAVE.sparkles.shift()); }
  } catch (e) {}
}
function caveSparkleTick(dt) {
  if (!CAVE.sparkles || !CAVE.sparkles.length) return;
  var nowMs = caveWallNow(), i, k;
  for (i = CAVE.sparkles.length - 1; i >= 0; i--) {
    var s = CAVE.sparkles[i]; s.age += dt;
    var wallGone = s.bornAt && (nowMs - s.bornAt) >= (s.life + 0.25) * 1000;
    if (s.age >= s.life || wallGone) { caveRemoveSparkle(s); CAVE.sparkles.splice(i, 1); continue; }
    var p = Math.min(1, s.age / s.life), arr = s.pos;
    for (k = 0; k < s.n; k++) {
      arr[k * 3] += s.vel[k * 3] * dt;
      arr[k * 3 + 1] += s.vel[k * 3 + 1] * dt;
      arr[k * 3 + 2] += s.vel[k * 3 + 2] * dt;
      s.vel[k * 3 + 1] -= 1.5 * dt;
    }
    s.pts.geometry.attributes.position.needsUpdate = true;
    s.mat.opacity = Math.max(0, 1 - p * p);
    s.mat.size = 0.17 * (1 - 0.40 * p);
  }
}
/* 은은한 보석 차임 — 기존 AudioContext 가 있으면 재사용, 없으면 하나만 만들어 재사용 */
function caveAudioCtx() {
  /* 🔊 (?v=191 → ?v=195) 동굴 전용 음향 컨텍스트 — 동굴이 닫혔거나 음향이 꺼졌거나 백그라운드면 소리 없음 */
  if (!CAVE.open || !CAVE.sfxOn || document.hidden) { caveAudioBlocked('gem'); return null; }
  try {
    var c = caveSfxCtxBuild(); if (!c) return null;
    var s = CAVE.sfx;
    if (s && !s.started && CAVE.open) caveSfxStart();
    if (!caveAudioAlive() || !CAVE.sfx || CAVE.sfx.ctx !== c) { caveAudioBlocked('gem'); return null; }
    if (c.state === 'suspended' && c.resume) { var pr = c.resume(); if (pr && pr.catch) pr.catch(function () {}); }
    return c;
  } catch (e) { return null; }
}
function caveGemChime(colorHex) {
  try {
    var ctx = caveAudioCtx(); if (!ctx) return false;
    var s0 = CAVE.sfx; if (!s0 || s0.ctx !== ctx || !caveAudioAlive()) return false;
    if (ctx.state === 'suspended') { var pr = ctx.resume(); if (pr && pr.catch) pr.catch(function () {}); }
    var t0 = ctx.currentTime + 0.01, i;
    var freqs = [1568, 2093, 2637, 3136];
    var idx = Math.abs(Math.floor((colorHex || 0) / 1000)) % freqs.length, f = freqs[idx];
    for (i = 0; i < 2; i++) {
      var o = ctx.createOscillator(), gg = ctx.createGain(), at = t0 + i * 0.05;
      o.type = i ? 'sine' : 'triangle';
      o.frequency.setValueAtTime(f * (i ? 1.5 : 1), at);
      gg.gain.setValueAtTime(0.0001, at);
      gg.gain.exponentialRampToValueAtTime(i ? 0.05 : 0.085, at + 0.02);
      gg.gain.exponentialRampToValueAtTime(0.0001, at + 0.30);
      o.connect(gg);
      var gm = (CAVE.sfx && CAVE.sfx.master) ? CAVE.sfx.master : ctx.destination;
      if (ctx.createStereoPanner) { var pn = ctx.createStereoPanner(); pn.pan.value = i ? 0.25 : -0.2; gg.connect(pn); pn.connect(gm); }
      else gg.connect(gm);
      o.start(at); o.stop(at + 0.34);
      caveAudioVoice(s0, [o, gg]);
    }
    return true;
  } catch (e) { return false; }
}
/* 짧은 탭 → 3D 레이캐스트 → 대상별 반응 */
function caveTapAt(cx, cy) {
  if (!CAVE.open || CAVE.won || CAVE.quiz.modalOpen) return null;
  var pick = cavePickAt(cx, cy);
  if (!pick) return null;
  var p = CAVE.player, dist = Math.hypot(pick.hx - p.x, pick.hz - p.z);
  CAVE.lastTap = { kind: pick.kind, idx: pick.idx, dist: Math.round(dist * 100) / 100, at: Math.round((CAVE.elapsed || 0) * 100) / 100 };
  if (pick.kind === 'gem') {
    var cd = null;
    if (pick.mesh && pick.mesh.userData && pick.mesh.userData.crystalData && pick.instanceId >= 0) cd = pick.mesh.userData.crystalData[pick.instanceId];
    else if (CAVE.crystalData && pick.instanceId >= 0) cd = CAVE.crystalData[pick.instanceId];
    caveGemSparkle(pick.hx, pick.hy, pick.hz, cd ? cd.color : 0xffe9a6);
    caveGemChime(cd ? cd.color : 0);
    if ((CAVE.elapsed || 0) - (CAVE.gemToastAt || -9) > 2.2) {
      CAVE.gemToastAt = CAVE.elapsed || 0;
      caveToast('💎 영롱한 독도 수정이 반짝여요! · Dokdo crystal sparkles', 1900);
    }
    CAVE.lastTap.result = 'gem';
    return 'gem';
  }
  if (pick.kind === 'monster') {
    var mm = CAVE.monsters[pick.idx];
    if (!mm || mm.dead) { CAVE.lastTap.result = 'gone'; return 'gone'; }
    var md = Math.hypot(mm.x - p.x, mm.z - p.z);
    CAVE.lastTap.dist = Math.round(md * 100) / 100;
    if (md > CAVE_MON_RANGE) {
      CAVE.lastTap.result = 'far';
      caveToast('조금 더 가까이 다가가서 공격하세요! ⚔️ · Come a little closer', 1900);
      return 'far';
    }
    var okm = caveMonsterAttack(pick.idx);
    if (!okm && CAVE.slashCd > 0) caveToast('⚔️ 잠깐 — 칼을 다시 들 준비 중이에요! · One moment', 900);
    CAVE.lastTap.result = okm ? 'attack' : 'busy';
    return CAVE.lastTap.result;
  }
  if (dist > CAVE_TOUCH_REACH) {
    CAVE.lastTap.result = 'far';
    caveToast('조금 더 가까이 다가가서 터치해 주세요! ✨ · Come a little closer', 2000);
    return 'far';
  }
  if (pick.kind === 'seal' || pick.kind === 'guardian') {
    var ok = caveCrystalSlash(pick.kind, pick.idx);
    if (!ok && CAVE.slashCd > 0) caveToast('⚔️ 잠깐 — 칼을 다시 들 준비 중이에요! · One moment', 900);
    CAVE.lastTap.result = ok ? 'slash' : 'busy';
    return CAVE.lastTap.result;
  }
  if (pick.kind === 'switch') {
    var sw = CAVE.switches[pick.idx];
    if (sw && sw.on) { CAVE.lastTap.result = 'already'; caveToast('🔘 이미 켜져 있는 스위치예요!', 1400); return 'already'; }
    var ok2 = caveSwitchOn(pick.idx); CAVE.lastTap.result = ok2 ? 'switch' : 'noop';
    return CAVE.lastTap.result;
  }
  if (pick.kind === 'quiz') {
    var qal = CAVE.quiz.altars[pick.idx];
    if (!qal) { CAVE.lastTap.result = 'noop'; return 'noop'; }
    var qd = Math.hypot(qal.x - p.x, qal.z - p.z);
    if (qd > CAVE_TOUCH_REACH) { CAVE.lastTap.result = 'far'; caveToast('조금 더 가까이 다가가서 터치해 주세요! ❓ · Come a little closer', 2000); return 'far'; }
    var okq = caveQuizOpen(pick.idx, 'tap'); CAVE.lastTap.result = okq === true ? 'quiz' : (okq === 'loading' ? 'loading' : 'noop');
    /* ❓ (?v=195) 3D 제단 탭 pointerup 으로 열림 — 이 터치의 합성 click 이 모달 보기로 새지 않게 여기서 끊는다 */
    if (okq === true) CAVE.quiz.tapOpenedAt = caveWallNow();
    return CAVE.lastTap.result;
  }
  if (pick.kind === 'chest') {
    var ch = CAVE.chests[pick.idx];
    if (ch && ch.on) { CAVE.lastTap.result = 'already'; caveToast('💎 이미 열어 본 보물상자예요!', 1400); return 'already'; }
    var ok3 = caveChestOpen(pick.idx); CAVE.lastTap.result = ok3 ? 'chest' : 'noop';
    return CAVE.lastTap.result;
  }
  return null;
}
/* 3인칭 추격 카메라 — 내 아바타 배치·걷기 애니메이션·벽 앞으로 당긴 카메라 */
function caveUpdateThirdPerson(dt) {
  var p = CAVE.player, cam = CAVE.camera;
  var av = CAVE.av || caveAvatarBorrow();
  if (av && av.grp) {
    var grp = av.grp, g = caveBridge(), st = g.state;
    grp.visible = true;
    grp.position.set(p.x, 0, p.z);
    grp.rotation.set(0, p.yaw, 0);
    if (Math.abs(grp.scale.x - CAVE_AV_SCALE) > 0.001) grp.scale.setScalar(CAVE_AV_SCALE);
    var px = (CAVE.avPrevX == null) ? p.x : CAVE.avPrevX, pz = (CAVE.avPrevZ == null) ? p.z : CAVE.avPrevZ;
    var mvx = p.x - px, mvz = p.z - pz;
    CAVE.avPrevX = p.x; CAVE.avPrevZ = p.z;
    var spd = dt > 0.0001 ? Math.min(8, Math.hypot(mvx, mvz) / dt) : 0;
    CAVE.avSpeed += (spd - CAVE.avSpeed) * Math.min(1, dt * 10);
    CAVE.walk += dt * Math.max(0.4, spd) * 1.9;
    try { if (g.animateFigure && av.fig) g.animateFigure(av.fig, av.parts || (st && st.avatarParts), dt, CAVE.walk, CAVE.avSpeed, CAVE.elapsed); } catch (eA) {}
    try { if (g.auraTick) g.auraTick(dt); } catch (eU) {}
  }
  var fx = Math.sin(p.yaw), fz = Math.cos(p.yaw);
  /* 🐇 (?v=191) 아바타 0.64배에 맞춘 낮은 피벗·약간 짧은 추격 거리 — 몬스터·보스를 가리지 않는다 */
  var pivotY = 1.06;
  var elev = Math.max(0.08, Math.min(0.95, 0.22 - p.pitch * 0.95));
  var D = 3.35, backH = Math.cos(elev) * D, camUp = Math.sin(elev) * D;
  var maxH = 0, t, step = 0.14;
  for (t = step; t <= backH + 0.001; t += step) {
    if (caveCamBlocked(p.x - fx * t, p.z - fz * t)) break;
    maxH = t;
  }
  if (maxH < 0.5) maxH = Math.min(backH, 0.5);
  var ratio = backH > 0.01 ? maxH / backH : 1;
  var camX = p.x - fx * maxH, camZ = p.z - fz * maxH;
  var camY = pivotY + camUp * (0.62 + 0.38 * ratio);
  if (camY > CAVE_H - 0.30) camY = CAVE_H - 0.30;
  cam.position.set(camX, camY + Math.sin(CAVE.bob) * 0.02, camZ);
  var lookY = Math.max(0.42, Math.min(3.4, 1.06 + p.pitch * 1.6));
  cam.lookAt(p.x + fx * 1.6, lookY, p.z + fz * 1.6);
  CAVE.camClamped = (ratio < 0.999);
}

/* ══════════════════════════════════════════════════════════════════════════
   열기 / 닫기
   ══════════════════════════════════════════════════════════════════════════ */
function caveBindEls() {
  var $ = function (id) { return document.getElementById(id); };
  var el = CAVE.el;
  el.root = $('caveMaze'); el.mini = $('caveMini'); el.stats = $('caveStats');
  el.swN = $('caveSwN'); el.chN = $('caveChN'); el.slN = $('caveSlN'); el.stN = $('caveStN');
  el.close = $('caveClose'); el.flash = $('caveFlash'); el.view = $('caveView'); el.act = $('caveAct'); el.title = $('caveTitle');
  el.hint = $('caveHint'); el.stick = $('caveStick'); el.stickKnob = $('caveStickKnob');
  el.win = $('caveWin'); el.winStats = $('caveWinStats'); el.winReward = $('caveWinReward');
  el.winAgain = $('caveWinAgain'); el.winClose = $('caveWinClose'); el.confetti = $('caveConfetti');
  el.mosN = $('caveMosN'); el.hp = $('caveHp'); el.hpFill = $('caveHpFill'); el.hpLabel = $('caveHpLabel'); el.vig = $('caveVignette');
  /* ?v=191 — 음향 토글 · 컴팩트 보스 바 · 상식 퀴즈 모달 */
  el.sfx = $('caveSfx');
  el.bossBar = $('caveBossBar'); el.bossName = $('caveBossName'); el.bossHp = $('caveBossHp'); el.bossFill = $('caveBossFill');
  el.quiz = $('caveQuiz'); el.quizBadge = $('caveQuizBadge'); el.quizCat = $('caveQuizCat'); el.quizStreak = $('caveQuizStreak');
  el.quizQ = $('caveQuizQ'); el.quizQEn = $('caveQuizQEn'); el.quizOpts = $('caveQuizOpts'); el.quizExp = $('caveQuizExp'); el.quizReward = $('caveQuizReward'); el.quizClose = $('caveQuizClose');
  if (el.mini && !CAVE.miniCtx) CAVE.miniCtx = el.mini.getContext('2d');
}
function caveResize() {
  if (!CAVE.camera) return;
  var w = window.innerWidth, h = window.innerHeight;
  CAVE.camera.aspect = w / Math.max(1, h);
  CAVE.camera.updateProjectionMatrix();
}
function caveMazeOpen() {
  if (CAVE.open) return true;
  if (!window.THREE) { caveToast('⚠️ 3D 엔진을 불러오지 못했어요'); return false; }
  /* 🎬 (?v=200) 장면 분리 실측 — 동굴 입장 직전 바깥 세계(본관)의 렌더 비용을 기록해 둔다 */
  try {
    var gI = caveBridge(), stI = gI && gI.state, rI = stI ? stI.renderer : null;
    var baseI = { mainCalls: rI ? rI.info.render.calls : 0, mainTris: rI ? rI.info.render.triangles : 0, mainObjects: 0, mainVisible: 0, mainLights: 0, mainChildren: 0 };
    if (stI && stI.scene) { baseI.mainChildren = stI.scene.children.length; stI.scene.traverse(function (o) { baseI.mainObjects++; if (o.visible) baseI.mainVisible++; if (o.isLight) baseI.mainLights++; }); }
    CAVE.iso.base = baseI; CAVE.iso.probe = null;
  } catch (eIsoB) {}
  /* 🔊 (?v=195) 재입장 — 이전 세션의 동굴 오디오가 남아 있으면 정지 없이 버리지 않고 먼저 완전히 끊는다 */
  try { caveSfxStop('reopen'); } catch (eSx0) {}
  caveBindEls();
  if (!CAVE.el.root) return false;
  caveSaveLoad();
  caveBuildScene();
  if (!CAVE.built) return false;
  try {
    var rr = CAVE.renderer;
    if (CAVE.prevDpr == null) CAVE.prevDpr = rr.getPixelRatio();
    if (CAVE.lowFx && rr.getPixelRatio() !== 1) rr.setPixelRatio(1);
    if (CAVE.prevClear == null) { CAVE.prevClear = rr.getClearColor(new THREE.Color()).getHex(); CAVE.prevAlpha = rr.getClearAlpha(); }
    rr.setClearColor(0x02040a, 1);
  } catch (eR) {}
  CAVE.open = true; CAVE.elapsed = 0; CAVE.frames = 0; CAVE.portalLast = -9;
  CAVE.iso.on = true; CAVE.iso.openCount++; try { CAVE.iso.since = Date.now(); } catch (eIsoO) {}
  /* ⚔️ (?v=189) 동굴에 들어가면 본관 검기·보물 빛줄기를 즉시 정리(본관 animate 가 멈추므로 얼어붙은 채 남지 않게) */
  try { var st0 = caveSlashTools(); if (st0 && st0.purgeField) st0.purgeField('cave-open'); } catch (eSl0) {}
  document.body.classList.add('cave-open');
  CAVE.el.root.classList.remove('hidden');
  caveBindInput();
  window.addEventListener('resize', caveResize);
  caveResize();
  caveRunReset();
  /* 🔊 (?v=191) 음향 설정 복원(localStorage 'dokdo_cave_sfx_v1') — 첫 터치에 잠금 해제 */
  CAVE.sfxOn = caveSfxPrefRead(); CAVE.sfxUnlocked = false; CAVE.audioActive = false; CAVE.sfx = null; caveSfxLabel();
  try { caveQuizStateLoad(); caveQuizLoadBank(); } catch (eQz0) {}
  /* 👁 (?v=189) 입장 기본 1인칭 · 내 아바타를 동굴 씬에 잠시 빌려온다(3인칭 전환용 · 1인칭에선 숨김) */
  try { caveViewSet(0); caveAvatarBorrow(); } catch (eAv0) {}
  CAVE.hintUntil = 6.5;
  if (CAVE.el.hint) { CAVE.el.hint.classList.add('show'); }
  CAVE.elapsed = 0; CAVE.miniLast = -1; CAVE.statsKey = '';
  /* 첫 프레임 즉시 렌더 */
  try { CAVE.elapsed = 0.016; caveUpdate(0.016); CAVE.renderer.render(CAVE.scene, CAVE.camera); } catch (e) {}
  return true;
}
function caveMazeClose() {
  if (!CAVE.open) return false;
  CAVE.open = false;
  /* 🎬 (?v=200) 장면 분리 종료 — 절감 실측 스냅샷을 남기고 본관 100% 복원(다음 animate 프레임부터 본관 렌더·틱 재개) */
  try {
    CAVE.iso.on = false; CAVE.iso.closeCount++;
    CAVE.iso.lastClose = { mainSkipFrames: CAVE.iso.mainSkipFrames, caveCalls: CAVE.iso.last ? CAVE.iso.last.calls : 0, caveTris: CAVE.iso.last ? CAVE.iso.last.tris : 0,
      base: CAVE.iso.base, at: Date.now(), closedFrames: CAVE.frames };
  } catch (eIsoC) {}
  /* 🔊 (?v=191 → ?v=195) 동굴을 나가면 모든 노드·타이머·컨텍스트를 즉시 정지·종료(섬·본관·층·중앙홀에서 소리 0) */
  try { caveSfxStop('close'); } catch (eSfxC) {}
  CAVE.sfxUnlocked = false; CAVE.audioActive = false;
  try { caveQuizClose(); } catch (eQc) {}
  try { caveAggroPaint(0, false); caveBossHudPaint(null); } catch (eAg) {}
  CAVE.aggro = { on: false, boss: false, dist: 99, level: 0 };
  try { if (CAVE.el.root) CAVE.el.root.classList.add('hidden'); } catch (e) {}
  try { if (CAVE.el.win) CAVE.el.win.classList.add('hidden'); } catch (e2) {}
  try { document.body.classList.remove('cave-open'); } catch (e3) {}
  try { window.removeEventListener('resize', caveResize); } catch (e4) {}
  try { caveAvatarRestore(); } catch (eAv) {}   /* 👁 (?v=189) 빌려온 아바타를 원래 자리로 100% 복원 */
  caveDisposeScene();
  try {
    var r = CAVE.renderer;
    if (r) {
      if (CAVE.prevDpr != null && r.getPixelRatio() !== CAVE.prevDpr) r.setPixelRatio(CAVE.prevDpr);
      if (CAVE.prevClear != null) r.setClearColor(CAVE.prevClear, CAVE.prevAlpha == null ? 1 : CAVE.prevAlpha);
    }
  } catch (eR) {}
  CAVE.prevClear = null; CAVE.prevDpr = null;
  caveToast('🏝️ 독도 섬으로 돌아왔어요 · Back to Dokdo Island', 2200);
  return true;
}

/* ══════════════════════════════════════════════════════════════════════════
   검증·디버그 API — window.CAVE_API / __gallery.cave
   ══════════════════════════════════════════════════════════════════════════ */
function caveApiState() {
  var p = CAVE.player, cc = caveCellOf(p.x, p.z), r = CAVE.built ? CAVE.renderer : null, c = CAVE.camera;
  var act = CAVE.el.act;
  return {
    open: !!CAVE.open, built: !!CAVE.built, lowFx: !!CAVE.lowFx, seed: CAVE.seed, ymd: CAVE.ymd, n: CAVE_N,
    player: { x: caveR2(p.x), z: caveR2(p.z), yaw: Math.round(p.yaw * 1000) / 1000, pitch: Math.round(p.pitch * 1000) / 1000, cell: cc },
    switchesOn: CAVE.switchesOn, chestsOpened: CAVE.chestsOpened, doorOpen: !!CAVE.doorOpen, doorT: Math.round(CAVE.doorT * 100) / 100,
    won: !!CAVE.won, steps: CAVE.steps, visited: CAVE.visitedN,
    flash: CAVE.flash, flashLabel: CAVE.el.flash ? CAVE.el.flash.textContent : '',
    near: CAVE.near ? { kind: CAVE.near.kind, idx: CAVE.near.idx, key: CAVE.near.key, label: CAVE.near.label } : null,
    actShown: !!(act && !act.classList.contains('hidden') && act.getClientRects().length > 0),
    actLabel: act ? act.textContent : '',
    start: { r: CAVE.start.r, c: CAVE.start.c, x: CAVE.built ? caveCellX(CAVE.start.c) : 0, z: CAVE.built ? caveCellZ(CAVE.start.r) : 0 },
    exit: { r: CAVE.exit.r, c: CAVE.exit.c, x: caveR2(CAVE.exitPos.x), z: caveR2(CAVE.exitPos.z), yaw: CAVE.exitPos.yaw },
    switches: CAVE.switches.map(function (s, i) { return { i: i, r: s.r, c: s.c, x: s.x, z: s.z, on: !!s.on }; }),
    chests: CAVE.chests.map(function (s, i) { return { i: i, r: s.r, c: s.c, x: s.x, z: s.z, on: !!s.on }; }),
    seals: CAVE.seals.map(function (s, i) { return { i: i, r1: s.r1, c1: s.c1, r2: s.r2, c2: s.c2, x: caveR2(s.x), z: caveR2(s.z), yaw: Math.round(s.yaw * 1000) / 1000, broken: !!s.broken, hits: s.hits, hp: s.hp, flash: Math.round((s.flash || 0) * 100) / 100, visible: !!(s.grp && s.grp.visible), emit: s.emit ? s.emit.strength : 0, color: s.color }; }),
    guardian: CAVE.guardian ? { r: CAVE.guardian.r, c: CAVE.guardian.c, x: caveR2(CAVE.guardian.x), z: caveR2(CAVE.guardian.z), broken: !!CAVE.guardian.broken, hits: CAVE.guardian.hits, hp: CAVE.guardian.hp, flash: Math.round((CAVE.guardian.flash || 0) * 100) / 100, visible: !!(CAVE.guardian.grp && CAVE.guardian.grp.visible), emit: CAVE.guardian.emit ? CAVE.guardian.emit.strength : 0 } : null,
    sealCount: CAVE.sealCount, sealsBroken: (function () { var n = 0; for (var i = 0; i < CAVE.seals.length; i++) if (CAVE.seals[i].broken) n++; if (CAVE.guardian && CAVE.guardian.broken) n++; return n; })(),
    weaponKind: caveWeaponKind(), slashes: CAVE.slashes, lastSlash: CAVE.lastSlash, slashCd: Math.round(CAVE.slashCd * 1000) / 1000,
    fx: CAVE.fx.map(function (f) { return { kind: f.u.kind, lv: f.u.lv, age: Math.round(f.age * 1000) / 1000, life: f.u.life, crescents: f.u.crescents.length, rings: f.u.rings.length, sparks: f.u.sparks ? f.u.sparks.n : 0, meteors: f.u.meteors ? f.u.meteors.n : 0, pillar: !!f.u.pillar }; }),
    fxN: CAVE.fx.length, frags: CAVE.frags.length, shakeT: Math.round(CAVE.shakeT * 1000) / 1000,
    sceneFx: (function () { var n = 0; if (CAVE.scene) CAVE.scene.traverse(function (o) { if (o && o.name && o.name.indexOf('slash_fx_') === 0) n++; }); return n; })(),
    maxFx: CAVE.maxFx || 3, camBlocked: c ? !!caveCamBlocked(c.position.x, c.position.z) : false,
    pathLen: CAVE.path ? CAVE.path.length : 0,
    slN: CAVE.el.slN ? CAVE.el.slN.textContent : '',
    lights: { spot: CAVE.spot ? Math.round(CAVE.spot.intensity * 100) / 100 : 0, spotAngle: CAVE.spot ? CAVE.spot.angle : 0, p1: CAVE.p1 ? Math.round(CAVE.p1.intensity * 100) / 100 : 0, p2: CAVE.p2 ? Math.round(CAVE.p2.intensity * 100) / 100 : 0 },
    draw: r ? { calls: r.info.render.calls, tris: r.info.render.triangles, frames: CAVE.frames, dpr: r.getPixelRatio(), cw: r.domElement ? r.domElement.width : 0, ch: r.domElement ? r.domElement.height : 0 } : null,
    geom: { crystals: CAVE.crystalCount, clusters: CAVE.clusterCount, dust: CAVE.dustN, emitters: CAVE.lights.length, bars: CAVE.bars.length },
    mini: { shown: !!(CAVE.el.mini && CAVE.el.mini.getClientRects().length > 0), w: CAVE.el.mini ? CAVE.el.mini.width : 0, visited: CAVE.visitedN },
    cam: c ? { fov: c.fov, aspect: Math.round(c.aspect * 1000) / 1000, x: caveR2(c.position.x), y: caveR2(c.position.y), z: caveR2(c.position.z), clamped: !!CAVE.camClamped } : null,
    view: CAVE.view, viewLabel: CAVE.el.view ? CAVE.el.view.textContent : '',
    avatar: CAVE.av ? { borrowed: true, inScene: !!(CAVE.av.grp && CAVE.av.grp.parent === CAVE.scene), visible: !!(CAVE.av.grp && CAVE.av.grp.visible), x: caveR2(CAVE.av.grp.position.x), z: caveR2(CAVE.av.grp.position.z), scale: caveR2(CAVE.av.grp.scale.x), scaleY: caveR2(CAVE.av.grp.scale.y) } : { borrowed: false },
    lastPurge: CAVE.lastPurge || null,
    lastTap: CAVE.lastTap ? JSON.parse(JSON.stringify(CAVE.lastTap)) : null,
    sparkles: CAVE.sparkles ? CAVE.sparkles.length : 0, touchReach: CAVE_TOUCH_REACH,
    winShown: !!(CAVE.el.win && !CAVE.el.win.classList.contains('hidden')),
    winStats: CAVE.el.winStats ? CAVE.el.winStats.textContent : '',
    winReward: CAVE.el.winReward ? CAVE.el.winReward.textContent : '',
    confetti: CAVE.el.confetti ? CAVE.el.confetti.children.length : 0,
    /* 👾 ⚔️ (?v=190) 몬스터 · 전투 · 대확장 자연 동굴 */
    playerHp: Math.round(CAVE.playerHp), maxHp: 100, hpShown: !!(CAVE.el.hp && !CAVE.el.hp.classList.contains('hidden')), hpLabel: CAVE.el.hpLabel ? CAVE.el.hpLabel.textContent : '',
    combatOn: !!CAVE.combatOn, mosN: caveMosDeadN(), mosLabel: CAVE.el.mosN ? CAVE.el.mosN.textContent : '',
    monsters: CAVE.monsters.map(function (m) {
      return { i: m.i, kind: m.kind, boss: !!m.boss, name: m.name, hp: Math.round(m.hp * 10) / 10, hpMax: m.hpMax, dead: !!m.dead,
        x: caveR2(m.x), z: caveR2(m.z), r: m.r, c: m.c, flash: Math.round((m.flash || 0) * 100) / 100, telegraph: Math.round((m.telegraph || 0) * 100) / 100,
        atkCd: Math.round((m.atkCd || 0) * 100) / 100, barVisible: !!(m.bar && m.bar.visible), visible: !!(m.grp && m.grp.visible),
        dist: caveR2(Math.hypot(CAVE.player.x - m.x, CAVE.player.z - m.z)), dying: Math.round((m.dying || 0) * 100) / 100 };
    }),
    popups: CAVE.popups ? CAVE.popups.length : 0, rings: CAVE.rings ? CAVE.rings.length : 0,
    lastAttack: CAVE.lastAttack || null, lastKill: CAVE.lastKill || null, lastDown: CAVE.lastDown || null,
    corridor: { p: CAVE_P, t: CAVE_T, u: CAVE_U, clear: Math.round((CAVE_P - CAVE_T) * 100) / 100, ceil: CAVE_H, ceilMin: 5.52, ceilVary: 0.37 },
    /* ?v=191 — 음향 · 긴장 · 보스 HUD · 상식 제단 · 육각 수정 */
    sfx: caveSfxState(), aggro: { on: !!CAVE.aggro.on, boss: !!CAVE.aggro.boss, dist: CAVE.aggro.dist, level: CAVE.aggro.level || 0, vigClass: CAVE.el.vig ? CAVE.el.vig.className : '' },
    bossHud: { shown: !!CAVE.bossHudShown, key: CAVE.bossHudKey || '', name: CAVE.el.bossName ? CAVE.el.bossName.textContent : '', hp: CAVE.el.bossHp ? CAVE.el.bossHp.textContent : '', fill: CAVE.el.bossFill ? CAVE.el.bossFill.style.width : '' },
    quiz: { bankLoaded: !!CAVE.quiz.loaded, count: CAVE.quiz.bank && CAVE.quiz.bank.questions ? CAVE.quiz.bank.questions.length : 0, source: CAVE.quiz.source || '', modalOpen: !!CAVE.quiz.modalOpen, altars: CAVE.quiz.altars.map(function (a) { return { i: a.i, r: a.r, c: a.c, x: caveR2(a.x), z: caveR2(a.z), idx: a.idx }; }), state: CAVE.quiz.state ? JSON.parse(JSON.stringify(CAVE.quiz.state)) : null, cur: CAVE.quiz.cur ? { id: CAVE.quiz.cur.q.id, difficulty: CAVE.quiz.cur.q.difficulty, answered: !!CAVE.quiz.cur.answered, chosen: CAVE.quiz.cur.chosen, correct: !!CAVE.quiz.cur.correct, reward: CAVE.quiz.cur.reward || 0, capped: !!CAVE.quiz.cur.capped } : null, last: CAVE.quiz.last || null }, quizError: CAVE.quizError || null,
    crystals: { meshes: CAVE.crystalMeshes.length, clusters: CAVE.clusterCount, gems: CAVE.crystalsN || 0, variant: 'hex-quartz' }, monBarMax: CAVE.monBarMaxPx || 0,
    org: CAVE.orgStat ? JSON.parse(JSON.stringify(CAVE.orgStat)) : null, orgError: CAVE.orgError || null, monError: CAVE.monError || null,
    saved: JSON.parse(JSON.stringify(CAVE_SAVE))
  };
}
function caveApiLayout() {
  if (!CAVE.built || !CAVE.S) return null;
  function dirs(r, c) { return caveCellNeighbors(CAVE.S, r, c).map(function (n) { return { dx: n.dx, dz: n.dz }; }); }
  return {
    seed: CAVE.seed, ymd: CAVE.ymd, n: CAVE_N,
    start: { r: CAVE.start.r, c: CAVE.start.c, x: caveCellX(CAVE.start.c), z: caveCellZ(CAVE.start.r), dirs: dirs(CAVE.start.r, CAVE.start.c) },
    exit: { r: CAVE.exit.r, c: CAVE.exit.c, x: caveCellX(CAVE.exit.c), z: caveCellZ(CAVE.exit.r), doorX: CAVE.exitPos.x, doorZ: CAVE.exitPos.z, dirs: dirs(CAVE.exit.r, CAVE.exit.c) },
    switches: CAVE.switches.map(function (s, i) { return { i: i, r: s.r, c: s.c, x: s.x, z: s.z, dirs: dirs(s.r, s.c) }; }),
    chests: CAVE.chests.map(function (s, i) { return { i: i, r: s.r, c: s.c, x: s.x, z: s.z, dirs: dirs(s.r, s.c) }; }),
    seals: CAVE.seals.map(function (s, i) { return { i: i, r1: s.r1, c1: s.c1, r2: s.r2, c2: s.c2, x: s.x, z: s.z, yaw: s.yaw }; }),
    guardian: CAVE.guardian ? { r: CAVE.guardian.r, c: CAVE.guardian.c, x: CAVE.guardian.x, z: CAVE.guardian.z } : null,
    monsters: CAVE.monsters.map(function (m) { return { i: m.i, kind: m.kind, boss: !!m.boss, r: m.r, c: m.c, x: caveR2(m.x), z: caveR2(m.z) }; }),
    corridor: { p: CAVE_P, t: CAVE_T, clear: caveR2(CAVE_P - CAVE_T), ceil: CAVE_H },
    path: (CAVE.path || []).map(function (c) { return { r: c.r, c: c.c }; })
  };
}
function caveApiGo(where) {
  if (!CAVE.built) return null;
  var p = CAVE.player, tgt = null;
  if (!where || where === 'start') { tgt = { x: caveCellX(CAVE.start.c), z: caveCellZ(CAVE.start.r) }; var sdir = caveCellNeighbors(CAVE.S, CAVE.start.r, CAVE.start.c)[0]; if (sdir) p.yaw = Math.atan2(sdir.dx, sdir.dz); }
  else if (where === 'exit') tgt = { x: caveCellX(CAVE.exit.c), z: caveCellZ(CAVE.exit.r) };
  else if (typeof where === 'string' && where.indexOf('switch') === 0) { var si = +where.slice(6) || 0; var s = CAVE.switches[si]; if (s) tgt = { x: s.x, z: s.z }; }
  else if (typeof where === 'string' && where.indexOf('chest') === 0) { var ci = +where.slice(5) || 0; var ch = CAVE.chests[ci]; if (ch) tgt = { x: ch.x, z: ch.z }; }
  else if (where === 'guardian' && CAVE.guardian) tgt = { x: CAVE.guardian.x, z: CAVE.guardian.z };
  else if (typeof where === 'string' && where.indexOf('seal') === 0) { var li = +where.slice(4) || 0; var sls = CAVE.seals[li]; if (sls) tgt = { x: sls.x, z: sls.z }; }
  else if (where === 'boss' && CAVE.monsters[3]) tgt = { x: CAVE.monsters[3].x, z: CAVE.monsters[3].z };
  else if (typeof where === 'string' && where.indexOf('monster') === 0) { var mi = +where.slice(7) || 0; var mo = CAVE.monsters[mi]; if (mo) tgt = { x: mo.x, z: mo.z }; }
  else if (where && typeof where === 'object' && isFinite(where.x) && isFinite(where.z)) tgt = { x: +where.x, z: +where.z };
  if (!tgt) return null;
  p.x = tgt.x; p.z = tgt.z;
  if (where && typeof where === 'object' && isFinite(where.yaw)) p.yaw = +where.yaw;
  else if (where && where !== 'start') {
    /* 오브젝트를 바라보도록 */
    var fx = Math.sin(p.yaw), fz = Math.cos(p.yaw);
    if (where === 'exit') { var dx = CAVE.exitPos.x - p.x, dz = CAVE.exitPos.z - p.z; if (Math.hypot(dx, dz) > 0.05) p.yaw = Math.atan2(dx, dz); }
  }
  var cc = caveCellOf(p.x, p.z);
  if (cc) { var k = cc.r + ',' + cc.c; if (!CAVE.visited[k]) { CAVE.visited[k] = 1; CAVE.visitedN++; } }
  CAVE.miniDirty = true; CAVE.near = null; CAVE.actKey = '~';
  return { x: p.x, z: p.z, yaw: p.yaw };
}
function caveApiSetPlayer(x, z, yaw, pitch) {
  var p = CAVE.player;
  if (isFinite(x)) p.x = +x; if (isFinite(z)) p.z = +z; if (isFinite(yaw)) p.yaw = +yaw; if (isFinite(pitch)) p.pitch = +pitch;
  return { x: p.x, z: p.z, yaw: p.yaw, pitch: p.pitch };
}
function caveIsoState() {
  var iso = CAVE.iso, base = iso.base || {}, last = iso.last || {};
  return {
    on: !!CAVE.open, since: iso.since, mainSkipFrames: iso.mainSkipFrames, openCount: iso.openCount, closeCount: iso.closeCount,
    base: base, cave: CAVE.open ? { calls: last.calls || 0, tris: last.tris || 0 } : null,
    savedMain: { calls: base.mainCalls || 0, tris: base.mainTris || 0, visibleObjects: base.mainVisible || 0, objects: base.mainObjects || 0, lights: base.mainLights || 0 },
    probe: iso.probe || null, probeCount: iso.probeCount || 0, lastClose: iso.lastClose || null,
    hero: CAVE.hero ? caveHeroState() : null, heroError: CAVE.heroError || null
  };
}
/* 검증 전용 A/B 실측 — 동굴이 열린 동안 본관 씬을 ‘한 프레임만’ 그려 비용을 재고 즉시 동굴 화면으로 되돌린다 */
function caveIsoProbe() {
  if (!CAVE.open || !CAVE.built || !CAVE.renderer) return null;
  var g = caveBridge(), st = g && g.state;
  if (!st || !st.scene || !st.camera) return null;
  var r = CAVE.renderer, rec = null;
  try {
    r.render(st.scene, st.camera);
    var info = r.info.render;
    rec = { calls: info.calls, tris: info.triangles, visible: 0, objects: 0, lights: 0 };
    st.scene.traverse(function (o) { rec.objects++; if (o.visible) rec.visible++; if (o.isLight) rec.lights++; });
    CAVE.iso.probe = rec; CAVE.iso.probeCount = (CAVE.iso.probeCount || 0) + 1;
  } catch (e) { rec = null; }
  try { r.render(CAVE.scene, CAVE.camera); CAVE.iso.last = { calls: r.info.render.calls, tris: r.info.render.triangles, frame: CAVE.frames }; } catch (e2) {}
  return rec;
}
function caveApiObject() {
  return {
    KEY: CAVE_KEY,
    open: caveMazeOpen,
    close: caveMazeClose,
    state: caveApiState,
    /* 🎬🐉 (?v=200) 장면 분리·한 장면 몰빵 검증용 */
    iso: caveIsoState,
    isoProbe: caveIsoProbe,
    hero: caveHeroState,
    layout: caveApiLayout,
    grid: function () { return CAVE.S ? CAVE.S.map(function (row) { return row.slice(); }) : null; },
    verify: function () {
      if (!CAVE.built || !CAVE.plan) {
        /* 아직 안 열었으면 저장 없이 계산만 해 본다(날짜 시드) */
        var ymd = caveToday(), seed = caveSeedFromYmd(ymd), S = caveCarve(seed), plan = cavePlan(S, seed);
        var keep = { seed: CAVE.seed, ymd: CAVE.ymd };
        CAVE.seed = seed; CAVE.ymd = ymd;
        var v0 = caveBfsCheck(S, plan);
        CAVE.seed = keep.seed; CAVE.ymd = keep.ymd;
        return v0;
      }
      return caveBfsCheck(CAVE.S, CAVE.plan);
    },
    go: caveApiGo,
    setPlayer: caveApiSetPlayer,
    face: function (x, z) {
      var dx = x - CAVE.player.x, dz = z - CAVE.player.z;
      CAVE.player.yaw = Math.atan2(dx, dz); return CAVE.player.yaw;
    },
    act: caveContextAct,
    reset: function () { caveRunReset(); return true; },
    near: function () { return CAVE.near ? { kind: CAVE.near.kind, idx: CAVE.near.idx, key: CAVE.near.key, label: CAVE.near.label } : null; },
    flash: caveFlashCycle,
    setFlash: function (n) { CAVE.flash = ((+n || 0) % 3 + 3) % 3; if (CAVE.el.flash) CAVE.el.flash.textContent = CAVE_FLASH_LABEL[CAVE.flash]; return CAVE.flash; },
    frame: function (dt) { return caveMazeFrame(dt || 0.016); },
    save: function () { caveSaveLoad(); return { day: CAVE_SAVE.day, chest: CAVE_SAVE.chest.slice(), seal: CAVE_SAVE.seal.slice(), guard: !!CAVE_SAVE.guard, mos: CAVE_SAVE.mos.slice(), boss: !!CAVE_SAVE.boss, exit: CAVE_SAVE.exit, clears: CAVE_SAVE.clears, bestSteps: CAVE_SAVE.bestSteps }; },
    resetSave: function () {
      try { localStorage.removeItem(CAVE_KEY); } catch (e) {}
      CAVE_SAVE.loaded = false; CAVE_SAVE.day = ''; CAVE_SAVE.chest = [false, false, false]; CAVE_SAVE.seal = [false, false]; CAVE_SAVE.guard = false; CAVE_SAVE.exit = false; CAVE_SAVE.clears = 0; CAVE_SAVE.bestSteps = 0; CAVE_SAVE.mos = [false, false, false]; CAVE_SAVE.boss = false;
      caveSaveLoad(); return caveApiObject().save();
    },
    /* 👾 ⚔️ (?v=190) 몬스터 전투 — 검증용 */
    attack: caveMonsterAttack,
    hurt: function (n) { return cavePlayerHurt(n == null ? 10 : +n, null); },
    setHp: function (n) { CAVE.playerHp = Math.max(1, Math.min(100, Math.round(+n || 100))); caveHpPaint(true); return CAVE.playerHp; },
    hp: function () { return { hp: Math.round(CAVE.playerHp), shown: !!(CAVE.el.hp && !CAVE.el.hp.classList.contains('hidden')), label: CAVE.el.hpLabel ? CAVE.el.hpLabel.textContent : '' }; },
    monsters: function () { return caveApiState().monsters; },
    slashes: function () { return { slashes: CAVE.slashes, last: CAVE.lastSlash, fx: CAVE.fx.length, frags: CAVE.frags.length, cd: CAVE.slashCd }; },
    view: caveViewToggle,
    setView: function (v) { return caveViewSet(v); },
    purgeFx: cavePurgeFx,
    tapAt: function (cx, cy) { return caveTapAt(cx, cy); },
    screen: function (x, y, z) {
      var THREE = window.THREE; if (!THREE || !CAVE.camera || !CAVE.el.root) return null;
      var v = new THREE.Vector3(x, y, z).project(CAVE.camera), rc = CAVE.el.root.getBoundingClientRect();
      return { x: Math.round(rc.left + (v.x * 0.5 + 0.5) * rc.width), y: Math.round(rc.top + (-v.y * 0.5 + 0.5) * rc.height), front: v.z < 1, ndcZ: Math.round(v.z * 1000) / 1000 };
    },
    gems: function () { return (CAVE.crystalData || []).map(function (c, i) { return { i: i, x: caveR2(c.x), y: caveR2(c.y), z: caveR2(c.z), color: c.color }; }); },
    lowFx: function () { return CAVE.lowFx; },
    /* 🔊 (?v=191) 음향 — 검증용 */
    sfx: function () { return caveSfxState(); },
    sfxToggle: function () { return caveSfxToggle(); },
    sfxStart: function () { return CAVE.sfxOn ? caveSfxStart() : false; },
    sfxUnlock: function () { CAVE.sfxUnlocked = false; caveSfxUnlock(); return caveSfxState(); },
    /* ❓ (?v=191) 상식 퀴즈 — 검증용 */
    quizState: function () {
      var st = CAVE.quiz.state || caveQuizStateLoad();
      return { loaded: !!CAVE.quiz.loaded, source: CAVE.quiz.source || '', count: CAVE.quiz.bank && CAVE.quiz.bank.questions ? CAVE.quiz.bank.questions.length : 0, meta: CAVE.quiz.bank ? CAVE.quiz.bank.meta : null, modalOpen: !!CAVE.quiz.modalOpen, altars: CAVE.quiz.altars.length, state: JSON.parse(JSON.stringify(st)), cur: caveApiState().quiz.cur, last: CAVE.quiz.last || null, lastId: CAVE.quiz.lastId || null };
    },
    quizLoad: function () { return caveQuizLoadBank().then(function (b) { return { count: b.questions.length, source: CAVE.quiz.source }; }); },
    quizOpen: function (i) { return caveQuizOpen(i || 0, 'api'); },
    quizGuard: function () { return { armed: caveQuizArmed(), guard: caveQuizGuardActive(), armedAt: CAVE.quiz.armedAt || 0, now: caveWallNow(), armMs: CAVE_QUIZ_ARM_MS, blocked: CAVE.quiz.blocked || 0, openedBy: CAVE.quiz.openedBy || '', openCount: CAVE.quiz.openCount || 0, pressAt: CAVE.quiz.pressAt || 0, pressUpAt: CAVE.quiz.pressUpAt || 0, locked: !!(CAVE.el && CAVE.el.quizOpts && CAVE.el.quizOpts.classList.contains('cq-locked')), pe: CAVE.el && CAVE.el.quizOpts ? (CAVE.el.quizOpts.style.pointerEvents || '') : '' }; },
    audio: function () { return caveSfxState(); },
    audioStop: function (why) { return caveSfxStop(why || 'api'); },
    audioReturn: caveAudioReturn,
    audioAlive: caveAudioAlive,
    quizAnswer: function (i) { return caveQuizAnswer(i); },
    quizClose: function () { return caveQuizClose(); },
    quizPick: function () { return caveQuizPick(); },
    quizReset: function () { try { localStorage.removeItem(CAVE_QUIZ_KEY); } catch (e) {} CAVE.quiz.state = null; CAVE.quiz.last = null; CAVE.quiz.lastId = null; return caveQuizStateLoad(); },
    avatarScale: function () { return CAVE.av && CAVE.av.grp ? Math.round(CAVE.av.grp.scale.x * 1000) / 1000 : null; }
  };
}
try { if (typeof window !== 'undefined') window.CAVE_API = caveApiObject(); } catch (e) {}

/* ── 전역 공개 — template(__gallery·tower·로더)이 이 이름으로 읽는다 ── */
window.CAVE_KEY = CAVE_KEY; window.CAVE_N = CAVE_N; window.CAVE_P = CAVE_P; window.CAVE_U = CAVE_U; window.CAVE_T = CAVE_T; window.CAVE_H = CAVE_H;
window.CAVE_R = CAVE_R; window.CAVE_SPEED = CAVE_SPEED; window.CAVE_TURN = CAVE_TURN; window.CAVE_EYE = CAVE_EYE; window.CAVE_NEAR = CAVE_NEAR; window.CAVE_STRIDE = CAVE_STRIDE;
window.CAVE_CRY_RANGE = CAVE_CRY_RANGE; window.CAVE_MON_RANGE = CAVE_MON_RANGE; window.CAVE_PAL = CAVE_PAL; window.CAVE_FLASH_LABEL = CAVE_FLASH_LABEL; window.CAVE_VIEW_LABEL = CAVE_VIEW_LABEL; window.CAVE_VER = CAVE_VER;
window.CAVE_AV_SCALE = CAVE_AV_SCALE; window.CAVE_SFX_KEY = CAVE_SFX_KEY; window.CAVE_QUIZ_KEY = CAVE_QUIZ_KEY; window.CAVE_QUIZ_DAILY_CAP = CAVE_QUIZ_DAILY_CAP; window.CAVE_QUIZ_REWARD = CAVE_QUIZ_REWARD; window.CAVE_AGGRO_DIST = CAVE_AGGRO_DIST;
window.CAVE_SFX_OFF_LABEL = CAVE_SFX_OFF_LABEL; window.CAVE_SFX_ON_LABEL = CAVE_SFX_ON_LABEL; window.CAVE_SAVE = CAVE_SAVE; window.CAVE = CAVE; window.caveBridge = caveBridge; window.caveToast = caveToast;
window.caveReward = caveReward; window.caveQuest = caveQuest; window.caveToday = caveToday; window.caveLowFxRead = caveLowFxRead; window.caveRnd = caveRnd; window.caveSeedFromYmd = caveSeedFromYmd;
window.caveR2 = caveR2; window.caveLin = caveLin; window.caveHexLin = caveHexLin; window.caveGxX = caveGxX; window.caveGzZ = caveGzZ; window.caveCellX = caveCellX;
window.caveCellZ = caveCellZ; window.caveCellOf = caveCellOf; window.caveCarve = caveCarve; window.caveCellNeighbors = caveCellNeighbors; window.caveBfs = caveBfs; window.cavePlan = cavePlan;
window.caveBfsCheck = caveBfsCheck; window.cavePath = cavePath; window.cavePlanCrystals = cavePlanCrystals; window.caveSealTex = caveSealTex; window.caveSaveLoad = caveSaveLoad; window.caveSaveWrite = caveSaveWrite;
window.caveChestClaimedN = caveChestClaimedN; window.caveCanvasTex = caveCanvasTex; window.caveRockTex = caveRockTex; window.caveFloorTex = caveFloorTex; window.caveHaloTex = caveHaloTex; window.caveBeamTex = caveBeamTex;
window.caveGlyphTex = caveGlyphTex; window.caveTexCache = caveTexCache; window.caveQuartzTex = caveQuartzTex; window.caveQuartzEmisTex = caveQuartzEmisTex; window.caveBasaltTex = caveBasaltTex; window.caveScaleTex = caveScaleTex;
window.caveFissureTex = caveFissureTex; window.caveGeoMerge = caveGeoMerge; window.caveQuartzPrismGeo = caveQuartzPrismGeo; window.caveClusterBasePart = caveClusterBasePart; window.caveCrystalClusterGeo = caveCrystalClusterGeo; window.caveQuartzMaterial = caveQuartzMaterial;
window.caveBuildCrystalCluster = caveBuildCrystalCluster; window.caveSstep = caveSstep; window.caveN3 = caveN3; window.caveColorAttr = caveColorAttr; window.caveWallGeo = caveWallGeo; window.cavePillarGeo = cavePillarGeo;
window.caveBoulderGeo = caveBoulderGeo; window.caveSpikeGeo = caveSpikeGeo; window.caveCeilHeight = caveCeilHeight; window.cavePuddleTex = cavePuddleTex; window.caveWetTex = caveWetTex; window.caveShaftCone = caveShaftCone;
window.caveBuildHeroFx = caveBuildHeroFx; window.caveMotesTick = caveMotesTick; window.caveHeroTick = caveHeroTick; window.caveHeroState = caveHeroState; window.caveAddInstanced = caveAddInstanced; window.caveBuildCavern = caveBuildCavern;
window.caveDisposeScene = caveDisposeScene; window.caveMainRenderer = caveMainRenderer; window.caveBuildScene = caveBuildScene; window.cavePaintPortal = cavePaintPortal; window.caveWeaponKind = caveWeaponKind; window.caveSlashTools = caveSlashTools;
window.caveCrystalHpMax = caveCrystalHpMax; window.caveCrystalBlock = caveCrystalBlock; window.caveBuildCrystals = caveBuildCrystals; window.caveSpawnSlashFx = caveSpawnSlashFx; window.caveCrystalShatter = caveCrystalShatter; window.caveCrystalSlash = caveCrystalSlash;
window.caveCrystalBreak = caveCrystalBreak; window.caveCrystalReset = caveCrystalReset; window.caveSlashTick = caveSlashTick; window.CAVE_MON_DMG = CAVE_MON_DMG; window.CAVE_MON_DEF = CAVE_MON_DEF; window.caveMosDeadN = caveMosDeadN;
window.cavePlanMonsters = cavePlanMonsters; window.caveCragGeo = caveCragGeo; window.caveHornGeo = caveHornGeo; window.caveClawGeo = caveClawGeo; window.caveWingGeo = caveWingGeo; window.caveBuildMonsterModel = caveBuildMonsterModel;
window.caveMonsterMergeGroup = caveMonsterMergeGroup; window.caveMonBarInit = caveMonBarInit; window.caveMonBarDraw = caveMonBarDraw; window.caveBuildMonsters = caveBuildMonsters; window.caveMonGlow = caveMonGlow; window.caveMonAnim = caveMonAnim;
window.caveMonWeaponTier = caveMonWeaponTier; window.caveMonsterAttack = caveMonsterAttack; window.caveMonsterDie = caveMonsterDie; window.cavePlayerHurt = cavePlayerHurt; window.cavePlayerDown = cavePlayerDown; window.caveMonsterReset = caveMonsterReset;
window.caveAggroPaint = caveAggroPaint; window.caveBossHudPaint = caveBossHudPaint; window.caveMonsterTick = caveMonsterTick; window.caveCombatFxTick = caveCombatFxTick; window.caveDamagePopup = caveDamagePopup; window.caveRemovePopup = caveRemovePopup;
window.caveRemoveRing = caveRemoveRing; window.caveShockRing = caveShockRing; window.caveMonsterBurst = caveMonsterBurst; window.caveHitSpark = caveHitSpark; window.caveSfxPrefRead = caveSfxPrefRead; window.caveSfxPrefWrite = caveSfxPrefWrite;
window.caveAudioStats = caveAudioStats; window.caveAudioAlive = caveAudioAlive; window.caveAudioBlocked = caveAudioBlocked; window.caveSfxState = caveSfxState; window.caveSfxLabel = caveSfxLabel; window.caveAudioTimer = caveAudioTimer;
window.caveAudioTimerClear = caveAudioTimerClear; window.caveAudioVoice = caveAudioVoice; window.caveAudioCut = caveAudioCut; window.caveAudioStopAll = caveAudioStopAll; window.caveSfxCtxBuild = caveSfxCtxBuild; window.caveSfxStart = caveSfxStart;
window.caveSfxStop = caveSfxStop; window.caveSfxToggle = caveSfxToggle; window.caveSfxUnlock = caveSfxUnlock; window.caveSfxTick = caveSfxTick; window.caveSfxNoise = caveSfxNoise; window.caveSfxDrop = caveSfxDrop;
window.caveSfxHeart = caveSfxHeart; window.caveSfxOneShot = caveSfxOneShot; window.caveSfxWhoosh = caveSfxWhoosh; window.caveSfxShatter = caveSfxShatter; window.caveSfxRumble = caveSfxRumble; window.caveSfxQuiz = caveSfxQuiz;
window.caveTone = caveTone; window.caveHitSound = caveHitSound; window.caveVictoryChime = caveVictoryChime; window.caveHurtSound = caveHurtSound; window.caveTelSound = caveTelSound; window.caveAudioVisibility = caveAudioVisibility;
window.caveAudioPageHide = caveAudioPageHide; window.caveAudioPageShow = caveAudioPageShow; window.caveAudioFreeze = caveAudioFreeze; window.caveAudioReturn = caveAudioReturn; window.CAVE_QUIZ_FALLBACK = CAVE_QUIZ_FALLBACK; window.caveQuizIconTex = caveQuizIconTex;
window.caveQuizLoadBank = caveQuizLoadBank; window.caveQuizStateLoad = caveQuizStateLoad; window.caveQuizStateSave = caveQuizStateSave; window.caveQuizPick = caveQuizPick; window.caveQuizBadge = caveQuizBadge; window.caveQuizRender = caveQuizRender;
window.caveEsc = caveEsc; window.CAVE_QUIZ_ARM_MS = CAVE_QUIZ_ARM_MS; window.caveQuizGuardActive = caveQuizGuardActive; window.caveQuizArmed = caveQuizArmed; window.caveQuizGuardRelease = caveQuizGuardRelease; window.caveQuizArmGuard = caveQuizArmGuard;
window.caveQuizOpen = caveQuizOpen; window.caveQuizShowResult = caveQuizShowResult; window.caveQuizAnswer = caveQuizAnswer; window.caveQuizClose = caveQuizClose; window.cavePlanQuiz = cavePlanQuiz; window.caveBuildQuizAltars = caveBuildQuizAltars;
window.caveQuizAltarTick = caveQuizAltarTick; window.caveSolidCell = caveSolidCell; window.caveHitAt = caveHitAt; window.caveMove = caveMove; window.cavePaintObjects = cavePaintObjects; window.caveFindNear = caveFindNear;
window.caveNearChanged = caveNearChanged; window.caveSwitchOn = caveSwitchOn; window.caveChestOpen = caveChestOpen; window.caveContextAct = caveContextAct; window.caveConfettiBuild = caveConfettiBuild; window.caveWin = caveWin;
window.caveRunReset = caveRunReset; window.caveHudPaint = caveHudPaint; window.caveHpPaint = caveHpPaint; window.caveMiniDraw = caveMiniDraw; window.caveMazeFrame = caveMazeFrame; window.caveUpdate = caveUpdate;
window.caveStickSet = caveStickSet; window.caveOnStickDown = caveOnStickDown; window.caveOnStickMove = caveOnStickMove; window.caveOnStickUp = caveOnStickUp; window.caveOnCvDown = caveOnCvDown; window.caveOnCvMove = caveOnCvMove;
window.caveOnCvUp = caveOnCvUp; window.caveOnKeyDown = caveOnKeyDown; window.caveOnKeyUp = caveOnKeyUp; window.caveBindInput = caveBindInput; window.caveSfxGesture = caveSfxGesture; window.caveFlashCycle = caveFlashCycle;
window.caveWallNow = caveWallNow; window.caveViewLabel = caveViewLabel; window.caveViewSet = caveViewSet; window.caveViewToggle = caveViewToggle; window.caveAvatarBorrow = caveAvatarBorrow; window.caveAvatarRestore = caveAvatarRestore;
window.caveFxWallCheck = caveFxWallCheck; window.cavePurgeFx = cavePurgeFx; window.caveCamBlocked = caveCamBlocked; window.CAVE_TOUCH_REACH = CAVE_TOUCH_REACH; window.CAVE_TAP_MOVE = CAVE_TAP_MOVE; window.CAVE_TAP_MS = CAVE_TAP_MS;
window.cavePickAt = cavePickAt; window.caveRemoveSparkle = caveRemoveSparkle; window.caveGemSparkle = caveGemSparkle; window.caveSparkleTick = caveSparkleTick; window.caveAudioCtx = caveAudioCtx; window.caveGemChime = caveGemChime;
window.caveTapAt = caveTapAt; window.caveUpdateThirdPerson = caveUpdateThirdPerson; window.caveBindEls = caveBindEls; window.caveResize = caveResize; window.caveMazeOpen = caveMazeOpen; window.caveMazeClose = caveMazeClose;
window.caveApiState = caveApiState; window.caveApiLayout = caveApiLayout; window.caveApiGo = caveApiGo; window.caveApiSetPlayer = caveApiSetPlayer; window.caveIsoState = caveIsoState; window.caveIsoProbe = caveIsoProbe;
window.caveApiObject = caveApiObject;
})();
