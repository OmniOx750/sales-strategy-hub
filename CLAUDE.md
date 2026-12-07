# MEKICS Sales Strategy Hub — 작업 안내 (Claude · 팀원 공용)

대표님과 영업팀이 함께 보는 **제품별 전략 오버뷰 + 영업자료 허브**입니다.
모든 데이터는 Google 기반(Sheets · Drive)이고, 이 저장소는 화면(GitHub Pages)과 Apps Script 원본만 가집니다.

## 구조
| 구성 | 위치 |
|---|---|
| 화면 | `index.html` = 셸(사이드바 · 제품 페이지) + `app.html` = 국내 영업 관리 본문(iframe). GitHub Pages: https://omniox750.github.io/sales-strategy-hub/ |
| 본문 원본 | `app.html`은 OmniOx750/domestic-sales-management `web/index.html`(구 Claude 아티팩트)을 옮긴 것. **이제 Hub의 app.html이 원본** — 수정은 여기서 |
| 연결부 | `js/claude-shim.js`: 아티팩트의 claude.use('db'/'user'/'assets')를 Apps Script로 대신 (Store 탭 · 드라이브 비공개 폴더) |
| 서버 | `apps-script/Code.gs` → mek03@mekics.com 의 Apps Script 프로젝트 "Sales Strategy Hub API" (standalone) |
| 데이터 | Google 시트 "MEKICS Sales Strategy Hub DB" (mek03 소유) |
| 영업자료 원본 | Google Drive `이관용-영업본부 › 0. 사업전략기획 › 1. MARKETING MATERIAL › 02 제품 자료` |

## 범위
- **국내 기준 CRM** (2026-11-30~). 국내/해외 토글 없음, 화면은 `scope=국내`만 표시(`domOnly()`).
- 해외 데이터는 별도 시트 "MEKICS 해외 영업 데이터 (Hub에서 분리 · 2026-11-30)" (ID `1YucXYqx_u_P3hNBUFiYs6Sd-Hf7qS3peS1UboDK_6PI`)로 옮김 — 해외용은 추후 별도 구축.

