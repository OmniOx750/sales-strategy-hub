/**
 * MEKICS Sales Strategy Hub — Google Sheets + Drive 백엔드
 * 화면: GitHub Pages (OmniOx750/sales-strategy-hub)
 *
 * 처음 1회: setup() 실행 → 시트 생성 + 샘플 데이터 + 드라이브 인덱스 + 매일 자동 갱신 트리거
 * 웹 앱 배포: 실행 계정 = 나(mek03), 액세스 = 모든 사용자 → 접속 코드로 보호
 * 드라이브에 자료를 올리면 refreshDriveIndex()가 (매일 자동, 또는 수동 실행) 목록을 갱신합니다.
 */
const HUB = Object.freeze({
  VERSION: '2.9.0',
  TITLE: 'MEKICS Sales Strategy Hub DB',
  TZ: 'Asia/Seoul',
  TABS: {
    Products: ['id','group','name','model','icon','stage','driveFolderId','position','usp','active','order'],
    Strategy: ['id','product','scope','region','flag','stage','owner','bid','insurance','purchase','payment','segment','players','positioning','goal1','goal2','goal3','approach','target','actual','lead','quote','won','winRate','memo','updatedAt','marketSize','competitorStatus','dealerSetup','dealerCount','approach2','approach3','updatedBy'],
    Demos: ['date','product','scope','region','customer','owner','result','memo'],
    Competitors: ['product','competitor','isUs','item','value','itemOrder','colOrder'],
    Activities: ['date','type','product','region','title','desc','result','status','account','project','opportunity','owner','id'],
    Projects: ['id','scope','code','name','product','region','goal2027','kpi','target','unit','actual','stage','status','owner','nextAction','nextDate','driveLink','memo','updatedAt','updatedBy','outcome','factor'],
    Opportunities: ['id','project','account','product','scope','region','title','amount','currency','stage','probability','owner','nextAction','nextDate','closeDate','result','memo','updatedAt','updatedBy','source','leadId'],
    Accounts: ['id','name','type','scope','region','grade','products','owner','address','memo','updatedAt','updatedBy','dealerStatus','coverage','demoUnits','since'],
    MarketDept: ['id','group','dept','institutions','beds','potential','installed','ourInstalled','marketValue','growth','unitPrice','source','memo','updatedAt','updatedBy'],
    MarketComp: ['id','group','company','model','share','installed','priceRange','strength','weakness','mainAccounts','dealer','memo','updatedAt','updatedBy'],
    MarketEnv: ['id','group','category','title','detail','impact','source','memo','updatedAt','updatedBy'],
    Contacts: ['id','account','name','dept','role','email','phone','memo','updatedAt','updatedBy'],
    Settings: ['key','value','note'],
    Store: ['coll','id','data','updatedAt','updatedBy'],
    _DriveIndex: ['product','folderCode','folderName','folderId','fileName','fileId','mimeType','updated','size']
  },
  HEADER_KO: {
    Products: ['ID','그룹','제품명','모델/설명','아이콘','라이프사이클(1론칭 2개량 3확산)','드라이브 폴더 ID','포지셔닝 문장','특장점( | 구분)','사용','정렬'],
    Strategy: ['ID','제품ID','국내/해외','과 · 타깃','국기','진행단계(1~3)','담당','입찰','보험체계','구매형태','지불방식','시장 구분','주요 Player','포지셔닝','목표 1단계','목표 2단계','목표 3단계','접근 방법','매출 목표(백만원)','매출 실적(백만원)','Lead','견적','수주','성공률(%)','메모','업데이트','시장 규모','경쟁사 현황','대리점 Setting 현황','대리점 수(곳)','Sales Approach 2','Sales Approach 3','수정자'],
    Demos: ['날짜','제품ID','국내/해외','국가·권역','병원/고객','담당','결과','메모'],
    Competitors: ['제품ID','비교 대상','자사 여부','항목','값','항목 순서','열 순서'],
    Activities: ['날짜','유형(출장/학회/보고/자료/미팅/데모/메일)','제품ID','국가·권역','제목','내용','결과','상태(예정/완료)','거래처ID','프로젝트ID','영업기회ID','담당','ID'],
    Projects: ['ID','국내/해외','코드','프로젝트명','제품','권역/대상','2027 목표','측정 지표(KPI)','목표값','단위','실적','단계(계획/실행/점검/완료)','상태(정상/주의/지연)','담당','다음 할 일','다음 일정','드라이브 링크','메모','업데이트','수정자','결과(진행/성공/실패)','성공·실패 요인'],
    Opportunities: ['ID','프로젝트ID','거래처ID','제품','국내/해외','국가·권역','영업 기회명','금액','통화','단계(발굴/제안/Demo/견적/입찰·협상/수주/실패)','확률(%)','담당','다음 할 일','다음 일정','종료 예정일','결과','메모','업데이트','수정자','유입 경로(전시회 등)','전시회 리드ID'],
    Accounts: ['ID','거래처명','유형(병원/대리점/파트너/조달기관)','국내/해외','권역','등급(A/B/C)','관련 제품','담당','주소','메모','업데이트','수정자','대리점 계약 상태(계약/협의/보류/해지)','담당 과','데모 장비(대)','계약 시작'],
    MarketDept: ['ID','품목(omniox/vent/monitor)','과 · 타깃','대상 기관 수','병상 수','잠재 수요(대)','시장 설치 대수','자사 설치 대수','시장 규모(백만원/년)','성장률(%)','평균 단가(백만원)','출처 · 기준','메모','업데이트','수정자'],
    MarketComp: ['ID','품목(omniox/vent/monitor)','회사','모델','점유율(%)','설치 대수','가격대','강점','약점','주요 고객','국내 대리점','메모','업데이트','수정자'],
    MarketEnv: ['ID','품목(omniox/vent/monitor)','구분(보험·수가/조달·입찰/인허가·규제/시장 트렌드)','항목','내용','영향(기회/위협/중립)','출처','메모','업데이트','수정자'],
    Contacts: ['ID','거래처ID','이름','부서','직책','이메일','전화','메모','업데이트','수정자'],
    Settings: ['키','값','설명'],
    Store: ['컬렉션','ID','데이터(JSON · 사이트가 관리)','업데이트','수정자'],
    _DriveIndex: ['제품ID','폴더코드','폴더명','폴더ID','파일명','파일ID','형식','수정일','크기']
  },
  MAX_FILES_PER_FOLDER: 40,
  SEED: {}  /* 샘플 데이터 없음 (2026-12-01 삭제) — setup()은 시트·트리거만 만든다 */
});

/* ===================== 설치 ===================== */
function setup() {
  const ss = getSpreadsheet_(true);
  Object.keys(HUB.TABS).forEach(name => {
    const sh = ensureSheet_(ss, name);
  });
  const settings = ss.getSheetByName('Settings');
  if (settings.getLastRow() <= 2) {
    settings.getRange(3, 1, 3, 3).setValues([
      ['accessCode', String(Math.floor(100000 + Math.random() * 900000)), '페이지 접속 코드 (변경 가능)'],
      ['driveRootId', '1pZ_rwDs4bxWHCjZe6B_sM_FZmwQ08DFb', '1. MARKETING MATERIAL 폴더'],
      ['note', '', '']
    ]);
  }
  const first = ss.getSheets()[0];
  if (first.getName() === 'Sheet1' || first.getName() === '시트1') ss.deleteSheet(first);
  refreshDriveIndex();
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'refreshDriveIndex').forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('refreshDriveIndex').timeBased().everyDays(1).atHour(6).create();
  Logger.log('시트: ' + ss.getUrl());
  Logger.log('접속 코드: ' + getSetting_('accessCode'));
}

function ensureSheet_(ss, name) {
  let sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  const keys = HUB.TABS[name], ko = HUB.HEADER_KO[name];
  sh.getRange(1, 1, 1, keys.length).setValues([ko]).setFontWeight('bold').setBackground('#192238').setFontColor('#ffffff');
  sh.getRange(2, 1, 1, keys.length).setValues([keys]).setFontColor('#9aa2b5').setFontSize(8);
  sh.setFrozenRows(2);
  if (name === '_DriveIndex') sh.setTabColor('#9aa2b5');
  return sh;
}

