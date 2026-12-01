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

  function jsonp(params,timeout=60000){return new Promise((res,rej)=>{const cb='__shim'+rid();const sc=document.createElement('script');
    const q=Object.entries({...params,key:key(),callback:cb}).map(([k,v])=>k+'='+encodeURIComponent(v)).join('&');
    const t=setTimeout(()=>{done();rej(err('unavailable','응답 시간 초과'))},timeout);
    function done(){clearTimeout(t);delete window[cb];sc.remove()}
    window[cb]=d=>{done();d&&d.ok?res(d):rej(err(/접속 코드/.test(d&&d.error||'')?'permission_denied':'internal',d&&d.error||'오류'))};
    sc.onerror=()=>{done();rej(err('unavailable','서버 연결 실패'))};sc.src=API+'?'+q;document.body.appendChild(sc)})}
  let postFrame=null;
  function post(params){return new Promise(async(res,rej)=>{if(!postFrame){postFrame=document.createElement('iframe');postFrame.name='__hubpost';postFrame.style.display='none';document.body.appendChild(postFrame)}
    const nonce=rid(),f=document.createElement('form');f.method='POST';f.action=API;f.target='__hubpost';f.style.display='none';
    Object.entries({...params,key:key(),nonce}).forEach(([k,v])=>{const i=document.createElement('textarea');i.name=k;i.value=v;f.appendChild(i)});document.body.appendChild(f);f.submit();f.remove();
    for(let i=0;i<40;i++){await new Promise(r=>setTimeout(r,i<3?900:1500));try{const d=await jsonp({action:'ack',nonce},20000);if(d.result){d.result.ok?res(d.result):rej(err('internal',d.result.error||'저장 실패'));return}}catch(_){}}
    rej(err('unavailable','저장 확인 시간 초과'))})}
  const send=p=>{const len=Object.values(p).reduce((a,v)=>a+encodeURIComponent(v).length,0);return len<1500?jsonp(p):post(p)};

  /* ---------- 문서형 DB 흉내 ---------- */
  const cache={},colSubs={},docSubs={};let loaded=null,pending=0,lastSig={};
  const ACTK={미팅:'visit',데모:'demo',전시회:'show',학회:'show',출장:'trip',보고:'report',자료:'etc',메일:'etc'};
  function bzActs(rows){const o={};(rows||[]).forEach(r=>{if(!r.id||!r.date)return;o['TAB-'+r.id]={date:String(r.date).slice(0,10),type:ACTK[r.type]||'etc',hosp:r.title||'',memo:[r.type,r.desc,r.owner].filter(Boolean).join(' · '),result:r.result||'',fromSheet:true}});return o}
  function apply(d){const docs=d.docs||{};Object.keys(docs).forEach(c=>{cache[c]={...docs[c]}});cache.acts={...bzActs(d.acts),...(cache.acts||{})};window.__hubMe=d.me||''}
  function load(){return loaded||(loaded=jsonp({action:'store'}).then(d=>{apply(d);return true}))}
  const snapOf=c=>({docs:Object.entries(cache[c]||{}).map(([id,v])=>({id,data:()=>({...v})})),metadata:{fromCache:false}});
  const dsnapOf=(c,id)=>{const v=cache[c]?.[id];return{exists:!!v,id,data:()=>v?{...v}:undefined,metadata:{fromCache:false}}};
  function emit(c,id){const sig=JSON.stringify(cache[c]||{});if(lastSig[c]!==sig){lastSig[c]=sig;(colSubs[c]||[]).forEach(f=>f(snapOf(c)))}
    Object.keys(docSubs).filter(k=>k.startsWith(c+'/')&&(!id||k===c+'/'+id)).forEach(k=>docSubs[k].forEach(f=>f(dsnapOf(c,k.slice(c.length+1)))))}
  async function refresh(){if(pending||document.hidden)return;try{const d=await jsonp({action:'store'});if(pending)return;apply(d);Object.keys({...cache,...colSubs}).forEach(c=>emit(c))}catch(_){}}
  setInterval(refresh,60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
  async function save(c,id,data){pending++;cache[c]=cache[c]||{};const before=cache[c][id];cache[c][id]=merge(cache[c][id],data);emit(c,id);
    try{await send({action:'sset',coll:c,id,data:JSON.stringify(data)})}catch(e){if(before===undefined)delete cache[c][id];else cache[c][id]=before;emit(c,id);throw e}finally{pending--}}
  const db={
    collection(c){return{onSnapshot(cb,onErr){(colSubs[c]=colSubs[c]||[]).push(cb);load().then(()=>{lastSig[c]=JSON.stringify(cache[c]||{});cb(snapOf(c))},e=>onErr&&onErr(e));return()=>{colSubs[c]=colSubs[c].filter(f=>f!==cb)}}}},
    doc(path){const i=path.indexOf('/'),c=path.slice(0,i),id=path.slice(i+1);return{
      set:data=>save(c,id,data),update:data=>save(c,id,data),
      async delete(){if(String(id).startsWith('TAB-'))throw err('permission_denied','비즈메카·시트 일정은 시트에서 지워 주세요');pending++;const before=cache[c]?.[id];if(cache[c])delete cache[c][id];emit(c,id);try{await jsonp({action:'sdel',coll:c,id})}catch(e){if(before)cache[c][id]=before;emit(c,id);throw e}finally{pending--}},
      onSnapshot(cb,onErr){const k=c+'/'+id;(docSubs[k]=docSubs[k]||[]).push(cb);load().then(()=>cb(dsnapOf(c,id)),e=>onErr&&onErr(e));return()=>{docSubs[k]=docSubs[k].filter(f=>f!==cb)}}}}};
  const user={async id(){await load().catch(()=>{});return window.__hubMe||''},async can(){return !!key()}};
  const assets={async upload(blob){const text=await blob.text();const r=await post({action:'fileSave',name:'hub-'+new Date().toISOString().slice(0,10)+'-'+rid()+'.json',data:text});return{id:r.id}}};
  window.claude={use:async k=>{if(!key()){try{parent.postMessage({hub:'needKey'},'*')}catch(_){}return null}
    if(k==='db'){try{await load();return db}catch(e){if(e.code==='permission_denied'){try{parent.postMessage({hub:'needKey'},'*')}catch(_){}}return null}}
    if(k==='user')return user;if(k==='assets')return assets;return null}};

  /* 아티팩트 안의 파일 경로 → 드라이브 업로드 파일 / 아직 없는 원본 데이터는 '없음'으로 응답 */
  const _fetch=window.fetch.bind(window);
  window.fetch=async(url,opt)=>{const u=String(url&&url.url||url);
    if(u.startsWith('/_blob/')){try{const d=await jsonp({action:'fileGet',id:u.slice(7)},120000);return new Response(d.text,{status:200,headers:{'Content-Type':'application/json'}})}catch(_){return new Response('',{status:404})}}
    if(/^data\/[\w-]+\.json$/.test(u))return new Response('',{status:404});
    return _fetch(url,opt)};
})();
/* Hub 사이드바가 현재 메뉴를 표시하도록 알림 */
addEventListener('hashchange',()=>{try{parent.postMessage({hub:'route',route:location.hash.slice(1)||'home'},'*')}catch(_){}});
