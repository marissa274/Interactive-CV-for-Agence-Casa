/* The MP4 already contains the real office behind the opening. The final video
   frame and the interactive office use the identical source illustration. */
(() => {
 const intro=document.querySelector('#intro'), video=document.querySelector('#introVideo');
 const skip=document.querySelector('#skipIntro'), room=document.querySelector('#caza-office-preview');
 if(!intro||!video||!room)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let finished=false,raf=0;
 async function finish(){
  if(finished)return;finished=true;cancelAnimationFrame(raf);video.pause();
  // Keep the doorway frame up until every office screen and thumbnail is decoded.
  const officeImages=[...room.querySelectorAll('img')];
  await Promise.all(officeImages.map(image=>image.decode().catch(()=>{})));
  window.cazaOfficeMotion?.start();
  room.inert=false;room.removeAttribute('aria-hidden');intro.hidden=true;
 }
 function colorTick(){
  if(finished)return;
  const t=video.currentTime, x=Math.max(0,Math.min(1,(t-4.8)/(6.95-4.8))),p=x*x*(3-2*x);
  const a=[13,27,26],b=[242,232,217];
  intro.style.background='rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*p)).join(',')+')';
  raf=requestAnimationFrame(colorTick);
 }
 skip.addEventListener('click',finish);
 video.addEventListener('ended',finish);video.addEventListener('error',finish);
 video.addEventListener('playing',()=>{cancelAnimationFrame(raf);colorTick()});
 if(reduced.matches){finish();return}
 video.muted=true;video.play().catch(()=>{finish()});
})();
