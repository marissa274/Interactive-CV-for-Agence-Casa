// Remplace src par le chemin de tes trois véritables vidéos.
// Elles peuvent aussi être sélectionnées localement pour prévisualiser le résultat.
const PROJECTS = [
  { title: 'Nova', src: 'videos/homematch-web.mp4' },
  { title: 'Merge', src: 'videos/girlender-web.mp4' },
  { title: 'Portfolio', src: 'videos/agents-hub-web.mp4' }
];

(() => {
  const root = document.getElementById('caza-office-preview');
  const stage = root.querySelector('.stage');
  const tablet = root.querySelector('.tablet');
  const open = root.querySelector('.open-tablet');
  const back = root.querySelector('.back');
  const detail = root.querySelector('.detail');
  const view = root.querySelector('.project-view');
  const video = root.querySelector('.project-video');
  const input = root.querySelector('.file-input');
  const load = root.querySelector('.load-video');
  const replace = root.querySelector('.replace-video');
  const cards = [...view.querySelectorAll('.project')];
  const poster = detail.querySelector('.poster');
  const caption = detail.querySelector('.detail-caption');
  let expanded = false, active = 0, current = 0;
  const sources = PROJECTS.map(p => ({src:p.src, blob:null}));

  function fit(animate = false) {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    const k = Math.min(w / 1672, h / 941);
    const ox = (w - 1672*k)/2, oy = (h - 941*k)/2;
    for (const [key, value] of Object.entries({
      'room-left':ox,'room-top':oy,'room-width':1672*k,'room-height':941*k,
      'monitor-left':ox+584*k,'monitor-top':oy+415*k,'monitor-width':151*k,'monitor-height':85*k,
      'hotspot-left':ox+875*k,'hotspot-top':oy+335*k,'hotspot-width':275*k,'hotspot-height':167*k
    })) stage.style.setProperty('--'+key, value+'px');
    // Même cadre, même ratio physique, même élément DOM. Aucun remplacement.
    const scale = expanded ? Math.min(w / 804 * .976, h / 477 * .97) : k / 3;
    const x = expanded ? (w - 804*scale)/2 : ox + 879*k;
    const y = expanded ? (h - 477*scale)/2 : oy + 339*k;
    if(!animate) tablet.style.transition = 'none';
    else tablet.style.removeProperty('transition');
    tablet.style.transform = 'translate('+x+'px,'+y+'px) scale('+scale+')';
  }

  function dots() {
    root.querySelectorAll('.dots span').forEach((d,i)=>d.classList.toggle('on',i===active));
    root.querySelector('.dots').setAttribute('aria-label','Projet '+(active+1)+' sur '+cards.length);
  }
  function shift(direction) {
    active=(active+direction+cards.length)%cards.length;
    for(let i=0;i<cards.length;i++)view.append(cards[(active+i)%cards.length]);
    dots();
  }
  function hideDetail() {
    video.pause();
    detail.hidden=true;
    cards[current].focus({preventScroll:true});
  }
  function setExpanded(value) {
    expanded=value;
    stage.classList.toggle('expanded',value);
    tablet.inert=!value; open.disabled=value;
    if(!value) {video.pause();detail.hidden=true;}
    fit(true);
    if(value) {window.cazaOfficeMotion?.pause();back.focus({preventScroll:true});}
    else {window.cazaOfficeMotion?.start();open.focus({preventScroll:true});}
  }

  function showProject(i) {
    current=i;active=i;dots();
    const source=sources[i].src;
    detail.classList.toggle('playing-media',!!source);
    poster.src=cards[i].querySelector('img').src;
    poster.alt=cards[i].querySelector('img').alt;
    caption.querySelector('strong').textContent=PROJECTS[i].title;
    caption.querySelector('span').textContent=source?'':'Vidéo à intégrer';
    video.pause();
    video.hidden=!source;poster.hidden=!!source;load.hidden=!!source;
    replace.hidden=!sources[i].blob;
    if(source){video.src=source;video.load();}
    else{video.removeAttribute('src');video.load();}
    detail.hidden=false;
    detail.querySelector('.close-detail').focus({preventScroll:true});
  }
  function chooseFile() {input.value='';input.click();}
  input.addEventListener('change',()=>{
    const file=input.files[0];if(!file||!file.type.startsWith('video/'))return;
    const p=sources[current];if(p.blob)URL.revokeObjectURL(p.blob);
    p.blob=URL.createObjectURL(file);p.src=p.blob;showProject(current);
  });
  load.addEventListener('click',chooseFile);replace.addEventListener('click',chooseFile);
  open.addEventListener('click',()=>setExpanded(true));back.addEventListener('click',()=>setExpanded(false));
  detail.querySelector('.close-detail').addEventListener('click',hideDetail);
  root.querySelector('.prev').addEventListener('click',()=>shift(-1));
  root.querySelector('.next').addEventListener('click',()=>shift(1));
  cards.forEach((card,i)=>card.addEventListener('click',()=>showProject(i)));
  document.addEventListener('keydown',event=>{
    if(!expanded)return;
    if(event.key==='Escape')detail.hidden?setExpanded(false):hideDetail();
    if(detail.hidden && event.key==='ArrowLeft')shift(-1);
    if(detail.hidden && event.key==='ArrowRight')shift(1);
  });
  window.addEventListener('resize',()=>fit());
  fit();dots();
})();
