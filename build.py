#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""index.template.html + src/*.js (+ exhibits.json, catalog.json, news.json) + three.min.js → index.html 빌드.

index.html 은 three.js 와 기본 전시 데이터를 품고 있어서,
파일 하나만 있어도(오프라인·file://) 전시관이 열립니다.

🪄 (?v=149) 1단계-B 경량화 — 기본 빌드는 8개 모듈을 **외부 지연 청크 js/<name>.js** 로 분리한다.
  · index.html 안에는 1층 필수(템플릿 main JS + tower.js + three.js)만 인라인한다.
  · 8개 모듈(층 4: lab·accounting·journal27·healing108 / 데크 4: farm·fishing·space_branches·paraglide)은
    필요할 때(층 진입·해변 데크 진입) template 로더가 `js/<name>.js?v=149` 로 받는다.
  · 각 외부 청크는 build.py 가 IIFE 래퍼를 씌워 만든다:
      (function(){ 'use strict'; var G = window.__G; var $ = G.$, state = G.state, …;
        <원본 src/<name>.js 본문>
        window.buildLabFloor = buildLabFloor; …   /* template·tower 가 읽는 전역 공개 */
      })();
  · 잠금 게이트(LAB_LOCK·labLocked·labRequireAdmin …)와 labCanvasTex·labEsc 는
    index.template.html 본문(상주)에 있고, 8개 모듈은 window.__G(getter)로 그 값을 읽는다.

  python3 build.py            → index.html + js/*.js (지연 로딩 1단계-B)
  python3 build.py --single   → 기존 방식: 8개 모듈도 index.html 안에 인라인(오프라인 단일 파일·롤백용)

전시 데이터 세 가지
  · exhibits.json = 부스·종목·판넬에 걸린 쇼츠(1번 판넬은 자동 최신, 2~5번은 기본값)
  · catalog.json  = 노래를 뺀 채널 전체 아카이브 — 편집 화면의 '전체 영상' 목록.
                    없으면 내장하지 않고 전시관 데이터만으로 동작합니다.
  · news.json     = 📺 뉴스 TV(국제상품 주요 뉴스) 화면에 아래→위로 흐르는 뉴스 목록.
                    없으면 화면은 '뉴스 준비 중' 상태로 남습니다.
서버로 열면 세 파일을 항상 먼저 읽으므로, 파일을 갱신하면 새로고침만으로 반영됩니다.

    python3 build.py
"""
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
TPL = os.path.join(HERE, "src", "index.template.html")
TOWER = os.path.join(HERE, "src", "tower.js")
FARM = os.path.join(HERE, "src", "farm.js")
FISH = os.path.join(HERE, "src", "fishing.js")
LAB = os.path.join(HERE, "src", "lab.js")
ACCT = os.path.join(HERE, "src", "accounting.js")
JOURNAL = os.path.join(HERE, "src", "journal27.js")
HEAL = os.path.join(HERE, "src", "healing108.js")
SPACE = os.path.join(HERE, "src", "space_branches.js")
PARAGLIDE = os.path.join(HERE, "src", "paraglide.js")
DOKDO_WALK = os.path.join(HERE, "src", "dokdo_walk.js")
DOKDO_CAVE = os.path.join(HERE, "src", "dokdo_cave_maze.js")
STOCK_HALL = os.path.join(HERE, "src", "stock_hall.js")          # 🏛️ (?v=196) 국내상품관
STOCKS_HALL = os.path.join(HERE, "stocks_hall.json")             # 🏛️ (?v=196) 주식 데이터(데이터 주도형)
THREE = os.path.join(HERE, "vendor", "three.min.js")
CSS3D = os.path.join(HERE, "vendor", "CSS3DRenderer.js")
DATA = os.path.join(HERE, "exhibits.json")
CATALOG = os.path.join(HERE, "catalog.json")
NEWS = os.path.join(HERE, "news.json")
BRIEF = os.path.join(HERE, "secretary_brief.json")
TREASURES = os.path.join(HERE, "treasures.json")
OUT = os.path.join(HERE, "index.html")
JS_DIR = os.path.join(HERE, "js")

# ── 🪄 (?v=149) 1단계-B 지연 로딩 청크 설정 ────────────────────────────────────────────
LAZY_VER = "202"
# (모듈 이름, index.template.html 안의 자리표시자, 원본 소스 경로)
LAZY_MODULES = [
    ("paraglide", "/*__PARAGLIDE_JS__*/", PARAGLIDE),
    ("farm", "/*__FARM_JS__*/", FARM),
    ("fishing", "/*__FISH_JS__*/", FISH),
    ("lab", "/*__LAB_JS__*/", LAB),
    ("accounting", "/*__ACCT_JS__*/", ACCT),
    ("journal27", "/*__JOURNAL_JS__*/", JOURNAL),
    ("healing108", "/*__HEAL108_JS__*/", HEAL),
    ("space_branches", "/*__SPACE_BRANCHES_JS__*/", SPACE),
    ("dokdo_walk", "/*__DOKDO_WALK_JS__*/", DOKDO_WALK),
    ("dokdo_cave_maze", "/*__DOKDO_CAVE_JS__*/", DOKDO_CAVE),
    ("stock_hall", "/*__STOCK_HALL_JS__*/", STOCK_HALL),
]
# 각 모듈이 main 스코프에서 읽는 심볼(정적 분석으로 확인한 전수 목록 — window.__G getter 이름과 같다).
#   main     : index.template.html main IIFE 스코프(템플릿 함수·객체 + 상주 잠금 게이트/헬퍼)
#   tower    : src/tower.js(인라인) 스코프
#   extra    : 다른 지연 모듈을 호출 시점에 전역(window)으로 읽는 어댑터 줄
LAZY_DEPS = {
    "lab": {
        "main": ["$", "OUT_LAYER", "PANELS", "PNL", "PRICES", "hideOverlay", "labCanvasTex", "labEsc",
                 "labLockBind", "labLocked", "labRequireAdmin", "makeNameTag", "maxAniso", "pnlOnLabOrder",
                 "setFloor", "setLayerDeep", "showOverlay", "state", "toast", "updateCamera"],
        "tower": ["TW", "twBox", "twCyl", "twMarbleTexture", "twSrgbMats", "twTextTexture"],
        # spbWhoosh(space_branches) 는 첫 줄에서 typeof 가드로 동적 전역 참조 — 어댑터 불필요
    },
    "accounting": {
        "main": ["$", "ACCT_DOOR", "FLOOR2_Y", "LAB_LOCK", "MEETING_ROOM", "PANELS", "adminDeviceMark",
                 "animateFigure", "hideOverlay", "labLocked", "makeFigure", "makeNameTag", "maxAniso",
                 "showBubble", "showOverlay", "state", "toast"],
        "tower": ["twBox", "twMarbleTexture"],
        # LAB_ORDER(lab) 는 typeof 가드로 동적 전역 참조 — 어댑터 불필요
    },
    "journal27": {
        "main": ["$", "OUT_LAYER", "PANELS", "REALTIME", "adminDeviceRemembered", "hideOverlay",
                 "labCanvasTex", "labEsc", "labLocked", "makeNameTag", "setLayerDeep", "showOverlay",
                 "state", "toast"],
        "tower": ["TW", "twBox", "twCyl", "twLuxMats", "twMarbleTexture", "twRoomMats", "twTextTexture"],
    },
    "healing108": {
        "main": ["AMBIENCE", "OUT_LAYER", "fontOf", "labCanvasTex", "maxAniso", "roundRect",
                 "setLayerDeep", "state", "toast"],
        "tower": ["TW", "twBox", "twCyl", "twLuxMats", "twMarbleTexture", "twRoomMats", "twTextTexture"],
    },
    "space_branches": {
        "main": ["$", "CN_PIPED", "DKD", "MAT", "PANELS", "PNL", "SPACE_AUDIO", "animateFigure",
                 "animateSeatedAny", "chairmanRemembered", "chatName", "cnFetchJson", "cnFmtDur", "dkdLoad",
                 "dkdReward", "exchClose", "exchOpen", "exchPaintKiosk", "hideOverlay", "makeFigure",
                 "makeRabbitFigure", "maxAniso", "pnlLoad", "setActiveZone", "showOverlay", "state",
                 "teleport", "toast", "trKstDate", "updateBlink", "makeVisitorFigure", "savedAvatarShape",
                 "savedAvatarColor", "POWER"],
        "tower": ["twLuxMats"],
    },
    "paraglide": {
        "main": ["AMBIENCE", "DECK_SURF", "DOKDO_LIVE", "OUT_LAYER", "dkdReward", "maxAniso", "setLayerDeep",
                 "standUp", "state", "teleport", "toast", "trKstDate", "updateCamera", "POWER"],
        "tower": ["TW", "towerFloorY", "towerRide", "towerSpawn", "towerView", "twBox", "twCyl",
                  "twLuxMats", "twRoomMats", "twTextTexture"],
    },
    "farm": {
        "main": ["$", "DKD", "RANK", "dkdFmt", "dkdReward", "hideOverlay", "maxAniso", "showOverlay",
                 "state", "toast", "trKstDate"],
        "tower": ["twBox", "twCyl", "twTextTexture"],
    },
    "dokdo_walk": {
        "main": ["$", "state", "toast", "I18N", "setLayerDeep", "OUT_LAYER", "SEA_Y", "teleport", "updateCamera",
                 "fontOf", "maxAniso", "DECK_SURF", "TW", "twTextTexture", "animateFigure", "makeGull", "POWER"],
        "tower": [],
    },
    "dokdo_cave_maze": {
        # 🕳️ (?v=186) 독도 해식동굴 미로 — 자체 THREE 씬 · window.__G getter(toast·dkdReward·questEvent·trKstDate·maxAniso)만 사용
        "main": [],
        "tower": [],
    },
    "stock_hall": {
        # 🏛️ (?v=196) 국내상품관 — 연결 통로·월가풍 중앙홀·해외/국내주식 6테마방·3F 회장님 전용 연구실
        "main": ["$", "state", "toast", "showOverlay", "hideOverlay", "maxAniso", "labLocked", "labRequireAdmin",
                 "teleport", "setActiveZone", "animateFigure"],
        "tower": [],
    },
    "fishing": {
        "main": ["$", "DKD", "RANK", "dkdFmt", "dkdReward", "hideOverlay", "showOverlay", "state", "toast",
                 "trKstDate", "I18N"],
        "tower": ["twBox", "twCyl", "twTextTexture"],
        # fishMats() → farmMats() (farm.js) — same-file 래퍼 지역 변수 대신 호출 시점 전역 위임
        # (데크 진입 시 farm → fishing 순서로 빌드되므로 호출 시 window.farmMats 는 항상 있다)
        "extra": ["function farmMats() { return window.farmMats.apply(this, arguments); }"],
    },
}


