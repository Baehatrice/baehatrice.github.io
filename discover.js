(async () => {
  const works = window.initialWorks || [];
  const $ = id => document.getElementById(id);
  const endpoint = '/recommendations.json';
  let history = {};
  try { history = JSON.parse(sessionStorage.getItem('discover-choices') || '{}') || {}; } catch {}
  let settings = {order:'artist',featured:[]};
  let current, origin, counted=false, busy=false;
  function impression(){if(current&&!counted&&window.portfolioMeasurement?.enabled()){counted=true;event('impression')}}
  window.addEventListener('portfolio-measurement-enabled',impression);
  let returning;
  try { returning = sessionStorage.getItem('discover-detail'); sessionStorage.removeItem('discover-detail'); } catch {}
  function event(type) {
    if (!current || !window.portfolioMeasurement?.enabled()) return;
    window.portfolioMeasurement.event('work_'+type, {work_id:current.id,work_title:current.title});
  }
  function draw() {
    const preferences = new Map();
    for (const work of works) {
      const choice = history[work.id];
      if (!choice) continue;
      for (const tag of work.tags) preferences.set(tag,(preferences.get(tag)||0)+(choice==='like'?2:-1));
    }
    const available = works.filter(work=>!Object.hasOwn(history,work.id));
    if(settings.order==='latest')available.sort((a,b)=>b.date.localeCompare(a.date));
    const score = work => work.tags.reduce((sum,tag)=>sum+(preferences.get(tag)||0),0)/Math.max(1,work.tags.length)+(settings.featured.includes(work.id)?3:0);
    available.sort((a,b)=>score(b)-score(a));
    current = available.find(w=>w.id===returning)||available[0]; returning=null;
    $('end').hidden=!!current;$('actions').hidden=$('card').hidden=!current;
    if (!current) return;
    $('title').textContent=current.title;$('tags').textContent=[current.date,...current.tags].filter(Boolean).join(' · ');
    $('art').hidden=!current.cover;
    if(current.cover)$('art').src=current.cover;
    counted=false;impression();
  }
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function animate(frames, duration, easing) {
    return card.animate(frames,{duration:reduced.matches?0:duration,easing}).finished.catch(()=>{});
  }
  async function choose(type) {
    if(!current||busy)return;
    busy=true;
    const dir=type==='like'?1:-1;
    const from=card.style.transform || 'none';
    if(!reduced.matches)await animate([{transform:from,opacity:1},{transform:'translate3d('+dir*(innerWidth+card.offsetWidth)/2+'px,-18px,0) rotate('+dir*14+'deg)',opacity:0}],210,'cubic-bezier(.24,.65,.55,1)');
    event(type); history[current.id]=type;
    try {sessionStorage.setItem('discover-choices',JSON.stringify(history));}catch{}
    card.style.transform='';
    draw();
    if(current&&!reduced.matches)await animate([{transform:'translate3d('+(-dir*20)+'px,4px,0) scale(.98)',opacity:.4},{transform:'none',opacity:1}],200,'cubic-bezier(.18,.8,.26,1)');
    busy=false;
  }
  function detail() {
    if(!current||busy)return;
    event('detail');try{sessionStorage.setItem('discover-detail',current.id)}catch{}
    location.assign(current.url || '/Project.html?id='+encodeURIComponent(current.id));
  }
  $('like').onclick=()=>choose('like');$('skip').onclick=()=>choose('skip');$('detail').onclick=detail;
  $('again').onclick=()=>{history={};try{sessionStorage.removeItem('discover-choices')}catch{}draw()};
  const card=$('card');
  let frame=0;
  const pose=(dx,dy)=>'translate3d('+dx+'px,'+dy*.28+'px,0) rotate('+Math.max(-13,Math.min(13,dx/card.offsetWidth*22))+'deg)';
  card.onpointerdown=e=>{
    if(busy||!e.isPrimary||e.button!==0)return;
    card.getAnimations().forEach(a=>a.cancel());
    origin={id:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp};card.setPointerCapture(e.pointerId);
  };
  card.onpointermove=e=>{
    if(origin?.id!==e.pointerId)return;
    cancelAnimationFrame(frame);
    const transform=pose(e.clientX-origin.x,e.clientY-origin.y);
    frame=requestAnimationFrame(()=>{if(!reduced.matches)card.style.transform=transform});
  };
  function settle(){
    const from=card.style.transform;card.style.transform='';
    if(from&&!reduced.matches)animate([{transform:from},{transform:'none'}],280,'cubic-bezier(.18,.9,.26,1.12)');
  }
  card.onpointercancel=card.onlostpointercapture=e=>{if(origin?.id!==e.pointerId)return;origin=null;cancelAnimationFrame(frame);settle()};
  card.onpointerup=e=>{
    if(origin?.id!==e.pointerId)return;
    const dx=e.clientX-origin.x,dy=e.clientY-origin.y,elapsed=Math.max(1,e.timeStamp-origin.t);
    origin=null;cancelAnimationFrame(frame);
    if(!reduced.matches)card.style.transform=pose(dx,dy);
    if(Math.abs(dx)>Math.abs(dy)*1.15&&(Math.abs(dx)>Math.min(90,card.offsetWidth*.21)||(Math.abs(dx)>24&&Math.abs(dx)/elapsed>.48)))choose(dx>0?'like':'skip');
    else if(dy < -55 && -dy>Math.abs(dx)*1.2){settle();detail()}else settle();
  };
  card.onkeydown=e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','Enter'].includes(e.key)||e.repeat)return;e.preventDefault();if(e.key==='ArrowLeft')choose('skip');else if(e.key==='ArrowRight')choose('like');else detail()};
  try {const response=await fetch(endpoint,{signal:AbortSignal.timeout(1800)});if(response.ok)settings=await response.json()}catch{}
  draw();
})();
