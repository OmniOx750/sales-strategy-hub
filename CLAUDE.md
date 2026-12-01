# MEKICS Sales Strategy Hub — 작업 안내 (Claude · 팀원 공용)

대표님과 영업팀이 함께 보는 **제품별 전략 오버뷰 + 영업자료 허브**입니다.
모든 데이터는 Google 기반(Sheets · Drive)이고, 이 저장소는 화면(GitHub Pages)과 Apps Script 원본만 가집니다.

## 구조
| 구성 | 위치 |
|---|---|
| 화면 | `index.html` (단일 파일, GitHub Pages: https://omniox750.github.io/sales-strategy-hub/) |
| 서버 | `apps-script/Code.gs` → mek03@mekics.com 의 Apps Script 프로젝트 "Sales Strategy Hub API" (standalone) |
| 데이터 | Google 시트 "MEKICS Sales Strategy Hub DB" (mek03 소유) |
| 영업자료 원본 | Google Drive `이관용-영업본부 › 0. 사업전략기획 › 1. MARKETING MATERIAL › 02 제품 자료` |

## 범위
- **국내 기준 CRM** (2026-11-30~). 국내/해외 토글 없음, 화면은 `scope=국내`만 표시(`domOnly()`).
- 해외 데이터는 별도 시트 "MEKICS 해외 영업 데이터 (Hub에서 분리 · 2026-11-30)" (ID `1YucXYqx_u_P3hNBUFiYs6Sd-Hf7qS3peS1UboDK_6PI`)로 옮김 — 해외용은 추후 별도 구축.

## 화면 구성 (칠판 기준, 국내)
- **Over View**(첫 화면, 칠판의 Feedback): ① 최종 매출(품목별·과별 목표 대비 실적) ② 대리점 활동 현황(데모 건수·퍼널 분석·전시 참석 현황) ③ 영업 PJT 성공/실패 요인
- **Basic Information**: OmniOx · Vent · Monitor 카드 → KPI(시장 규모·보급률·자사 점유율·대리점) → 3단 전환
  - ① 시장환경: 과별 시장(`MarketDept`) · 경쟁사 점유율/현황(`MarketComp`) · 시장 환경 기회/위협(`MarketEnv`)
  - ② 내부현황: 권역별 대리점 커버리지 · 대리점 Setting 표(`Accounts` 유형=대리점, 계약 상태·담당 과·데모 장비) · 과별 자사 설치 · 수주
  - 목표 · 금액: `Strategy` 과별 Positioning · Sales Approach 1~3 · 목표/실적

## 시트 탭
- `Products` 제품 · 그룹 · 라이프사이클 단계 · 드라이브 폴더 ID · 포지셔닝 · 특장점(`|` 구분)
- `Strategy` 제품 × 과·타깃 한 줄 (국내만). 화면 **Basic Information**(시장 규모·경쟁사 현황·대리점 Setting·업체 수 → Positioning·Sales Approach 1~3 → 목표/실적 금액)과 제품 페이지 "타깃 시장 전략"이 함께 씀. 사이트에서 수정 가능
- `Demos` 데모 1건 = 1줄 → 화면의 Demo 수는 이 탭을 제품+과·타깃으로 세어서 표시
- `Competitors` 타사 비교 (긴 형식: 제품 · 비교대상 · 자사여부 · 항목 · 값). 한 제품에 표가 여러 개면 제품ID를 `pms:MP10`처럼 적으면 탭으로 나뉨
- `Activities` 출장 · 전시회 · 학회 · 보고 · 자료 · 미팅 · 데모 · 메일 (거래처/프로젝트/영업기회 ID로 연결)
  - **비즈메카 동기화**: KT 비즈메카 EZ 일정의 국내영업그룹(G227196)·1팀(G235482)·2팀(G235483) 일정을 `id=BZ-<scheduleId>` 행으로 넣음. 다시 동기화하면 BZ- 행만 통째로 교체(수동 입력 행은 유지). 휴가·품질회의·마감·회식 등은 제외. 비즈메카는 로그인 세션이 필요해서 서버 자동화 불가 — 사용자가 로그인한 브라우저에서 `calFeedTargetGroupSchedule.do`로 읽어 옮김
  - ⚠️ Apps Script 편집기에서 `setup()`을 실행하지 말 것 (초기 설정용)
- `Projects` 2027 국내 6대(D1~D6) 프로젝트 — 목표·KPI·목표값/실적·상태·다음 할 일·결과(진행/성공/실패)·성공·실패 요인
- `Opportunities` 영업 기회(딜) — 프로젝트·거래처 연결, 단계(발굴/제안/Demo/견적/입찰·협상/수주/실패) → 칸반·Funnel
- `Accounts` 거래처(병원·대리점·파트너·조달기관, 대리점은 계약 상태·담당 과·데모 장비·계약 시작) / `Contacts` 거래처 담당자
- `MarketDept` / `MarketComp` / `MarketEnv` Basic Information 시장환경 (품목 키: omniox · vent · monitor)
- `Settings` 접속 코드(accessCode) 등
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
5. 커밋 메시지는 한국어로 무엇을 바꿨는지 한 줄 요약.
6. 수정 요청은 GitHub Issue로 남기면 다음 작업 때 반영합니다. 처리한 이슈는 커밋에 `#번호`를 적고 닫아 주세요.

## 보안
- 웹 앱 액세스: mekics.com 계정만. 추가로 접속 코드 확인.
- 저장소는 Public입니다. 시트 ID 외의 실제 매출·전략 데이터를 코드에 넣지 마세요.
