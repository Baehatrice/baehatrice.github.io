function mountWorkNavigation(doc, navigate) {
  const nav = doc.querySelector('nav');
  if (!nav || nav.classList.contains('work-navigation')) return;
  const links = nav.querySelectorAll('a');
  if (links.length < 3) return;
  const [back, mail, about] = links;
  back.textContent = '← Back';
  back.setAttribute('href', 'Works.html');
  about.textContent = 'About';
  about.setAttribute('href', 'Info-play.html');
  nav.classList.add('work-navigation');
  const toggle = doc.createElement('button');
  toggle.type = 'button';
  toggle.textContent = '⌄';
  toggle.setAttribute('aria-label', '페이지 메뉴');
  toggle.setAttribute('aria-expanded', 'false');
  nav.after(toggle);
  toggle.className = 'work-nav-toggle';
  const setOpen = open => {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
  };
  toggle.addEventListener('click', () => setOpen(!nav.classList.contains('is-open')));
  doc.addEventListener('pointerdown', e => {if (!nav.contains(e.target) && e.target !== toggle) setOpen(false)});
  if (navigate) {
    for (const [link, page] of [[back, 'works'], [about, 'about']]) {
      link.addEventListener('click', e => {e.preventDefault();e.stopPropagation();navigate(page)});
    }
  }
  const style = doc.createElement('style');
  style.textContent = `
    body.project main {padding-top:clamp(10px,1.2vw,20px)!important}
    nav.work-navigation {box-sizing:border-box;position:fixed;inset:0 0 auto;height:64px;padding:10px clamp(14px,2vw,32px) 18px;z-index:50;
      background:linear-gradient(to bottom,rgba(255,255,255,.98),rgba(255,255,255,.9) 58%,transparent);
      transform:translateY(calc(-100% + 16px));transition:transform .22s ease-out}
    nav.work-navigation:not(:hover):not(:focus-within):not(.is-open){background:transparent}
    nav.work-navigation a {color:#202020!important;opacity:0;pointer-events:none}
    nav.work-navigation:is(:hover,:focus-within,.is-open){transform:translateY(0)}
    nav.work-navigation:is(:hover,:focus-within,.is-open) a{opacity:1;pointer-events:auto}
    .work-nav-toggle{display:none}
    @media(hover:none),(pointer:coarse){
      .work-nav-toggle{display:block;position:fixed;top:0;right:8px;z-index:51;border:0;border-radius:0 0 6px 6px;padding:0 10px;height:26px;color:#222;background:#fffffff0;font:16px/1 sans-serif}
      nav.work-navigation{padding-right:50px}
      nav.work-navigation:not(.is-open):not(:focus-within){transform:translateY(-100%);background:transparent}
    }
    @media(prefers-reduced-motion:reduce){nav.work-navigation{transition:none}}
  `;
  doc.head.append(style);
}

if (document.body.matches('.project') && document.querySelector('script[src$="work-detail.js"]')) mountWorkNavigation(document);

for (const gallery of document.querySelectorAll('.slick-slider')) {
  const slides = [...gallery.querySelectorAll('.slick-slide:not(.slick-cloned)')];
  if (!slides.length) continue;
  const settings = JSON.parse(gallery.dataset.gallery || '{}').data || {};
  gallery.replaceChildren(...slides);
  gallery.className = 'portfolio-slideshow';
  let active = 0;
  function show(index) {
    active = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      slide.hidden = i !== active;
      slide.removeAttribute('aria-hidden');
      slide.removeAttribute('tabindex');
      if (slide.hidden) slide.querySelectorAll('video').forEach(v => v.pause());
    });
  }
  for (const [step,label,icon] of [[-1,'Previous slide','‹'],[1,'Next slide','›']]) {
    const button = document.createElement('button');
    button.className = 'slide-step';
    button.ariaLabel = label;
    button.textContent = icon;
    button.onclick = () => show(active + step);
    gallery.append(button);
  }
  show(0);
  if (settings.autoplay && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    setInterval(() => {
      if (!document.hidden && !gallery.matches(':focus-within') && ![...gallery.querySelectorAll('video')].some(video => !video.paused)) show(active + 1);
    }, 1000 * (parseFloat(settings.autoplaySpeed) || 2.5));
  }
}
for (const track of document.querySelectorAll('.marquee')) {
  const name = track.querySelector('.marquee_inner');
  if (!name || matchMedia('(prefers-reduced-motion: reduce)').matches) continue;
  let animation;
  new ResizeObserver(() => {
    animation?.cancel();
    const distance = Math.max(0,track.clientWidth-name.offsetWidth);
    animation = name.animate([{transform:'translateX(0)'},{transform:'translateX('+distance+'px)'}],
      {duration:Math.max(4500,distance*13),direction:'alternate',iterations:Infinity});
  }).observe(track);
}
for (const frame of document.querySelectorAll('iframe')) {
  const width = +frame.getAttribute('width'), height = +frame.getAttribute('height');
  if (width && height) {frame.style.aspectRatio = width + '/' + height; frame.style.height = 'auto';}
}
const dialog = document.createElement('dialog');
const full = document.createElement('img');
dialog.append(full);
document.body.append(dialog);
dialog.onclick = () => dialog.close();
document.addEventListener('click', event => {
  const image = event.target.closest('img.image-zoom');
  if (image && !image.closest('a')) {full.src = image.src; full.alt = image.alt; dialog.showModal();}
});
const pixelBackground = document.querySelector('.motion-background');
if (pixelBackground && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const canvas = document.createElement('canvas');
  const source = new Image();
  const ctx = canvas.getContext('2d');
  canvas.style.cssText = 'width:100%;height:100%;image-rendering:pixelated;display:block';
  source.onload = () => {
    pixelBackground.append(canvas);
    let start = performance.now();
    function draw(now) {
      const w = pixelBackground.clientWidth, h = pixelBackground.clientHeight;
      const size = 2 + (1 + Math.sin((now - start) / 1300)) * 6;
      canvas.width = Math.max(1,Math.round(w / size));
      canvas.height = Math.max(1,Math.round(h / size));
      const scale = Math.max(canvas.width / source.width,canvas.height / source.height);
      ctx.drawImage(source,(canvas.width-source.width*scale)/2,(canvas.height-source.height*scale)/2,source.width*scale,source.height*scale);
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  };
  source.src = pixelBackground.dataset.image;
}

