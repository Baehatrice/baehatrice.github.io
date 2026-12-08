// Publication and Studio call the same renderer. An editor supplies optional
// change handlers; rendering alone never modifies the stored project.
window.projectPage = (() => {
  const defaults = { text: 'left', hero: false, flip: false };
  function applyWorkBackground(doc, presentation = {}) {
    const root = doc.documentElement;
    const color = /^#[0-9a-f]{6}$/i.test(presentation.backgroundColor || '') ? presentation.backgroundColor : '';
    const image = presentation.background || '';
    const hasImage = /^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/=]+$/i.test(image);
    if (!doc.getElementById('work-background-rules')) {
      const style = doc.createElement('style');
      style.id = 'work-background-rules';
      style.textContent = `
        html[data-work-color] body, html[data-work-color] .paper {background-color:var(--work-bg-color)!important}
        html[data-work-surface] .paper, html[data-work-surface] body:not(:has(.paper)) {background-image:var(--work-bg-image,none)!important;background-size:cover;background-position:center;background-blend-mode:normal}
        html[data-work-surface] .paper > canvas {display:none!important}
      `;
      doc.head.append(style);
    }
    root.toggleAttribute('data-work-color', Boolean(color));
    root.toggleAttribute('data-work-surface', Boolean(color || hasImage || image === 'none'));
    if (color) root.style.setProperty('--work-bg-color', color);
    else root.style.removeProperty('--work-bg-color');
    if (hasImage) root.style.setProperty('--work-bg-image', 'url("' + image + '")');
    else root.style.removeProperty('--work-bg-image');
  }
  function render(root, project, edit) {
    applyWorkBackground(root.ownerDocument, project.presentation);
    const doc=root.ownerDocument, layout={...defaults,...project.presentation};
    const make=(tag,text)=>{const node=doc.createElement(tag);if(text!=null)node.textContent=text;return node};
    function writable(node,write,label) {
      if(!edit)return;
      node.contentEditable='plaintext-only';node.setAttribute('aria-label',label);
      node.dataset.hint=label;node.addEventListener('input',()=>{write(node.innerText);edit.change()});
    }
    const anchors=new Map();
    const walker=doc.createTreeWalker(root,4),legacy=[];
    while(walker.nextNode()){
      const node=walker.currentNode;
      if(node.textContent.trim()&&!node.parentElement.closest('script,style,svg,h1,.slick-cloned,.image-gallery-navigation,[data-ignore-changes]'))legacy.push(node);
    }
    legacy.forEach((node,i)=>{
      const value=project.texts?.[i]??node.textContent;
      const key='legacy-'+i, anchor=node.parentElement.closest('p,li,div,blockquote,h2,h3')||node.parentElement;
      anchors.set(key,anchor===root?node:anchor);
      if(edit){const span=make('span',value);node.replaceWith(span);if(anchor===root)anchors.set(key,span);span.onfocus=()=>edit.focus(key);writable(span,v=>project.texts[i]=v,'본문 편집')}
      else node.textContent=value;
    });
    for(const img of root.querySelectorAll('img')){
      const src=img.getAttribute('src'),replacement=project.images?.[src];
      if(replacement===''){(img.closest('.gallery_card')||img).remove();continue}
      if(replacement)img.src=edit?.preview(replacement)||replacement;
      if(edit)img.onclick=e=>{e.preventDefault();e.stopPropagation();edit.media(src)};
    }
    let title=root.querySelector('h1');
    if(!title){title=make('h1',project.title);root.prepend(title)}
    if(project.editedTitle)title.textContent=project.title;
    writable(title,value=>{project.title=value;project.editedTitle=true},'작품 제목');
    const intro=make('section');intro.className='project-intro';
    if(layout.hero && project.cover){const hero=make('img');hero.className='project-hero';hero.alt=project.title;hero.src=edit?.preview(project.cover)||project.cover;root.prepend(hero)}
    const description=make('p',project.description);
    if(project.description||edit){intro.append(description);writable(description,value=>project.description=value,'작품 소개 추가')}
    const facts=make('dl');facts.className='project-facts';
    for(const field of project.fields||[]){
      if(!field.value&&!edit)continue;
      const label=make('dt',field.label),value=make('dd',field.value);
      writable(value,text=>field.value=text,field.label);facts.append(label,value);
    }
    if(facts.children.length)intro.append(facts);
    if(!project.url && (project.date||project.kind))intro.prepend(make('small',[project.date,project.kind].filter(Boolean).join(' · ')));
    intro.style.textAlign=layout.text==='right'?'right':'left';root.dataset.copyAlign=layout.text;
    if(layout.flip&&intro.childElementCount){const fold=make('details');fold.className='project-flip';fold.open=!!edit;fold.append(make('summary','Project notes ↻'),intro);title.after(fold)}else title.after(intro);
    for(const block of project.blocks||[]){
      if(block.type!=='paragraph')continue;
      const paragraph=make('p',block.text);paragraph.className='project-paragraph';const anchor=anchors.get(block.after);if(anchor?.isConnected)anchor.after(paragraph);else root.append(paragraph);anchors.set(block.id,paragraph);
      writable(paragraph,text=>block.text=text,'본문 입력');
      if(edit){paragraph.dataset.blockId=block.id;paragraph.onfocus=()=>edit.focus(block.id)}
    }
    for(const item of project.extra||[]){
      const figure=make('figure'),video=item.driveVideo||(edit&&item.originalVideo);
      const media=make(video?'iframe':'img');
      if(video){media.src='https://drive.google.com/file/d/'+encodeURIComponent(video)+'/preview';media.allowFullscreen=true;media.title=item.caption||project.title;media.style.cssText='width:100%;aspect-ratio:16/9;border:0'}
      else{media.src=edit?.preview(item.src)||item.src;media.alt=item.caption||project.title;media.className='image-zoom';if(edit)media.onclick=()=>edit.media(null,item)}
      media.loading='lazy';figure.append(media);
      if(item.caption||edit){const caption=make('figcaption',item.caption);writable(caption,value=>item.caption=value,'캡션 추가');figure.append(caption)}root.append(figure);
    }
  }
  return {render};
})();
if(window.initialWorks){
  const id=new URLSearchParams(location.search).get('id')||decodeURIComponent(location.pathname.split('/').pop()).replace(/\.html$/i,'');
  const project=window.initialWorks.find(item=>item.id.toLowerCase()===id.toLowerCase()),body=document.querySelector('bodycopy');
  if(project&&body){const source=document.querySelector('template#project-source');if(source)body.replaceChildren(source.content.cloneNode(true));projectPage.render(body,project);document.title=project.title+' · Baehatrice';
    const editLink=document.createElement('a');editLink.className='edit-work-link';editLink.href='/studio?work='+encodeURIComponent(project.id);editLink.textContent='Edit work ↗';body.after(editLink)}
}

