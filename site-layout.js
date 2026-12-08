window.SiteLayout=(()=>{
 const fonts={site:'inherit',serif:'Georgia, serif',sans:'Arial, sans-serif',mono:'ui-monospace, monospace'};
 const roles={title:'작품 제목',notes:'작품 소개',period:'기간',medium:'매체',role:'역할',organizer:'주최 기관',venue:'장소',collaborators:'협업자',media:'대표 미디어',body:'본문 · 갤러리'};
 const part=(x,y,w,h,size=0,font='site')=>({x,y,w,h,size,font});
 const presets={
 original:{name:'기존 작품',original:true,parts:{title:part(0,0,8,2),notes:part(0,3,8,5),media:part(9,0,15,9),body:part(0,10,24,8)}},
 poster:{name:'포스터',parts:{media:part(0,0,24,10),title:part(0,11,24,3,54,'serif'),notes:part(0,15,8,3),body:part(9,15,15,7)}},
 editorial:{name:'에디토리얼',parts:{title:part(0,0,16,3,48,'serif'),notes:part(17,0,7,4),media:part(0,5,17,9),body:part(2,15,20,7)}},
 split:{name:'이미지 왼쪽',parts:{media:part(0,0,14,9),title:part(15,0,9,3,34,'sans'),notes:part(15,4,9,5),body:part(0,10,24,8)}}};
 function preparePage(doc){
   const root=doc.querySelector('bodycopy');if(!root)return [];
   const walk=doc.createTreeWalker(root,4),nodes=[];
   while(walk.nextNode()){const n=walk.currentNode;if(n.textContent.trim()&&!n.parentElement.closest('style,script,svg,.slick-cloned,.image-gallery-navigation'))nodes.push(n)}
   return nodes.map((node,i)=>{const span=doc.createElement('span');span.dataset.pageText=i;node.replaceWith(span);span.append(node);return span});
 }
 function applyPage(doc,settings={},edit){
   const root=doc.querySelector('bodycopy');if(!root)return;
   for(const span of root.querySelectorAll('[data-page-text]')){
     const k=span.dataset.pageText;
     if(Object.hasOwn(settings.texts||{},k))span.textContent=settings.texts[k];
     if(edit){span.contentEditable='plaintext-only';span.title='클릭해서 수정';span.oninput=()=>edit(k,span.innerText)}
   }
   root.querySelector('.studio-page-addition')?.remove();
   if(settings.extra||edit){const extra=doc.createElement('div');extra.className='studio-page-addition';extra.style.whiteSpace='pre-wrap';extra.textContent=settings.extra||'';if(edit){extra.contentEditable='plaintext-only';extra.dataset.hint='＋ 본문 추가';extra.oninput=()=>edit('extra',extra.innerText)}root.append(extra)}
 }
 function background(doc,value){if(!value)return;const bg=doc.querySelector('.paper')||doc.body;
   bg.style.backgroundImage=value==='none'?'none':'url("'+value+'")';bg.style.backgroundSize='cover';bg.style.backgroundPosition='center';bg.querySelectorAll(':scope > canvas').forEach(c=>c.style.display='none');bg.classList.add('studio-background')}
 const fieldLabels={period:'기간',medium:'매체',role:'역할',organizer:'주최 기관',venue:'장소',collaborators:'협업자'};
 const aliases={period:['기간','제작 시기','제작 기간','period','date','duration'],medium:['매체','medium','media'],role:['역할','담당','role'],venue:['장소','venue','location'],collaborators:['협업자','collaborators'],organizer:['주최','주최 기관','주최기관','organizer','host']};
 const fieldKey=label=>Object.keys(aliases).find(k=>aliases[k].some(a=>a.replace(/\s/g,'')===String(label).toLowerCase().replace(/\s/g,'')));
 function normalize(t){
   const base=t.parts.notes;
   if(!t.parts.period){const boundary=base.y+base.h;for(const [key,p] of Object.entries(t.parts))if(key!=='notes'&&p.y>=boundary)p.y+=Object.keys(fieldLabels).length*2}
   for(const [i,k] of Object.keys(fieldLabels).entries())if(!t.parts[k])t.parts[k]={...base,y:Math.min(80,base.y+base.h+i*2),h:2,size:0};
   return t
 }
 function layout(root,t,project={},editing=false){
   if(!t||(t.original&&!editing)||root.querySelector(':scope > .studio-grid'))return;
   normalize(t);const doc=root.ownerDocument,make=tag=>doc.createElement(tag);
   const title=root.querySelector('h1'),intro=root.querySelector('.project-intro'),notes=root.querySelector('.project-flip')||intro;
   let media=root.querySelector('.project-hero')||root.querySelector('.image-gallery,.portfolio-slideshow,figure,video,iframe,img');
   const slots={title,notes,media};const facts=intro?.querySelector('.project-facts');
   for(const k of Object.keys(fieldLabels)){
     const dt=[...(facts?.querySelectorAll('dt')||[])].find(n=>fieldKey(n.textContent)===k), dd=dt?.nextElementSibling;
     const fallback=k==='period'?project.date:'';
     if(!dd&&!fallback)continue;
     const dl=make('dl');dl.className='project-facts';const label=dt||make('dt'),v=dd||make('dd');
     if(!dt)label.textContent=fieldLabels[k];if(!dd)v.textContent=fallback||(editing?'—':'');dl.append(label,v);slots[k]=dl
   }
   if(t.original){
     let after=notes||title;for(const k of Object.keys(fieldLabels)){if(slots[k]&&after){after.after(slots[k]);after=slots[k]}}
     const body=root.querySelector('small,p:not(.project-intro p),[grid-col]:last-child')||root;
     if(editing){Object.entries({...slots,body}).forEach(([k,n])=>{if(n)n.dataset.editSlot=k});}
     return
   }
   const grid=make('div');grid.className='studio-grid';
   const boxes={};for(const k of Object.keys(roles)){
     const n=make('section');n.className='studio-slot';n.dataset.slot=k;if(editing)n.dataset.editSlot=k;
     const child=slots[k];if(child)n.append(child);boxes[k]=n;
   }
   boxes.body.append(...root.childNodes);
   for(const k of Object.keys(roles).sort((a,b)=>t.parts[a].y-t.parts[b].y||t.parts[a].x-t.parts[b].x)){
     const n=boxes[k],s=t.parts[k];if(!n.hasChildNodes())continue;
     n.style.gridColumn=(s.x+1)+' / span '+s.w;n.style.gridRow=(s.y+1)+' / span '+s.h;
     if(s.size)n.style.setProperty('--slot-size',s.size+'px');if(s.font!=='site')n.style.setProperty('--slot-font',fonts[s.font]);
     if(k==='media'&&['16/9','4/3','1/1','3/4','9/16'].includes(s.ratio)){
       n.style.aspectRatio=s.ratio;n.style.overflow='hidden';n.style.alignSelf='start';
       const item=n.firstElementChild;if(item){item.style.cssText+=';width:100%;height:100%;margin:0;object-fit:cover';for(const img of item.querySelectorAll('img,video,iframe'))img.style.cssText+=';width:100%;height:100%;object-fit:cover'}
     }
     grid.append(n)
   }root.append(grid)
 }
 return {presets,fonts,roles,normalize,layout,preparePage,applyPage,background}
})();