/* ===================== API ===================== */
const HUB_URL_ = 'https://omniox750.github.io/sales-strategy-hub/';
function doGet(e) {
  const p = (e && e.parameter) || {};
  const cb = String(p.callback || '').replace(/[^\w.$]/g, '');
  /* 회사 계정 로그인 후 돌아오는 화면 (Google 로그인은 Google 주소로만 되돌아올 수 있어서 여기를 거침) */
  if (p.action === 'back') {
    const hub = ScriptApp.getService().getUrl() + '?page=hub';
    return HtmlService.createHtmlOutput('<base target="_top"><meta name="viewport" content="width=device-width,initial-scale=1">' +
      '<div style="font-family:sans-serif;max-width:420px;margin:60px auto;padding:24px;text-align:center">' +
      '<h2 style="margin:0 0 8px">회사 계정 연결 완료</h2><p style="color:#667">' + (me_() || 'mekics.com') + ' 계정으로 연결됐어요.</p>' +
      '<a href="' + hub + '" style="display:inline-block;margin-top:16px;padding:14px 22px;border-radius:12px;background:#3973f6;color:#fff;font-weight:700;text-decoration:none">Sales Strategy Hub로 돌아가기</a></div>')
      .setTitle('MEKICS Hub · 회사 계정 연결').addMetaTag('viewport', 'width=device-width, initial-scale=1');
  }
  /* Google 서버 주소로 Hub 열기 (?page=hub 또는 주소만) — 화면은 GitHub Pages를 iframe(?gs=1)으로 띄우고,
     서버 호출은 google.script.run(hubApi)로 → 폰에서 서드파티 쿠키가 막혀도 회사 계정으로 동작 */
  if (p.page === 'hub' || (!p.action && !cb && !Object.keys(p).length)) return hubPage_();
  const out = handleGet_(p);
  const body = cb ? cb + '(' + JSON.stringify(out) + ')' : JSON.stringify(out);
  return ContentService.createTextOutput(body).setMimeType(cb ? ContentService.MimeType.JAVASCRIPT : ContentService.MimeType.JSON);
}
function handleGet_(p) {
  let out;
  try {
    if (String(p.key || '') !== String(getSetting_('accessCode'))) throw new Error('접속 코드가 올바르지 않습니다.');
    const action = p.action || 'data';
    if (action === 'data') out = { ok: true, version: HUB.VERSION, serverTime: new Date().toISOString(), sheetUrl: getSpreadsheet_().getUrl(), ...readAll_() };
    else if (action === 'refresh') { refreshDriveIndex(); out = { ok: true }; }
    else if (action === 'save') out = { ok: true, row: saveRow_(String(p.tab || ''), JSON.parse(p.data || '{}')) };
    else if (action === 'convertLead') out = { ok: true, result: convertLead_(String(p.leadId || ''), JSON.parse(p.data || '{}')) };
    else if (action === 'saveLead') out = { ok: true, lead: saveLead_(String(p.leadId || ''), JSON.parse(p.data || '{}')) };
    else if (action === 'importLeads') out = { ok: true, result: importLeads_(JSON.parse(p.data || '[]')) };
    else if (action === 'store') out = { ok: true, version: HUB.VERSION, me: me_(), docs: storeAll_(), acts: readTab_('Activities'), bz: bzInfo_() };
    else if (action === 'sset') out = { ok: true, doc: storeSet_(String(p.coll || ''), String(p.id || ''), JSON.parse(p.data || '{}'), p.mode === 'set') };
    else if (action === 'sdel') out = { ok: true, deleted: storeDel_(String(p.coll || ''), String(p.id || '')) };
    else if (action === 'ack') out = { ok: true, result: JSON.parse(CacheService.getScriptCache().get('ack_' + String(p.nonce || '')) || 'null') };
    else if (action === 'fileGet') out = { ok: true, text: fileGet_(String(p.id || '')) };
    else if (action === 'hiraq') out = { ok: true, result: hiraQuery_(String(p.op || ''), p) };
    else if (action === 'dataset') out = { ok: true, dataset: readDataset_(String(p.name || '')) };
    else if (action === 'delete') out = { ok: true, deleted: deleteRow_(String(p.tab || ''), String(p.id || '')) };
    else throw new Error('알 수 없는 요청');
  } catch (err) { out = { ok: false, error: err.message }; }
  return out;
}

/* 큰 데이터 쓰기: 사이트가 숨은 form으로 POST → 결과는 nonce로 CacheService에 남기고 사이트가 ack로 확인 */
function doPost(e) {
  const p = (e && e.parameter) || {};
  const out = handlePost_(p);
  if (p.nonce) CacheService.getScriptCache().put('ack_' + String(p.nonce), JSON.stringify(out.ok ? { ok: true, id: out.id || '', text: out.text || '' } : out), 600);
  return HtmlService.createHtmlOutput('ok');
}
function handlePost_(p) {
  let out;
  try {
    if (String(p.key || '') !== String(getSetting_('accessCode'))) throw new Error('접속 코드가 올바르지 않습니다.');
    if (p.action === 'sset') out = { ok: true, doc: storeSet_(String(p.coll || ''), String(p.id || ''), JSON.parse(p.data || '{}'), p.mode === 'set') };
    else if (p.action === 'sdel') out = { ok: true, deleted: storeDel_(String(p.coll || ''), String(p.id || '')) };
    else if (p.action === 'ai') out = { ok: true, text: gemini_(String(p.prompt || '')) };
    else if (p.action === 'sbulk') out = { ok: true, n: storeBulk_(JSON.parse(p.data || '[]')) };
    else if (p.action === 'bzSync') { const r = bzSync_(String(p.data || '')); out = { ok: true, text: String(r.n) }; }
    else if (p.action === 'fileSave') out = { ok: true, id: fileSave_(String(p.name || 'data.json'), String(p.data || '')) };
    else throw new Error('알 수 없는 요청');
  } catch (err) { out = { ok: false, error: err.message }; }
  return out;
}
/* google.script.run 입구 (hubPage_ 안에서만 쓰임) */
function hubApi(m, p) { p = p || {}; return m === 'post' ? handlePost_(p) : handleGet_(p); }
function hubPage_() {
  const html = '<!doctype html><html><head><base target="_top"><style>html,body{margin:0;height:100%;background:#f4f6fb}iframe{border:0;width:100%;height:100%;display:block}</style></head><body>' +
    '<iframe id="f" src="' + HUB_URL_ + '?gs=1" allow="clipboard-write"></iframe><script>' +
    'window.addEventListener("message",function(e){var d=e.data;if(!d||!d.__gs)return;var src=e.source;' +
    'google.script.run.withSuccessHandler(function(r){src.postMessage({__gsr:d.__gs,r:r},"*")})' +
    '.withFailureHandler(function(x){src.postMessage({__gsr:d.__gs,r:{ok:false,error:String(x&&x.message||x)}},"*")}).hubApi(d.m,d.p)});' +
    '</' + 'script></body></html>';
  return HtmlService.createHtmlOutput(html).setTitle('MEKICS Sales Strategy Hub')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, viewport-fit=cover')
    .setFaviconUrl(HUB_URL_ + 'assets/icon-192.png');
}

function readAll_() {
  const ss = getSpreadsheet_(), res = {};
  ['Products','Strategy','Demos','Competitors','Activities','Projects','Opportunities','Accounts','Contacts','MarketDept','MarketComp','MarketEnv','_DriveIndex'].forEach(name => {
    const sh = ss.getSheetByName(name), keys = HUB.TABS[name];
    if (!sh || sh.getLastRow() < 3) { res[name] = []; return; }
    const vals = sh.getRange(3, 1, sh.getLastRow() - 2, keys.length).getValues();
    res[name] = vals.filter(r => r.some(v => v !== '' && v !== null)).map(r => {
      const o = {}; keys.forEach((k, i) => { let v = r[i]; if (v instanceof Date) v = Utilities.formatDate(v, HUB.TZ, 'yyyy-MM-dd'); o[k] = v; }); return o;
    });
  });
  res.driveIndex = res._DriveIndex; delete res._DriveIndex;
  try { res.Leads = readLeads_(); } catch (e) { res.Leads = []; res.leadsError = e.message; }
  try { res.Events = readEvents_(); } catch (e) { res.Events = []; }
  res.indexUpdated = PropertiesService.getScriptProperties().getProperty('INDEX_UPDATED') || '';
  return res;
}

