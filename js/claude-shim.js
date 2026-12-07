/* app.html(국내 영업 관리 · 원본: OmniOx750/domestic-sales-management web/index.html)을
   Claude 아티팩트 밖(GitHub Pages)에서 돌리기 위한 연결부.
   아티팩트가 쓰던 claude.use('db' | 'user' | 'assets' | 'sample')를 Hub Apps Script로 대신한다.
   - db     → Hub DB 시트의 Store 탭 (컬렉션 · ID · JSON). 저장은 깊은 병합(update)
   - assets → mek03 드라이브 비공개 폴더 (매출 DB 등 업로드 파일)
   - 활동 기록(acts)에는 Activities 탭(비즈메카 동기화 일정)을 읽기 전용으로 함께 보여 준다 */
(function(){
  const API='https://script.google.com/a/macros/mekics.com/s/AKfycbxRDN_CAD0KHfEWiQeBpgGCV0HKFtTtD9xtgjAbP1CbqkLJcGLwmu4IMvhwo7p9w1Lo/exec';
  const key=()=>{try{return localStorage.getItem('mekics_hub_key')||''}catch(_){return ''}};
  const isObj=v=>v&&typeof v==='object'&&!Array.isArray(v);
  const merge=(a,b)=>{const o=isObj(a)?{...a}:{};for(const k of Object.keys(b||{})){const v=b[k];o[k]=isObj(v)&&isObj(o[k])?merge(o[k],v):v}return o};
  const rid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
  const err=(code,message)=>Object.assign(new Error(message),{code});

  function jsonp(params,timeout=60000){if(window.__GS)return window.__gsCall('get',{...params,key:key()},timeout).then(d=>{if(d&&d.ok)return d;throw err(/접속 코드/.test(d&&d.error||'')?'permission_denied':'internal',d&&d.error||'오류')});
    return new Promise((res,rej)=>{const cb='__shim'+rid();const sc=document.createElement('script');
    const q=Object.entries({...params,key:key(),callback:cb}).map(([k,v])=>k+'='+encodeURIComponent(v)).join('&');
    const t=setTimeout(()=>{done();rej(err('unavailable','응답 시간 초과'))},timeout);
    function done(){clearTimeout(t);delete window[cb];sc.remove()}
    window[cb]=d=>{done();d&&d.ok?res(d):rej(err(/접속 코드/.test(d&&d.error||'')?'permission_denied':'internal',d&&d.error||'오류'))};
    sc.onerror=()=>{done();rej(err('unavailable','서버 연결 실패'))};sc.src=API+'?'+q;document.body.appendChild(sc)})}
  let postFrame=null;
  function post(params){if(window.__GS)return window.__gsCall('post',{...params,key:key()},300000).then(d=>{if(d&&d.ok)return d;throw err(/접속 코드/.test(d&&d.error||'')?'permission_denied':'internal',d&&d.error||'저장 실패')});
    return new Promise(async(res,rej)=>{if(!postFrame){postFrame=document.createElement('iframe');postFrame.name='__hubpost';postFrame.style.display='none';document.body.appendChild(postFrame)}
    const nonce=rid(),f=document.createElement('form');f.method='POST';f.action=API;f.target='__hubpost';f.style.display='none';
    Object.entries({...params,key:key(),nonce}).forEach(([k,v])=>{const i=document.createElement('textarea');i.name=k;i.value=v;f.appendChild(i)});document.body.appendChild(f);f.submit();f.remove();
    for(let i=0;i<40;i++){await new Promise(r=>setTimeout(r,i<3?900:1500));try{const d=await jsonp({action:'ack',nonce},20000);if(d.result){d.result.ok?res(d.result):rej(err('internal',d.result.error||'저장 실패'));return}}catch(_){}}
    rej(err('unavailable','저장 확인 시간 초과'))})}
  window.__hubPost=post; /* 비즈메카 동기화(셸 index.html)에서 사용 */
  const send=p=>{const len=Object.values(p).reduce((a,v)=>a+encodeURIComponent(v).length,0);return len<1500?jsonp(p):post(p)};

  /* ---------- 문서형 DB 흉내 ---------- */
  const cache={},colSubs={},docSubs={};let loaded=null,pending=0,lastSig={};
  const ACTK={미팅:'visit',데모:'demo',전시회:'show',학회:'show',출장:'trip',보고:'report',자료:'etc',메일:'etc'};
  function bzActs(rows){const o={};(rows||[]).forEach(r=>{if(!r.id||!r.date)return;o['TAB-'+r.id]={date:String(r.date).slice(0,10),type:ACTK[r.type]||'etc',hosp:r.title||'',memo:[r.type,r.desc,r.owner].filter(Boolean).join(' · '),result:r.result||'',fromSheet:true}});return o}
  /* 새로 받은 값이 이 창에서 방금 저장한 값보다 오래됐으면(updatedAt 비교) 이 창 값을 유지 → 저장한 내용이 잠깐 사라졌다 돌아오는 현상 방지 */
  function apply(d){const docs=d.docs||{};Object.keys(docs).forEach(c=>{const old=cache[c]||{},nw={...docs[c]};Object.keys(old).forEach(id=>{const a=old[id],b=nw[id];if(a&&b&&+a.updatedAt>+(b.updatedAt||0))nw[id]=a});cache[c]=nw});cache.acts={...bzActs(d.acts),...(cache.acts||{})};window.__hubMe=d.me||'';window.__hubBz=d.bz||null}
  /* 첫 연결이 잠깐 실패해도(쿠키·네트워크) 최대 4번 다시 시도, 실패를 붙잡아 두지 않음 */
  async function loadTry(){let e;for(let i=0;i<4;i++){try{const d=await jsonp({action:'store'});apply(d);return true}catch(x){e=x;if(x.code==='permission_denied')break;await new Promise(r=>setTimeout(r,1200*(i+1)))}}throw e}
  function load(){return loaded||(loaded=loadTry().catch(e=>{loaded=null;throw e}))}
  const snapOf=c=>({docs:Object.entries(cache[c]||{}).map(([id,v])=>({id,data:()=>({...v})})),metadata:{fromCache:false}});
  const dsnapOf=(c,id)=>{const v=cache[c]?.[id];return{exists:!!v,id,data:()=>v?{...v}:undefined,metadata:{fromCache:false}}};
  function emit(c,id){const sig=JSON.stringify(cache[c]||{});if(lastSig[c]!==sig){lastSig[c]=sig;(colSubs[c]||[]).forEach(f=>f(snapOf(c)))}
    Object.keys(docSubs).filter(k=>k.startsWith(c+'/')&&(!id||k===c+'/'+id)).forEach(k=>docSubs[k].forEach(f=>f(dsnapOf(c,k.slice(c.length+1)))))}
  /* 입력 칸에 글을 쓰는 중(포커스)이면 1분 새로고침이 화면을 다시 그려 쓰던 글을 지우지 않도록 건너뜀 */
  const typing=()=>{const a=document.activeElement;return !!a&&(a.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))};
  async function refresh(){if(pending||document.hidden||window.__hubBusy||typing())return;const s0=wseq;try{const d=await jsonp({action:'store'});if(pending||wseq!==s0||window.__hubBusy||typing())return;apply(d);Object.keys({...cache,...colSubs}).forEach(c=>emit(c))}catch(_){}}
  /* 다른 창·다른 사람이 고친 내용을 빨리 받아 오도록 1분마다 + 창으로 돌아올 때마다 새로 읽음 (예전 값으로 덮어쓰는 일 줄임) */
  setInterval(refresh,60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});addEventListener('focus',()=>refresh());try{parent.addEventListener('focus',()=>refresh())}catch(_){}
  /* 쓰기는 한 번에 하나씩 순서대로 보냄(동시에 보내면 서버에서 순서가 뒤바뀌어 예전 값이 남음).
     아직 안 보낸 같은 문서의 쓰기는 하나로 합침. 실패하면 한 번 더 시도 */
  let wseq=0;const wq=[];let wrun=false;
  async function wpump(){if(wrun)return;wrun=true;try{while(wq.length){const job=wq[0];job.sent=true;let ok=false,err;
      for(let k=0;k<2&&!ok;k++){try{await send({action:'sset',coll:job.c,id:job.id,data:JSON.stringify(job.data)});ok=true}catch(e){err=e;if(e&&e.code==='permission_denied')break;await new Promise(r=>setTimeout(r,1500))}}
      wq.shift();pending--;wseq++;ok?job.res():job.rej(err)}}finally{wrun=false}}
  function save(c,id,data){pending++;wseq++;cache[c]=cache[c]||{};const before=cache[c][id];cache[c][id]=merge(cache[c][id],data);emit(c,id);
    const q=wq.find(j=>!j.sent&&j.c===c&&j.id===id);
    const p=q?new Promise((res,rej)=>{pending--;q.data=merge(q.data,data);const r0=q.res,j0=q.rej;q.res=()=>{r0();res()};q.rej=e=>{j0(e);rej(e)}})
      :new Promise((res,rej)=>{wq.push({c,id,data,res,rej});wpump()});
    return p.catch(e=>{if(!wq.some(j=>j.c===c&&j.id===id)){if(before===undefined)delete cache[c][id];else cache[c][id]=before;emit(c,id)}throw e})}
  const db={
    collection(c){return{onSnapshot(cb,onErr){(colSubs[c]=colSubs[c]||[]).push(cb);load().then(()=>{lastSig[c]=JSON.stringify(cache[c]||{});cb(snapOf(c))},e=>onErr&&onErr(e));return()=>{colSubs[c]=colSubs[c].filter(f=>f!==cb)}}}},
    doc(path){const i=path.indexOf('/'),c=path.slice(0,i),id=path.slice(i+1);return{
      set:data=>save(c,id,data),update:data=>save(c,id,data),
      async delete(){if(String(id).startsWith('TAB-'))throw err('permission_denied','비즈메카·시트 일정은 시트에서 지워 주세요');pending++;const before=cache[c]?.[id];if(cache[c])delete cache[c][id];emit(c,id);try{await jsonp({action:'sdel',coll:c,id})}catch(e){if(before)cache[c][id]=before;emit(c,id);throw e}finally{pending--}},
      onSnapshot(cb,onErr){const k=c+'/'+id;(docSubs[k]=docSubs[k]||[]).push(cb);load().then(()=>cb(dsnapOf(c,id)),e=>onErr&&onErr(e));return()=>{docSubs[k]=docSubs[k].filter(f=>f!==cb)}}}}};
  window.__hubStore={cache,load};
  const user={async id(){await load().catch(()=>{});return window.__hubMe||''},async can(){return !!key()}};
  const assets={async upload(blob){const text=await blob.text();const r=await post({action:'fileSave',name:'hub-'+new Date().toISOString().slice(0,10)+'-'+rid()+'.json',data:text});return{id:r.id}}};
  window.claude={use:async k=>{if(!key()){try{parent.postMessage({hub:'needKey'},'*')}catch(_){}return null}
    if(k==='db'){try{await load();return db}catch(e){if(e.code==='permission_denied'){try{parent.postMessage({hub:'needKey'},'*')}catch(_){}}return null}}
    if(k==='user')return user;if(k==='assets')return assets;if(k==='sample')return sample;return null}};
  /* AI 문장 생성 = Apps Script → Google Gemini (아티팩트의 claude.use('sample') 대신) */
  async function sample(prompt,opts){try{const r=await post({action:'ai',prompt:String(prompt||'')});const text=r.text||'';if(opts&&opts.onText)try{opts.onText({text})}catch(_){}return{text}}
    catch(e){const m=String(e.message||'');throw err(/rate_limited/.test(m)?'rate_limited':/GEMINI_API_KEY|키가/.test(m)?'not_granted':'internal',m)}}

  /* 아티팩트 안의 파일 경로 → 드라이브 업로드 파일 / 아직 없는 원본 데이터는 '없음'으로 응답 */
  const _fetch=window.fetch.bind(window);
  window.fetch=async(url,opt)=>{const u=String(url&&url.url||url);
    if(u.startsWith('/_blob/')){try{const d=await jsonp({action:'fileGet',id:u.slice(7)},120000);return new Response(d.text,{status:200,headers:{'Content-Type':'application/json'}})}catch(_){return new Response('',{status:404})}}
    if(/^data\/[\w-]+\.json$/.test(u))return new Response('',{status:404});
    return _fetch(url,opt)};
})();
/* Hub 사이드바가 현재 메뉴를 표시하도록 알림 */
addEventListener('hashchange',()=>{try{parent.postMessage({hub:'route',route:location.hash.slice(1)||'home'},'*')}catch(_){}});

