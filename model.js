(() => {
  'use strict';
  const pick = selector => document.querySelector(selector);
  const scene = pick('.space3d'), rig = pick('#computer'), viewport = pick('.viewport');
  const prefersStill = matchMedia('(prefers-reduced-motion: reduce)');
  function scale() {scene.style.setProperty('--fit', scene.getBoundingClientRect().width / 760)}
  new ResizeObserver(scale).observe(scene);
  scale();

  const layer=(object,depth)=>{
    const layer=document.createElement('i');
    layer.className='slice';
    layer.style.transform='translateZ('+depth+'px)';
    object.prepend(layer);
  }
  for(let n=4;n>=-4;n--)layer(pick('#lid'),n);
  for(let n=0;n>=-13;n--)layer(pick('#deck'),n);
  pick('#deck').insertAdjacentHTML('beforeend','<div class="jacks"><i></i><i></i><i></i></div>');
  const keys=[
    'esc:1.4 F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 ◉',
    '~ 1 2 3 4 5 6 7 8 9 0 - = delete:1.7',
    'tab:1.5 Q W E R T Y U I O P [ ] |:1.2',
    'caps:1.8 A S D F G H J K L ; " return:2',
    'shift:2.3 Z X C V B N M , . / shift:2.4',
    'fn ctrl alt cmd:1.4 _:5.8 cmd:1.4 alt ◂ ▴ ▸'
  ];
  for(const row of keys) {
    const strip=document.createElement('div');
    for(const key of row.split(' ')){
      const [label,size]=key.split(':');
      const cap=document.createElement('i');
      cap.textContent=label==='_'?'':label;
      cap.style.flexGrow=size||1;
      strip.appendChild(cap);
    }
    pick('.keys').appendChild(strip);
  }
  const skills=[
    {id:'react',name:'React.js',color:'#66e6ff',desc:'I build responsive interfaces in React with designers and backend developers.',icon:'<svg viewBox="-54 -54 108 108" fill="none" stroke="#55e1ff" stroke-width="4.7"><ellipse rx="50" ry="19"/><ellipse rx="50" ry="19" transform="rotate(60)"/><ellipse rx="50" ry="19" transform="rotate(120)"/><circle r="8.7" fill="#55e1ff" stroke="none"/></svg>'},
    {id:'js',name:'JavaScript',color:'#ffde54',desc:'I write JavaScript that makes pages interactive and is easy for my team to maintain.',icon:'JS'},
    {id:'html',name:'HTML5',color:'#ff966a',desc:'I use HTML to structure the content on responsive websites.',icon:'<svg viewBox="0 0 90 102"><path fill="#ed5026" d="M0 0h90l-8.2 91L45 102 8 91Z"/><path fill="#ff733f" d="M45 8h36L74 85 45 93Z"/><path fill="#fff" d="M17 18h56l-1 11H29l1 12h41l-3 34-23 7-23-7-2-17h11l1 9 13 4 13-4 1-15H20Z"/></svg>'},
    {id:'css',name:'CSS3',color:'#89adff',desc:'I use CSS to adapt layouts to different screens, from phones to desktop displays.',icon:'<svg viewBox="0 0 90 102"><path fill="#1679e0" d="M0 0h90l-8.2 91L45 102 8 91Z"/><path fill="#48b9ff" d="M45 8h36L74 85 45 93Z"/><path fill="#fff" d="M17 18h56l-5 57-23 7-23-7-2-17h11l1 9 13 4 13-4 1-15H28L27 41h33l1-12H18Z"/></svg>'}
  ];
  const badgeButtons=[];
  skills.forEach((skill,index)=>{
    const badge=document.createElement('button');
    badge.type='button';
    badge.className='badge '+skill.id;
    badge.setAttribute('aria-label','Explore '+skill.name+' on the laptop');
    badge.setAttribute('aria-pressed','false');
    badge.title=skill.name;
    badge.innerHTML='<span class="badge3d" aria-hidden="true"><span class="face">'+skill.icon+'</span></span>';
    for(let n=0;n>=-14;n--)layer(badge.firstChild,n);
    pick('#badges').appendChild(badge);
    badgeButtons.push(badge);
    badge.addEventListener('click',()=>selectSkill(selected===index?-1:index));
  });
  const source=[
    '<i class="key">const</i> <i class="var">developer</i> = <i class="brace">{</i>',
    '  <i class="var">name</i>: <i class="str">"Siva Kumar"</i>,',
    '  <i class="var">role</i>: <i class="str">"Software Developer"</i>,',
    '  <i class="var">skills</i>: [<i class="str">"React"</i>, <i class="str">"Node.js"</i>],',
    '  <i class="var">location</i>: <i class="str">"Madurai, India"</i>',
    '<i class="brace">}</i>;',
    '<i class="key">export default</i> <i class="var">developer</i>;<i class="caret"></i>'
  ].map((s,i)=>'<div data-row="'+(i+1)+'">'+s+'</div>').join('');
  const screen=pick('#code'),fname=pick('#filename'),reset=pick('#reset'),speak=pick('#model-text');
  let selected=-1, yaw=-28, pitch=-20, roll=-2, zoom=1, aimY=yaw, aimX=pitch, aimZ=roll, targetZoom=1;
  let drag=null,moved=false,visible=true,raf=0,tick=0,prev=0;
  screen.innerHTML=source;
  function selectSkill(n){
    selected=n;
    scene.classList.toggle('reading',n>=0);
    pick('#hint').hidden=n>=0;
    badgeButtons.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===n)));
    if(n<0){
      fname.textContent='developer.js';screen.className='';screen.innerHTML=source;
      speak.textContent='View reset. Showing the developer profile.';
    } else {
      const tech=skills[n];
      screen.className='readout';screen.style.setProperty('--tech',tech.color);
      screen.innerHTML='<h4>'+tech.name+'</h4><p>'+tech.desc+'</p><p class="ref">TechVerse Solutions</p>';
      fname.textContent='experience.md';
      speak.textContent=tech.name+'. '+tech.desc+' TechVerse Solutions.';
    }
    aimY=360*Math.round(aimY/360)+(n<0?-28:0);
    aimX=n<0?-20:-18;aimZ=n<0?-2:0;targetZoom=n<0?1:1.02;
    reset.hidden=n<0;
    wake();
  }
  reset.onclick=()=>{selectSkill(-1);viewport.focus({preventScroll:true})};
  const tilt=x=>Math.max(-66,Math.min(27,x));
  viewport.addEventListener('pointerdown',event=>{
    if(event.button!==0||drag)return;
    viewport.setPointerCapture(event.pointerId);
    drag={id:event.pointerId,x:event.clientX,y:event.clientY,pitch:aimX,yaw:aimY};
    moved=false;
  });
  viewport.addEventListener('pointermove',event=>{
    if(!drag||drag.id!==event.pointerId)return;
    const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
    if(Math.abs(dx)+Math.abs(dy)<4&&!moved)return;
    if(scene.classList.contains('reading') && matchMedia('(max-width:620px)').matches) return;
    moved=true;
    aimY=drag.yaw+dx*285/scene.clientWidth;
    aimX=tilt(drag.pitch-dy*125/scene.clientWidth);
    pick('#hint').hidden=true;reset.hidden=false;wake();
  });
  viewport.addEventListener('lostpointercapture',()=>drag=null);
  viewport.addEventListener('click',()=>{if(!moved)selectSkill(selected<0?0:-1)});
  viewport.addEventListener('keydown',event=>{
    if(scene.classList.contains('reading')&&matchMedia('(max-width:620px)').matches && event.key.startsWith('Arrow'))return;
    if(event.key==='ArrowLeft')aimY-=22;
    else if(event.key==='ArrowRight')aimY+=22;
    else if(event.key==='ArrowUp')aimX=tilt(aimX-10);
    else if(event.key==='ArrowDown')aimX=tilt(aimX+10);
    else if(event.key==='Enter'||event.key===' '){event.preventDefault();selectSkill(selected<0?0:-1);return}
    else return;
    event.preventDefault();pick('#hint').hidden=true;reset.hidden=false;wake();
  });
  pick('.showcase').addEventListener('keydown',e=>{if(e.key==='Escape')selectSkill(-1)});
  function wake(){if(!raf&&visible&&!document.hidden)raf=requestAnimationFrame(draw)}
  function draw(now){
    raf=0;
    const dt=Math.min(50,now-(prev||now));prev=now;
    if(!prefersStill.matches)tick+=dt*.001;
    const f=prefersStill.matches?1:1-Math.exp(-dt/(drag?55:145));
    yaw+=(aimY-yaw)*f;pitch+=(aimX-pitch)*f;roll+=(aimZ-roll)*f;zoom+=(targetZoom-zoom)*f;
    const float=prefersStill.matches?0:Math.sin(tick*1.08);
    const drift=prefersStill.matches||selected>=0?0:Math.sin(tick*.59);
    rig.style.transform='translateY('+(float*6)+'px) rotateZ('+(roll+drift*.75)+'deg) rotateX('+pitch+'deg) rotateY('+(yaw+drift*1.6)+'deg) scale3d('+[zoom,zoom,zoom].join(',')+')';
    badgeButtons.forEach((node,i)=>{
      const bob=prefersStill.matches?0:Math.sin(1.25*tick+i*1.6);
      node.style.transform='translate(-50%,-50%) translateY('+bob*7+'px)';
    });
    if(!prefersStill.matches)wake();
  }
  prefersStill.addEventListener('change',wake);
  document.addEventListener('visibilitychange',wake);
  new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;wake()}).observe(scene);
  wake();
})();