/* ===================== 저장 / 삭제 (사이트에서 입력) ===================== */
const WRITABLE_ = ['Products','Strategy','MarketDept','MarketComp','MarketEnv','Projects','Opportunities','Accounts','Contacts','Activities','Demos'];
function saveRow_(tab, obj) {
  if (WRITABLE_.indexOf(tab) < 0) throw new Error('저장할 수 없는 탭입니다: ' + tab);
  const keys = HUB.TABS[tab], sh = ensureSheet_(getSpreadsheet_(), tab), lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const now = Utilities.formatDate(new Date(), HUB.TZ, 'yyyy-MM-dd HH:mm');
    let user = ''; try { user = Session.getActiveUser().getEmail() || ''; } catch (e) {}
    if (keys.indexOf('id') >= 0 && !obj.id) obj.id = tab.slice(0, 3).toUpperCase() + '-' + Utilities.formatDate(new Date(), HUB.TZ, 'yyMMddHHmmss') + Math.floor(Math.random() * 90 + 10);
    if (keys.indexOf('updatedAt') >= 0) obj.updatedAt = now;
    if (keys.indexOf('updatedBy') >= 0) obj.updatedBy = user;
    const idCol = keys.indexOf('id'), last = sh.getLastRow();
    let rowNo = -1, cur = null;
    if (idCol >= 0 && last >= 3) {
      const ids = sh.getRange(3, idCol + 1, last - 2, 1).getValues();
      const k = ids.findIndex(r => String(r[0]) === String(obj.id));
      if (k >= 0) { rowNo = k + 3; cur = sh.getRange(rowNo, 1, 1, keys.length).getValues()[0]; }
    }
    const row = keys.map((k, i) => (obj[k] !== undefined ? obj[k] : (cur ? cur[i] : '')));
    if (rowNo > 0) sh.getRange(rowNo, 1, 1, keys.length).setValues([row]);
    else sh.appendRow(row);
    const o = {}; keys.forEach((k, i) => o[k] = row[i]); return o;
  } finally { lock.releaseLock(); }
}
function deleteRow_(tab, id) {
  if (WRITABLE_.indexOf(tab) < 0 || !id) throw new Error('삭제할 수 없습니다.');
  const keys = HUB.TABS[tab], sh = getSpreadsheet_().getSheetByName(tab), idCol = keys.indexOf('id');
  if (!sh || idCol < 0 || sh.getLastRow() < 3) return false;
  const ids = sh.getRange(3, idCol + 1, sh.getLastRow() - 2, 1).getValues();
  const k = ids.findIndex(r => String(r[0]) === id); if (k < 0) return false;
  sh.deleteRow(k + 3); return true;
}
/** 새 탭 추가·제목 갱신 (기존 데이터 유지) — 버전 업데이트 후 1회 실행 */
function ensureAllTabs() { const ss = getSpreadsheet_(); Object.keys(HUB.TABS).forEach(n => ensureSheet_(ss, n)); Logger.log('탭 확인 완료'); }

/* ===================== 전시·학회 리드 (학회 및 전시회 관리 시트) ===================== */
const LEADS_SHEET_DEFAULT_ = '1mrk1MDtFuBhAI9h2KEhW3BDNQdiE10JmLWQS1JPXMp8';
function leadsSheet_() { const id = getSetting_('leadsSheetId') || LEADS_SHEET_DEFAULT_; return SpreadsheetApp.openById(id).getSheetByName('Leads'); }
function readLeads_() {
  const sh = leadsSheet_(); if (!sh || sh.getLastRow() < 2) return [];
  const v = sh.getRange(1, 1, sh.getLastRow(), sh.getLastColumn()).getValues(), h = v[0].map(String);
  return v.slice(1).filter(r => r.some(x => x !== '')).map(r => { const o = {}; h.forEach((k, i) => { let x = r[i]; if (x instanceof Date) x = Utilities.formatDate(x, HUB.TZ, 'yyyy-MM-dd'); o[k] = x; }); return o; });
}
function readEvents_() {
  const sh = SpreadsheetApp.openById(getSetting_('leadsSheetId') || LEADS_SHEET_DEFAULT_).getSheetByName('Events');
  if (!sh || sh.getLastRow() < 2) return [];
  const v = sh.getRange(1, 1, sh.getLastRow(), sh.getLastColumn()).getValues(), h = v[0].map(String);
  const c = (...ks) => { for (const k of ks) { const i = h.indexOf(k); if (i >= 0) return i; } return -1; };
  const ci = c('ID', 'id'), cn = c('행사명', 'name'), cr = c('국내외', 'region'), cc = c('국가', 'country'), cs = c('시작일', 'startDate');
  return v.slice(1).filter(r => r[cn]).map(r => ({ id: String(r[ci]), name: String(r[cn]), region: cr >= 0 ? String(r[cr]) : '', country: cc >= 0 ? String(r[cc]) : '', startDate: cs >= 0 ? (r[cs] instanceof Date ? Utilities.formatDate(r[cs], HUB.TZ, 'yyyy-MM-dd') : String(r[cs])) : '' }));
}
function saveLead_(leadId, patch) {
  const sh = leadsSheet_(), v = sh.getRange(1, 1, sh.getLastRow(), sh.getLastColumn()).getValues(), h = v[0].map(String);
  const idc = h.indexOf('id');
  if (!leadId || !v.some((r, i) => i > 0 && String(r[idc]) === leadId)) {
    if (leadId && patch._mustExist) throw new Error('리드를 찾을 수 없습니다.');
    const id = leadId || Utilities.getUuid(), now = new Date().toISOString(), o = Object.assign({}, patch, { id: id, createdAt: patch.createdAt || now, updatedAt: now });
    sh.appendRow(h.map(k => (o[k] !== undefined ? o[k] : '')));
    return id;
  }
  const k = v.findIndex((r, i) => i > 0 && String(r[idc]) === leadId);
  Object.keys(patch).forEach(key => { const c = h.indexOf(key); if (c >= 0) sh.getRange(k + 1, c + 1).setValue(patch[key]); });
  const u = h.indexOf('updatedAt'); if (u >= 0) sh.getRange(k + 1, u + 1).setValue(new Date().toISOString());
  return true;
}
function convertLead_(leadId, extra) {
  const lead = readLeads_().find(l => String(l.id) === leadId); if (!lead) throw new Error('리드를 찾을 수 없습니다.');
  const ss = getSpreadsheet_(), accSh = ss.getSheetByName('Accounts'), keys = HUB.TABS.Accounts;
  const dom = /대한민국|한국|korea/i.test(String(lead.country || ''));
  let acc = null;
  if (accSh.getLastRow() >= 3) { const rows = accSh.getRange(3, 1, accSh.getLastRow() - 2, keys.length).getValues(); const r = rows.find(x => String(x[1]).trim() === String(lead.company).trim()); if (r) { acc = {}; keys.forEach((k, i) => acc[k] = r[i]); } }
  const typeMap = { Hospital: '병원', Distributor: '대리점', Dealer: '대리점', Partner: '파트너', Government: '조달기관' };
  if (!acc) acc = saveRow_('Accounts', { name: lead.company, type: typeMap[lead.companyType] || lead.companyType || '병원', scope: dom ? '국내' : '해외', region: lead.country || '', grade: lead.grade || '', products: lead.products || '', owner: lead.owner || '', memo: '전시회 리드: ' + (lead.eventName || '') });
  if (lead.contactName) saveRow_('Contacts', { account: acc.id, name: lead.contactName, email: lead.email || '', phone: lead.phone || '', memo: '전시회: ' + (lead.eventName || '') });
  const opp = saveRow_('Opportunities', Object.assign({ account: acc.id, scope: dom ? '국내' : '해외', region: lead.country || '', title: lead.company + ' · ' + (lead.eventName || '전시회 리드'), stage: '발굴', probability: 10, owner: lead.owner || '', nextAction: lead.lastAction || '', nextDate: lead.nextActionDate || '', memo: lead.memo || '', source: lead.eventName || '', leadId: leadId, currency: dom ? 'KRW' : 'USD' }, extra || {}));
  saveLead_(leadId, { followUpStatus: '영업기회 전환', lastAction: 'Hub 영업 기회 ' + opp.id, _mustExist: true });
  return { account: acc, opportunity: opp };
}

