(() => {
  const id = 'G-ZN103R4TTF', key = 'portfolio-measurement';
  let choice;try {choice=localStorage.getItem(key)} catch {}
  let loaded=false;
  function start(){
    if(loaded)return;
    loaded=true;window.dataLayer=window.dataLayer||[];
    window.gtag=function(){window.dataLayer.push(arguments)};
    window.gtag('js',new Date());
    window.gtag('config',id,{allow_google_signals:false,allow_ad_personalization_signals:false});
    const tag=document.createElement('script');tag.async=true;tag.src='https://www.googletagmanager.com/gtag/js?id='+id;document.head.append(tag);
  }
  window.portfolioMeasurement={enabled:()=>choice==='yes',event:(name,params)=>{if(choice==='yes'&&loaded)window.gtag('event',name,params)}};
  if(choice==='yes')start();
  const panel=document.createElement('aside');panel.className='measure-panel';panel.setAttribute('aria-label','Audience measurement');
  panel.innerHTML='<span>Share anonymous work reactions and allow Google Analytics to measure visits?</span> <button type="button" data-choice="yes">Allow</button> <button type="button" data-choice="no">Decline</button>';
  const toggle=document.createElement('button');toggle.type='button';toggle.className='measure-toggle';toggle.textContent='Privacy';
  toggle.onclick=()=>{panel.hidden=false;toggle.hidden=true};panel.hidden=!!choice;toggle.hidden=!choice;
  panel.onclick=e=>{const value=e.target.dataset.choice;if(!value)return;choice=value;try{localStorage.setItem(key,value)}catch{}window['ga-disable-'+id]=value!=='yes';if(value==='yes'){start();window.dispatchEvent(new Event('portfolio-measurement-enabled'))}panel.hidden=true;toggle.hidden=false};
  document.body.append(panel,toggle);
  if(document.body.classList.contains('home')){
    const works=document.querySelector('nav a[href*="works" i]');
    if(works){const link=document.createElement('a');link.className='discover-entry';link.href='/discover';link.textContent='Swipe works ↗';works.after(link)}
  }
})();
