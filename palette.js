(()=>{
 const studioConfig = window.studioConfigRequest ||= fetch('https://script.google.com/macros/s/AKfycbz4dGkzeCwmCyfrQm8iIOLwshC4STYRNVBOn8r3MdteHlAhJJd1r9kVFXx321e1WoA/exec',{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',body:JSON.stringify({name:'publicDesign',args:[]})}).then(r=>r.json()).then(r=>r.ok?r.value:null).catch(()=>null);
 const roles=['paper','ink','accent','nav','muted','line'];
 const key='portfolio-palette-v1';
 function apply(colors){
   const root=document.documentElement;
   if(!colors||!roles.every(k=>/^#[0-9a-f]{6}$/i.test(colors[k]||'')))return;
   for(const k of roles)root.style.setProperty('--'+k,colors[k]);
   root.setAttribute('data-palette','');
 }
 try{apply(JSON.parse(localStorage.getItem(key)))}catch{}
 async function refresh(){
   try{
     const live=await studioConfig;if(live){apply(live.palette);try{localStorage.setItem(key,JSON.stringify(live.palette))}catch{}return}
     const res=await fetch('/palette.json',{cache:'no-store'});
     if(!res.ok)return;
     const colors=await res.json();apply(colors);
     if(colors)try{localStorage.setItem(key,JSON.stringify(colors))}catch{}
   }catch{}
 }
 refresh();window.addEventListener('pageshow',e=>{if(e.persisted)refresh()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
})();

