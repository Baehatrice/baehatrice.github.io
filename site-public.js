(()=>{
function menuHref(value){
 const v=String(value||'').trim();
 if(['index.html','Works.html','Info-play.html'].includes(v))return v;
 if(/^mailto:[^\s@?]+@[^\s@?]+$/i.test(v))return v;
 try{const url=new URL(v);if(['https:','http:'].includes(url.protocol))return url.href}catch{}
 return '';
}
function drawNavigation(doc,rows,select){
 const nav=doc.querySelector('nav');if(!nav||!Array.isArray(rows))return;
 nav.replaceChildren();
 rows.forEach((row,index)=>{
  const a=doc.createElement('a'),href=menuHref(row.href);
  a.textContent=row.label||'…';if(href)a.setAttribute('href',href);
  if(select){a.tabIndex=0;a.onclick=e=>{e.preventDefault();e.stopPropagation();select(index)}}
  a.style.minWidth='0';a.style.overflowWrap='anywhere';nav.append(a);
 });
 nav.style.gridTemplateColumns=rows.length===3?'minmax(0,1fr) minmax(0,auto) minmax(0,1fr)':'repeat('+Math.max(1,rows.length)+',minmax(0,1fr))';
}
 const studioConfig = window.studioConfigRequest ||= fetch('https://script.google.com/macros/s/AKfycbz4dGkzeCwmCyfrQm8iIOLwshC4STYRNVBOn8r3MdteHlAhJJd1r9kVFXx321e1WoA/exec',{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',body:JSON.stringify({name:'publicDesign',args:[]})}).then(r=>r.json()).then(r=>r.ok?r.value:null).catch(()=>null);
 const route=decodeURIComponent(location.pathname.split('/').pop()).replace(/\.html$/i,'').toLowerCase();
 const page=({'':'home',index:'home','info-play':'about','info-pause':'about',works:'works'})[route];
 if(page&&page!=='works')SiteLayout.preparePage(document);
 const source='/site-design.json';
 Promise.all([studioConfig.then(live=>live?{ok:true,json:()=>live.design}:fetch(source)),new Promise(resolve=>window.addEventListener('DOMContentLoaded',resolve,{once:true}))]).then(async ([r])=>{if(!r.ok)return;let state=await r.json();state=state||{};
 if(page==='works'&&state.pages?.works&&!document.querySelector('#catalog')?.dataset.visitorView){const conf=state.pages.works,sort=document.querySelector('#sort');if(sort)sort.value=conf.order==='date'?'date':'custom';document.querySelector('button[data-view='+ (['cinema','editorial','list'].includes(conf.view)?conf.view:'grid')+']')?.click()}
 const projectId=new URLSearchParams(location.search).get('id')||route;
 const work=(window.initialWorks||[]).find(v=>v.id.toLowerCase()===projectId.toLowerCase());
 drawNavigation(document,state.navigation?.[document.body.classList.contains('project')?'detail':'site']);
 const settings=state.pages?.[page];if(settings&&page!=='works')SiteLayout.applyPage(document,settings);
 SiteLayout.background(document,settings?.bg||work?.presentation?.background||state.backgrounds?.[work?.id]||state.backgrounds?.site);
 if(work&&!page){const root=document.querySelector('bodycopy'),id=work.presentation?.template||state.assignments?.[work.id]||'original',t=state.templates?.[id]||SiteLayout.presets[id];if(root)SiteLayout.layout(root,t,work)}
 }).catch(()=>{});
})();