/* ---------- 원본 데이터 = Google 시트 (Hub DB Settings: ds_sales · ds_install · ds_hira) ----------
   app.html이 'data/*.json'을 읽으면 Apps Script로 시트를 읽어 아티팩트가 쓰던 형식으로 바꿔 준다. */
(function(){
  const API='https://script.google.com/a/macros/mekics.com/s/AKfycbxRDN_CAD0KHfEWiQeBpgGCV0HKFtTtD9xtgjAbP1CbqkLJcGLwmu4IMvhwo7p9w1Lo/exec';
  const key=()=>{try{return localStorage.getItem('mekics_hub_key')||''}catch(_){return ''}};
  window.__dsInfo=window.__dsInfo||{};
  function jsonp(params){if(window.__GS)return window.__gsCall('get',{...params,key:key()},180000).then(d=>{if(d&&d.ok)return d;throw new Error(d&&d.error||'오류')});
    return new Promise((res,rej)=>{const cb='__ds'+Date.now()+Math.random().toString(36).slice(2,6);const sc=document.createElement('script');
    const t=setTimeout(()=>{done();rej(new Error('timeout'))},180000);function done(){clearTimeout(t);delete window[cb];sc.remove()}
    window[cb]=d=>{done();d&&d.ok?res(d):rej(new Error(d&&d.error||'오류'))};sc.onerror=()=>{done();rej(new Error('연결 실패'))};
    sc.src=API+'?'+Object.entries({...params,key:key(),callback:cb}).map(([k,v])=>k+'='+encodeURIComponent(v)).join('&');document.body.appendChild(sc)})}
  /* 심평원 실시간 조회 (app.html '심평원 자료' 화면) — 키는 서버에만 */
  window.__hira=(op,params)=>jsonp({action:'hiraq',op,...(params||{})}).then(d=>d.result);
  async function ds(name){const d=await jsonp({action:'dataset',name});if(!d.dataset)throw new Error('미연결');window.__dsInfo[name]={url:d.dataset.url,src:d.dataset.src};return d.dataset}
  /* MD5 (아티팩트 원본 데이터의 ID 규칙: 대리점 'D'+md5(이름)[:6]) */
  function md5(str){const b=new TextEncoder().encode(str),n=((b.length+8>>6)+1)*16,w=new Array(n).fill(0);for(let i=0;i<b.length;i++)w[i>>2]|=b[i]<<(i%4*8);w[b.length>>2]|=0x80<<(b.length%4*8);w[n-2]=b.length*8;
    const K=[],R=[7,12,17,22,5,9,14,20,4,11,16,23,6,10,15,21];for(let i=0;i<64;i++)K[i]=Math.floor(Math.abs(Math.sin(i+1))*4294967296)|0;
    let a0=0x67452301,b0=0xefcdab89|0,c0=0x98badcfe|0,d0=0x10325476;
    for(let o=0;o<n;o+=16){let A=a0,B=b0,C=c0,D=d0;for(let i=0;i<64;i++){let F,g;if(i<16){F=(B&C)|(~B&D);g=i}else if(i<32){F=(D&B)|(~D&C);g=(5*i+1)%16}else if(i<48){F=B^C^D;g=(3*i+5)%16}else{F=C^(B|~D);g=7*i%16}
      const t=D;D=C;C=B;const x=(A+F+K[i]+w[o+g])|0,r=R[(i>>4)*4+i%4];B=(B+((x<<r)|(x>>>(32-r))))|0;A=t}a0=(a0+A)|0;b0=(b0+B)|0;c0=(c0+C)|0;d0=(d0+D)|0}
    return [a0,b0,c0,d0].map(v=>{let h='';for(let i=0;i<4;i++)h+=((v>>>(i*8))&255).toString(16).padStart(2,'0');return h}).join('')}
  const ymd=v=>{if(v==null||v==='')return '';const x=String(v).trim();if(/^\d{8}$/.test(x))return `${x.slice(0,4)}-${x.slice(4,6)}-${x.slice(6,8)}`;const m=x.match(/^(\d{4})[-./년\s]+(\d{1,2})[-./월\s]+(\d{1,2})/);return m?`${m[1]}-${m[2].padStart(2,'0')}-${m[3].padStart(2,'0')}`:''};
  const famOf=v=>{const x=String(v||'').trim().toUpperCase();return x==='OMNIOX'?'OX':/^(VENT|VENTILATOR)$/.test(x)?'VT':/^(PMS|PATIENT MONITOR|CMS|OXIMETER)$/.test(x)?'MN':''};
  const KND={'Product':'equip','Consumable':'acc','Option':'acc'};
  const cl=x=>String(x??'').replace(/\s/g,'');
  /* 매출 DB (Data-STD) → 국내만, 품목(OmniOx·Vent·Monitor) · 장비/액세서리/서비스 · 거래처 구분 */
  /* 영업관리팀 '매출DB' 양식(매출-계획DB.xlsx, 2026-12-03~: 년·월·매출일·지역·거래처명·수량·매출액(원화)·거래구분·품목구분·품목구분2·품목구분3)을 Data-STD 양식으로 바꿈.
     매출일이 빈 가마감 행은 그 달 말일로 넣되, 아직 끝나지 않은 달은 뺌 */
  function fromMDB(R,hi){const H={};R[hi].forEach((h,i)=>{const k=cl(h);if(k&&H[k]==null)H[k]=i});const g=(r,k)=>H[k]!=null?r[H[k]]:'';const today=new Date().toISOString().slice(0,10).replace(/-/g,'');
    const out=[['부서구분','매출일','거래처명-국가제외','거래처구분','품목','품목명','매출량','매출액(자사)','영업담당','품목구분','품목세부구분','품목주제구분']];
    for(const r of R.slice(hi+1)){if(!r||String(g(r,'지역')).trim()!=='국내')continue;let dt=ymd(g(r,'매출일'));
      if(!dt){const y=String(g(r,'년')).match(/\d{4}/),m=String(g(r,'월')).match(/\d{1,2}/);if(!y||!m)continue;const e=new Date(+y[0],+m[0],0),s8=`${y[0]}${m[0].padStart(2,'0')}${String(e.getDate()).padStart(2,'0')}`;if(s8>today)continue;dt=s8}
      out.push(['국내',String(dt).replace(/-/g,''),g(r,'거래처명'),g(r,'거래구분'),g(r,'품목'),g(r,'품목명'),g(r,'수량'),g(r,'매출액(원화)'),g(r,'영업담당'),g(r,'품목구분'),g(r,'품목구분2'),g(r,'품목구분3')])}
    return out}
  /* 여러 탭: Data-STD 양식 · 매출DB 양식 모두 읽고, 같은 연도가 겹치면 뒤에 적은 탭(새 자료)이 그 연도를 대신함 */
  function salesRows(d){const parts=[];for(const sh of d.sheets){const R=sh.rows||[];let i=R.slice(0,10).findIndex(r=>r&&r.includes('매출일')&&r.includes('부서구분'));
      if(i>=0){parts.push(R.slice(i));continue}i=R.slice(0,10).findIndex(r=>r&&r.some(x=>cl(x)==='매출일')&&r.some(x=>cl(x)==='지역')&&r.some(x=>cl(x)==='매출액(원화)'));if(i>=0)parts.push(fromMDB(R,i))}
    if(!parts.length)return null;if(parts.length===1)return parts[0];
    const yOf=(P,r)=>{const j=P[0].indexOf('매출일');return String(r[j]??'').replace(/\D/g,'').slice(0,4)};const own=parts.map(P=>new Set(P.slice(1).map(r=>yOf(P,r)).filter(Boolean)));
    const H0=parts[0][0],out=[H0];parts.forEach((P,pi)=>{const ix=H0.map(h=>P[0].indexOf(h));P.slice(1).forEach(r=>{const y=yOf(P,r);if(own.slice(pi+1).some(s=>s.has(y)))return;out.push(ix.map(j=>j>=0?r[j]:''))})});return out}
  function sales(d){const rows=salesRows(d),hi=0;
    if(!rows)throw new Error('매출일 · 부서구분 열이 없음');const H={};rows[hi].forEach((h,i)=>{if(h!==''&&h!=null&&H[String(h).trim()]==null)H[String(h).trim()]=i});
    const st=(window.__hubStore&&window.__hubStore.cache)||{},byKey={},distBy={};
    Object.entries(st.prods||{}).forEach(([id,p])=>{if(p&&p.model){const k=`${p.group}|${p.kind==='acc'||p.kind==='svc'?p.kind:'equip'}|${p.model}`;if(!byKey[k]||!/^F/.test(id))byKey[k]=byKey[k]||id}});
    Object.entries(st.dists||{}).forEach(([id,d])=>{if(d&&d.name&&/^D[0-9a-f]{6}$/.test(id))distBy[String(d.name).trim()]=id});
    const P={},I={},C={},R={},out=[],items=[],custs=[],reps=[],newP=[],newD=[];
    for(const r of rows.slice(hi+1)){if(!r||r[H['부서구분']]!=='국내')continue;const dt=ymd(r[H['매출일']]);if(!dt)continue;
      const a=String(r[H['품목세부구분']]??'').trim(),b=String(r[H['품목주제구분']]??'').trim();let g=famOf(a),fam=a,model=b;if(!g&&famOf(b)){g=famOf(b);fam=b;model=a}if(!g)g='ETC';
      const k=KND[r[H['품목구분']]]||'svc';if(!model||model==='공용')model=fam||'기타';
      const key=`${g}|${k}|${model}`;if(!P[key]){let id=byKey[key];if(!id){id='F'+g+k[0].toUpperCase()+(model.replace(/[^A-Za-z0-9]/g,'').slice(0,16)||md5(model).slice(0,6));newP.push({id,name:model===fam&&!['공용','기타'].includes(fam)?fam+' 공통':model,group:g,kind:k,model})}P[key]=id}
      const code=r[H['품목']];if(I[code]==null){I[code]=items.length;items.push([code,r[H['품목명']],P[key],g,k,model])}
      const cn=String(r[H['거래처명-국가제외']]||'').trim(),ck=r[H['거래처구분']];if(C[cn]==null){let did='';if(ck==='대리점'){did=distBy[cn]||'D'+md5(cn).slice(0,6);if(!distBy[cn]){distBy[cn]=did;newD.push({id:did,name:cn,ctype:ck,groups:[]})}}C[cn]=custs.length;custs.push([cn,ck,did])}
      const rp=H['영업담당']!=null?String(r[H['영업담당']]||''):'';if(R[rp]==null){R[rp]=reps.length;reps.push(rp)}
      out.push([+dt.replace(/-/g,''),I[code],C[cn],Number(r[H['매출량']])||0,Math.round(Number(r[H['매출액(자사)']])||0),R[rp]])}
    if(!out.length)throw new Error('국내 매출 없음');
    const dg={};out.forEach(o=>{const c=custs[o[2]];if(c[2]){const pid=items[o[1]][2],g=(newP.find(p=>p.id===pid)||(st.prods||{})[pid]||{}).group;if(['OX','VT','MN'].includes(g))(dg[c[2]]=dg[c[2]]||new Set).add(g)}});newD.forEach(x=>x.groups=[...(dg[x.id]||[])]);
    let mn=Infinity,mx=0;out.forEach(o=>{if(o[0]<mn)mn=o[0];if(o[0]>mx)mx=o[0]});
    return{v:1,src:d.src,n:out.length,minDate:mn,maxDate:mx,items,custs,reps,rows:out,prods:newP,dists:newD}}
  /* OmniOx 설치현황 (병원명 · DB 병원명 · 설치과 · 모델 · 수량 · 담당 대리점) */
  const UN=['중환자실','일반병동','응급센터','수술실/회복실','신속대응팀'];
  const norm=m=>{if(m==null)return '';let x=String(m).toUpperCase().replace(/FHT/g,'HFT').replace(/\s/g,'');if(/^\d+(\.0)?$/.test(x))x='HFT'+x.split('.')[0];if(x==='750S')x='HFT750S';return x};
  /* 새 양식 (2026-12-03~): 병원 1곳 = 1줄, 설치대수가 과별 열(중환자실·일반병동·응급실·수술실/회복실·신속대응), 심평원 병원명 · 담당 대리점 · 기준일(오른쪽 칸) */
  function installWide(d,R,hi){const H0=R[hi]||[],H1=R[hi+1]||[],col=k=>{let i=H0.findIndex(x=>cl(x)===k);if(i<0)i=H1.findIndex(x=>cl(x)===k);return i};
    const UM={'중환자실설치':'중환자실','일반병동설치':'일반병동','응급실설치':'응급센터','응급센터설치':'응급센터','수술실/회복실설치':'수술실/회복실','신속대응설치':'신속대응팀','신속대응팀설치':'신속대응팀'},uc=[];
    [H0,H1].forEach(H=>H.forEach((h,i)=>{const u=UM[cl(h)];if(u&&!uc.some(x=>x[0]===i))uc.push([i,u])}));if(!uc.length)throw new Error('과별 설치 열이 없음');
    const iS=col('설치조사병원명'),iH=col('심평원병원명'),iD=col('담당대리점'),iM=col('모델');let ao='';
    R.slice(0,hi+2).forEach(r=>(r||[]).forEach((x,i)=>{if(!ao&&cl(x)==='기준일'){const v=ymd(r[i+1]);if(v)ao=v}}));
    const rows=[];for(const r of R.slice(hi+2)){if(!r)continue;const sv=String(r[iS]??'').trim(),hv=iH>=0?String(r[iH]??'').trim():'';if(!sv||cl(sv)==='합계')continue;
      const dl=String(r[iD]||'직판').trim(),md=iM>=0?norm(r[iM]):'';uc.forEach(([i,u])=>{const q=Number(r[i]);if(q>0)rows.push([sv,dl,/임대/.test(sv)?'임대 · 기타':u,md,q,hv])})}
    if(!rows.length)throw new Error('설치 행 없음');if(!ao)ao=new Date().toISOString().slice(0,10);
    return{v:1,asOf:ao,label:`${+ao.slice(0,4)}년 ${+ao.slice(5,7)}월 ${+ao.slice(8,10)}일 기준`,src:d.src,rows}}
  function install(d){const sh=d.sheets[0],R=sh.rows,wi=R.slice(0,10).findIndex(r=>r&&r.some(x=>cl(x)==='설치조사병원명'));if(wi>=0)return installWide(d,R,wi);
    const hi=R.findIndex(r=>r&&r.includes('설치과')&&r.includes('수량'));if(hi<0)throw new Error('설치과 · 수량 열이 없음');const H={};R[hi].forEach((h,i)=>H[String(h).trim()]=i);
    const rows=[];let label='';for(const r of R.slice(hi+1)){const q=Number(r[H['수량']]);const nmx=String(r[H['DB 병원명']]||r[H['병원명']]||'').trim();
      if(!nmx||nmx==='합계'||!q){const m=String(r[0]||'').match(/(\d{4})년\s*(\d{1,2})월\s*기준/);if(m)label=m[1]+'-'+m[2].padStart(2,'0');continue}
      const u=String(r[H['설치과']]||'').trim();rows.push([nmx,String(r[H['담당 대리점']]||'직판').trim(),UN.includes(u)?u:'임대 · 기타',norm(r[H['모델']]),q])}
    if(!rows.length)throw new Error('설치 행 없음');const ym=label||new Date().toISOString().slice(0,7);
    return{v:1,asOf:new Date(+ym.slice(0,4),+ym.slice(5,7),0).toISOString().slice(0,10),label:`${+ym.slice(0,4)}년 ${+ym.slice(5,7)}월 기준`,src:d.src,rows}}
  /* 심평원 서킷 청구 (기간 · 청구량 · 청구금액) */
  function hira(d){const R=d.sheets[0].rows,hi=R.findIndex(r=>r&&r.some(x=>String(x)==='청구량'));if(hi<0)throw new Error('청구량 열이 없음');
    const qi=[],ai=[];R[hi].forEach((x,i)=>{if(String(x)==='청구량')qi.push(i);if(String(x)==='청구금액')ai.push(i)});const m={};
    for(const r of R.slice(hi+1)){const t=String(r[0]??'').match(/(\d{4})\D+(\d{1,2})/);if(!t)continue;m[`${t[1]}-${t[2].padStart(2,'0')}`]=[qi.reduce((a,i)=>a+(+r[i]||0),0),ai.reduce((a,i)=>a+(+r[i]||0),0)]}
    if(!Object.keys(m).length)throw new Error('월별 행 없음');return{v:1,src:d.src,m}}
  /* 타깃 병원 = 심평원 상급종합·종합병원(_HiraHosp, 서버 hiraSync) × 설치현황 → [병원, 종별 S/G, 시도, 시군구, 일반병상, 중환자병상(신생아 제외), 응급병상, 설치 대수, 담당 대리점, 설치 조사 병원명, 인공호흡기, 고압산소, 의사수, ykiho, 신생아중환자병상] */
  const hn=x=>String(x||'').replace(/\s|\(.*?\)|㈜|주식회사/g,'').replace(/^(의료법인|학교법인|재단법인|사회복지법인|의료재단|의\))/,'').replace(/^.{0,12}?(의료재단|학원|재단|법인)/,'');
  async function hosp(d){const R=d.sheets[0].rows,H={};(R[0]||[]).forEach((h,i)=>H[String(h).trim()]=i);if(H['요양기관명']==null)throw new Error('요양기관명 열이 없음');
    let inst=[];try{inst=install(await ds('install')).rows}catch(_){}
    const im={};inst.forEach(([sv,dl,,,q,hv])=>{const nm=hv||sv,k=hn(nm);if(!k)return;const o=im[k]||(im[k]={u:0,dl:'',sv});o.u+=q;if(!o.dl&&dl&&dl!=='직판')o.dl=dl});
    /* 설치 조사 병원 1곳 → 심평원 병원 1곳 (같은 이름 우선, 없으면 이름이 서로 포함되는 병원 중 길이가 가장 가까운 곳 · 중복 배정 없음) */
    const HR=R.slice(1).filter(r=>r&&r[H['요양기관명']]),hk=HR.map(r=>hn(r[H['요양기관명']])),asg={};
    Object.keys(im).forEach(k=>{let j=hk.findIndex((h,i)=>h===k&&asg[i]==null);if(j<0&&k.length>=4){let best=-1,bd=1e9;hk.forEach((h,i)=>{if(asg[i]!=null||h.length<4||!(h.includes(k)||k.includes(h)))return;const d=Math.abs(h.length-k.length);if(d<bd){bd=d;best=i}});j=best}if(j>=0)asg[j]=k});
    const rows=HR.map((r,i)=>{const nm=String(r[H['요양기관명']]).trim(),m=asg[i]!=null?im[asg[i]]:null;
      const g=k=>H[k]!=null?+r[H[k]]||0:0;return[nm,r[H['종별']]||'G',String(r[H['시도']]||''),String(r[H['시군구']]||''),g('일반병상'),g('중환자병상'),g('응급병상'),m?m.u:0,m?m.dl:'',m?m.sv:'',g('인공호흡기'),g('고압산소치료기'),g('의사수'),String(r[H['ykiho']]||''),g('신생아중환자병상')]});
    if(!rows.length)throw new Error('병원 행 없음');
    const dens={};['S','G'].forEach(t=>{const c=rows.filter(r=>r[1]===t&&r[7]>0),b=c.reduce((a,r)=>a+r[4]+r[5],0);dens[t]=b?Math.round(c.reduce((a,r)=>a+r[7],0)/b*10000)/100:1});
    const up=R[1]&&H['갱신']!=null?String(R[1][H['갱신']]||''):'';return{v:1,src:'심평원 병원정보 · 의료기관별상세정보'+(up?' ('+up.slice(0,10)+')':''),dens,rows}}
  /* 조달청 (_G2B 입찰공고 · _G2B_SPEC 사전규격 · _G2B_WIN 낙찰, 서버 g2bSync) → 객체 배열 */
  function g2b(d){const sh=n=>(d.sheets.find(x=>x.name===n)||{rows:[]}).rows;
    const conv=(R,K,num)=>{const H=R[0]||[];if(!R.length||H[0]!=='id')return[];const I={};Object.entries(K).forEach(([k,h])=>I[k]=H.indexOf(h));
      return R.slice(1).filter(r=>r[0]).map(r=>{const o={};Object.keys(K).forEach(k=>o[k]=I[k]>=0?r[I[k]]:'');num.forEach(k=>o[k]=+o[k]||0);if(o.raw){try{o.raw=JSON.parse(o.raw)}catch(_){o.raw=null}}return o})};
    const rows=conv(sh('_G2B'),{id:'id',kw:'키워드',nm:'공고명',org:'공고기관',dmd:'수요기관',at:'공고일시',close:'마감일시',open:'개찰일시',price:'추정가격',budget:'배정예산',mth:'계약방법',kind:'공고종류',url:'상세URL',up:'갱신'},['price','budget']);
    const spec=conv(sh('_G2B_SPEC'),{id:'id',kw:'키워드',nm:'품명',org:'발주기관',dmd:'수요기관',at:'등록일시',close:'의견마감일시',budget:'배정예산',url:'규격서URL',raw:'원본',up:'갱신'},['budget']);
    const win=conv(sh('_G2B_WIN'),{id:'id',kw:'키워드',nm:'공고명',dmd:'수요기관',winner:'낙찰업체',amt:'낙찰금액',rate:'투찰률',at:'개찰일시',cnt:'참여업체수',biz:'사업자번호',raw:'원본',up:'갱신'},['amt','rate','cnt']);
    if(!rows.length&&!spec.length&&!win.length)throw new Error('조달 공고 없음');
    const up=[rows,spec,win].map(x=>x[0]&&x[0].up).filter(Boolean)[0]||'';
    return{v:2,src:'조달청 나라장터 (입찰공고 · 사전규격 · 낙찰정보)',up,rows,spec,win}}
  const MAP={'data/sales-db.json':['sales',sales],'data/install.json':['install',install],'data/hira.json':['hira',hira],'data/hosp.json':['hosp',hosp],'data/g2b.json':['g2b',g2b]};
  const prev=window.fetch;
  window.fetch=async(url,opt)=>{const u=String(url&&url.url||url),m=MAP[u];if(!m)return prev(url,opt);
    try{if(window.__hubStore)await window.__hubStore.load().catch(()=>{});const out=await m[1](await ds(m[0]));return new Response(JSON.stringify(out),{status:200,headers:{'Content-Type':'application/json'}})}
    catch(e){console.warn('[Hub 데이터] '+m[0]+': '+e.message);return new Response('',{status:404})}};
})();

/* 편집 모드 스위치는 Hub 사이드바에 있음 → 본문 상태를 알리고, 사이드바에서 누르면 본문 스위치를 대신 누름 */
(function(){
  const send=()=>{const b=document.querySelector('.edsw');try{parent.postMessage({hub:'edit',perm:!!b,on:!!(b&&b.classList.contains('on'))},'*')}catch(_){}};
  addEventListener('message',e=>{if(e.data&&e.data.hub==='toggleEdit'){const b=document.querySelector('.edsw');if(b)b.click()}if(e.data&&e.data.hub==='askEdit')send()});
  const start=()=>{const side=document.getElementById('side');if(!side)return setTimeout(start,300);new MutationObserver(send).observe(side,{childList:true,subtree:true,attributes:true});send()};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