def _load_json(path):
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def _embed(obj) -> str:
    """html 안에 넣을 수 있게 </ 를 이스케이프한 JSON 문자열."""
    return json.dumps(obj, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")


def _top_decls(src: str):
    """모듈 최상위 선언 이름(함수·var) 목록 — 외부 공개(window.<name> = <name>)용.
    esprima 가 있으면 AST 로, 없으면 정규식(최상위 `function name(` · `var name = …`)으로 뽑는다."""
    try:
        import esprima  # type: ignore
        tree = esprima.parseScript(src)
        names = []
        for st in tree.body:
            if st.type == "FunctionDeclaration" and st.id:
                names.append(st.id.name)
            elif st.type == "VariableDeclaration":
                for d in st.declarations:
                    if d.id.type == "Identifier":
                        names.append(d.id.name)
        return names
    except Exception:
        names = []
        for line in src.split("\n"):
            m = re.match(r"^function\s+([A-Za-z_$][\w$]*)\s*\(", line)
            if m:
                names.append(m.group(1))
                continue
            m = re.match(r"^var\s+", line)
            if m:
                depth, cur = 0, ""
                for ch in line[m.end():]:
                    if ch in "([{":
                        depth += 1
                    elif ch in ")]}":
                        depth -= 1
                    if ch == "," and depth == 0:
                        nm = re.match(r"\s*([A-Za-z_$][\w$]*)", cur)
                        if nm:
                            names.append(nm.group(1))
                        cur = ""
                    else:
                        cur += ch
                nm = re.match(r"\s*([A-Za-z_$][\w$]*)", cur)
                if nm:
                    names.append(nm.group(1))
        return names


def _wrap_lazy(name: str, src: str) -> str:
    """지연 청크 js/<name>.js 내용 — IIFE 래퍼(브리지 별칭 + 원본 본문 + 전역 공개)."""
    deps = LAZY_DEPS.get(name, {})
    out = []
    out.append("/* %s.js — ?v=%s 1단계-B 지연 로딩 청크 · 원본 src/%s.js · build.py 가 생성(직접 수정하지 말 것) */" % (name, LAZY_VER, name))
    out.append("(function () {")
    out.append("'use strict';")
    out.append("var G = window.__G;")
    alias = []
    for n in deps.get("main", []):
        alias.append("var %s = G.%s;" % (n, n))
    for n in deps.get("tower", []):
        alias.append("var %s = G.%s;" % (n, n))
    if alias:
        out.append(" ".join(alias))
    for extra in deps.get("extra", []):
        out.append(extra)
    out.append(src)
    names = _top_decls(src)
    out.append("/* ── 전역 공개 — template(__gallery·tower·로더)이 이 이름으로 읽는다 ── */")
    for i in range(0, len(names), 6):
        out.append(" ".join("window.%s = %s;" % (n, n) for n in names[i:i + 6]))
    out.append("})();")
    out.append("")
    return "\n".join(out)


def main():
    single = "--single" in sys.argv[1:]
    with open(TPL, encoding="utf-8") as f:
        tpl = f.read()
    with open(TOWER, encoding="utf-8") as f:
        tower_js = f.read()
    if "</script" in tower_js.lower():
        raise SystemExit("src/tower.js 안에 </script> 문자열이 있어 그대로 넣을 수 없습니다.")
    with open(FARM, encoding="utf-8") as f:
        farm_js = f.read()
    if "</script" in farm_js.lower():
        raise SystemExit("src/farm.js 안에 </script> 문자열이 있어 그대로 넣을 수 없습니다.")
    with open(FISH, encoding="utf-8") as f:
        fish_js = f.read()
    if "</script" in fish_js.lower():
        raise SystemExit("src/fishing.js 안에 </script> 문자열이 있어 그대로 넣을 수 없습니다.")
    with open(LAB, encoding="utf-8") as f:
        lab_js = f.read()
    if "</script" in lab_js.lower():
        raise SystemExit("src/lab.js 안에 </script> 문자열이 있어 그대로 넣을 수 없습니다.")
    # 💼 (?v=122) 경리과 — 장부 데이터(accounting.json)는 페이지에 내장하지 않고,
    #   화면을 열 때(내부 장부는 회장님 PIN 뒤에서) 그때 fetch 한다. 3F 연구실과 같은 방식.
    with open(ACCT, encoding="utf-8") as f:
        acct_js = f.read()
    if "</script" in acct_js.lower():
        raise SystemExit("src/accounting.js 안에 </script> 문자열이 있어 그대로 넣을 수 없습니다.")
    with open(JOURNAL, encoding="utf-8") as f:
        journal_js = f.read()
    if "</script" in journal_js.lower():
        raise SystemExit("src/journal27.js 안에 </script> 문자열이 있어 그대로 넣을 수 없습니다.")
    with open(HEAL, encoding="utf-8") as f:
        heal_js = f.read()
    if "</script" in heal_js.lower():
        raise SystemExit("src/healing108.js 안에 </script> 문자열이 있어 그대로 넣을 수 없습니다.")
    with open(SPACE, encoding="utf-8") as f:
        space_js = f.read()
    if "</script" in space_js.lower():
        raise SystemExit("src/space_branches.js 안에 </script> 문자열이 있어 그대로 넣을 수 없습니다.")
    with open(DOKDO_WALK, encoding="utf-8") as f:
        dkw_js = f.read()
    if "</script" in dkw_js.lower():
        raise SystemExit("src/dokdo_walk.js 안에 </script> 문자열이 있어 그대로 넣을 수 없습니다.")
    with open(DOKDO_CAVE, encoding="utf-8") as f:
        cave_js = f.read()
    if "</script" in cave_js.lower():
        raise SystemExit("src/dokdo_cave_maze.js 안에 </script> 문자열이 있어 그대로 넣을 수 없습니다.")
    with open(STOCK_HALL, encoding="utf-8") as f:
        sh_js = f.read()
    if "</script" in sh_js.lower():
        raise SystemExit("src/stock_hall.js 안에 </script> 문자열이 있어 그대로 넣을 수 없습니다.")
    stocks_hall = None
    if os.path.exists(STOCKS_HALL):
        try:
            stocks_hall = _load_json(STOCKS_HALL)
            if not stocks_hall.get("regions"):
                stocks_hall = None
        except ValueError as e:
            raise SystemExit(f"stocks_hall.json 을 읽지 못했습니다: {e}")
    with open(PARAGLIDE, encoding="utf-8") as f:
        pg_js = f.read()
    if "</script" in pg_js.lower():
        raise SystemExit("src/paraglide.js 안에 </script> 문자열이 있어 그대로 넣을 수 없습니다.")
    with open(THREE, encoding="utf-8") as f:
        three = f.read()
    with open(CSS3D, encoding="utf-8") as f:
        css3d = f.read()
    if "</script" in css3d.lower():
        raise SystemExit("vendor/CSS3DRenderer.js 안에 </script> 문자열이 있어 그대로 넣을 수 없습니다.")
    data = _load_json(DATA)

    if "</script" in three.lower():
        raise SystemExit("three.min.js 안에 </script> 문자열이 있어 그대로 넣을 수 없습니다.")

    catalog = None
    if os.path.exists(CATALOG):
        try:
            catalog = _load_json(CATALOG)
            if not catalog.get("videos"):
                catalog = None
        except ValueError as e:
            raise SystemExit(f"catalog.json 을 읽지 못했습니다: {e}")

    news = None
    if os.path.exists(NEWS):
        try:
            news = _load_json(NEWS)
            if not news.get("items"):
                news = None
        except ValueError as e:
            raise SystemExit(f"news.json 을 읽지 못했습니다: {e}")

    brief = None
    if os.path.exists(BRIEF):
        try:
            brief = _load_json(BRIEF)
            if not brief.get("symbols"):
                brief = None
        except ValueError as e:
            raise SystemExit(f"secretary_brief.json 을 읽지 못했습니다: {e}")

    # (?v=125) 보물찾기는 1층 로비·종목방 후보 좌표 중 20곳을 매 방문 무작위 배치하고
    #   개인당 하루 10회까지만 주울 수 있다. treasures.json 은 설정 메타만 남긴다.
    treasure_meta = None
    if os.path.exists(TREASURES):
        try:
            treasures = _load_json(TREASURES)
            treasure_meta = treasures.get("meta")
        except ValueError as e:
            raise SystemExit(f"treasures.json 을 읽지 못했습니다: {e}")

    # 🪄 (?v=149) 1단계-B — 8개 모듈: 기본은 js/<name>.js 지연 청크로 분리, --single 은 기존 인라인
    module_src = {
        "paraglide": pg_js, "farm": farm_js, "fishing": fish_js, "lab": lab_js,
        "accounting": acct_js, "journal27": journal_js, "healing108": heal_js, "space_branches": space_js,
        "dokdo_walk": dkw_js, "dokdo_cave_maze": cave_js, "stock_hall": sh_js,
    }
    if not single:
        os.makedirs(JS_DIR, exist_ok=True)
        for name, ph, _path in LAZY_MODULES:
            chunk = _wrap_lazy(name, module_src[name])
            with open(os.path.join(JS_DIR, name + ".js"), "w", encoding="utf-8") as f:
                f.write(chunk)

    html = (tpl
            .replace("/*__THREE_JS__*/", three)
            .replace("/*__CSS3D_JS__*/", css3d)
            .replace("/*__TOWER_JS__*/", tower_js)
            .replace("/*__LAB_JSON__*/", "null")
            .replace("/*__EXHIBITS_JSON__*/", _embed(data))
            .replace("/*__CATALOG_JSON__*/", _embed(catalog) if catalog else "null")
            .replace("/*__NEWS_JSON__*/", _embed(news) if news else "null")
            .replace("/*__SECRETARY_BRIEF_JSON__*/", _embed(brief) if brief else "null")
            .replace("/*__STOCKS_HALL_JSON__*/", _embed(stocks_hall) if stocks_hall else "null")
            .replace("__LAZY_VER__", LAZY_VER)
            .replace("__LAZY_SINGLE__", "true" if single else "false"))
    # 8개 모듈 자리표시자 치환
    for name, ph, _path in LAZY_MODULES:
        if single:
            html = html.replace(ph, module_src[name])
        else:
            html = html.replace(ph, "/* 🪄 (?v=%s) 지연 로딩 청크: js/%s.js */" % (LAZY_VER, name))
    with open(OUT, "w", encoding="utf-8") as f:
        f.write(html)

    kb = os.path.getsize(OUT) / 1024
    n_t = len(data.get("tickers", []))
    n_v = sum(len([v for v in t.get("videos", []) if v]) for t in data.get("tickers", []))
    auto = sum(1 for t in data.get("tickers", []) if t.get("auto_slot"))
    mode = "single(인라인)" if single else "lazy 1단계-B(8모듈 지연)"
    line = f"index.html 빌드 완료 [{mode}] · {kb:.0f}KB · 종목 {n_t}개 / 영상 {n_v}편 내장"
    if auto:
        line += f" · 1번 판넬 자동 {auto}종목"
    print(line)
    if not single:
        total = 0
        for name, _ph, _path in LAZY_MODULES:
            sz = os.path.getsize(os.path.join(JS_DIR, name + ".js"))
            total += sz
            print(f"  js/{name}.js  {sz:,} B")
        print(f"  지연 청크 8개 합계 {total:,} B")
    if catalog:
        print(f"  catalog.json 내장 · 영상 {len(catalog.get('videos', []))}편 "
              f"(노래 {catalog.get('meta', {}).get('excluded_songs', 0)}편 제외)")
    else:
        print("  catalog.json 없음 · 편집 화면은 전시관 데이터만으로 동작합니다"
              "(python3 update_shorts.py --catalog 로 만들 수 있습니다)")
    if news:
        print(f"  news.json 내장 · 📺 뉴스 TV {len(news.get('items', []))}건 "
              f"(기준 {news.get('meta', {}).get('updated', '')})")
    else:
        print("  news.json 없음 · 뉴스 TV 는 '뉴스 준비 중' 상태로 남습니다")
    if brief:
        print(f"  secretary_brief.json 내장 · 🩷 희망이 비서 종목 {len(brief.get('symbols', []))}개 "
              f"(변곡 {brief.get('meta', {}).get('inflection_at', '')})")
    else:
        print("  secretary_brief.json 없음 · 희망이는 뉴스·종목 데이터로만 답합니다"
              "(python3 export_brief.py 로 만들 수 있습니다)")
    if stocks_hall:
        n_sr = len(stocks_hall.get("regions", []))
        n_sth = sum(len(r.get("themes", [])) for r in stocks_hall.get("regions", []))
        n_sst = sum(len(t.get("stocks", [])) for r in stocks_hall.get("regions", []) for t in r.get("themes", []))
        print(f"  🏛️ (?v=196) stocks_hall.json 내장 · 국내상품관 {n_sr}개 영역 / 테마 {n_sth}개 / 종목 {n_sst}개"
              f" (판넬 {n_sst * 5}개) · 기준 {(stocks_hall.get('meta') or {}).get('basis', '')}")
    else:
        print("  ⚠️ stocks_hall.json 없음 — 국내상품관은 데이터 대기 상태로 남습니다")
    if treasure_meta:
        print(f"  treasures.json = 💎 반짝이는 보물찾기 설정 메타(외부 이벤트 목록 없음 · 후보 "
              f"{treasure_meta.get('candidate_spots', 87)}곳 중 {treasure_meta.get('count', 20)}곳 랜덤 · "
              f"{treasure_meta.get('reward_min', 10)}~{treasure_meta.get('reward_max', 50)} DKD · "
              f"개인당 하루 {treasure_meta.get('daily_limit', 10)}회)")
    else:
        print("  treasures.json 없음 · 보물찾기 후보 좌표는 페이지 내장 TR_SPOTS 사용")

    # ✨ (?v=161) 중앙홀 홀로그램은 실시간 데이터 시각화(캔버스 1536×864)로 교체 — 예전 홍보 영상
    #   media/dokdo_trade_promo.mp4 는 코드에서 더 이상 참조하지 않는다(파일 자체는 남겨 둠).
    promo = os.path.join(HERE, "media", "dokdo_trade_promo.mp4")
    if os.path.exists(promo):
        print(f"  ✨ (?v=161) 중앙홀 홀로그램 = 실시간 데이터 시각화(캔버스 1536×864 · media/dokdo_trade_promo.mp4 미참조 · 파일만 보존)")


if __name__ == "__main__":
    main()
