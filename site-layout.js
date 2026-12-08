window.SiteLayout=(()=>{
 const fonts={site:'inherit',serif:'Georgia, serif',sans:'Arial, sans-serif',mono:'ui-monospace, monospace'};
 const roles={title:'작품 제목',notes:'소개 · 작품 정보',media:'대표 미디어',body:'본문 · 갤러리'};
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
 function layout(root,t){
   if(!t||t.original||root.querySelector(':scope > .studio-grid'))return;
   const doc=root.ownerDocument,grid=doc.createElement('div');grid.className='studio-grid';
   const title=root.querySelector('h1'),notes=root.querySelector('.project-flip,.project-intro');
   const media=root.querySelector('.project-hero,.image-gallery,.portfolio-slideshow,figure,video,iframe,img');
   const box={};for(const k of Object.keys(roles)){box[k]=doc.createElement('section');box[k].className='studio-slot';box[k].dataset.slot=k}
   if(title)box.title.append(title);if(notes)box.notes.append(notes);if(media)box.media.append(media);
   box.body.append(...root.childNodes);
   for(const k of Object.keys(roles).sort((a,b)=>t.parts[a].y-t.parts[b].y||t.parts[a].x-t.parts[b].x)){
     const s=t.parts[k],node=box[k];node.style.gridColumn=(s.x+1)+' / span '+s.w;node.style.gridRow=(s.y+1)+' / span '+s.h;
     if(s.size)node.style.setProperty('--slot-size',s.size+'px');if(s.font!=='site')node.style.setProperty('--slot-font',fonts[s.font]);grid.append(node)
   }
   root.append(grid)
 }
 return {presets,fonts,roles,layout,preparePage,applyPage,background}
})();

