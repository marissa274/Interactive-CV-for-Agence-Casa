/* Animation locale en Canvas 2D — aucun redessin du bureau, aucun plugin.
 * Les masques souples déforment exclusivement les petites zones illustrées.
 * L'image originale demeure sous le canvas pour le mode mouvement réduit.
 */
(() => {
  const host=document.querySelector('#caza-office-preview .stage');
  const image=host?.querySelector('.room');
  if(!host||!image)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const canvas=host.querySelector('.motion');
  canvas.className='motion';canvas.setAttribute('aria-hidden','true');
  const context=canvas.getContext('2d',{alpha:false,desynchronized:true});
  if(!context)return;
  let ready=false,active=false,raf=0,startTime=0,lastPaint=0;
  const regions=[
    // Brise visible dans le feuillage, meubles et pots restent fixes.
    {x:223,y:162,w:185,h:127,a:6.0,f:1.10,p:.3},
    {x:224,y:275,w:98,h:205,a:7.0,f:.92,p:1.5},
    {x:404,y:411,w:139,h:121,a:5.5,f:1.20,p:2.4},
    {x:1354,y:0,w:227,h:161,a:7.5,f:.83,p:2.1},
    {x:1353,y:124,w:169,h:205,a:9.0,f:1.10,p:.2},
    {x:1240,y:405,w:283,h:229,a:7.5,f:.95,p:.4},
    // Pointes des cheveux naturels, sans bandana. Visage et tablette fixes.
    {x:866,y:178,w:70,h:131,a:3.5,f:.98,p:1.7},
    {x:999,y:216,w:49,h:84,a:3.5,f:1.09,p:2.8},
    {x:827,y:343,w:53,h:88,a:2.4,f:.88,p:1.3},
    {x:848,y:504,w:126,h:338,a:2.7,f:.78,p:.5},
    {x:981,y:505,w:119,h:339,a:3.0,f:.83,p:2.4},
    // Le dossier de la chaise oscille très légèrement, les roues restent au sol.
    {x:506,y:539,w:198,h:132,a:2.5,f:.61,p:2.1}
  ];
  const makeCanvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
  function prepareRegion(r){
    r.patch=makeCanvas(r.w,r.h);r.ctx=r.patch.getContext('2d');
    r.mask=makeCanvas(r.w,r.h);const g=r.mask.getContext('2d');
    g.save();g.translate(r.w/2,r.h/2);g.scale(r.w/2,r.h/2);
    // This gradient is an alpha mask only: it adds no gradient or shadow to the illustration.
    const fade=g.createRadialGradient(0,0,0,0,0,1);
    fade.addColorStop(0,'rgba(255,255,255,1)');fade.addColorStop(.60,'rgba(255,255,255,1)');fade.addColorStop(1,'rgba(255,255,255,0)');
    g.fillStyle=fade;g.fillRect(-1,-1,2,2);g.restore();
  }
  function sway(r,t,strength){
    const p=r.ctx; p.clearRect(0,0,r.w,r.h);
    const strip=6;
    for(let y=0;y<r.h;y+=strip){
      const h=Math.min(strip,r.h-y);
      const bend=Math.sin(y/r.h*Math.PI);
      const dx=(Math.sin(t*r.f+r.p+y*.028)*.75+Math.sin(t*.65+r.p)*.25)*r.a*bend*strength;
      let sy=r.y+y;
      // Fractional horizontal sampling gives the impression of soft wind.
      p.drawImage(image,r.x+dx,sy,r.w,h,0,y,r.w,h);
    }
    p.globalCompositeOperation='destination-in';p.drawImage(r.mask,0,0);p.globalCompositeOperation='source-over';
    context.drawImage(r.patch,r.x,r.y);
  }
  // A closed-eye patch follows the ink line of the original illustration.
  const eyes=[{cx:944.0,cy:234.7,w:14.6,h:10.8,skin:[251,207,163]},{cx:980.2,cy:228.9,w:13.1,h:10.8,skin:[250,205,161]}];
  function eye(eye,b){
    if(b<.003)return;
    const {cx,cy,w,h,skin}=eye;
    context.save();context.globalAlpha=b;
    context.translate(cx,cy);context.scale(w,h);
    const patch=context.createRadialGradient(0,0,.56,0,0,1.10);
    patch.addColorStop(0,'rgb('+skin.join(',')+')');patch.addColorStop(.76,'rgb('+skin.join(',')+')');patch.addColorStop(1,'rgba('+skin.join(',')+',0)');
    context.fillStyle=patch;context.beginPath();context.ellipse(0,0,1.1,1.1,0,0,Math.PI*2);context.fill();context.restore();
    context.save();context.globalAlpha=b;context.strokeStyle='#161813';context.lineWidth=1.65;context.lineCap='round';
    context.beginPath();context.moveTo(cx-8.7,cy+.6);context.quadraticCurveTo(cx,cy-3.8,cx+8.6,cy+.9);context.stroke();
    context.restore();
  }
  function blink(t){
    // Irregular blink schedule: normal human pacing, not a looping metronome.
    const cycle=t%15.8;
    for(const start of [2.65,6.9,10.15,14.02]){
      const p=(cycle-start)/.24;
      if(p>=0&&p<=1)return Math.pow(Math.sin(Math.PI*p),1.5);
    }
    return 0;
  }
  function paint(t){
    context.drawImage(image,0,0,canvas.width,canvas.height);
    const strength=Math.min(1,t/1.3);
    if(strength>0){
      regions.forEach(r=>sway(r,t,strength));
      const b=blink(t);eyes.forEach(e=>eye(e,b));
    }
  }
  function tick(now){
    if(!active||document.hidden||reduced.matches)return;
    // 30 fps is sufficient for soft secondary motion and avoids expensive work when hidden.
    if(now-lastPaint>=30){lastPaint=now;paint((now-startTime)/1000)}
    raf=requestAnimationFrame(tick);
  }
  function start(){
    active=true;if(!ready||reduced.matches||document.hidden)return;
    cancelAnimationFrame(raf);startTime=performance.now();lastPaint=0;paint(0);canvas.hidden=false;canvas.classList.add('ready');raf=requestAnimationFrame(tick);
  }
  function pause(){active=false;cancelAnimationFrame(raf);canvas.hidden=true}
  function init(){
    if(ready||!image.naturalWidth)return;
    canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;
    // Coordinates are calibrated to the supplied 1672 x 941 artwork.
    if(canvas.width!==1672||canvas.height!==941)return;
    regions.forEach(prepareRegion);canvas.hidden=true;ready=true;
    if(active)start();
  }
  window.cazaOfficeMotion={start,pause};
  if(image.complete)init();else image.addEventListener('load',init,{once:true});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelAnimationFrame(raf);else if(active)start()});
  reduced.addEventListener?.('change',()=>{if(reduced.matches){cancelAnimationFrame(raf);canvas.hidden=true}else if(active)start()});
})();
