/* The MP4 already contains the real office behind the opening. The final video
   frame and the interactive office use the identical source illustration.
   The tablet thumbnails and the monitor text are baked into the MP4 as well:
   if they change, the end of the video must be rendered again. */
(() => {
 const intro=document.querySelector('#intro'), video=document.querySelector('#introVideo');
 const skip=document.querySelector('#skipIntro'), room=document.querySelector('#caza-office-preview');
 if(!intro||!video||!room)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let finished=false,raf=0;
 // Decode every office image during the intro so nothing is left to wait for at the end.
 const imagesReady=Promise.all([...room.querySelectorAll('img[src]')].map(image=>image.decode().catch(()=>{})));
 async function finish(){
  if(finished)return;finished=true;cancelAnimationFrame(raf);video.pause();
  // Already settled by now, except when the intro is skipped very early.
  await imagesReady;
  window.cazaOfficeMotion?.start();
  room.inert=false;room.removeAttribute('aria-hidden');
  // Short dissolve over the identical office: hides sub-pixel and compression differences.
  skip.hidden=true;intro.style.pointerEvents='none';
  if(!reduced.matches)await intro.animate([{opacity:1},{opacity:0}],{duration:240,easing:'linear',fill:'forwards'}).finished.catch(()=>{});
  intro.hidden=true;
 }
 function colorTick(){
  if(finished)return;
  const t=video.currentTime, x=Math.max(0,Math.min(1,(t-4.8)/(6.95-4.8))),p=x*x*(3-2*x);
  const a=[13,27,26],b=[242,232,217];
  // Once the doorway has left the frame, reach the office margin colour (#f8e6d0).
  const c=[248,230,208],q=Math.max(0,Math.min(1,(t-10.9)/.8));
  intro.style.background='rgb('+a.map((v,i)=>{const m=v+(b[i]-v)*p;return Math.round(m+(c[i]-m)*q)}).join(',')+')';
  raf=requestAnimationFrame(colorTick);
 }
 skip.addEventListener('click',finish);
 video.addEventListener('ended',finish);video.addEventListener('error',finish);
 video.addEventListener('playing',()=>{cancelAnimationFrame(raf);colorTick()});
 if(reduced.matches){finish();return}
 video.muted=true;video.play().catch(()=>{finish()});
})();