/** 브라우저(이전 리드 F/U 페이지)에 저장돼 있던 리드를 시트로 이관. 같은 id는 건너뜀 */
function importLeads_(items) {
  const exist = {}; readLeads_().forEach(l => exist[String(l.id)] = 1);
  let added = 0, converted = 0, skipped = 0;
  (items || []).forEach(it => {
    const lead = it.lead || {}; if (!lead.id || exist[lead.id]) { skipped++; return; }
    saveLead_(lead.id, lead); exist[lead.id] = 1; added++;
    if (it.convert) { convertLead_(lead.id, it.convert); converted++; }
  });
  return { added: added, converted: converted, skipped: skipped };
}

/* ===================== 드라이브 인덱스 ===================== */
function refreshDriveIndex() {
  const ss = getSpreadsheet_(), sh = ensureSheet_(ss, '_DriveIndex');
  const prods = readAll_().Products.filter(p => p.driveFolderId && String(p.active).toUpperCase() !== 'FALSE');
  const rows = [];
  prods.forEach(p => {
    let root; try { root = DriveApp.getFolderById(p.driveFolderId); } catch (e) { return; }
    pushFiles_(rows, p.id, '__', '(제품 폴더)', root);
    const subs = root.getFolders();
    while (subs.hasNext()) {
      const f = subs.next(), name = f.getName(), m = name.match(/^(\d{2})/);
      const code = m ? m[1] : '99';
      rows.push([p.id, code, name, f.getId(), '', '', 'folder', '', '']);
      pushFiles_(rows, p.id, code, name, f);
    }
  });
  if (sh.getLastRow() > 2) sh.getRange(3, 1, sh.getLastRow() - 2, HUB.TABS._DriveIndex.length).clearContent();
  if (rows.length) sh.getRange(3, 1, rows.length, rows[0].length).setValues(rows);
  PropertiesService.getScriptProperties().setProperty('INDEX_UPDATED', Utilities.formatDate(new Date(), HUB.TZ, 'yyyy-MM-dd HH:mm'));
  return rows.length;
}

function pushFiles_(rows, pid, code, folderName, folder) {
  const list = [], it = folder.getFiles();
  while (it.hasNext() && list.length < 200) {
    const f = it.next(), n = f.getName();
    if (/^\._|\.lnk$|\.exe$|\.p12$/i.test(n)) continue;
    list.push(f);
  }
  list.sort((a, b) => b.getLastUpdated() - a.getLastUpdated());
  list.slice(0, HUB.MAX_FILES_PER_FOLDER).forEach(f => rows.push([pid, code, folderName, folder.getId(), f.getName(), f.getId(), f.getMimeType(), Utilities.formatDate(f.getLastUpdated(), HUB.TZ, 'yyyy-MM-dd'), f.getSize()]));
}

/* ===================== 범용 저장 (Store 탭: 컬렉션 · ID · JSON) =====================
 * 사이트의 Basic Information · Strategy · Performance · 영업 관리 화면이 쓰는 데이터.
 * data 칸은 사이트가 관리하는 JSON이라 시트에서 직접 고치지 않는다. */
const STORE_COLLS_ = ['config','depts','prods','dists','comps','cprods','mcells','sales','projects','pmaps','strats','targets','installs','acts','reviews','opps','accts','links','ideas'];
function me_() { try { return Session.getActiveUser().getEmail() || ''; } catch (e) { return ''; } }
function storeSheet_() { return ensureSheetSoft_(getSpreadsheet_(), 'Store'); }
function ensureSheetSoft_(ss, name) { const sh = ss.getSheetByName(name); return sh || ensureSheet_(ss, name); }
function storeAll_() {
  const sh = storeSheet_(), out = {}; STORE_COLLS_.forEach(c => out[c] = {});
  if (sh.getLastRow() < 3) return out;
  sh.getRange(3, 1, sh.getLastRow() - 2, 5).getValues().forEach(r => {
    const c = String(r[0]), id = String(r[1]); if (!c || !id) return;
    let d = {}; try { d = JSON.parse(r[2] || '{}'); } catch (e) {}
    (out[c] = out[c] || {})[id] = d;
  });
  return out;
}
function deepMerge_(a, b) {
  if (!a || typeof a !== 'object' || Array.isArray(a)) a = {};
  const o = Object.assign({}, a);
  Object.keys(b || {}).forEach(k => {
    const v = b[k];
    o[k] = (v && typeof v === 'object' && !Array.isArray(v) && o[k] && typeof o[k] === 'object' && !Array.isArray(o[k])) ? deepMerge_(o[k], v) : v;
  });
  return o;
}
function storeSet_(coll, id, data, replace) {
  if (STORE_COLLS_.indexOf(coll) < 0 || !id) throw new Error('저장할 수 없는 항목입니다: ' + coll);
  const sh = storeSheet_(), lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const last = sh.getLastRow(); let rowNo = -1, cur = {};
    if (last >= 3) {
      const keys = sh.getRange(3, 1, last - 2, 2).getValues();
      const k = keys.findIndex(r => String(r[0]) === coll && String(r[1]) === id);
      if (k >= 0) { rowNo = k + 3; try { cur = JSON.parse(sh.getRange(rowNo, 3).getValue() || '{}'); } catch (e) {} }
    }
    const doc = replace ? data : deepMerge_(cur, data);
    const json = JSON.stringify(doc); if (json.length > 49000) throw new Error('한 항목이 너무 큽니다 (' + json.length + '자)');
    const row = [coll, id, json, Utilities.formatDate(new Date(), HUB.TZ, 'yyyy-MM-dd HH:mm'), me_()];
    if (rowNo > 0) sh.getRange(rowNo, 1, 1, 5).setValues([row]); else sh.appendRow(row);
    return doc;
  } finally { lock.releaseLock(); }
}
/* 여러 항목을 한 번에 저장 (가져오기용) — [[컬렉션, ID, 데이터], ...] · 기존 항목은 깊은 병합 */
function storeBulk_(items) {
  const sh = storeSheet_(), lock = LockService.getScriptLock(); lock.waitLock(30000);
  try {
    const last = sh.getLastRow(), rows = last >= 3 ? sh.getRange(3, 1, last - 2, 5).getValues() : [], at = {};
    rows.forEach((r, i) => at[r[0] + '\u0001' + r[1]] = i);
    const now = Utilities.formatDate(new Date(), HUB.TZ, 'yyyy-MM-dd HH:mm'), who = me_(), add = [];
    (items || []).forEach(it => {
      const c = String(it[0]), id = String(it[1]); if (STORE_COLLS_.indexOf(c) < 0 || !id) return;
      const k = c + '\u0001' + id, i = at[k];
      if (i != null) { let cur = {}; try { cur = JSON.parse(rows[i][2] || '{}'); } catch (e) {} rows[i] = [c, id, JSON.stringify(deepMerge_(cur, it[2])), now, who]; }
      else { at[k] = rows.length + add.length; add.push([c, id, JSON.stringify(it[2]), now, who]); }
    });
    const all = rows.concat(add);
    if (all.length) sh.getRange(3, 1, all.length, 5).setValues(all);
    return (items || []).length;
  } finally { lock.releaseLock(); }
}
function storeDel_(coll, id) {
  const sh = storeSheet_(); if (sh.getLastRow() < 3) return false;
  const keys = sh.getRange(3, 1, sh.getLastRow() - 2, 2).getValues();
  const k = keys.findIndex(r => String(r[0]) === coll && String(r[1]) === id); if (k < 0) return false;
  sh.deleteRow(k + 3); return true;
}
function readTab_(name) {
  const sh = getSpreadsheet_().getSheetByName(name), keys = HUB.TABS[name];
  if (!sh || sh.getLastRow() < 3) return [];
  return sh.getRange(3, 1, sh.getLastRow() - 2, keys.length).getValues().filter(r => r.some(v => v !== '' && v !== null)).map(r => {
    const o = {}; keys.forEach((k, i) => { let v = r[i]; if (v instanceof Date) v = Utilities.formatDate(v, HUB.TZ, 'yyyy-MM-dd'); o[k] = v; }); return o;
  });
}
/* 비즈메카 → Activities: 북마크 버튼(js/bizmeka-sync.js)이 Hub를 거쳐 보낸 일정으로 BZ- 행만 통째로 교체 (수동 행 유지) */
function bzSync_(payload) {
  const d = JSON.parse(payload || '{}'), rows = Array.isArray(d.rows) ? d.rows : [];
  if (!rows.length) throw new Error('보낼 일정이 없습니다');
  if (rows.length > 5000) throw new Error('일정이 너무 많습니다');
  const keys = HUB.TABS.Activities, sh = getSpreadsheet_().getSheetByName('Activities'); if (!sh) throw new Error('Activities 탭 없음');
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const old = sh.getLastRow() >= 3 ? sh.getRange(3, 1, sh.getLastRow() - 2, keys.length).getValues() : [];
    const idI = keys.indexOf('id'), keep = old.filter(r => r.some(v => v !== '' && v !== null) && !String(r[idI]).startsWith('BZ-'));
    const add = rows.filter(r => /^BZ-\d+$/.test(String(r.id || ''))).map(r => keys.map(k => String(r[k] == null ? '' : r[k]).slice(0, 500)));
    const all = keep.concat(add).sort((a, b) => String(a[0]).localeCompare(String(b[0])));
    if (old.length) sh.getRange(3, 1, old.length, keys.length).clearContent();
    if (all.length) sh.getRange(3, 1, all.length, keys.length).setValues(all);
    const info = { at: Utilities.formatDate(new Date(), HUB.TZ, 'yyyy-MM-dd HH:mm'), n: add.length, by: me_() || '', range: (d.range || []).join(' ~ ') };
    PropertiesService.getScriptProperties().setProperty('BZ_SYNC', JSON.stringify(info));
    return info;
  } finally { lock.releaseLock(); }
}
function bzInfo_() { try { return JSON.parse(PropertiesService.getScriptProperties().getProperty('BZ_SYNC') || 'null'); } catch (e) { return null; } }
/* ===================== AI (Google Gemini) =====================
 * 사이트의 '최종 전략 만들기' · '아이디어 제안 받기'가 쓰는 문장 생성.
 * API 키는 코드에 넣지 않고 프로젝트 설정 → 스크립트 속성 GEMINI_API_KEY 에 저장 (저장소 Public).
 * 모델은 Settings 탭 geminiModel 로 바꿀 수 있음 (비어 있으면 GEMINI_MODELS_ 순서: 3.5-flash-lite → flash-lite-latest → 3.5-flash → flash-latest). */
