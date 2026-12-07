/* Google 서버 주소로 열었을 때(웹 앱 ?page=hub · 폰에서 서드파티 쿠키가 막혀도 되게)
   이 화면은 Apps Script가 띄운 바깥 틀 안의 iframe(?gs=1)으로 열린다.
   그때는 JSONP 대신 바깥 틀에 postMessage → google.script.run(hubApi)로 서버를 부른다. */
(function(){
  if(window.__gsCall)return;
  const on=(()=>{try{if(/[?&]gs=1/.test(location.search))return true;return !!(window.parent!==window&&window.parent.__GS)}catch(_){return false}})();
  window.__GS=on;
  const pend={};
  window.addEventListener('message',e=>{const d=e.data;if(d&&d.__gsr&&pend[d.__gsr]){const f=pend[d.__gsr];delete pend[d.__gsr];f(d.r)}});
  window.__gsCall=(m,p,timeout)=>new Promise((res,rej)=>{
    const id='g'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
    const t=setTimeout(()=>{delete pend[id];rej(new Error('응답 시간 초과'))},timeout||180000);
    pend[id]=r=>{clearTimeout(t);res(r||{ok:false,error:'빈 응답'})};
    let w=window;while(w!==w.parent){w=w.parent;try{w.postMessage({__gs:id,m:m,p:p},'*')}catch(_){}}
  });
})();
