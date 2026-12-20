// A single shared image is drawn behind curved, independently moving pieces of glass.
(() => {
  const query = s => document.querySelector(s);
  const svg = query('#glass'), stage = query('.stage'), intro = query('.intro');
  const root = document.documentElement, reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = n => Math.min(1, Math.max(0,n));
  let pieces = [], paths = [], width, height, small, sky, scrollFrame;
  function polygon(points, radius) {
    const lerp = (a,b,r) => {
      const d = Math.hypot(b[0]-a[0],b[1]-a[1]);
      const k = Math.min(.32,r/d);
      return a.map((n,i)=>(n+(b[i]-n)*k).toFixed(2)).join(' ');
    };
    return points.map((p,i)=>{
      const r = (p[0]<1 || p[0]>width-1) && (p[1]<1 || p[1]>height-1) ? radius*2.25 : radius;
      return (i?'L':'M') + lerp(p,points[(i+points.length-1)%points.length],r) + 'Q' + p.join(' ') + ' '+lerp(p,points[(i+1)%points.length],r);
    }).join(' ')+'Z';
  }
  function build(){
    width=stage.clientWidth; height=stage.clientHeight;
    const w=width-2,h=height-2;
    small=matchMedia('(max-width:740px)').matches;
    const edge = h - intro.offsetHeight;
    const size = small ? Math.min(w*1.19,(edge+40)*1.19) : Math.min(w*.68,h*1.075);
    const cx = w * (small ? .5 : .738);
    const top = small ? Math.min(-3,edge*.5-size*.425) : (h-size)*.44;
    const A=[0,0],B=[w,0],C=[w,h],D=[0,h];
    const L=[w*.326,0],T=[w*.535,0],R=[w*.94,0],U=[w*.915,h],V=[w*.43,h];
    const J=[cx-size*.31,top+size*.71],K=[cx+size*.128,top+size*.591],F=[cx-size*.185,top+size*.175];
    // Corners meet outside the subject's eyes so the portrait stays legible at all ratios.
    const P=[0,edge+size*.11],Q=[w,edge-size*.01],E=[w*.155,0],G=[w*.9,0],I=[w*.197,edge*.61],O=[w*.786,edge*.63];
    const coords = small ? [
      [A,E,I,P],[E,G,O,I],[G,B,Q,O],[I,O,Q,C,D,P]
    ] : [
      [A,L,J,V,D],[L,T,F,J],[T,R,K,J,F],[R,B,C,U,K],[V,J,K,U]
    ];
    paths = small? [[-1,-.3,-18],[.2,-1,-8],[1,-.6,22],[-.24,.6,9]] : [
      [-.97,-.28,-15],[-.36,-1,-26],[.59,-.96,19],[.95,.1,25],[.08,.6,-28]
    ];
    const gap = small ? 1.6 : 2.3;
    const ray = (p,q,off,color,thick) => '<path d="M'+p.join(' ')+' L'+q.join(' ')+'" stroke="url(#'+color+')" fill="none" stroke-width="'+thick+'" opacity="'+off+'"/>';
    const glint = (a,b) => {
      const ang=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI;
      return '<g transform="translate('+((a[0]+b[0])*.5)+' '+((a[1]+b[1])*.5)+') rotate('+ang+')"><ellipse rx="'+(size*.126)+'" ry="4" fill="url(#flare)" opacity=".83"/></g>';
    };
    const lines = small ? ray(P,I,.8,'shine',1)+ray(O,G,.72,'shine',1) :
      ray(J,K,1,'shine',1.45)+glint(J,K)+ray(K,R,.75,'shine',1.3)+ray(L,J,.66,'shine',1)+ray(T,F,.9,'shine',1)+ray(K,U,.6,'shine',1);
    svg.setAttribute('viewBox','-1 -1 '+width+' '+height);
    svg.innerHTML = `<defs>
      <linearGradient id="rim" x2="85%" y2="100%"><stop stop-color="#fff" stop-opacity=".19"/><stop offset=".38" stop-color="#fc6e5c" stop-opacity=".28"/><stop offset=".7" stop-color="#ffc2b0" stop-opacity=".45"/><stop offset="1" stop-color="#ff5337" stop-opacity=".2"/></linearGradient>
      <linearGradient id="shine"><stop stop-color="#ff361f" stop-opacity=".1"/><stop offset=".25" stop-color="#ff7c55"/><stop offset=".5" stop-color="#fff3d4"/><stop offset=".82" stop-color="#ff8e72"/><stop offset="1" stop-color="#ff4028" stop-opacity="0"/></linearGradient>
      <radialGradient id="flare"><stop stop-color="#fff6e8"/><stop offset=".19" stop-color="#ffcca8" stop-opacity=".92"/><stop offset=".6" stop-color="#ff4821" stop-opacity=".26"/><stop offset="1" stop-color="#ff2200" stop-opacity="0"/></radialGradient>
      <radialGradient id="heat"><stop stop-color="#f81003" stop-opacity=".42"/><stop offset=".52" stop-color="#bf0503" stop-opacity=".25"/><stop offset="1" stop-color="#6b0000" stop-opacity="0"/></radialGradient>
      <linearGradient id="tint" x1="0" x2=".3" y2="1"><stop stop-color="#ffc2ae" stop-opacity=".16"/><stop offset=".38" stop-color="#ff4128" stop-opacity=".025"/><stop offset=".75" stop-color="#ffffff" stop-opacity="0"/><stop offset="1" stop-color="#ff1801" stop-opacity=".025"/></linearGradient>
      <linearGradient id="shade" x2="${small?0:1}" y2="${small?1:0}"><stop stop-color="#0a0708" stop-opacity="${small?0:.4}"/><stop offset="${small?Math.max(.15,(edge-70)/h):.36}" stop-color="#110809" stop-opacity="${small?0:.29}"/><stop offset="${small?(edge+70)/h:.62}" stop-color="#100709" stop-opacity="${small?.97:0}"/><stop offset="1" stop-color="#090607" stop-opacity="${small?1:0}"/></linearGradient>
      <g id="art">
        <rect width="${w}" height="${h}" fill="#080607"/>
        <ellipse cx="${cx}" cy="${top+size*.45}" rx="${size*.78}" ry="${size*.98}" fill="url(#heat)" opacity=".51"/>
        <ellipse cx="${w*.07}" cy="${h*.93}" rx="${w*.62}" ry="${h*.95}" fill="url(#heat)" opacity=".42"/>
        <image href="assets/portrait.webp" x="${cx-size/2}" y="${top}" width="${size}" height="${size}" style="mix-blend-mode:screen"/>
        <rect width="${w}" height="${h}" fill="url(#shade)"/>
      </g>
    </defs>`+coords.map((pts,i)=>{
      const d=polygon(pts,small?9:13);
      return `<g class="shard"><clipPath id="slice-${i}"><path d="${d}"/></clipPath>
        <g clip-path="url(#slice-${i})">
          <use href="#art"/>
          <path d="${d}" fill="url(#tint)" opacity="${[.16,.84,.04,.42,.13][i]}"/>
          <path d="${d}" fill="none" stroke="#0b0608" stroke-width="${gap}"/>
          <path d="${d}" fill="none" stroke="url(#rim)" stroke-width="1.3"/>
        </g></g>`;
    }).join('')+'<g id="shine-lines">'+lines+'</g>';
    pieces = [...svg.querySelectorAll('.shard')];
    pieces.forEach((piece,i)=>{
      piece.style.setProperty('--start-x',paths[i][0]*54+'px');
      piece.style.setProperty('--start-y',paths[i][1]*38+'px');
      piece.style.setProperty('--turn',paths[i][2]*.07+'deg');
    });
    sky = query('#shine-lines');
    root.classList.add('ready');
    render();
  }
  function render(){
    scrollFrame=0;
    const y=Math.max(0,scrollY);
    const p = reduced.matches ? 0 : clamp((y/height-.025)/.84);
    const amt = p*p*(3-2*p);
    const fade = 1-clamp((p-.38)*1.8);
    for(let i=0;i<pieces.length;i++){
      const [dx,dy,r] = paths[i];
      pieces[i].style.transform='translate('+dx*width*amt*.53+'px,'+(dy*height*amt*.76)+'px) rotate('+r*amt+'deg) scale('+(1+amt*.24)+')';
      pieces[i].style.opacity=fade;
    }
    sky.style.opacity=1-clamp(p*8);
    intro.style.transform='translate('+(-amt*width*.49)+'px,'+(-amt*height*.18)+'px) rotate('+(-10*amt)+'deg)';
    intro.style.filter='opacity('+(1-clamp(p*2.2))+')';
    document.querySelector('.tray').style.opacity=1-clamp(p*4);
    query('#bar').classList.toggle('stuck',y>16);
    query('#atmosphere').style.setProperty('--fire',.13+clamp(y/height)*.38);
  }
  function refresh(){if(!scrollFrame)scrollFrame=requestAnimationFrame(render)}
  addEventListener('scroll',refresh,{passive:true});
  const resize = new ResizeObserver(build);resize.observe(stage);resize.observe(intro);
  if(!reduced.matches && scrollY<10){
    stage.classList.add('arrive');
    setTimeout(()=>stage.classList.remove('arrive'),1300);
  }
  build();

  // The same ember field continues behind the work and contact sections.
  const canvas=query('#embers'), ctx=canvas.getContext('2d');
  const spark=document.createElement('canvas');spark.width=spark.height=64;
  const sc=spark.getContext('2d'), gradient=sc.createRadialGradient(32,32,0,32,32,32);
  [[0,'#fff8cd'],[.08,'#ffb077'],[.18,'#ff4923c0'],[.4,'#ff210349'],[1,'#ff110000']].forEach(s=>gradient.addColorStop(...s));
  sc.fillStyle=gradient;sc.fillRect(0,0,64,64);
  let ww,hh,stars=[],prev=0,frame,position=0;
  function sizeCanvas(){
    ww=innerWidth;hh=innerHeight;
    const d=Math.min(1.7,devicePixelRatio);
    canvas.width=ww*d;canvas.height=hh*d;ctx.setTransform(d,0,0,d,0,0);
    stars=Array.from({length:Math.min(250,ww*.145)},()=>[Math.random(),Math.random(),Math.random(),Math.random()*6.28]);
    paint(0);
  }
  function paint(t){
    ctx.clearRect(0,0,ww,hh);
    for(const [a,b,c,phase] of stars){
      const x=((a+.045*Math.sin(phase+t*.00018)+1)%1)*ww;
      const y=((b+1-((position*(.05+c*.19)+t*(.005+c*.02))/hh)%1)%1)*hh;
      const radius=2+c*c*c*13;
      ctx.globalAlpha=.3+.6*Math.abs(Math.sin(phase+t*.001));
      ctx.drawImage(spark,x-radius,y-radius,radius*2,radius*2);
    }
    ctx.globalAlpha=1;
  }
  function animate(t){
    if(t-prev>32){prev=t;position=scrollY;paint(t)}
    frame=requestAnimationFrame(animate);
  }
  function reset(){cancelAnimationFrame(frame);sizeCanvas();render();if(!reduced.matches)frame=requestAnimationFrame(animate)}
  addEventListener('resize',sizeCanvas);reduced.addEventListener('change',reset);reset();
})();
