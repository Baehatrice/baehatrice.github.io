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
const styleFamilies=[
 ['page','페이지','main'],['content','본문 영역','bodycopy'],['row','콘텐츠 행','[grid-row]:not(#catalog)'],['column','콘텐츠 열','[grid-col]:not(.thumbnail)'],
 ['nav','상단 메뉴','nav'],['tools','Works 도구 줄','.works-tools'],['tabs','보기 전환 그룹','.work-tabs'],['filter','필터 그룹','.works-tools label'],
 ['gallery','작품 목록','#catalog'],['card','작품 카드','#catalog .thumbnail'],['mediaGroup','미디어 그룹','.image-gallery,.portfolio-slideshow,.studio-home-gallery,[image-gallery]'],
 ['navLink','메뉴 링크','nav a:not(.discover-entry)'],['tab','보기 버튼','.work-tabs button'],['select','필터 선택창','.works-tools select'],['search','검색창','.works-tools input'],['count','작품 수','.works-tools output'],
 ['title','페이지 제목','bodycopy h1'],['subheading','소제목','bodycopy h2,bodycopy h3'],['cardTitle','작품 카드 제목','.thumbnail .title'],['text','본문 문단','bodycopy p'],['caption','캡션','figcaption,.gallery_image_caption,.gallery-meta,bodycopy small'],
 ['badge','태그','.tag-badge'],['link','본문 링크','bodycopy a:not(.image-link):not(:has(img,video))'],['image','이미지','main img'],['video','영상','main video,main iframe']
];
const flowFamilies=new Set(['nav','tools','tabs','filter','row','gallery','mediaGroup']);
const styleTokens=['paper','ink','accent','nav','muted','line'];
function componentRules(styles){
 const rules=[];
 for(const [id,,selector] of styleFamilies){
  const data=styles?.[id];if(!data)continue;
  const scope=':is(html,#component-root):is(html,#component-priority) :is('+selector+')';
  for(const [key,property] of [['fill','background-color'],['text','color']]){
   const v=data[key];if(!v)continue;
   const color=styleTokens.includes(v)?'var(--'+v+')':/^#[0-9a-f]{6}$/i.test(v)?v:null;
   if(!color)continue;
   const targets=key==='text'?scope+','+scope+' :where(a,button,select,input,span,.title,p,small,h1,h2,h3,label,output)':scope;
   rules.push(targets+'{'+property+':'+color+'!important}');
   if(key==='fill'&&id==='page')rules.push(scope+' > .paper{background-color:'+color+'!important}');
  }
  if(Number.isInteger(data.pad)&&data.pad>=0&&data.pad<=160)rules.push(scope+'{box-sizing:border-box;padding:'+data.pad+'px!important}');
  if(flowFamilies.has(id)){
   if(data.flow==='grid')rules.push(scope+'{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(min(100%,14rem),1fr))!important}');
   if(['row','column'].includes(data.flow))rules.push(scope+'{display:flex!important;flex-direction:'+data.flow+'!important;flex-wrap:wrap}');
   if(Number.isInteger(data.gap)&&data.gap>=0&&data.gap<=160)rules.push(scope+'{gap:'+data.gap+'px!important}');
  }
 }
 return rules.join('\n');
}
function applyComponentStyles(doc,styles){
 let sheet=doc.getElementById('component-appearance');
 if(!sheet){sheet=doc.createElement('style');sheet.id='component-appearance';doc.head.append(sheet)}
 sheet.textContent=componentRules(styles);
}
 const studioConfig = window.studioConfigRequest ||= fetch('https://script.google.com/macros/s/AKfycbz4dGkzeCwmCyfrQm8iIOLwshC4STYRNVBOn8r3MdteHlAhJJd1r9kVFXx321e1WoA/exec',{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',body:JSON.stringify({name:'publicDesign',args:[]})}).then(r=>r.json()).then(r=>r.ok?r.value:null).catch(()=>null);
 const route=decodeURIComponent(location.pathname.split('/').pop()).replace(/\.html$/i,'').toLowerCase();
 const page=({'':'home',index:'home','info-play':'about','info-pause':'about',works:'works'})[route];
 if(page&&page!=='works')SiteLayout.preparePage(document);
 const source='/site-design.json';
 Promise.all([studioConfig.then(live=>live?{ok:true,json:()=>live.design}:fetch(source)),new Promise(resolve=>window.addEventListener('DOMContentLoaded',resolve,{once:true}))]).then(async ([r])=>{if(!r.ok)return;let state=await r.json();state=state||{};applyComponentStyles(document,state.componentStyles);
 if(page==='works'&&state.pages?.works&&!document.querySelector('#catalog')?.dataset.visitorView){const conf=state.pages.works,sort=document.querySelector('#sort');if(sort)sort.value=conf.order==='date'?'date':'custom';document.querySelector('button[data-view='+ (['cinema','editorial','list'].includes(conf.view)?conf.view:'grid')+']')?.click()}
 const projectId=new URLSearchParams(location.search).get('id')||route;
 const work=(window.initialWorks||[]).find(v=>v.id.toLowerCase()===projectId.toLowerCase());
 drawNavigation(document,state.navigation?.[document.body.classList.contains('project')?'detail':'site']);
 const settings=state.pages?.[page];if(settings&&page!=='works')SiteLayout.applyPage(document,settings);
 SiteLayout.background(document,settings?.bg||work?.presentation?.background||state.backgrounds?.[work?.id]||state.backgrounds?.site);
 if(work&&!page){const root=document.querySelector('bodycopy'),id=work.presentation?.template||state.assignments?.[work.id]||'original',t=state.templates?.[id]||SiteLayout.presets[id];if(root)SiteLayout.layout(root,t,work)}
 }).catch(()=>{});
})();