function gemini_(prompt) {
  const key = PropertiesService.getScriptProperties().getProperty('GEMINI_API_KEY');
  if (!key) throw new Error('AI 키가 아직 설정되지 않았습니다 (GEMINI_API_KEY)');
  if (!prompt) throw new Error('빈 요청');
  /* Settings geminiModel(있으면) → 빠른 모델 순서로 시도. 혼잡(503/500)·없음(404)·한도(429)면 다음 모델로 */
  const models = [String(getSetting_('geminiModel') || '')].concat(GEMINI_MODELS_).filter((m, i, a) => m && a.indexOf(m) === i);
  let last = '';
  for (const model of models) {
    const res = UrlFetchApp.fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent', {
      method: 'post', contentType: 'application/json', muteHttpExceptions: true, headers: { 'x-goog-api-key': key },
      payload: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: { temperature: 0.6, maxOutputTokens: 2048 } })
    });
    const code = res.getResponseCode(); let body = {}; try { body = JSON.parse(res.getContentText() || '{}'); } catch (e) {}
    if (code < 300) {
      const parts = (((body.candidates || [])[0] || {}).content || {}).parts || [];
      const text = parts.map(x => x.text || '').join('').trim();
      if (text) { gemini_.lastModel = model; return text; }
      last = model + ': 빈 응답'; continue;
    }
    last = model + ' ' + code + ': ' + ((body.error && body.error.message) || '');
    if ([404, 429, 500, 503].indexOf(code) < 0) break; /* 키 오류(400·403) 등은 바로 중단 */
    if (code === 429 && models.indexOf(model) === models.length - 1) throw new Error('rate_limited');
  }
  throw new Error('Gemini 오류 — ' + last);
}
const GEMINI_MODELS_ = ['gemini-3.5-flash-lite', 'gemini-flash-lite-latest', 'gemini-3.5-flash', 'gemini-flash-latest'];
/** 이 키로 쓸 수 있는 Gemini 모델 목록 (편집기에서 실행 → 로그) */
function listGeminiModels() {
  const key = PropertiesService.getScriptProperties().getProperty('GEMINI_API_KEY');
  const res = UrlFetchApp.fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200', { headers: { 'x-goog-api-key': key }, muteHttpExceptions: true });
  const b = JSON.parse(res.getContentText() || '{}');
  Logger.log(res.getResponseCode() + ' ' + (b.models || []).filter(m => (m.supportedGenerationMethods || []).indexOf('generateContent') >= 0).map(m => m.name.replace('models/', '')).join(', '));
}
/** 편집기에서 1회 실행 → 외부 서비스(Gemini) 호출 권한 승인 + 키 확인 */
function testGemini() { const t = gemini_('한 문장으로 인사해 주세요.'); Logger.log(gemini_.lastModel + ' → ' + t); }

/* ===================== 심평원 Open API (공공데이터포털) =====================
 * 키: 스크립트 속성 HIRA_SERVICE_KEY (일반 인증키 Decoding) — 코드·저장소에 넣지 말 것
 * hiraSync(): 상급종합(01)·종합병원(11) 목록 + 병원별 시설정보(병상) → Hub DB `_HiraHosp` 탭, Settings ds_hosp 자동 연결
 * installHiraTrigger(): 매월 2일 05시 자동 갱신 */
