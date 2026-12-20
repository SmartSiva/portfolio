(() => {
  'use strict';
  const $=s=>document.querySelector(s);
  const header=$('header'),menu=$('.menu'),nav=[...document.querySelectorAll('nav a')];
  const sections=nav.map(a=>$(a.hash));
  function syncHeader(){
    header.classList.toggle('docked',scrollY>30);
    const reachedEnd=document.documentElement.scrollHeight-innerHeight-scrollY<=3;
    const index=reachedEnd?nav.length-1:Math.max(0,sections.map(s=>s.getBoundingClientRect().top).findLastIndex(t=>t<innerHeight*.37));
    nav.forEach((a,i)=>{
      if(i===index)a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    });
  }
  function toggleNav(show){
    header.classList.toggle('open',show);
    menu.setAttribute('aria-expanded',String(show));
    menu.setAttribute('aria-label',show?'Close menu':'Open menu');
    $('.menu use').setAttribute('href',show?'#close':'#bars');
  }
  menu.addEventListener('click',()=>toggleNav(!header.classList.contains('open')));
  document.addEventListener('click',event=>{if(!menu.contains(event.target)&&header.classList.contains('open'))toggleNav(false)});
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&header.classList.contains('open')){toggleNav(false);menu.focus()}});
  document.addEventListener('focusin',event=>{if(!header.contains(event.target))toggleNav(false)});
  addEventListener('scroll',syncHeader,{passive:true});
  addEventListener('resize',syncHeader);
  addEventListener('pageshow',syncHeader);
  syncHeader();
  const groups=[...document.querySelectorAll('details')];
  groups.forEach((item,i)=>item.addEventListener('toggle',()=>{
    if(item.open){
      $('.cube').style.setProperty('--turn',(-30-90*i)+'deg');
      groups.forEach(other=>{if(other!==item)other.open=false});
    }
    syncHeader();
  }));
  let timer;
  $('.copy').addEventListener('click',async()=>{
    const link=$('.email a'),note=$('.copy-note');
    const value=link.textContent;
    let success=false;
    try{await navigator.clipboard.writeText(value);success=true}
    catch(e){
      const range=document.createRange();range.selectNodeContents(link);
      const sel=getSelection();sel.removeAllRanges();sel.addRange(range);
      try{success=document.execCommand('copy')}catch(e){}
      if(success)sel.removeAllRanges();
    }
    note.textContent=success?'Email copied':'Select and copy the address';
    $('.copy use').setAttribute('href',success?'#check':'#copy');
    clearTimeout(timer);timer=setTimeout(()=>{note.textContent='';$('.copy use').setAttribute('href','#copy')},2700);
  });

  const canvas=$('#stars'),c=canvas.getContext('2d');
  const still=matchMedia('(prefers-reduced-motion: reduce)');
  let pts=[],w,h,visible=true,id=0,prev=0;
  function resize(){
    const ratio=Math.min(devicePixelRatio||1,2);
    w=canvas.clientWidth;h=canvas.clientHeight;
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
    c.setTransform(ratio,0,0,ratio,0,0);
    let seed=164;
    const rnd=()=>{seed=seed*16807%2147483647;return seed/2147483647};
    pts=Array.from({length:Math.ceil(w*h/4700)},(_,i)=>[rnd()*w,rnd()*h,.45+rnd()**3*1.05,rnd()*6,i%21===4]);
    prev=0;paint(0);
  }
  function paint(t){
    if(t&&t-prev<54)return;
    prev=t;c.clearRect(0,0,w,h);
    for(const [x,y,r,s,flare] of pts){
      const a=.52+.28*Math.cos(s+t*.0013);
      c.globalAlpha=a;c.fillStyle='#dfdfff';
      c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill();
      if(flare){
        c.globalAlpha=.67*a;
        const g=c.createRadialGradient(x,y,0,x,y,8);
        g.addColorStop(0,'#ddd5ff');g.addColorStop(.24,'#8e86ff');g.addColorStop(1,'#807bff00');
        c.fillStyle=g;c.fillRect(x-8,y-8,16,16);
        c.fillStyle='#f2eeff';c.fillRect(x-5,y-.35,10,.7);c.fillRect(x-.4,y-6,.8,12);
      }
    }
  }
  function go(t){id=0;if(visible&&!still.matches&&!document.hidden){paint(t);id=requestAnimationFrame(go)}}
  function resume(){if(!id)go(0)}
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;resume()}).observe(canvas);
  still.addEventListener('change',resume);document.addEventListener('visibilitychange',resume);
  resize();resume();
})();
