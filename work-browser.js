(() => {
  const {element,url}=workModel;
  const works=window.initialWorks;
  const grid=document.querySelector('#catalog');
  const medium=document.querySelector('#medium'),kind=document.querySelector('#kind'),sort=document.querySelector('#sort');
  const original=new Map([...grid.querySelectorAll('.thumbnail')].map(card=>[card.querySelector('a').getAttribute('href'),card]));
  const search=element('input');search.type='search';search.placeholder='Search works';search.setAttribute('aria-label','Search works by title, tag or project information');
  document.querySelector('.works-tools').prepend(search);search.addEventListener('input',draw);
function addGalleryViews(doc){
  const tabs=doc.querySelector('.work-tabs');
  if(!tabs||tabs.querySelector('[data-view="cinema"]'))return;
  for(const [id,title] of [['cinema','Cinema'],['editorial','Editorial']]){
    const button=doc.createElement('button');
    button.type='button';button.dataset.view=id;button.textContent=title;
    button.setAttribute('aria-pressed','false');tabs.append(button);
  }
}
function addGalleryCaption(link,project,view){
  if(view!=='cinema'&&view!=='editorial')return;
  const doc=link.ownerDocument,caption=doc.createElement('div');
  caption.className='gallery-caption';caption.append(link.querySelector('.title'));
  const meta=[project.date,...(project.tags||[]),project.kind].filter(Boolean).join(' · ');
  if(meta){const line=doc.createElement('p');line.className='gallery-meta';line.textContent=meta;caption.append(line)}
  if(view==='editorial'&&project.description?.trim()){
    const desc=doc.createElement('p');desc.className='gallery-excerpt';desc.textContent=project.description;caption.append(desc);
  }
  link.append(caption);
}
  addGalleryViews(document);
  let view='grid';
  for (const [select,values] of [[medium,works.flatMap(p=>p.tags)],[kind,works.map(p=>p.kind)]]) {
    for (const value of [...new Set(values.filter(Boolean))].sort()) select.add(new Option(value,value));
  }
  function draw(){
    const query=search.value.trim().toLocaleLowerCase();
    const selected=works.filter(p=>[p.title,p.date,p.kind,...p.tags,...(p.fields||[]).map(f=>f.value)].join(' ').toLocaleLowerCase().includes(query)&&(!medium.value||p.tags.includes(medium.value))&&(!kind.value||kind.value===p.kind));
    if(sort.value==='date')selected.sort((a,b)=>b.date.localeCompare(a.date));
    const fragment=document.createDocumentFragment();
    for(const p of selected){
      let card=original.get(p.url)?.cloneNode(true);
      if(!card){
        card=element('div',null,'thumbnail has_title');
        const link=element('a',null,'image-link'),box=element('div',null,'thumb_image');
        box.style.paddingBottom='125%';box.append(element('img'));link.append(box,element('div',null,'title'));card.append(link);
      }
      const a=card.querySelector('a'),im=card.querySelector('img');
      a.href=url(p); im.alt=p.title;im.loading='lazy';im.decoding='async';if(p.cover)im.src=p.cover;else im.removeAttribute('src');
      card.querySelector('.title').textContent=p.title;
      if(view==='list'){
        const labels=element('span',null,'work-medium');
        for(const tag of p.tags)labels.append(element('span',tag,'tag-badge'));
        a.append(labels,element('span',p.kind,'work-kind'),element('time',p.date,'work-year'));
      }
      addGalleryCaption(a,p,view);
      fragment.append(card);
    }
    if(!selected.length) fragment.append(element('p','No matching works.'));
    grid.dataset.view=view;
    grid.replaceChildren(fragment);
    document.querySelector('#count').textContent=selected.length+' works';
  }
  for (const input of [sort,kind,medium]) input.addEventListener('change',draw);
  for(const btn of document.querySelectorAll('button[data-view]')){
    btn.onclick=event=>{if(event?.isTrusted)grid.dataset.visitorView='true';view=btn.dataset.view;document.querySelectorAll('button[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));draw();};
  }
  draw();
})();

