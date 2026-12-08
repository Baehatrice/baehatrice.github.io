(()=>{
 const studioConfig = window.studioConfigRequest ||= fetch('https://script.google.com/macros/s/AKfycbz4dGkzeCwmCyfrQm8iIOLwshC4STYRNVBOn8r3MdteHlAhJJd1r9kVFXx321e1WoA/exec',{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',body:JSON.stringify({name:'publicDesign',args:[]})}).then(r=>r.json()).then(r=>r.ok?r.value:null).catch(()=>null);
 const route=decodeURIComponent(location.pathname.split('/').pop()).replace(/\.html$/i,'').toLowerCase();
 const page=({'':'home',index:'home','info-play':'about','info-pause':'about',works:'works'})[route];
 if(page&&page!=='works')SiteLayout.preparePage(document);
 const source='/site-design.json';
 Promise.all([studioConfig.then(live=>live?{ok:true,json:()=>live.design}:fetch(source)),new Promise(resolve=>window.addEventListener('DOMContentLoaded',resolve,{once:true}))]).then(async ([r])=>{if(!r.ok)return;let state=await r.json();state=state||{};
 if(page==='works'&&state.pages?.works){const conf=state.pages.works,sort=document.querySelector('#sort');if(sort)sort.value=conf.order==='date'?'date':'custom';document.querySelector('button[data-view='+ (conf.view==='list'?'list':'grid')+']')?.click()}
 const projectId=new URLSearchParams(location.search).get('id')||route;
 const work=(window.initialWorks||[]).find(v=>v.id.toLowerCase()===projectId.toLowerCase());
 const settings=state.pages?.[page];if(settings&&page!=='works')SiteLayout.applyPage(document,settings);
 SiteLayout.background(document,settings?.bg||work?.presentation?.background||state.backgrounds?.[work?.id]||state.backgrounds?.site);
 if(work&&!page){const root=document.querySelector('bodycopy'),id=work.presentation?.template||state.assignments?.[work.id]||'original',t=state.templates?.[id]||SiteLayout.presets[id];if(root)SiteLayout.layout(root,t,work)}
 }).catch(()=>{});
})();