const HIRA_ = {
  list: 'https://apis.data.go.kr/B551182/hospInfoServicev2/getHospBasisList',
  eqp: 'https://apis.data.go.kr/B551182/MadmDtlInfoService2.8/getEqpInfo2.8',
  types: { '01': 'S', '11': 'G' }
};
function hiraUrl_(base, params, keyName) {
  const P = PropertiesService.getScriptProperties();
  const key = (keyName && P.getProperty(keyName)) || P.getProperty('HIRA_SERVICE_KEY');
  if (!key) throw new Error('공공데이터포털 키가 없습니다 (스크립트 속성 ' + (keyName || 'HIRA_SERVICE_KEY') + ')');
  const q = Object.assign({ _type: 'json' }, params);
  const k = key.trim(); /* Encoding 키(%포함)를 넣었으면 그대로, Decoding 키면 인코딩 */
  return base + '?serviceKey=' + (/%[0-9A-Fa-f]{2}/.test(k) ? k : encodeURIComponent(k)) + '&' + Object.keys(q).map(k => k + '=' + encodeURIComponent(q[k])).join('&');
}
function hiraParse_(res) {
  const t = res.getContentText();
  let j; try { j = JSON.parse(t); } catch (e) { throw new Error('심평원 응답 오류 ' + res.getResponseCode() + ': ' + t.slice(0, 300)); }
  const oe = ((j.OpenAPI_ServiceResponse || {}).cmmMsgHeader) || null;
  if (oe) throw new Error('공공데이터포털 ' + oe.returnReasonCode + ': ' + oe.errMsg + ' (' + (oe.returnAuthMsg || '') + ')');
  const h = (j.response || {}).header || {};
  if (h.resultCode && h.resultCode !== '00') throw new Error('심평원 ' + h.resultCode + ': ' + (h.resultMsg || ''));
  const b = (j.response || {}).body || {}, it = Array.isArray(b.items) ? b.items : (b.items || {}).item; /* 조달청은 items가 바로 배열 */
  return { total: +b.totalCount || 0, items: Array.isArray(it) ? it : (it ? [it] : []) };
}
function hiraList_() {
  const out = [];
  Object.keys(HIRA_.types).forEach(cl => {
    for (let page = 1; page < 20; page++) {
      const r = hiraParse_(UrlFetchApp.fetch(hiraUrl_(HIRA_.list, { clCd: cl, pageNo: page, numOfRows: 500 }), { muteHttpExceptions: true }));
      r.items.forEach(x => out.push(x));
      if (page * 500 >= r.total || !r.items.length) break;
    }
  });
  return out;
}
/* 시설정보 항목 이름 패턴으로 합산: 중환자(Sprm, 신생아 제외) · 응급(Emy) · 일반 입원 병상(Sickbd) */
function hiraBeds_(e) {
  let bed = 0, icu = 0, er = 0;
  Object.keys(e || {}).forEach(k => {
    const v = Number(e[k]) || 0, lk = k.toLowerCase(); if (!/cnt$/.test(lk)) return;
    if (/sprm/.test(lk)) { if (!/^nby/.test(lk)) icu += v; } /* 중환자 = 성인·소아 (신생아 중환자 nbySprmCnt 제외) */ else if (/emy/.test(lk)) er += v; else if (/sickbd/.test(lk)) bed += v;
  });
  return { bed: bed, icu: icu, er: er };
}
function hiraSync() {
  const list = hiraList_(); if (!list.length) throw new Error('병원 목록이 비어 있습니다');
  const eqp = {};
  for (let i = 0; i < list.length; i += 40) {
    const chunk = list.slice(i, i + 40);
    const rs = UrlFetchApp.fetchAll(chunk.map(x => ({ url: hiraUrl_(HIRA_.eqp, { ykiho: x.ykiho }), muteHttpExceptions: true })));
    rs.forEach((res, j) => { try { eqp[chunk[j].ykiho] = hiraParse_(res).items[0] || {}; } catch (e) { eqp[chunk[j].ykiho] = { _err: e.message }; } });
  }
  /* 의료장비 (인공호흡기 D202 · 고압산소치료기 D203 등) */
  const med = {};
  for (let i = 0; i < list.length; i += 40) {
    const chunk = list.slice(i, i + 40);
    const rs = UrlFetchApp.fetchAll(chunk.map(x => ({ url: hiraUrl_(HIRA_Q_.equip, { ykiho: x.ykiho, numOfRows: 100 }), muteHttpExceptions: true })));
    rs.forEach((res, j) => { const o = {}; try { hiraParse_(res).items.forEach(it => { o[it.oftCdNm] = (o[it.oftCdNm] || 0) + (+it.oftCnt || 0); }); } catch (e) { o._err = 1; } med[chunk[j].ykiho] = o; });
  }
  const now = Utilities.formatDate(new Date(), HUB.TZ, 'yyyy-MM-dd HH:mm');
  const head = ['ykiho', '요양기관명', '종별코드', '종별', '시도', '시군구', '주소', '일반병상', '중환자병상', '응급병상', '의사수', '시설정보(원본)', '갱신', '인공호흡기', '고압산소치료기', '신생아중환자병상', '의료장비(원본)'];
  const rows = list.map(x => { const e = eqp[x.ykiho] || {}, b = hiraBeds_(e), m = med[x.ykiho] || {};
    return [x.ykiho, x.yadmNm, x.clCd, HIRA_.types[String(x.clCd)] || '', x.sidoCdNm || '', x.sgguCdNm || '', x.addr || '', b.bed, b.icu, b.er, +x.drTotCnt || 0, JSON.stringify(e).slice(0, 2000), now,
      m['인공호흡기'] || 0, m['고압산소치료기'] || 0, +e.nbySprmCnt || 0, JSON.stringify(m).slice(0, 2000)]; });
  const ss = getSpreadsheet_(); let sh = ss.getSheetByName('_HiraHosp'); if (!sh) sh = ss.insertSheet('_HiraHosp');
  sh.clearContents(); sh.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold');
  sh.getRange(2, 1, rows.length, head.length).setValues(rows); sh.setFrozenRows(1); sh.setTabColor('#9aa2b5');
  setSetting_('ds_hosp', ss.getId() + '|_HiraHosp', '타깃 병원 = 심평원 상급종합·종합병원 (hiraSync 자동 갱신)');
  PropertiesService.getScriptProperties().setProperty('HIRA_UPDATED', now);
  Logger.log('병원 ' + rows.length + '곳 · 시설정보 오류 ' + rows.filter(r => /_err/.test(r[11])).length + '곳');
  return rows.length;
}
/* 키 확인용: 목록 1건 + 그 병원 시설정보 항목 이름을 로그로 */
function hiraTest() {
  const raw = UrlFetchApp.fetch(hiraUrl_(HIRA_.list, { clCd: '01', pageNo: 1, numOfRows: 2 }), { muteHttpExceptions: true });
  Logger.log('목록 원문 ' + raw.getResponseCode() + ': ' + raw.getContentText().slice(0, 1500));
  const r = hiraParse_(UrlFetchApp.fetch(hiraUrl_(HIRA_.list, { clCd: '01', pageNo: 1, numOfRows: 2 }), { muteHttpExceptions: true }));
  Logger.log('상급종합 ' + r.total + '곳 · 예: ' + JSON.stringify(r.items[0]));
  const e = hiraParse_(UrlFetchApp.fetch(hiraUrl_(HIRA_.eqp, { ykiho: r.items[0].ykiho }), { muteHttpExceptions: true })).items[0];
  Logger.log('시설정보: ' + JSON.stringify(e) + ' → ' + JSON.stringify(hiraBeds_(e)));
}
/* 사이트의 '심평원 자료' 화면에서 쓰는 실시간 조회 (키는 서버에만) — op: equip 의료장비 · spec 전문과목별 전문의 · dept 진료과목 · fee 진료수가 검색 */
const HIRA_Q_ = {
  equip: 'https://apis.data.go.kr/B551182/MadmDtlInfoService2.8/getMedOftInfo2.8',
  spec: 'https://apis.data.go.kr/B551182/MadmDtlInfoService2.8/getSpcSbjtSdrInfo2.8',
  dept: 'https://apis.data.go.kr/B551182/MadmDtlInfoService2.8/getDgsbjtInfo2.8',
  fee: 'https://apis.data.go.kr/B551182/mdfeeCrtrInfoService/getDiagnossMdfeeList'
};
function hiraQuery_(op, p) {
  if (op === 'fees') { /* 여러 검색어를 한 번에 (호흡치료 수가 분류용) */
    const qs = String(p.qs || '').split(',').map(x => x.trim()).filter(String).slice(0, 12), seen = {}, items = [];
    qs.forEach(q => { try { hiraQuery_('fee', { q: q }).items.forEach(it => { if (!seen[it.mdfeeCd]) { seen[it.mdfeeCd] = 1; it._q = q; items.push(it); } }); } catch (e) {} });
    return { total: items.length, items: items };
  }
  const base = HIRA_Q_[op]; if (!base) throw new Error('알 수 없는 조회');
  let params;
  if (op === 'fee') { const q = String(p.q || '').trim(); if (!q) throw new Error('검색어를 넣어 주세요');
    params = /^[A-Z]{1,2}\d{3,}/i.test(q) ? { mdfeeCd: q.toUpperCase() } : { korNm: q }; params.pageNo = 1; params.numOfRows = 300; }
  else { const y = String(p.ykiho || ''); if (!y) throw new Error('병원을 골라 주세요'); params = { ykiho: y, pageNo: 1, numOfRows: 200 }; }
  const ck = 'hq2_' + Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, op + JSON.stringify(params), Utilities.Charset.UTF_8)); /* 한글 검색어 구분 위해 UTF-8 */
  const c = CacheService.getScriptCache(), hit = c.get(ck); if (hit) return JSON.parse(hit);
  let r = hiraParse_(UrlFetchApp.fetch(hiraUrl_(base, params), { muteHttpExceptions: true })), items = r.items;
  if (op === 'fee') for (let pg = 2; pg <= 4 && items.length < r.total; pg++) { params.pageNo = pg; items = items.concat(hiraParse_(UrlFetchApp.fetch(hiraUrl_(base, params), { muteHttpExceptions: true })).items); }
  if (op === 'fee') items = items.map(x => ({ mdfeeCd: x.mdfeeCd, korNm: x.korNm, mdfeeDivNo: x.mdfeeDivNo, cvalPnt: x.cvalPnt, unprc1: x.unprc1, unprc2: x.unprc2, payTpCd: x.payTpCd || x.payTpNm, adtStaDd: x.adtStaDd }));
  const out = { total: r.total, items: items.slice(0, 1200) };
  try { c.put(ck, JSON.stringify(out), 21600); } catch (e) {}
  return out;
}
function hiraProbe() {
  const sh = getSpreadsheet_().getSheetByName('_HiraHosp'); const y = sh.getRange(2, 1).getValue();
  ['equip', 'spec', 'dept'].forEach(op => { try { Logger.log(op + ': ' + JSON.stringify(hiraQuery_(op, { ykiho: y })).slice(0, 1500)); } catch (e) { Logger.log(op + ' 오류: ' + e.message); } });
  try { Logger.log('fee: ' + JSON.stringify(hiraQuery_('fee', { q: '고유량' })).slice(0, 1500)); } catch (e) { Logger.log('fee 오류: ' + e.message); }
}
function installHiraTrigger() {
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'hiraSync').forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('hiraSync').timeBased().onMonthDay(2).atHour(5).create();
  Logger.log('매월 2일 05시 hiraSync 예약');
}
/* ===================== 조달청 나라장터 (공공데이터포털 · 같은 키 HIRA_SERVICE_KEY) =====================
 * 키: 스크립트 속성 G2B_SERVICE_KEY (없으면 HIRA_SERVICE_KEY 사용) — 조달청 API 활용신청 필요
 * g2bSync(): 키워드(Settings g2bKeywords, 쉼표)로 물품 입찰공고를 최근 120일치 받아 Hub DB `_G2B` 탭에 저장 → ds_g2b 자동 연결
 * installG2bTrigger(): 매일 07시 자동 갱신 · g2bProbe(): 주소·항목 확인용 */