## 화면 구성 (2026-12-01 개편 · 아티팩트 기반)
- 사이드바(기존 글래스 디자인 · 섹션 접기/펴기): Overview · Sales Dashboard(맨 위 묶음) / Basic Information(Market · Distributor — 설치 현황은 사이드바에서 숨김) / Sales Strategy(Positioning · Approach · Target) / (Sales Performance 섹션은 숨김 — Feedback & Analysis만 남아 있음) / 프로젝트 관리(프로젝트 · 활동 기록 — 영업 기회 · 거래처 · 타깃 병원은 사이드바에서 숨김, 2026-12-02) / 자료(영업자료 · 심평원 자료 · 조달청 입찰) / **제품**(기존 제품 페이지 · 사이드바에서 숨김, index.html `data-sec="products" hidden`) / **바로가기**(전시·학회 캘린더 · MEKICS Global Service Portal) / 맨 아래 묶음: 설정·기준 목록(편집 모드에서만 보임) · 편집 모드 스위치 · Google 연동
- **Market Positioning 위계**(2026-12-02, 되돌리기: 브랜치 `backup-before-segments-20261202` + 시트 `Store 백업 2026-12-02 1336` 탭): 1위계 = 품목 탭(OmniOx · Ventilator · PMS = 그룹 OX·VT·MN, 그룹 없는 옛 맵은 '미분류' 탭) → 각 품목의 '메인'(기존 `pmaps` 중 seg 없는 것) / 2위계 = 세그먼트(편집 모드 '세그먼트 설정'에서 품목마다 기준 이름·목록·순서·숨기기, `config/main.segs`{그룹:{basis, items:[{id,name,hidden}]}}). 세그먼트 분석 = `pmaps` 문서에 `seg`(세그먼트 ID) — 메인과 **완전히 독립**(맵·경쟁 제품·SWOT·전략 모두 따로, 서로 물려받거나 영향 주지 않음 · 2026-12-02 사용자 요청). 옛 `useMain`·`inherit` 필드는 무시. Idea의 '○○별 전략' 섹션은 2026-12-03 제거(중복). Idea 4번 '○○별 프로젝트'가 세그먼트별로 묶어 보여 줌(미지정은 편집 모드에서 세그먼트 선택)
- **Idea**(사이드바 Sales Strategy, 라우트 `approach`): ① 제품 방향(Market Positioning의 포지셔닝·SWOT 기반 AI 정리, `mcells/{연도}_{품목}_ALL.dir`) ② 세부 과별 프로젝트 = 그 품목의 `projects` 목록(입력은 프로젝트에서). 예전 '세부 과별 전략'(`strats`)은 편집 권한자가 Idea를 열 때 프로젝트로 자동 이관(`strats.migrated`=프로젝트ID, `projects.fromStrat`)
- **업무 유형별 진행 단계**(2026-12-03, app.html `WFSTEPS`): 신제품 런칭 = 시장 조사 → 포지셔닝·SWOT → 출시 준비(할 일 단계 '준비' 완료) → 실행(출시)('출시'·'실행' 완료) → 출시 후 점검 / 기존 제품 관리 = 실적 점검(목표·KPI) → 경쟁 동향(SWOT) → 개선 계획(할 일·담당·일정) → 실행('실행' 완료) → 분기 리뷰 / 신규 시장 확대 = 기회 조사 → 포지셔닝·SWOT(세그먼트 프로젝트는 그 세그먼트 SWOT) → 목표·계획(목표·KPI + 할 일) → 실행(거점 확보)('준비'·'실행' 완료) → 확대 결정. 모든 유형에 '실행' 단계 있음. 프로젝트 상세(편집 모드) '지금 단계' 선택으로 직접 지정 가능 → `projects.stepAt`(0~n, n=모두 완료, 빈 값=자동). 할 일의 '단계' 칸(목록에서 선택 = 그 유형의 단계 이름)이 단계와 같으면 그 할 일들이 모두 100%일 때 완료 — 할 일이 없는 단계만 자동 판단. Action Plan은 단계별로 묶어 표시(단계마다 '+ 할 일', ↑↓ 순서 변경은 같은 단계 안에서, ✕ 삭제). 유형 없으면 예전 공통 5단계
- 본문 입력값은 `Store` 탭(컬렉션 · ID · JSON)에 저장. 편집은 사이드바 아래 '편집 모드' 스위치
- 활동 기록: 캘린더만 표시(월 단위, 날짜를 누르면 그날 활동). 목록 보기는 2026-12-02 제거
- 아티팩트에 입력돼 있던 값(프로젝트 · 영업 기회 · 대리점 · 전략 · 시장 · 목표 등 116건)은 2026-12-01 Store 탭으로 이관 완료. 대리점 ID = 'D'+md5(이름)[:6] (아티팩트 규칙)
- AI 문장 생성(최종 전략 만들기 · 아이디어 제안) = Apps Script `action=ai` → Google Gemini. 키는 Apps Script 스크립트 속성 `GEMINI_API_KEY`(코드·저장소에 넣지 말 것), 모델은 Settings `geminiModel`(비우면 Code.gs `GEMINI_MODELS_` 순서로 자동 시도 · 혼잡하면 다음 모델)
- 본문 카드는 글래스 톤(app.html의 `html.embed` 스타일)
- 활동 기록에는 `Activities` 탭(비즈메카 동기화)이 읽기 전용으로 함께 표시
- **원본 데이터 = Google 시트** (Hub DB `Settings`의 `ds_*` = 시트ID|탭이름, 서버 `action=dataset` → `js/claude-shim.js`가 화면 형식으로 변환)
  - `ds_sales` → "MEKICS 매출 DB (Data-STD · Hub 원본)" `10W5Mnk9OQ2ovU_4yFipXw-AmTQalyJHONKFamIau-Fk` · `Data-STD` 탭 (서버가 국내 행 + 필요한 열만 보냄). 2026-12-01 "계획 대비 매출.xlsx"의 `2026 매출`(국내 2024.01~2026.09)로 교체. **2026-12-02 2026년분(1~11월)을 "26년 매출(11,12월 가마감).xlsx" `DB` 탭(영업관리팀 정리본) 국내 행으로 교체** — 2024~2025는 그대로, 12월 가마감은 제외, 11월은 매출일이 없어 20261130으로 넣음, 같은 날·거래처·품목·담당 행은 합침, 거래처구분 = 원본 `거래구분`(대리점·직판·협력사·홈케어·동물시장). 교체 전 탭 = `Data-STD (이전 · ~2026-12-02)`. 이때 `참고)제품구분`에 새 품목코드 14개 추가 + B열(품목명) 채움 → Data-STD K열(품목명)은 이 표에서 VLOOKUP. 품목구분·품목세부구분·품목주제구분(S~U열)은 같은 시트 `참고)제품구분` 탭(품목코드 → 구분)을 VLOOKUP — **새 품목코드가 생기면 이 탭에 한 줄 추가**(없으면 '기타'로 집계), 이전 탭은 `Data-STD (이전 · ~2026-12-01)`. 매달 이 탭에 새 데이터를 붙여 넣으면 반영
  - **2026-12-03 매출 DB 탭 추가**: `ds_sales` = `Data-STD|매출DB`. `매출DB` 탭에 영업관리팀 "매출-계획DB.xlsx"의 [매출DB] 탭을 그대로 붙여 넣으면(2행 제목: 년·월·매출일·지역·거래처명·수량·매출액(원화)·거래구분·품목구분·품목구분2·품목구분3) `js/claude-shim.js` `fromMDB()`가 국내 행만 Data-STD 양식으로 바꿈 · **이 탭에 있는 연도는 Data-STD의 같은 연도를 대신함** · 매출일 빈 가마감 행 = 그 달 말일, 아직 안 끝난 달은 제외. 품목 구분은 파일의 품목구분/2/3을 그대로 씀(참고)제품구분 VLOOKUP 불필요)
  - 사업계획(2026)은 Store `targets/2026.plan.rows` — "매출-계획DB.xlsx" [사업계획DB] 국내 행과 동일(2026-12-03 확인). 2027 확정 계획도 같은 양식으로 받으면 `targets/2027.plan.rows`로 넣음
  - `ds_install` · `ds_hira` → "MEKICS OmniOx 설치현황 · 서킷 청구 (Hub 원본)" `1jPy0riizaSu478SQ5BNvuR1yIybn_DVWXA-vpKEDhr0` · **`설치현황 (병원별)`**(2026-12-03~, "OmniOx 설치현황_2026.12.03.xlsx" [고객 병원 (설치 조사)] 양식: 병원 1곳 = 1줄, 과별 설치 열, 심평원 병원명, R1 `기준일` 옆 칸 S1 = 조사 기준일 → shim `installWide()`) / `서킷 치료재료 청구수량` 탭. 예전 줄 단위 탭 `2026 OmniOx 설치현황`(~2026-12-02)도 계속 읽을 수 있음. `미설치 타깃 (상급·종합)` 탭 = 우선순위 A/B/C (화면 미연결)
  - `ds_hosp` → Hub DB `_HiraHosp` 탭 = 심평원 Open API(공공데이터포털: 병원정보서비스 상급종합 01·종합 11 + 의료기관별상세정보 시설정보 병상). 서버 `hiraSync()`가 채우고 매월 2일 05시 자동 갱신(`installHiraTrigger`). 키 = 스크립트 속성 `HIRA_SERVICE_KEY`(2028-12-01 만료 · 포털에서 연장). 화면에서 설치현황과 병원명으로 매칭해 고객/미설치·병상당 설치 비율 계산
  - `_HiraHosp`에 인공호흡기·고압산소치료기 대수(의료장비정보), 신생아 중환자 병상(별도)도 저장. 중환자 병상 = 성인·소아(신생아 제외)
  - **심평원 자료** 화면(app.html `hiradata`, 우리 설치 대수는 표시 안 함 — 이름 매칭이 부정확): 시장 개요(지역별 중환자·인공호흡기·병상당 호흡기, HFNC 시장 = 서킷 청구 × M0046 수가) / 병원 찾기(누르면 의료장비·전문의 실시간 조회) / 호흡치료 수가(인공호흡·NIV·고유량·산소요법 자동 분류 + 수가 검색). 실시간 조회는 서버 `action=hiraq`(op: equip·spec·dept·fee·fees, 6시간 캐시) — 키는 서버에만
  - `ds_g2b` → Hub DB `_G2B` 탭 = 조달청 나라장터 입찰공고정보서비스(물품, `/1230000/ad/BidPublicInfoService02/getBidPblancListInfoThngPPSSrch02`, 공고명 키워드 검색). 서버 `g2bSync()`가 키워드(Settings `g2bKeywords`, 쉼표 · 기본 인공호흡기·호흡치료·고유량·산소치료기·환자감시장치 등)로 최근 120일치를 받아 채움, `installG2bTrigger()` = 매일 07시 `g2bSyncBid`(입찰공고·사전규격, 7일 단위 조회) · 08시 `g2bSyncWin`(낙찰) — 한 번에 받으면 6분 제한에 걸려 둘로 나눔. 키 = 스크립트 속성 `G2B_SERVICE_KEY`(없으면 `HIRA_SERVICE_KEY`). 화면 **조달청 입찰**(app.html `g2b`): 진행 중/최근 120일/사전규격(`_G2B_SPEC`)/낙찰 결과(`_G2B_WIN` · 낙찰업체별 금액 · 우리 회사·대리점 파란색)/**대리점 낙찰**(낙찰업체명을 Store `dists` 대리점 이름과 정규화 매칭 → 대리점별 건수·금액·제품. 제품은 공고명에 `prods` 모델명이 있으면 자동, 아니면 편집 모드에서 지정 → `config/main.g2bMark`{공고ID: 제품ID|'other'}), 품목(인공호흡기·고유량·산소·환자감시) 필터, 마감 D-day, 나라장터 상세 링크
  - 데이터 자체는 저장소에 넣지 않음 (Public 저장소)

## 시트 탭
- `Products` 제품 · 그룹 · 라이프사이클 단계 · 드라이브 폴더 ID · 포지셔닝 · 특장점(`|` 구분)
- `Strategy` 제품 × 과·타깃 한 줄 (국내만). 화면 **Basic Information**(시장 규모·경쟁사 현황·대리점 Setting·업체 수 → Positioning·Sales Approach 1~3 → 목표/실적 금액)과 제품 페이지 "타깃 시장 전략"이 함께 씀. 사이트에서 수정 가능
- `Demos` 데모 1건 = 1줄 → 화면의 Demo 수는 이 탭을 제품+과·타깃으로 세어서 표시
- `Competitors` 타사 비교 (긴 형식: 제품 · 비교대상 · 자사여부 · 항목 · 값). 한 제품에 표가 여러 개면 제품ID를 `pms:MP10`처럼 적으면 탭으로 나뉨
- `Activities` 출장 · 전시회 · 학회 · 보고 · 자료 · 미팅 · 데모 · 메일 (거래처/프로젝트/영업기회 ID로 연결)
  - **비즈메카 동기화**: KT 비즈메카 EZ 일정의 국내영업그룹(G227196)·1팀(G235482)·2팀(G235483) 일정만 `id=BZ-<scheduleId>` 행으로 넣음. 다시 동기화하면 BZ- 행만 통째로 교체. 휴가·품질회의·마감·회식 등은 제외. 방법 = **북마크 버튼 "Hub로 보내기"**(활동 기록 화면 '동기화 방법'에서 즐겨찾기 막대로 끌어다 놓기): 비즈메카 일정 화면에서 누르면 `js/bizmeka-sync.js`가 (팝업이 막히거나 `window.__bzNav=true`면 같은 탭을 `#bzdata=`(gzip·base64)로 Hub에 넘김 — 예약 동기화용) 로그인 세션으로 `/groupware/planner/calendar/calFeedTargetGroupSchedule.do?targetId=G…&targetType=group`(+ `getUserInfo.do`의 이름만)을 읽고 → Hub 창(`?bz=1`)을 열어 postMessage로 넘김 → 서버 `doPost action=bzSync`가 교체, 마지막 동기화 정보는 스크립트 속성 `BZ_SYNC`(store 응답 `bz`)
  - 활동 기록은 **뷰어 전용**(Hub에서 입력·삭제 칸 없음). 입력은 비즈메카에서
  - ⚠️ Apps Script 편집기에서 `setup()`을 실행하지 말 것 (초기 설정용)
- `Projects` 2027 국내영업 프로젝트 — **OmniOx 6대 O1~O6**(2026-12-03 "매출-계획DB.xlsx" [조직목표] 기준, 내용은 시트에만) + D5 모니터 · D6 MV50. 이전 D1~D4는 탭 `Projects 백업 2026-12-03 (이전 D1~D6)`. Idea ③에서 주요 프로젝트 아래 └ 줄로 세부 프로젝트(Store `projects`)가 붙음 — `hub`(상위 프로젝트 ID, 'none'=미지정) 우선, 없으면 진료과 이름으로 자동 연결(호흡기내과=병동) — 목표·KPI·목표값/실적·상태·다음 할 일·결과(진행/성공/실패)·성공·실패 요인
- `Opportunities` 영업 기회(딜) — 프로젝트·거래처 연결, 단계(발굴/제안/Demo/견적/입찰·협상/수주/실패) → 칸반·Funnel
- `Accounts` 거래처(병원·대리점·파트너·조달기관, 대리점은 계약 상태·담당 과·데모 장비·계약 시작) / `Contacts` 거래처 담당자
- `MarketDept` / `MarketComp` / `MarketEnv` Basic Information 시장환경 (품목 키: omniox · vent · monitor)
- `Settings` 접속 코드(accessCode) 등
- `Store` 국내 영업 관리 본문 데이터 (data 칸은 사이트가 관리하는 JSON — 직접 고치지 말 것)
- `_DriveIndex` 자동 생성 (손대지 않음). 매일 06시 `refreshDriveIndex()`가 제품 폴더를 스캔

1행 = 한글 제목, 2행 = API 키(영문, 수정 금지), 3행부터 데이터.
- 샘플 데이터는 2026-12-01 전부 삭제함(백업: 시트 ID `12u8xJav67pG_C2-6soF4wB4w5PSf14jwpZj68DBXmdg`). 화면 코드에도 샘플(전략·경쟁사·활동)을 다시 넣지 말 것 — 비어 있으면 빈 상태 안내가 보임.

## 사이트에서 입력
- Basic Information(과별 기초 정보)·프로젝트·영업 기회·거래처·담당자·활동 기록은 사이트 화면에서 추가/수정/삭제 가능 (API `action=save|delete`, 쓰기 가능 탭: Products(제품명·모델·포지셔닝·특장점, 삭제 불가)·Strategy·MarketDept·MarketComp·MarketEnv·Projects·Opportunities·Accounts·Contacts·Activities·Demos)
- 수정자(updatedBy)는 회사 계정 이메일로 자동 기록

## 수정 규칙
1. 화면 수정 → `index.html` 수정 후 `main`에 push하면 GitHub Pages에 자동 반영 (1~2분).
2. 서버 수정 → `apps-script/Code.gs` 수정 + push → Apps Script 편집기에 같은 코드 반영 → **배포 관리 → 기존 배포 수정 → 새 버전**. (새 배포를 만들면 URL이 바뀌므로 금지)
3. 시트 구조(열) 변경 시 `HUB.TABS`, `HUB.HEADER_KO`, 화면의 `applyLive()` 매핑을 함께 수정.
4. 디자인 원칙: MEKICS 글래스 톤 유지, **글자는 한 줄**(길면 … 처리 + 툴팁). **해외는 넣지 않음** — 국내/해외 토글·해외 데이터·해외 문구를 다시 추가하지 말 것.
5. app.html·js를 고치면 index.html·app.html의 캐시 버전(`?v=날짜+순번`)도 함께 올릴 것 — 안 올리면 브라우저가 예전 본문을 그대로 보여 줌.
6. 커밋 메시지는 한국어로 무엇을 바꿨는지 한 줄 요약.
7. 수정 요청은 GitHub Issue로 남기면 다음 작업 때 반영합니다. 처리한 이슈는 커밋에 `#번호`를 적고 닫아 주세요.

## 모바일 (2026-12-07)
- 860px 이하: 사이드바 = ☰ 버튼으로 여는 왼쪽 메뉴(`.mtop` 상단 바 · `body.nav-open`), 메뉴를 누르면 닫힘
- 앱 설치(PWA): `manifest.webmanifest` · `sw.js`(같은 사이트 화면 파일만 네트워크 먼저/저장본 대체, Google 주소는 건드리지 않음) · `assets/icon-*.png`. Android Chrome = 상단 '앱 설치' 버튼, iPhone Safari = 공유 → 홈 화면에 추가
- 데이터를 못 불러오면(서버 연결 실패일 때만) `showLogin()` 안내 창 → `accounts.google.com/AccountChooser?hd=mekics.com&continue=<웹 앱>?action=back`로 회사 계정을 추가 로그인(개인 계정은 그대로) → 서버 `doGet action=back`이 '연결 완료 · Hub로 돌아가기' 화면을 보여 줌. **continue는 Google 주소만 허용**(github.io로 바로 보내면 400). 서버 주소가 `/a/macros/mekics.com/`이라 회사 계정 세션을 씀 (2026-12-07 배포 버전 20)
- **폰 추천 주소 = Google 주소의 Hub** `<웹 앱 주소>?page=hub` (2026-12-07 배포 버전 21): 서버 `hubPage_()`가 감싸는 화면을 주고 그 안에 GitHub 화면(`?gs=1`)을 띄움 → `js/gs-bridge.js`(`window.__GS`·`__gsCall`)가 postMessage로 감싸는 화면에 요청 → `google.script.run.hubApi(m,p)`(= `handleGet_`/`handlePost_`). 서버 호출이 Google 사이트 안에서 일어나 폰 Chrome의 제3자 쿠키 차단·개인 계정 문제를 피함. `showLogin()` 첫 버튼 'Google 주소로 Hub 열기 (폰 추천)'. 홈 화면 추가도 이 주소로

## 보안
- 웹 앱 액세스: mekics.com 계정만. 추가로 접속 코드 확인.
- 저장소는 Public입니다. 시트 ID 외의 실제 매출·전략 데이터를 코드에 넣지 마세요.
