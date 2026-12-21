(()=>{
  const hero=document.querySelector('#top.hero'); if(!hero)return;
  const photos=[...hero.querySelectorAll('#heroMedia .jam-hero-photo')];
  const controls=hero.querySelector('.jam-hero-controls');
  const toggle=hero.querySelector('[data-hero-toggle]'), next=hero.querySelector('[data-hero-next]');
  if(photos.length<2||!controls||!toggle||!next)return;
  const root=document.documentElement, motion=matchMedia('(prefers-reduced-motion: reduce)');
  const reduced=()=>motion.matches||root.dataset.jamMotion==='off'||root.dataset.motion==='reduced'||root.classList.contains('jam-lite-mode')||document.body.classList.contains('a11y-reduce-motion');
  const ready=photo=>photo.complete&&photo.naturalWidth>0;
  let current=0,timer=null,paused=false,hovered=false,onScreen=true;
  function show(i){photos.forEach((photo,j)=>photo.classList.toggle('is-current',j===i));current=i;}
  function advance(){for(let step=1;step<photos.length;step++){const i=(current+step)%photos.length;if(ready(photos[i])){show(i);break;}}}
  function sync(){
    const first=photos.findIndex(ready), enough=photos.filter(ready).length>1, limited=reduced();
    if(first>=0&&photos[current].complete&&!ready(photos[current]))show(first);
    controls.hidden=!enough;toggle.hidden=limited;
    const label=paused?toggle.dataset.play:toggle.dataset.pause;
    toggle.setAttribute('aria-label',label);toggle.title=label;toggle.classList.toggle('is-paused',paused);
    const running=enough&&!limited&&!paused&&!hovered&&onScreen&&!document.hidden;
    if(!running&&timer!==null){clearInterval(timer);timer=null;}
    if(running&&timer===null)timer=setInterval(advance,5000);
  }
  photos.forEach(photo=>{photo.addEventListener('load',sync);photo.addEventListener('error',sync);});
  toggle.addEventListener('click',()=>{paused=!paused;sync();});
  next.addEventListener('click',()=>{paused=true;advance();sync();});
  hero.addEventListener('focusin',event=>{if(event.target.matches(':focus-visible')){paused=true;sync();}});
  hero.addEventListener('pointerenter',event=>{if(event.pointerType==='mouse'){hovered=true;sync();}});
  hero.addEventListener('pointerleave',event=>{if(event.pointerType==='mouse'){hovered=false;sync();}});
  if(motion.addEventListener)motion.addEventListener('change',sync);else if(motion.addListener)motion.addListener(sync);
  if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{onScreen=entry.isIntersecting;sync();}).observe(hero);
  document.addEventListener('visibilitychange',sync);
  const observer=new MutationObserver(sync);
  observer.observe(root,{attributes:true,attributeFilter:['data-jam-motion','data-motion','class']});
  observer.observe(document.body,{attributes:true,attributeFilter:['class']});
  sync();
})();