const G2B_ = {
  keywords: '인공호흡기,호흡치료,고유량,산소치료기,환자감시장치,환자감시,생체신호,산소포화도',
  /* 서비스별 후보 주소(앞에서부터 시도) · 키워드 검색 파라미터 · 시트 탭 */
  sets: {
    bid:  { tab: '_G2B',      kwParam: 'bidNtceNm', step: 7, urls: ['https://apis.data.go.kr/1230000/ad/BidPublicInfoService02/getBidPblancListInfoThngPPSSrch02', 'https://apis.data.go.kr/1230000/ad/BidPublicInfoService/getBidPblancListInfoThngPPSSrch'] },
    spec: { tab: '_G2B_SPEC', kwParam: 'prdctClsfcNoNm', urls: ['https://apis.data.go.kr/1230000/ao/HrcspSsstndrdInfoService/getPublicPrcureThngInfoThngPPSSrch', 'https://apis.data.go.kr/1230000/ao/HrcspSsstndrdInfoService/getPublicPrcureThngInfoThng'] },
    win:  { tab: '_G2B_WIN',  kwParam: 'bidNtceNm', step: 7,      urls: ['https://apis.data.go.kr/1230000/as/ScsbidInfoService/getScsbidListSttusThngPPSSrch', 'https://apis.data.go.kr/1230000/as/ScsbidInfoService/getScsbidListSttusThng'] }
  }
};
function g2bGet_(urls, params) {
  let last = '';
  for (const u of urls) {
    const res = UrlFetchApp.fetch(hiraUrl_(u, Object.assign({ type: 'json' }, params), 'G2B_SERVICE_KEY'), { muteHttpExceptions: true });
    try { const r = hiraParse_(res); r.url = u; return r; } catch (e) { last = e.message; if (!/404|NO_OPENAPI|존재하지 않|없거나 폐기/.test(last + ' ' + res.getResponseCode())) throw e; }
  }
  throw new Error(last);
}
const ymd_ = d => Utilities.formatDate(d, HUB.TZ, 'yyyyMMdd');
const pick_ = (x, ks) => { for (const k of ks) if (x[k] != null && x[k] !== '') return x[k]; return ''; };
/* 한 서비스(set)를 키워드 × 30일 구간으로 받아 [키, 키워드들, 원본] 목록으로 */
function g2bFetchSet_(setName, kws, days) {
  const S = G2B_.sets[setName], now = new Date(), seen = {};
  const st = S.step || 30; /* 낙찰정보는 한 번에 조회 가능한 기간이 짧음(7일) */
  for (let back = 0; back < days; back += st) {
    const e = new Date(now.getTime() - back * 864e5), b = new Date(e.getTime() - (st - 1) * 864e5);
    kws.forEach(kw => {
      for (let pg = 1; pg <= 5; pg++) {
        const p = { inqryDiv: 1, inqryBgnDt: ymd_(b) + '0000', inqryEndDt: ymd_(e) + '2359', numOfRows: 100, pageNo: pg }; p[S.kwParam] = kw;
        const r = g2bGet_(S.urls, p);
        r.items.forEach(x => {
          const nm = String(pick_(x, ['bidNtceNm', 'prdctClsfcNoNm', 'bfSpecNm', 'prdctNm']) || '');
          if (!/PPSSrch/.test(r.url) && nm.indexOf(kw) < 0) return; /* 키워드 검색이 안 되는 주소면 이름으로 거름 */
          const id = setName === 'spec' ? String(pick_(x, ['bfSpecRgstNo', 'specRgstNo'])) : x.bidNtceNo + '-' + (x.bidNtceOrd || '00');
          if (!id || id === '-00') return;
          if (seen[id]) { if (seen[id].kw.indexOf(kw) < 0) seen[id].kw.push(kw); return; } seen[id] = { kw: [kw], x: x };
        });
        if (pg * 100 >= r.total || !r.items.length) break;
      }
    });
  }
  return seen;
}
function g2bWrite_(tab, head, rows) {
  const ss = getSpreadsheet_(); let sh = ss.getSheetByName(tab); if (!sh) sh = ss.insertSheet(tab);
  sh.clearContents(); sh.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold');
  if (rows.length) sh.getRange(2, 1, rows.length, head.length).setValues(rows);
  sh.setFrozenRows(1); sh.setTabColor('#9aa2b5');
}
/* 한 번에 다 받으면 6분 제한에 걸릴 수 있어 예약은 둘로 나눔: 07시 입찰공고·사전규격, 08시 낙찰 */
function g2bSyncBid() { return g2bSync(['bid', 'spec']); }
function g2bSyncWin() { return g2bSync(['win']); }
function g2bSync(parts) {
  const want = k => !Array.isArray(parts) || parts.indexOf(k) >= 0;
  const kws = String(getSetting_('g2bKeywords') || G2B_.keywords).split(',').map(x => x.trim()).filter(String);
  const at = Utilities.formatDate(new Date(), HUB.TZ, 'yyyy-MM-dd HH:mm'), raw = x => JSON.stringify(x).slice(0, 1500), log = [], tabs = [];
  /* 입찰공고 */
  if (want('bid')) try { const seen = g2bFetchSet_('bid', kws, 120), rows = Object.keys(seen).map(id => { const o = seen[id], x = o.x;
      return [id, o.kw.join(','), x.bidNtceNm || '', x.ntceInsttNm || '', x.dminsttNm || '', x.bidNtceDt || '', x.bidClseDt || '', x.opengDt || '', +x.presmptPrce || 0, +x.asignBdgtAmt || 0, x.cntrctCnclsMthdNm || '', x.ntceKindNm || '', x.bidNtceDtlUrl || x.bidNtceUrl || '', at]; })
      .sort((a, b) => String(b[5]).localeCompare(String(a[5])));
    g2bWrite_('_G2B', ['id', '키워드', '공고명', '공고기관', '수요기관', '공고일시', '마감일시', '개찰일시', '추정가격', '배정예산', '계약방법', '공고종류', '상세URL', '갱신'], rows); tabs.push('_G2B'); log.push('입찰공고 ' + rows.length);
  } catch (e) { log.push('입찰공고 오류: ' + e.message); }
  /* 사전규격 */
  if (want('spec')) try { const seen = g2bFetchSet_('spec', kws, 120), rows = Object.keys(seen).map(id => { const o = seen[id], x = o.x;
      return [id, o.kw.join(','), pick_(x, ['prdctClsfcNoNm', 'bfSpecNm', 'prdctNm']), pick_(x, ['orderInsttNm', 'ntceInsttNm']), pick_(x, ['rlDminsttNm', 'dminsttNm']), pick_(x, ['rgstDt', 'rcptDt']), pick_(x, ['opninRgstClseDt', 'opninClseDt']), +pick_(x, ['asignBdgtAmt', 'bdgtAmt']) || 0, pick_(x, ['specDocFileUrl1', 'bfSpecDtlUrl', 'dtlUrl']), raw(x), at]; })
      .sort((a, b) => String(b[5]).localeCompare(String(a[5])));
    g2bWrite_('_G2B_SPEC', ['id', '키워드', '품명', '발주기관', '수요기관', '등록일시', '의견마감일시', '배정예산', '규격서URL', '원본', '갱신'], rows); tabs.push('_G2B_SPEC'); log.push('사전규격 ' + rows.length);
  } catch (e) { log.push('사전규격 오류: ' + e.message); }
  /* 낙찰 */
  if (want('win')) try { const seen = g2bFetchSet_('win', kws, 182), rows = Object.keys(seen).map(id => { const o = seen[id], x = o.x;
      return [id, o.kw.join(','), x.bidNtceNm || '', pick_(x, ['dminsttNm', 'ntceInsttNm']), pick_(x, ['bidwinnrNm', 'sucsfbidCorpNm']), +pick_(x, ['sucsfbidAmt', 'bidwinnrAmt']) || 0, +pick_(x, ['sucsfbidRate', 'bidwinnrRate']) || 0, pick_(x, ['rlOpengDt', 'opengDt', 'fnlSucsfDate']), +pick_(x, ['prtcptCnum', 'prtcptEntrpsCnt']) || 0, pick_(x, ['bidwinnrBizno']), raw(x), at]; })
      .sort((a, b) => String(b[7]).localeCompare(String(a[7])));
    g2bWrite_('_G2B_WIN', ['id', '키워드', '공고명', '수요기관', '낙찰업체', '낙찰금액', '투찰률', '개찰일시', '참여업체수', '사업자번호', '원본', '갱신'], rows); tabs.push('_G2B_WIN'); log.push('낙찰 ' + rows.length);
  } catch (e) { log.push('낙찰 오류: ' + e.message); }
  const all = ['_G2B', '_G2B_SPEC', '_G2B_WIN'].filter(n => tabs.indexOf(n) >= 0 || getSpreadsheet_().getSheetByName(n));
  if (all.length) setSetting_('ds_g2b', getSpreadsheet_().getId() + '|' + all.join('|'), '조달청 입찰공고 · 사전규격 · 낙찰 (g2bSync 매일 자동 갱신)');
  Logger.log(log.join(' · ') + ' (키워드 ' + kws.join(', ') + ')');
  return log.join(' · ');
}
/* 주소·항목 확인용: 서비스별로 '인공호흡기' 2건씩 원문 로그 */
function g2bProbe() {
  const e = new Date();
  Object.keys(G2B_.sets).forEach(k => { const S = G2B_.sets[k], b = new Date(e.getTime() - ((S.step || 30) - 1) * 864e5);
    S.urls.forEach(u => { try { const p = { type: 'json', inqryDiv: 1, inqryBgnDt: ymd_(b) + '0000', inqryEndDt: ymd_(e) + '2359', numOfRows: 2, pageNo: 1 }; p[S.kwParam] = '인공호흡기';
      const res = UrlFetchApp.fetch(hiraUrl_(u, p, 'G2B_SERVICE_KEY'), { muteHttpExceptions: true });
      Logger.log(k + ' ' + u.split('/').slice(-2).join('/') + ' → ' + res.getResponseCode() + ': ' + res.getContentText().slice(0, 1500)); } catch (x) { Logger.log(k + ' 오류: ' + x.message); } }); });
}
function installG2bTrigger() {
  ScriptApp.getProjectTriggers().filter(t => /^g2bSync/.test(t.getHandlerFunction())).forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('g2bSyncBid').timeBased().everyDays(1).atHour(7).create();
  ScriptApp.newTrigger('g2bSyncWin').timeBased().everyDays(1).atHour(8).create();
  Logger.log('매일 07시 g2bSyncBid(입찰공고·사전규격) · 08시 g2bSyncWin(낙찰) 예약');
}
function setSetting_(key, val, note) {
  const sh = getSpreadsheet_().getSheetByName('Settings'); if (!sh) throw new Error('Settings 탭 없음');
  const n = Math.max(0, sh.getLastRow() - 2), ks = n ? sh.getRange(3, 1, n, 1).getValues().map(r => r[0]) : [];
  const i = ks.indexOf(key);
  if (i >= 0) sh.getRange(3 + i, 2).setValue(val); else sh.appendRow([key, val, note || '']);
}

