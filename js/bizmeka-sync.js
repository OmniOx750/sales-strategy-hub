/* 비즈메카 → Hub 활동 기록 보내기 (북마크 버튼이 이 파일을 불러옴)
 * 비즈메카 일정 화면(ezgroupware.bizmeka.com)에서 로그인한 사람의 권한으로
 * 국내영업그룹(G227196) · 국내영업1팀(G235482) · 국내영업2팀(G235483) 일정만 읽어서
 * Hub 창을 열고 넘겨 준다. Hub가 Apps Script로 Activities 탭의 BZ- 행을 통째로 교체한다.
 * 비밀번호 등 다른 정보는 읽지도 보내지도 않음 (사용자 이름 · 팀만 사용). */
(async function () {
  const HUB = 'https://omniox750.github.io/sales-strategy-hub/?bz=1#activity';
  const GROUPS = [['G227196', '국내영업그룹'], ['G235482', '국내영업1팀'], ['G235483', '국내영업2팀']];
  const SKIP = /휴가|연차|반차|반반차|오전\s*반|오후\s*반|병가|휴무|품질.{0,6}회의|마감|회식|생일|경조|예비군|민방위|건강검진/;
  const box = document.createElement('div');
  box.style.cssText = 'position:fixed;top:16px;right:16px;z-index:2147483647;background:#192238;color:#fff;font:14px/1.5 sans-serif;padding:14px 18px;border-radius:12px;box-shadow:0 8px 30px rgba(0,0,0,.3);max-width:360px';
  const say = t => { box.textContent = t; };
  document.body.appendChild(box);
  try {
    if (location.hostname !== 'ezgroupware.bizmeka.com') {
      say('비즈메카 일정 화면으로 이동합니다. 열리면 버튼을 한 번 더 눌러 주세요.');
      setTimeout(() => { location.href = 'https://ezgroupware.bizmeka.com/groupware/planner/calendar.do'; }, 1200);
      return;
    }
    say('비즈메카 국내영업 일정을 읽는 중…');
    const now = new Date(), from = new Date(now.getFullYear() - 1, 0, 1), to = new Date(now.getFullYear(), now.getMonth() + 4, 1);
    const ev = {};
    for (const [gid, gname] of GROUPS) {
      /* 3개월씩 나눠서 읽음 (한 번에 많이 읽으면 느림) */
      for (let s = new Date(from); s < to; s = new Date(s.getFullYear(), s.getMonth() + 3, 1)) {
        const e = new Date(Math.min(new Date(s.getFullYear(), s.getMonth() + 3, 1), to));
        const r = await fetch(`/groupware/planner/calendar/calFeedTargetGroupSchedule.do?targetId=${gid}&targetType=group&startDate=${+s}&endDate=${+e}&_=${Date.now()}`, { credentials: 'include' });
        if (!r.ok) throw new Error('비즈메카 일정을 읽지 못했어요 (' + r.status + ') · 로그인 상태를 확인해 주세요');
        const j = await r.json();
        (j.events || []).forEach(x => { const o = ev[x.scheduleId] || (ev[x.scheduleId] = { x, g: [] }); if (!o.g.includes(gname)) o.g.push(gname); });
      }
    }
    const ids = [...new Set(Object.values(ev).map(o => o.x.registerId).filter(Boolean))], names = {};
    for (const u of ids) { try { const j = await (await fetch('/groupware/planner/getUserInfo.do?userId=' + encodeURIComponent(u), { credentials: 'include' })).json(); names[u] = j.userName || ''; } catch (e) { names[u] = ''; } }
    const d2 = t => { const d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
    const typeOf = t => /학회|심포지엄|symposium|congress/i.test(t) ? '학회' : /전시|박람회|KIMES|EXPO|메디컬\s*코리아/i.test(t) ? '전시회' : /데모|시연|테스트|demo|평가/i.test(t) ? '데모' : /출장/.test(t) ? '출장' : /보고|회의|주간|점검|워크샵|워크숍|사업계획|리뷰/.test(t) ? '보고' : '미팅';
    const prodOf = t => /omniox|옴니|HFT|고유량|하이플로/i.test(t) ? 'omniox' : /MV50|MTV|벤트|인공호흡|vent/i.test(t) ? 'vent' : /모니터|PMS|MP\s?\d|EtCO2|산소포화|옥시|oxi|M10|M12/i.test(t) ? 'pms' : '';
    const rows = Object.values(ev).filter(o => !SKIP.test(o.x.title || '')).map(o => {
      const x = o.x, t = String(x.title || '').trim();
      return { id: 'BZ-' + x.scheduleId, date: d2(x.startDate), type: typeOf(t), product: prodOf(t), region: '', title: t, desc: '비즈메카 일정' + (x.place ? ' · ' + x.place : ''), result: '', status: x.endDate < Date.now() ? '완료' : '예정', account: '', project: '', opportunity: '', owner: [names[x.registerId], o.g.join('/')].filter(Boolean).join(' · ') };
    }).sort((a, b) => a.date.localeCompare(b.date));
    /* 같은 탭으로 넘기기 (예약 동기화 · 팝업이 막힌 경우): gzip + base64 로 주소 # 뒤에 실어 Hub로 이동 */
    const viaNav = async () => {
      say(`일정 ${rows.length}건을 Hub로 넘기는 중… (이 탭이 Hub로 바뀌어요)`);
      const gz = await new Response(new Blob([JSON.stringify({ rows, range: [d2(from), d2(to)] })]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer();
      let bin = ''; const u8 = new Uint8Array(gz); for (let i = 0; i < u8.length; i += 8192) bin += String.fromCharCode.apply(null, u8.subarray(i, i + 8192));
      location.href = 'https://omniox750.github.io/sales-strategy-hub/?t=' + Date.now() + '#bzdata=' + btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    };
    if (window.__bzNav) return viaNav();
    say(`일정 ${rows.length}건을 Hub로 보내는 중… (새 창이 열려요)`);
    const w = window.open(HUB, 'mekics_hub_bz');
    if (!w) return viaNav();
    let sent = false;
    const onMsg = e => {
      if (e.origin !== 'https://omniox750.github.io' || !e.data) return;
      if (e.data.hub === 'bzReady' && !sent) { sent = true; w.postMessage({ hub: 'bzData', rows, at: new Date().toISOString(), range: [d2(from), d2(to)] }, 'https://omniox750.github.io'); say('Hub에 저장하는 중…'); }
      if (e.data.hub === 'bzDone') { say(e.data.ok ? `완료! 활동 기록 ${e.data.n}건을 Hub에 반영했어요.` : '저장 실패: ' + (e.data.error || '')); removeEventListener('message', onMsg); setTimeout(() => box.remove(), 8000); }
    };
    addEventListener('message', onMsg);
    setTimeout(() => { if (!sent) say('Hub 창이 응답하지 않아요 · Hub 접속 코드를 넣었는지 확인하고 다시 눌러 주세요'); }, 60000);
  } catch (err) { say('오류: ' + (err.message || err)); setTimeout(() => box.remove(), 10000); }
})();
