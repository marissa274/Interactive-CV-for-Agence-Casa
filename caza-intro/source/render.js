const fs=require('fs'),sharp=require('sharp'),path=require('path');
const dir=__dirname,out=path.join(dir,'frames');fs.mkdirSync(out,{recursive:true});
const loadSet=(name)=>JSON.parse(fs.readFileSync(path.join(dir,name,'meta.json'))).map(p=>({...p,base:fs.readFileSync(path.join(dir,name,'p'+p.i+'.png')).toString('base64')}));
const sprites=loadSet('sprites'), walkSprites=loadSet('walk');
const jumpFrames=Array.from({length:16},(_,i)=>fs.readFileSync(path.join(dir,'jump/src-'+String(i).padStart(2,'0')+'.png')).toString('base64'));
const W=1280,H=720,FPS=30,DUR=13.4;
const green='#0D1B1A',beige='#F2E8D9',white='#FCFAF5',ink='#192B25',brown='#785C42',portal='#F8F0E4';
const clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,p)=>a+(b-a)*p;
const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const easeOut=x=>1-Math.pow(1-clamp(x),3);
const ler=(t,a,b,fn=ease)=>fn(clamp((t-a)/(b-a)));
function color(a,b,p){return '#'+[1,3,5].map(i=>Math.round(mix(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),p)).toString(16).padStart(2,'0')).join('')}
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;');
function text(s,x,y,size,o={}){return s?`<text x="${x}" y="${y}" font-family="Poppins,sans-serif" font-weight="700" font-size="${size}" letter-spacing="${o.space??-3}" text-anchor="${o.anchor||'start'}" fill="${o.fill||ink}" opacity="${o.opacity??1}">${esc(s)}</text>`:''}
const question='ousk’eté?', greeting='chuis icitte !';
const widths=new Map();
async function widthOf(s,size,ls=-4.4){
 if(!s)return 0;const key=[s,size,ls].join('|');
 if(!widths.has(key)){
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1800" height="380">${text(s,25,300,size,{space:ls,fill:white})}</svg>`;
  const {info}=await sharp(Buffer.from(svg)).trim({background:'#00000000',threshold:2}).png().toBuffer({resolveWithObject:true});widths.set(key,info.width);
 }
 return widths.get(key)
}
function sprite(i,x,ground,height,rotate=0){
 const p=i>=12?walkSprites[i-12]:sprites[i];const sc=height/(p.ground-p.top);
 return `<g transform="rotate(${rotate} ${x} ${ground})"><image href="data:image/png;base64,${p.base}" x="${x-p.cx*sc}" y="${ground-p.ground*sc}" width="${p.w*sc}" height="${p.h*sc}"/></g>`;
}
function riseLine(s,x,y,size,t,a,b,fill=ink,anchor='start'){
 const p=ler(t,a,b,easeOut);return text(s,x,y+24*(1-p),size,{fill,anchor,opacity:p,space:-3.4});
}
const doorX=142, doorY=130, doorW=254, doorH=450, insideX=doorX+13, insideY=doorY+13, insideW=doorW-26, insideH=doorH-13;
function door(open,taps,arrive){
 // Hinge-based perspective: the leaf rotates past 90°, clearing the aperture.
 const angle=open*Math.PI*105/180, cos=Math.cos(angle),depth=Math.sin(angle), right=insideX+insideW*cos, lift=47*depth;
 const pt=(u,v)=>[mix(insideX,right,u),insideY+v*insideH+u*lift*(1-1.83*v)];
 const poly=(points,fill,stroke='none',sw=1)=>`<polygon points="${points.map(([u,v])=>pt(u,v).join(',')).join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
 const handle=pt(.85,.51),handleEnd=pt(.72,.51);
 const appear=`translate(${-70*(1-arrive)} 0)`;
 return `<g opacity="${arrive}" transform="${appear}">
 <rect x="${doorX}" y="${doorY}" width="${doorW}" height="${doorH}" rx="4" fill="#FCF8F0" stroke="${ink}" stroke-width="2.7"/>
 <rect x="${insideX}" y="${insideY}" width="${insideW}" height="${insideH}" fill="${portal}" stroke="${ink}" stroke-width="1.7"/>
 <g transform="rotate(${taps*.56} ${insideX} ${insideY+insideH/2})">
 ${poly([[0,0],[1,0],[1,1],[0,1]],'#D5C1A3',ink,2.4)}
 ${poly([[.11,.08],[.89,.08],[.89,.43],[.11,.43]],'#D5C1A3','#8D745A',1.6)}
 ${poly([[.11,.59],[.89,.59],[.89,.92],[.11,.92]],'#D5C1A3','#8D745A',1.6)}
 <path d="M${handle.join(' ')} L${handleEnd.join(' ')}" stroke="${ink}" stroke-width="6" stroke-linecap="round" opacity="${1-open*.35}"/>
 <circle cx="${handle[0]}" cy="${handle[1]}" r="${3.4*(1-open*.3)}" fill="${ink}"/>
 </g>
 </g>`
}
async function render(i){
 const t=i/FPS;
 const walkingP=clamp((t-4.8)/2.15);
 const shift=ler(t,4.8,6.95);
 const bg=color(green,beige,shift);
 // The opening question moves upward and is rewritten, one letter at a time.
 const qMove=ler(t,1.20,1.82);
 const qSize=mix(205,167,qMove),qY=mix(426,188,qMove);
 const qEnd=1.98, qErase=ler(t,1.42,qEnd,x=>x);
 let title='';
 if(t<qEnd){
   const part=question.slice(0,Math.max(0,question.length-Math.floor(qErase*question.length)));
   const left=(W-(await widthOf(question,qSize)))/2-3;
   title=text(part,left,qY,qSize,{fill:white,space:-4.4});
 }else if(t<4.8){
   const appear=clamp((t-2.02)/.54);
   const part=greeting.slice(0,Math.floor(greeting.length*appear+.001));
   const left=(W-(await widthOf(greeting,167)))/2-3;
   const gone=ler(t,4.18,4.78);
   title=text(part,left,188-52*gone,167,{fill:white,space:-4.4,opacity:1-gone});
 }
 const arrive=ler(t,4.84,5.75,easeOut);
 const step=t>=4.8&&t<6.95;
 const motion=ler(t,4.8,6.95,x=>x<.12?x*x/(2*.12*.88):x>.88?1-(1-x)*(1-x)/(2*.12*.88):(x-.06)/.88);
 const x=mix(700,444,motion),ground=mix(630,580,ler(t,3.95,4.8));
 const knocking=t>=7.5&&t<8.52;
 const taps=knocking?Math.pow(Math.max(0,Math.sin((t-7.5)*Math.PI*2*2.4)),2):0;
 const open=ler(t,8.52,9.62);
 const zoom=ler(t,9.68,11.65);
 const pan=ler(t,9.42,10.25);
 const s=1+7.15*zoom;
 const targetX=insideX+insideW/2,targetY=insideY+insideH/2;
 const zx=mix(targetX,W/2,pan)-targetX*s,zy=mix(targetY,H/2,pan)-targetY*s;
 let body='';
 if(t>=2.02&&t<4.20){
   let local=t-2.02;
   const durations=[.13,.075,.075,.075,.075,.075,.1,.15,.15,.11,.09,.08,.08,.08,.09,.13];
   let acc=0,ji=15;for(let j=0;j<durations.length;j++){acc+=durations[j];if(local<acc){ji=j;break}}
   const airborne=Math.max(0,Math.sin(Math.PI*clamp((local-.28)/1.1)));
   const size=414, lift=airborne*32;
   body=`<g opacity="${ler(t,2.02,2.15)}"><image href="data:image/png;base64,${jumpFrames[ji]}" x="${640-size/2}" y="${ground-size-lift}" width="${size}" height="${size}"/></g>`;
 }else if(t>=4.20){
   const j=step?12+Math.min(15,Math.floor(walkingP*16)):t<7.2?2:t<7.5?9:t<8.52?10:11;
   const startX=mix(640,700,ler(t,4.20,4.8)); const sx=t<4.8?startX:x;
   const bob=step?Math.sin((t-4.8)*Math.PI*2*3)*1.8:0;
   const tilt=step?-2+Math.sin(t*9)*1.3:taps*2;
   body=sprite(j,sx-taps*8,ground+bob,370,tilt);
 }
 const knockLines=`<g stroke="${brown}" fill="none" stroke-width="2.8" stroke-linecap="round" opacity="${taps*.9}"><path d="M 364 288 l-10 -12 M 376 282 v-15 M 388 288 l10 -10"/></g>`;
 // The first three lines inhabit the original room, and leave the view with the camera.
 const copy=riseLine('Je frappe à',620,285,76,t,6.95,7.46)+riseLine('la bonne',620,378,76,t,7.18,7.69)+riseLine('Caza.',620,495,119,t,7.44,7.98,brown);
 // Reveal the second title *inside* the opening. The clipping mask is projected through the same camera as the door frame.
 const finalP=ler(t,11.12,11.82,easeOut);
 const text2=ler(t,11.44,12.15,easeOut);
 const finalText=`<g clip-path="url(#portalScreen)">
 ${text('Ma candidature',640,322+25*(1-finalP),99,{anchor:'middle',fill:ink,opacity:finalP,space:-4})}
 ${text('est à votre porte.',640,436+25*(1-text2),98,{anchor:'middle',fill:brown,opacity:text2,space:-4})}
 </g>`;
 const defs=`<defs><clipPath id="portalScreen"><rect x="${zx+insideX*s}" y="${zy+insideY*s}" width="${insideW*s}" height="${insideH*s}"/></clipPath></defs>`;
 const scene=`<g transform="translate(${zx} ${zy}) scale(${s})"><rect width="1280" height="720" fill="${bg}"/>${title}${door(open,taps,arrive)}${copy}${body}${knockLines}</g>`;
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1920" height="1080" viewBox="0 0 1280 720">${defs}<rect width="1280" height="720" fill="${bg}"/>${scene}${finalText}</svg>`;
 await sharp(Buffer.from(svg)).png().toFile(path.join(out,'f'+String(i).padStart(4,'0')+'.png'));
}
(async()=>{const selected=process.argv.slice(2).map(Number);if(selected.length){for(const n of selected)await render(n);return;}
for(let a=0;a<Math.round(DUR*FPS);a+=8){await Promise.all(Array.from({length:Math.min(8,Math.round(DUR*FPS)-a)},(_,j)=>render(a+j)));if(a%80===0)console.log('Rendered',a,'/',Math.round(DUR*FPS));}
console.log('Done');})().catch(e=>{console.error(e);process.exit(1)})