/* 사이트에서 올린 데이터 파일 (매출 DB · 설치 조사표 · 심평원 청구를 변환한 JSON) → mek03 드라이브의 비공개 폴더 */
function dataFolder_() {
  const props = PropertiesService.getScriptProperties(); let id = props.getProperty('DATA_FOLDER');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) {} }
  const f = DriveApp.createFolder('MEKICS Hub 데이터 파일 (사이트 업로드 · 비공개)'); props.setProperty('DATA_FOLDER', f.getId()); return f;
}
function fileSave_(name, text) { if (!text) throw new Error('빈 파일'); return dataFolder_().createFile(name, text, 'application/json').getId(); }
function fileGet_(id) {
  const f = DriveApp.getFileById(id);
  if (f.getParents().hasNext() && f.getParents().next().getId() !== dataFolder_().getId()) throw new Error('허용되지 않은 파일');
  return f.getBlob().getDataAsString();
}
/* 데이터셋 (매출 DB · 설치 조사표 · 심평원 청구 · 병원 목록): Settings의 ds_<이름> = 시트ID|탭이름 → 표 그대로(2차원 배열) 반환 */
function readDataset_(name) {
  const conf = String(getSetting_('ds_' + name) || ''); if (!conf) return null;
  const parts = conf.split('|'), ss = SpreadsheetApp.openById(parts[0].trim());
  let tabs = parts.length > 1 ? parts.slice(1).map(x => x.trim()).filter(String) : [ss.getSheets()[0].getName()];
  if (tabs.indexOf('*') >= 0) tabs = ss.getSheets().map(sh => sh.getName());
  return { name: name, src: ss.getName(), url: ss.getUrl(), sheets: tabs.map(t => {
    const sh = ss.getSheetByName(t); if (!sh) return { name: t, rows: [] };
    let v = sh.getDataRange().getValues().map(r => r.map(x => x instanceof Date ? Utilities.formatDate(x, HUB.TZ, 'yyyy-MM-dd') : x));
    if (name === 'sales') v = salesSlim_(v);
    return { name: t, rows: v };
  }) };
}
/* 매출 DB는 크기가 커서 사이트에 필요한 열 + 국내 행만 보낸다 */
function salesSlim_(v) {
  const hi = v.slice(0, 10).findIndex(r => r.indexOf('매출일') >= 0 && r.indexOf('부서구분') >= 0); if (hi < 0) return v;
  const need = ['부서구분','매출일','거래처명-국가제외','거래처구분','품목','품목명','매출량','매출액(자사)','영업담당','품목구분','품목세부구분','품목주제구분'];
  const ix = need.map(k => v[hi].indexOf(k)), dom = ix[0];
  return [need].concat(v.slice(hi + 1).filter(r => r[dom] === '국내').map(r => ix.map(i => i >= 0 ? r[i] : '')));
}

/* ===================== 유틸 ===================== */
function getSpreadsheet_(create) {
  const props = PropertiesService.getScriptProperties();
  let id = props.getProperty('SHEET_ID');
  if (id) { try { return SpreadsheetApp.openById(id); } catch (e) {} }
  try { const a = SpreadsheetApp.getActiveSpreadsheet(); if (a) { props.setProperty('SHEET_ID', a.getId()); return a; } } catch (e) {}
  if (!create) throw new Error('시트가 없습니다. setup()을 먼저 실행하세요.');
  const ss = SpreadsheetApp.create(HUB.TITLE);
  props.setProperty('SHEET_ID', ss.getId());
  return ss;
}
function getSetting_(key) {
  const sh = getSpreadsheet_().getSheetByName('Settings'); if (!sh || sh.getLastRow() < 3) return '';
  const v = sh.getRange(3, 1, sh.getLastRow() - 2, 2).getValues().find(r => r[0] === key); return v ? v[1] : '';
}
function pad_(r, n) { const a = r.slice(0, n); while (a.length < n) a.push(''); return a; }
function showInfo() { Logger.log(getSpreadsheet_().getUrl()); Logger.log('접속 코드: ' + getSetting_('accessCode')); }
/* Store 탭을 통째로 복사해 백업 탭을 만든다 (큰 화면 개편 전에 수동 실행) */
function backupStore() {
  const ss = getSpreadsheet_(), sh = ss.getSheetByName('Store'); if (!sh) throw new Error('Store 탭 없음');
  const n = 'Store 백업 ' + Utilities.formatDate(new Date(), HUB.TZ, 'yyyy-MM-dd HHmm');
  sh.copyTo(ss).setName(n); Logger.log(n + ' 만듦 (' + (sh.getLastRow() - 2) + '줄)');
}
