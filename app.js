(() => {
  const $ = (s, host=document) => host.querySelector(s);
  const $$ = (s, host=document) => [...host.querySelectorAll(s)];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const menu = $('.menu'), bar = $('#bar'), nav = $('#nav');
  function toggleMenu(state) {
    bar.classList.toggle('open',state);
    menu.setAttribute('aria-expanded',String(state));
    menu.setAttribute('aria-label',state?'Close menu':'Open menu');
  }
  menu.onclick=()=>toggleMenu(!bar.classList.contains('open'));
  document.addEventListener('click',e=>{if(!menu.contains(e.target))toggleMenu(false)});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && bar.classList.contains('open')){toggleMenu(false);menu.focus()}
  });
  bar.addEventListener('focusout',e=>{if(!bar.contains(e.relatedTarget))toggleMenu(false)});
  const links = $$('a',nav);
  function highlight(){
    let active = links[0];
    for(const a of links)if($(a.hash).getBoundingClientRect().top<innerHeight*.4)active=a;
    if(scrollY+innerHeight>=document.documentElement.scrollHeight-3)active=links.at(-1);
    links.forEach(a=>{if(a===active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
  }
  addEventListener('scroll',highlight,{passive:true});highlight();
  if('IntersectionObserver' in window){
    document.body.classList.add('animated');
    const watch = new IntersectionObserver(entries=>{
      for(const entry of entries)if(entry.isIntersecting){
        const el=entry.target;el.classList.add('seen');watch.unobserve(el);
        if(el.matches('.stats')&&!reduced.matches){
          const start=performance.now(),counters=$$('[data-total]',el);
          const count=t=>{
            const v=Math.min(1,(t-start)/850);
            counters.forEach(n=>n.textContent=Math.round(n.dataset.total*(1-(1-v)**2)));
            if(v<1)requestAnimationFrame(count);
          };requestAnimationFrame(count);
        }
      }
    },{rootMargin:"85px 0px",threshold:.025});
    $$('.reveal').forEach(el=>watch.observe(el));
  }
  const tiles=$$('.tile');
  $$('.filter button').forEach(b=>b.onclick=()=>{
    $$('.filter button').forEach(btn=>btn.setAttribute('aria-pressed',String(btn===b)));
    tiles.forEach(t=>t.hidden=b.dataset.type!=='all' && b.dataset.type!==t.dataset.type);
  });

  const projects={
    home:{title:'Virtual Smart Home',kind:'Interactive 3D',body:'Walk through a virtual home, from the front gate to the living room. The reel shows how lighting, curtains and motion-sensitive stairs respond to controls on a phone.'},
    cafe:{title:'Siva Cafa',kind:'QR ordering',body:'Scan the code at a café table, choose items and send an order to the kitchen. Staff can update the ticket as they prepare it, while the guest follows the order from their phone.'},
    print:{title:'Print Shop Manager',kind:'Business software',body:'A billing system for a busy print counter. See how the shop can review bills, check employee activity and compare daily collections with copy totals.'},
    track:{title:'SmartTrack',kind:'Interactive demo',body:'Manage leads, site visits and staff assignments for a home automation business. Switch between Shop Owner and Employee views to try both sides of the workflow. Changes reset on reload.',url:'demos/smarttrack.html',img:'assets/dashboard.svg'},
    nebula:{title:'Nebula',kind:'Interactive demo',body:'A space-themed edition of my portfolio. Drag the laptop to rotate it. Select a technology icon to see how I use it in my projects.',url:'demos/nebula/index.html',img:'demos/nebula/nebula.png'},
  };
  const dialog=$('#project'), media=$('.media',dialog), launch=$('#launch');
  let prior, currentKey;
  function openProject(card){
    prior=card;
    currentKey=card.dataset.project;
    const data=projects[currentKey];
    dialog.className=card.dataset.type;
    $('#project-kind').textContent=data.kind;
    $('#project-title').textContent=data.title;
    $('#project-text').textContent=data.body;
    media.replaceChildren();launch.hidden=!data.url;
    if(data.url){
      const img=new Image();img.src=data.img;img.alt='';media.append(img);launch.href=data.url;
    }else{
      const video=document.createElement('video');
      video.controls=true;video.playsInline=true;video.preload='metadata';
      video.setAttribute('aria-label',data.title+' project reel');video.poster='assets/'+currentKey+'.webp';
      video.src='assets/'+currentKey+'.mp4';media.append(video);
    }
    dialog.showModal();dialog.scrollTop=0;
    const video=$('video',media);if(video)video.play().catch(()=>{});
  }
  tiles.forEach(card=>card.onclick=()=>openProject(card));
  $('#close').onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog)return;
    const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
  });
  dialog.addEventListener('close',()=>{
    const v=$('video',media);if(v){v.pause();v.removeAttribute('src');v.load()}
    media.replaceChildren();
    if(prior)prior.focus({preventScroll:true});
  });
  const form=$('#inquiry'), brief=form.elements.brief;
  let lastPrompt='';
  function setBrief(sentence){
    if(!brief.value.trim()||brief.value===lastPrompt)brief.value=lastPrompt=sentence;
  }
  $('#similar').onclick=()=>{
    setBrief('I’d like to discuss a project similar to '+projects[currentKey].title+'. ');
    dialog.close();
  };
  $$('[data-inquiry]').forEach(link=>link.addEventListener('click',()=>setBrief('Please send me a quote for '+link.dataset.inquiry+'. ')));
  async function copy(text,tag){
    const old=tag.textContent;
    try{await navigator.clipboard.writeText(text)}
    catch{
      const temp=document.createElement('textarea');temp.value=text;temp.style.cssText='position:fixed;left:-100vw;top:0';
      document.body.append(temp);temp.select();const copied=document.execCommand('copy');temp.remove();
      if(!copied){prompt('Copy this text',text);return}
    }
    tag.textContent='Copied';tag.classList.add('copied');
    setTimeout(()=>{tag.textContent=old;tag.classList.remove('copied')},1900);
  }
  const email='sivasiva99930@gmail.com';
  $('#copy').onclick=()=>copy(email,$('#copy span'));
  function message(){
    return 'Hi Siva,\n\n'+brief.value.trim()+'\n\n'+form.elements.name.value.trim()+'\n'+form.elements.email.value.trim();
  }
  $('#copy-brief').onclick=e=>copy(message(),e.currentTarget);
  form.addEventListener('input',e=>{e.target.setCustomValidity('');$('#draft').hidden=true});
  form.addEventListener('submit',e=>{
    e.preventDefault();
    for(const field of [form.elements.name,brief]){
      if(!field.value.trim()){field.setCustomValidity('Please fill out this field.');field.reportValidity();return}
    }
    $('#draft').hidden=false;
    location.href='mailto:'+email+'?subject='+encodeURIComponent('Project enquiry from '+form.elements.name.value.trim())+'&body='+encodeURIComponent(message());
  });
})();
