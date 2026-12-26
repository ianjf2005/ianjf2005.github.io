"use strict";
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
const menu=$('#menu'),nav=$('#nav');
function showMenu(open){menu.setAttribute("aria-expanded",open);nav.classList.toggle("open",open)}
menu.onclick=()=>showMenu(!nav.classList.contains("open"));
document.addEventListener('click',e=>{if(!menu.contains(e.target))showMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains("open")){showMenu(false);menu.focus()}});
const jump=$('#jump');
jump.onchange=()=>{
 const section=document.getElementById(jump.value);
 if(!section)return;
 jump.selectedIndex=0;
 location.hash=section.id;
 section.scrollIntoView({block:'start'});
 section.querySelector('h3').setAttribute('tabindex','-1');
 section.querySelector('h3').focus({preventScroll:true});
};
const sky=[
['orion','Orion Nebula','Pink and blue clouds surround a bright core.'],
['acadia','Milky Way over Acadia','A stack of exposures above the tree line.'],
['eclipse','Solar eclipse','A composite of the Sun before, during, and after totality.'],
['andromeda','Andromeda Galaxy','Dust lanes across the bright disk of M31.'],
['veil','Veil Nebula','Fine red and blue filaments trace the edges of the nebula.'],
['cygnus','Cygnus Wall','A closer look at the boundary between light and dark in Cygnus.'],
['saturn','Saturn','Saturn and its rings.'],
['crescent','Crescent Nebula','A bright shell set against a wider field of red nebulosity.'],
['jupiter','Jupiter','Dark cloud bands across Jupiter, with a moon visible to the left.'],
['heart','Heart Nebula','A cluster of stars surrounded by glowing clouds of gas.'],
['pleiades','The Pleiades','Annotated star field with the bright stars of M45.'],
['nebula','Emission nebula','A long arc of red emission across a field of stars.']
];
const mediaURL=path=>path;
all('[data-media]').forEach(el=>{
 if(el.dataset.poster)el.poster=mediaURL('assets/'+el.dataset.poster);
 el.src=mediaURL('assets/'+el.dataset.media)
});
const groups={sky,drawings:[['glider-sheet','Thermal-soaring drone','SolidWorks assembly, top, side and front views.']],ddp:[
['route','Glider route','The initial route circles in rising air. DDP then refines the controls for the full flight.'],
['convergence','DDP convergence','The cost fell 62.4% over 31 accepted updates. It combines control effort, terrain clearance, progress and final state error.'],
['states','Aircraft motion','All 12 simulated states, including position, attitude, velocity and angular rates.'],
['commands','Control inputs','Elevator and aileron commands along the optimized 81.4-second route.']
],mirror:[['mirror','Single-mirror layout','The mirror returns light to a knife edge just in front of the camera. The diagram labels the distance in focal lengths.']],
prototype:[['prototype','Wind tunnel rig','I printed the end caps and mount for the spinning cylinder.']],report:[
['replans','DDP-MPC updates','The controller solves a new two-second planning problem every half second.'],

['comparison','Controller comparison','DDP-MPC and tuned MPPI follow nearly the same path through the thermal.'],
['clearance','Crossing the ridge','DDP-MPC cleared the ground by 24.43 m. Tuned MPPI cleared it by 24.47 m.'],
['smoothing','Control inputs','I compared elevator and aileron commands with and without a penalty on abrupt changes.']
],guide:[['sole-guide','Live coverage guide','An example of how the app flags missing areas so the user can adjust the phone.']]};
const tiles=$('#tiles'),box=$('#lightbox'),stage=$('#stage'),full=$('#full'),more=$('#more');
let album='sky',pos=0;
sky.forEach(([key,name],i)=>{
 const tile=document.createElement('button');tile.type="button";tile.className='tile';tile.hidden=i>5;
 tile.innerHTML='<img loading="lazy" fetchpriority="low" width="640" height="464" alt="" src="assets/'+key+'-sm.webp"><span>'+name+'</span>';
 if(i===0&&matchMedia('(min-width:831px)').matches)tile.querySelector('img').src=mediaURL('assets/orion.webp');
 tile.onclick=()=>openImage('sky',i);tiles.appendChild(tile)
});
more.onclick=()=>{let open=more.getAttribute('aria-expanded')==='true';let y=window.scrollY;more.setAttribute('aria-expanded',!open);
 all('.tile').forEach((t,i)=>{if(i>5)t.hidden=open});more.textContent=open?'View all 12 photographs':'Show fewer photographs';
 if(open)window.scrollTo({top:Math.min(y,window.scrollY+more.getBoundingClientRect().bottom-innerHeight+64),behavior:'instant'});
 else if(document.activeElement===more)all('.tile')[6].focus({preventScroll:true})
};
function renderImage(){
 let items=groups[album];pos=(pos+items.length)%items.length;
 let [k,n,note]=items[pos];
 stage.classList.remove('zoomed');syncZoom();stage.scrollTo(0,0);full.alt=n;full.src=mediaURL('assets/'+k+(['glider-sheet','sole-guide','states','commands','convergence','replans'].includes(k)?'.png':['mirror','prototype'].includes(k)?'.jpg':'.webp'));
 $('#count').textContent=({sky:'Astrophotography',drawings:'Aircraft design',report:'Flight controls',ddp:'Full-flight DDP',prototype:'Magnus effect',mirror:'Schlieren imaging',guide:'FootScan'})[album]+(items.length>1?'   '+(pos+1)+' / '+items.length:'');
 $('#imageTitle').textContent=n;$('#imageNote').textContent=note;$('.controls').hidden=items.length===1
}
const zoom=$('#zoom');
function syncZoom(){
 const active=stage.classList.contains('zoomed');
 zoom.setAttribute('aria-pressed',String(active));
 zoom.textContent=active?'Fit image':'Zoom in';zoom.setAttribute('aria-label',zoom.textContent);
}
function openImage(key,i=0){all('video').forEach(v=>v.pause());pause();album=key;pos=i;renderImage();box.showModal();$('#close').focus()}
all('[data-group]').forEach(b=>b.onclick=()=>openImage(b.dataset.group));
all('[data-photo]').forEach(b=>b.onclick=()=>openImage('sky',sky.findIndex(t=>t[0]===b.dataset.photo)));
function advance(n){pos+=n;renderImage()}
$('#close').onclick=()=>box.close();$('#prev').onclick=()=>advance(-1);$('#next').onclick=()=>advance(1);
box.addEventListener('keydown',e=>{if(!stage.classList.contains('zoomed')&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();advance(e.key==='ArrowLeft'?-1:1)}});
let touch=null;
stage.addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0].clientX:null},{passive:true});
stage.addEventListener('touchend',e=>{if(touch!==null&&!stage.classList.contains('zoomed')){let dx=e.changedTouches[0].clientX-touch;if(Math.abs(dx)>60)advance(dx>0?-1:1)}touch=null});
function setZoom(px=.5,py=.5){
 if(stage.classList.toggle('zoomed')){
  stage.scrollLeft=px*full.clientWidth-stage.clientWidth/2;
  stage.scrollTop=py*full.clientHeight-stage.clientHeight/2;
 }else stage.scrollTo(0,0);
 syncZoom();
}
full.onclick=e=>{const r=full.getBoundingClientRect();setZoom((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)};
zoom.onclick=()=>setZoom();
const PI=Math.PI, TAU=PI*2, cos=Math.cos,sin=Math.sin,exp=Math.exp, teal='#81eed8',peach='#ffc497',chalk='#f0f5f7',muted='#adbcc9';
function scene(sel,render){
 const cv=$(sel);if(!cv)return ()=>{};const ctx=cv.getContext('2d');
 function paint(){
 const d=Math.min(window.devicePixelRatio||1,2.5),width=cv.clientWidth,height=cv.clientHeight;
 if(!width||!height)return;
 if(cv.width!==Math.round(width*d)||cv.height!==Math.round(height*d)){cv.width=Math.round(width*d);cv.height=Math.round(height*d)}
 const s=Math.min(width/600,height/300);
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);
 ctx.save();ctx.setTransform(d*s,0,0,d*s,(width-600*s)*d/2,(height-300*s)*d/2);
 ctx.lineCap='round';ctx.lineJoin='round';
 const path=(p,col,w=1,fill=null)=>{ctx.beginPath();for(let i=0;i<p.length;i++)ctx[i?'lineTo':'moveTo'](...p[i]);if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill()}if(col){ctx.strokeStyle=col;ctx.lineWidth=w;ctx.stroke()}};
 const dot=(x,y,r,col)=>{ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill()};
 const label=(str,x,y,col=muted,alignment='center',fs=14)=>{ctx.fillStyle=col;ctx.font='500 '+Math.max(fs,Math.min(fs*1.55,12/s))+'px Arial, sans-serif';ctx.textAlign=alignment;ctx.fillText(str,x,y)};
 render(ctx,path,dot,label,s);ctx.restore()
 }
 new ResizeObserver(paint).observe(cv);paint();return paint
}
function buttons(key,fn){
 let btns=all('[data-'+key+']');
 btns.forEach(b=>b.onclick=()=>{btns.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));fn(b.dataset[key])})
}
const model=$('#model'),slider=$('#time'),play=$('#play'),minimum={},landmarks={},waypoint=[700,0,136];
for(const [name,path] of Object.entries(routes)){
 const peak=path.reduce((k,v,i)=>v[2]>path[k][2]?i:k,0);
 const low=path.reduce((k,v,i)=>v[3]<path[k][3]?i:k,0);
 const end=path.length-1;
 minimum[name]=low;
 landmarks[name]={peak,low,end};
}
const markers=all('[data-point]');
function updateMarks(){
 const path=routes[model.value],marks=landmarks[model.value],end=path[marks.end];
 const miss=Math.hypot(end[0]-waypoint[0],end[1]-waypoint[1]);
 const values={peak:path[marks.peak][2],low:path[marks.low][3],end:miss};
 for(const b of markers){
  const key=b.dataset.point,t=marks[key]/10;
  b.querySelector('b').textContent=values[key].toFixed(2)+' m';
  b.title='Go to '+t.toFixed(1)+' s';
  b.setAttribute('aria-label',b.querySelector('span').textContent+' '+b.querySelector('b').textContent+'. '+b.title);
  b.classList.toggle('missed',key==='low'&&values.low<20);
 }
}
updateMarks();
let playing=false,frame,epoch;
const project=(n,e,h)=>[59+.635*n+.36*e,237-.082*n+.305*e-.63*h];
const ground=(n,e)=>.12*n+20*exp(-(((n-550)/165)**2)-((e+75)/170)**2)+105*exp(-(((n-570)/65)**2))*(1-.8*exp(-(((e-100)/65)**2)));
const grid=[];
for(let i=-120;i<=180;i+=10){
 let row=[];
 for(let j=0;j<=740;j+=10)row.push(project(j,i,ground(j,i)));
 grid.push(row)
}
let relief=null,terrainKey='';
const track=scene('#path',(ctx,line,dot,label,s)=>{
 const trace=routes[model.value],idx=Number(slider.value),state=trace[idx],clearance=state[3],q=project(...state);
 const color=clearance<20?'#ff8669':peach;
 // Terrain is static across all four flights. Rasterize once per resolution.
 const thermal=project(300,50,37);
 const stamp=ctx.canvas.width+'x'+ctx.canvas.height;
 if(terrainKey!==stamp){
 for(let i=0;i<grid.length-1;i++){
  for(let j=0;j<grid[i].length-1;j++){
   let lift=Math.exp(-(((j*10-300)**2+(i*10-170)**2)/14450)),t=ground(10*j,i*10-120)/200;
   const col='rgb('+Math.round(24+lift*4+t*42)+','+Math.round(38+lift*61+t*40)+','+Math.round(51+lift*49+t*43)+')';
   const a=grid[i][j],b=grid[i][j+1],c=grid[i+1][j+1],d=grid[i+1][j];
   line([a,b,c,d],col,.8,col);
   if(j%2===0)line([a,d],'rgba(149,203,214,.32)',.78);
   if(i%2===0)line([a,b],'rgba(149,203,214,.28)',.78)
  }
 }
 let grad=ctx.createLinearGradient(0,75,0,thermal[1]);
 grad.addColorStop(0,'#51e7d904');grad.addColorStop(1,'#56e4c134');
 ctx.fillStyle=grad;ctx.fillRect(thermal[0]-48,75,96,thermal[1]-75);
 for(let i=0;i<6;i++){ctx.beginPath();ctx.ellipse(thermal[0],thermal[1]-i*23,48,13,-.09,0,TAU);ctx.strokeStyle='rgba(94,229,208,'+(.48-i*.06)+')';ctx.lineWidth=1;ctx.stroke()}
 if(!relief)relief=document.createElement('canvas');
 relief.width=ctx.canvas.width;relief.height=ctx.canvas.height;
 relief.getContext('2d').drawImage(ctx.canvas,0,0);terrainKey=stamp;
 }else{
  ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(relief,0,0);ctx.restore()
 }
 const pts=trace.map(v=>project(...v));const base=project(state[0],state[1],state[2]-clearance);
 ctx.setLineDash([3,5]);line(trace.map(v=>project(v[0],v[1],v[2]-v[3])),'#a6c6d4a0',1.45);ctx.setLineDash([]);
 line(pts,'#070e1777',5);line(pts,'#ffe1b997',2.25);
 if(idx>0)line(pts.slice(0,idx+1),peach,2.8);
 const start=pts[0],finish=project(...waypoint);
 dot(...start,5.3,'white');dot(...start,3,'#172330');dot(...finish,4.8,teal);
 label('Launch',start[0]-5,start[1]+28,chalk,'left');label('Target',finish[0]+12,finish[1]+7,chalk,'left');
 line([[thermal[0]-20,88],[thermal[0]-40,58],[thermal[0]-65,58]],'#99f5e18c');
 label('Thermal',thermal[0]-72,64,teal,'right',15);
 label('Ridge',440,29,muted,'left');line([[426,22],[402,22],[388,52]],'#ccddee88');
 line([base,q],color,2);dot(...base,2.8,color);
 const ahead=pts[Math.min(814,idx+2)],behind=pts[Math.max(0,idx-2)];
 ctx.save();ctx.translate(...q);ctx.rotate(Math.atan2(ahead[1]-behind[1],ahead[0]-behind[0]));
 ctx.shadowColor='#101820';ctx.shadowBlur=5;line([[12,0],[-8,-11],[-5,0],[-8,11]],'#091015',1.3,chalk);ctx.restore();
 markers.forEach(b=>b.setAttribute('aria-pressed',String(idx===landmarks[model.value][b.dataset.point])));
 $('#clock').textContent=(idx/10).toFixed(1)+' s';
 $('#clear').textContent=clearance.toFixed(2)+' m AGL';$('#clear').classList.toggle('fail',clearance<20);
 $('#clear').title='Height above ground level';slider.setAttribute('aria-valuetext',(idx/10).toFixed(1)+' seconds, '+clearance.toFixed(2)+' meters above ground')
});
function pause(){
 playing=false;cancelAnimationFrame(frame);play.setAttribute('aria-label','Play flight');
 play.querySelector('path').setAttribute('d','M5 3 19 11 5 19Z')
}
function step(now){
 if(!playing)return;
 let i=Math.min(814,Math.floor((now-epoch)/18));slider.value=String(i);track();
 if(i>=814){pause()}else frame=requestAnimationFrame(step)
}
let untouched=true;
play.onclick=()=>{
 if(playing){pause();return}
 if(+slider.value>=814||untouched)slider.value=0;untouched=false;
 playing=true;play.setAttribute('aria-label','Pause flight');play.querySelector('path').setAttribute('d','M5 3h4v16H5ZM13 3h4v16h-4Z');
 epoch=performance.now()-Number(slider.value)*18;frame=requestAnimationFrame(step)
};
slider.oninput=()=>{pause();untouched=false;track()};
model.onchange=()=>{pause();untouched=true;slider.value=minimum[model.value];updateMarks();track()};
markers.forEach(b=>b.onclick=()=>{
 pause();untouched=false;
 slider.value=landmarks[model.value][b.dataset.point];
 track()
});
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();all('video').forEach(v=>v.pause())}});
if('IntersectionObserver' in window){
 const observePlayback=new IntersectionObserver(entries=>{
  for(const e of entries)if(!e.isIntersecting){
   if(e.target.id==='replay')pause();
   else if(e.target!==document.fullscreenElement&&!e.target.webkitDisplayingFullscreen)e.target.pause()
  }
 });
 all('video,#replay').forEach(el=>observePlayback.observe(el));
}
const cloud=$('#cloud'),views=[[-40,18,-12],[0,0,0],[-90,0,0]];
let [a,b,c]=views[0],drag=null;
const drawCloud=scene('#cloud',(ctx,line,dot,label)=>{
 const [ca,cb,cc]=[a,b,c].map(v=>cos(v*PI/180)),[sa,sb,sc]=[a,b,c].map(v=>sin(v*PI/180));
 let arr=[],minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity,minZ=Infinity,maxZ=-Infinity;
 for(let i=0;i<points.length;i+=3){
 const X=points[i],Y=points[i+1],Z=points[i+2],j=Y*ca-Z*sa,k=Y*sa+Z*ca,f=cb*X+sb*k;
 let x=cc*f-sc*j,y=sc*f+cc*j,z=cb*k-sb*X;
 minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);minZ=Math.min(minZ,z);maxZ=Math.max(maxZ,z);
 arr.push([x,y,z])
 }
 const scale=Math.min(508/(maxX-minX),243/(maxY-minY));
 arr.sort((p,q)=>p[2]-q[2]);
 for(const [x,y,z] of arr){
  let factor=(z-minZ)/(maxZ-minZ);
  const X=300+scale*(x-(maxX+minX)/2),Y=150-scale*(y-(maxY+minY)/2);
  dot(X,Y,1.7+factor*1.7,'hsla('+(203-36*factor)+',73%,'+(28+factor*59)+'%,'+(.55+.44*factor)+')')
 }
});
buttons('view',idx=>{[a,b,c]=views[Number(idx)];drawCloud()});
function rotate(dx,dy){b+=dx;a+=dy;all('[data-view]').forEach(el=>el.setAttribute('aria-pressed','false'));drawCloud()}
cloud.onpointerdown=e=>{drag=e;cloud.setPointerCapture(e.pointerId)};
cloud.onpointermove=e=>{if(drag&&drag.pointerId===e.pointerId){rotate((e.clientX-drag.clientX)*.6,(e.clientY-drag.clientY)*.6);drag=e}};
cloud.onlostpointercapture=cloud.onpointerup=cloud.onpointercancel=()=>drag=null;
cloud.onkeydown=e=>{const v={ArrowLeft:[-7,0],ArrowRight:[7,0],ArrowUp:[0,-7],ArrowDown:[0,7]}[e.key];if(v){e.preventDefault();rotate(...v)}};
let isWarm=true,stops=true;
const drawOptics=scene('#optics',(ctx,line,dot,label)=>{
 const src=[106,104],focus=[106,169];
 ctx.setLineDash([4,5]);line([[25,137],[570,137]],'#7992ab77',1);ctx.setLineDash([]);
 const mirror=Array.from({length:101},(_,i)=>[106+Math.sqrt(450**2-((i-50)*1.92)**2),137+(i-50)*1.92]);
 line(mirror,'#80bee8',8);line(mirror.map(([x,y])=>[x-2,y]),'#daedff',2);
 const rays=[9,30,50,70,91].map(i=>mirror[i]);
 if(isWarm){
  let glow=ctx.createRadialGradient(453,173,8,453,160,91);
  glow.addColorStop(0,'#ffaa7455');glow.addColorStop(1,'#ff987000');ctx.fillStyle=glow;ctx.fillRect(363,69,180,186);
  for(let j=-1;j<=1;j++)line(Array.from({length:45},(_,i)=>[445+12*j+sin(i/5+j)*4,221-2.4*i]),'#ffab8055',2);
 }
 const arrow=(a,b,t,col)=>{let x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t;ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(b[1]-a[1],b[0]-a[0]));line([[-7,-3],[0,0],[-7,3]],col,1.6);ctx.restore()};
 for(let i=0;i<5;i++){
  const m=rays[i],k=[444,169+(m[1]-169)*(444-106)/(m[0]-106)],f=[106,169+(isWarm?[0,-9,12,-14,7][i]:0)];
  line([src,m],peach,1.55);arrow(src,m,.57,peach);
  line([m,k,f],teal,1.75);arrow(k,f,.58,teal);
  if(f[1]<=169)line([f,[62,f[1]+(f[1]-k[1])*44/338]],teal,1.25);
 }
 dot(...src,6,peach);label('Light',106,83,peach);
 line([[106,169],[104,222],[117,222]],'#b5c3cf',1.5,'#8d9eab');
 ctx.fillStyle='#99acbd';ctx.fillRect(19,144,36,49);ctx.fillRect(55,149,8,39);
 label('Camera',16,226,chalk,'left');label('Knife edge',105,255,chalk,'left');
 label('Mirror',550,271,chalk);label(isWarm?'Warm air':'Still air',429,271,isWarm?peach:muted);
});
buttons('heat',s=>{isWarm=s==='on';drawOptics()});
const drawRig=scene('#rig',(ctx,line,dot,label)=>{
 const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
 const steel=ctx.createLinearGradient(237,0,363,0);
 [[0,'#8b99a3'],[.3,'#f6f3ee'],[.63,'#e3e2e0'],[1,'#8c929c']].forEach(([i,c])=>steel.addColorStop(i,c));
 rect(171,270,258,7,'#53677f');rect(226,253,148,17,'#c83f36');rect(267,225,66,28,'#aa3936');
 rect(293,183,14,49,'#c2d2df');rect(237,32,126,142,steel);rect(233,23,134,9,'#a690ef');rect(233,174,134,10,'#ffb430');
 ctx.setLineDash([4,4]);line([[300,12],[300,247]],'#34485399');ctx.setLineDash([]);
 for(let k of [-1,1]){
  let x=300+k*(stops?14:41);
  line([[x,190],[x,221]],stops?teal:peach,1.2);
  if(stops)rect(k>0?314:273,198,13,22,'#5ec2b3');
 }
 line([[223,34],[179,34]],'#a690ef');label('Printed cap',170,40,chalk,'right',16);
 line([[377,104],[429,104]],'#ccd3dd');label('Cylinder',439,110,chalk,'left',16);
 line([[377,178],[429,178]],'#ffb430');label('Lower cap',439,184,chalk,'left',16);
 line([[282,190],[223,151],[170,151]],'#c2d2df');label('Shaft',160,157,chalk,'right',16);
 line([[stops?273:259,211],[196,211]],stops?teal:peach);label(stops?'Physical stops':'Free travel',186,217,stops?teal:peach,'right',16);
 line([[345,250],[429,250]],'#db7566');label('Mount',439,256,chalk,'left',16)
});
buttons('stop',s=>{stops=s==='on';drawRig()});

const iteration=$('#iteration');
function axes(line,label,yticks,xticks,X,Y,unit){
 for(const t of yticks){let y=Y(t);line([[69,y],[564,y]],'#b5cde02f',1);label(t.toLocaleString('en-US'),57,y+5,muted,'right',15)}
 for(const t of xticks){let x=X(t);label(String(t),x,261,muted,'center',15)}
 label(unit,319,293,chalk,'center',15);
}
const costs=scene('#costPlot',(ctx,line,dot,label)=>{
 const idx=+iteration.value,initial=ddpCosts[0],c=ddpCosts[idx];
 const X=i=>69+495*i/31,Y=v=>227-(v-1500)*.073;
 axes(line,label,[1500,2000,2500,3000,3500,4000],[0,5,10,15,20,25,31],X,Y,'Accepted updates');
 label('Flight cost',69,23,chalk,'left',16);
 const p=ddpCosts.map((v,i)=>[X(i),Y(v)]);
 line(p,'#94a6b795',2.5);if(idx)line(p.slice(0,idx+1),peach,3);
 p.forEach(([x,y],i)=>dot(x,y,2.9,i<=idx?peach:muted));
 const [x,y]=p[idx];line([[x,y],[x,229]],teal,1.2);dot(x,y,7,teal);dot(x,y,3,'#102328');
 label(c.toFixed(2),x+(idx>22?-12:13),y+(idx===0?11:-15),teal,idx>22?'right':'left',17);
 $('#stepCount').textContent=idx+' / 31';
 $('#score').textContent='Cost '+c.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
 $('#saving').textContent=idx===0?'Initial plan':((initial-c)*100/initial).toFixed(1)+'% lower';
 iteration.setAttribute('aria-valuetext',idx+' accepted updates, flight cost '+c.toFixed(2))
});
iteration.oninput=costs;
let comparison='mppi';
const ridge=scene('#profile',(ctx,line,dot,label)=>{
 const X=i=>69+(i-68)*49.5,Y=v=>231-(v-10)*4.15;
 const col=comparison==='mppi'?peach:'#ff927b';
 ctx.fillStyle='#eb756016';ctx.fillRect(69,Y(20),495,41.5);
 axes(line,label,[10,20,30,40,50,60],[68,70,72,74,76,78],X,Y,'Flight time (s)');
 label('Terrain clearance (m)',69,16,chalk,'left',16);
 ctx.setLineDash([6,5]);line([[69,Y(20)],[564,Y(20)]],'#ff9680',1.8);ctx.setLineDash([]);
 label('20 m limit',557,Y(20)+26,'#ffaf97','right',15);
 for(let key of ['mpc',comparison]){
  let trace=routes[key],series=trace.slice(680,781).map((p,i)=>[X(68+i*.1),Y(p[3])]);
  let k=minimum[key],x=X(k*.1),y=Y(trace[k][3]),color=key==='mpc'?teal:col;
  if(key==='mpc')ctx.setLineDash([7,5]);
  line(series,color,3);ctx.setLineDash([]);
  if(key===comparison){
   dot(x,y,6,color);dot(x,y,2.5,'#111d2a');
   line([[x,y-9],[x+10,82],[x+38,82]],color,1.45);
   label(trace[k][3].toFixed(2)+' m',x+47,87,color,'left',18)
  }
 }
 $('#mppiLow').textContent='MPPI '+routes[comparison][minimum[comparison]][3].toFixed(2)+' m';
 $('#mppiLow').style.color=col;
});
buttons('run',s=>{comparison=s;ridge()});
function switchPanel(key,a,b,repaint){
 buttons(key,v=>{
  
  const x=$('#'+a),y=$('#'+b);
  x.hidden=v!==a;y.hidden=v!==b;
  if(x.hidden)x.querySelector('video')?.pause();
  
  if(!y.hidden)repaint()
 })
}
// Share the same simulation samples and timestamps across the player and table.
function showFlightView(name){
 pause();
 all('[data-plan]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.plan===name)));
 for(const pane of ['replay','costs','compare'])$('#'+pane).hidden=pane!==name;
 if(name==='costs')costs();
 if(name==='replay')track()
}
all('[data-plan]').forEach(btn=>btn.onclick=()=>showFlightView(btn.dataset.plan));
const labels={full:'Full-flight DDP',mpc:'DDP-MPC',mppi:'Tuned MPPI',mppi_baseline:'Baseline MPPI'};
for(const [key,title] of Object.entries(labels)){
 const path=routes[key],at=landmarks[key],low=path[at.low][3],end=path[at.end];
 const miss=Math.hypot(end[0]-waypoint[0],end[1]-waypoint[1]);
 const row=document.createElement('tr');
 row.classList.toggle('below',low<20);
 row.innerHTML='<th scope="row"><button type="button" data-replay="'+key+'">'+title+'</button></th><td>'+low.toFixed(2)+' m</td><td>'+miss.toFixed(2)+' m</td>';
 const btn=row.querySelector('button');
 const val=row.querySelector('td');
 const gauge=document.createElement('span');
 gauge.className='gauge';gauge.setAttribute('aria-hidden','true');
 gauge.style.setProperty('--value',(low/30*100).toFixed(1)+'%');
 val.append(gauge);
 if(low<20)val.insertAdjacentHTML('beforeend','<span class="sr"> below the 20 meter limit</span>');
 btn.setAttribute('aria-label','Inspect '+title+' at minimum clearance, '+(at.low/10).toFixed(1)+' s');
 row.onclick=()=>{
  model.value=key;model.onchange();showFlightView('replay');
  untouched=false;
  play.focus({preventScroll:true});
  
 };
 $('#runs').append(row)
}

switchPanel('opt','clip','rays',drawOptics);
switchPanel('bench','setup','assembly',drawRig);
all('video').forEach(v=>v.addEventListener('play',()=>all('video').forEach(el=>{if(v!==el)el.pause()})));



;(()=>{
const cv=$('#airway'),ctx=cv.getContext('2d',{alpha:true});
const TAU=2*Math.PI,cos=Math.cos,sin=Math.sin,abs=Math.abs,clamp=(x,l=0,h=1)=>Math.min(h,Math.max(l,x)),mix=(a,b,t)=>a+(b-a)*t;
const ease=(a,b,x)=>{let k=clamp((x-a)/(b-a));return k*k*(3-2*k)};
// Span, longitudinal position and dihedral height in units of one semispan.
// Project the two wings, tail, pod and drive units with one rigid attitude.
function aircraft(cx,cy,span,heading,bank,pitch,spin,paintWake){
 if(span<1||!Number.isFinite(cx+cy+span))return;
 ctx.save();
 const scale=span/2,roll=sin(bank),r=cos(bank),ch=cos(heading),sh=sin(heading),cp=cos(pitch),sp=sin(pitch);
 const cam=camera,camS=sin(cam),camC=cos(cam),shapes=[];
 function project(p){
  const [x,z,y]=p;
  let a=x*r-y*roll,b=y*r+x*roll;
  const f=z*cp-b*sp,h=b*cp+z*sp;
  const d=f*ch-a*sh,depth=d*camC+h*camS,s=scale*4.7/(4.7-depth);
  return [(a*ch+f*sh)*s,(d*camS-h*camC)*s,depth];
 }
 function surface(points,paint,edge='',width=0.7,offset=0){
  const q=points.map(project);shapes.push([q.reduce((n,p)=>n+p[2],0)/q.length+offset,q,paint,edge,width])
 }
 function segment(a,b,edge,width=.8,offset=.002){surface([a,b],null,edge,width,offset)}
 const low=span<110;
 const tip=project([0,-.45,.021]);
 paintWake([cx+tip[0],cy+tip[1]]);
 ctx.translate(cx,cy);
 const top=low?'#fff8e9':'#f8f5ed',tail='#ecede9',shadow=low?'#f3eee7':'#a4b4c2',line=low?'#16243860':'#192e4560';
 for(const side of [-1,1]){
  const sections=[[0,.087,-.127,0],[.23,.092,-.119,.023],[.52,.082,-.105,.032],[.74,.066,-.081,.014],[.889,.049,-.059,.021],[.966,.029,-.042,.05],[1,.017,-.035,.081]];
  const section=([a,b,c,d],s)=>[a*side,mix(b,c,s),d+.009*sin(s*Math.PI)];
  const tint=side===1?'#fff8e7':'#d7e1ec';
  for(let i=0;i<sections.length-1;i++){
   const u=sections[i],v=sections[i+1];let tip=i===5;
   for(const [a,b,color] of (low?[[0,1,tip?'#ffba78':top]]:[[0,.18,tip?'#fb985a':'#fff3d7'],[.18,.7,tip?'#df7441':tint],[.7,1,tip?'#ae5332':(side<0?'#aebdcc':'#e2dfd6')]])){
    surface([section(u,a),section(v,a),section(v,b),section(u,b)],color,color,low?.4:.63)
   }
   segment(section(u,0),section(v,0),low?top:'#fff3d5',low?.48:1,.02);
   segment(section(u,1),section(v,1),line,low?.46:.82,-.03);
   if(!low&&i===2){segment(section(u,.71),section(v,.71),line,.72,.04);segment(section(u,.71),section(u,1),line,.62,.04);segment(section(v,.71),section(v,1),line,.62,.04)}
  }
  const fan=[[0,-.28,.012],[.154*side,-.375,.016],[.135*side,-.423,.02],[.068*side,-.444,.021],[0,-.45,.021]];
  surface(fan,tail,low?top:line,.7);
  if(!low)segment(fan[0],fan[2],'#64798c',.7,.1);
  if(!low){
   let x=side*.239;
   surface([[x,.003,.045],[x-.022,-.104,.046],[x,-.146,.06],[x+.022,-.104,.046]],'#788d9e','#385065',.6,.035);
   surface([[x,.003,.052],[x,-.144,.063],[x+.014,-.116,.056]],'#e2eef6','',0,.05);
   for(const dir of [1,-1])segment([x,-.151,.057],[x+dir*.078*cos(spin),-.151,.057+dir*.078*sin(spin)],'#172433c4',1.6,.045)
  }
 }
 surface([[-.017,.041,0],[-.012,-.31,.008],[.012,-.31,.008],[.017,.041,0]],shadow,line,.68,.015);
 const pod=[[.221,0,.003],[.177,.029,.014],[.12,.043,.026],[.072,.042,.034],[-.092,.025,.021],[-.23,0,.005]];
 for(let i=0;i<pod.length-1;i++){
   const [a,w,h]=pod[i],[b,v,j]=pod[i+1];
   for(const side of [1,-1])surface([[0,a,h],[side*w,a,0],[side*v,b,0],[0,b,j]],side===1?'#fff5e0':'#b6c9d6',low?top:'#e1e6e9',.42,.09)
 }
 if(span>48)surface([[0,.18,.018],[-.023,.129,.025],[-.019,.093,.031],[.018,.091,.034],[.023,.14,.021]],'#19344a','#adbec9',.48,.16);
 shapes.sort((a,b)=>a[0]-b[0]);
 for(const [,p,paint,edge,width] of shapes){
  ctx.beginPath();ctx.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)ctx.lineTo(p[i][0],p[i][1]);
  if(paint){ctx.closePath();ctx.fillStyle=paint;ctx.fill()}
  if(edge){ctx.lineWidth=width;ctx.strokeStyle=edge;ctx.lineJoin='round';ctx.stroke()}
 }
 ctx.restore()
}
const hero=$('.hero'),first=$('#morphing-wing'),pins=$('.cadstage'),plate=$('.focus-plane'),space=$('#ascent'),astro=$('#photography'),skyDeck=$('.night-stage'),skyImgs=all('.frames img'),skyTitle=$('.show-sky span');
const hotspots=all('[data-pin]'),parts=all('[data-part]'),photos=all('[data-night]'),motion=$('#motion'),majors=all('.project'),pref=matchMedia('(prefers-reduced-motion: reduce)');
let animate=!pref.matches,manual=false,part=0,night=0,autoPick=-1,autoNight=-1,frame=0,prev=0,t0=0;
let W,H,hh,introY,surfaceY,start,ascentLength,end,stops,left,margin,topY,plateTravel;
const keys=['acadia','andromeda','orion'], skyIndices=keys.map(k=>sky.findIndex(a=>a[0]===k));
function showPart(n){
 part=n;pins.dataset.on=n;
 $('#plane-view').textContent=n===2?'Front view':'Assembly';
 hotspots.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)));
 parts.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)))
}
function showNight(n){
 night=n;photos.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)));
 skyImgs.forEach((im,i)=>{im.style.opacity=i===0||i===n?'1':'0';im.setAttribute('aria-hidden',String(i!==n))});
 skyTitle.textContent=sky[skyIndices[n]][1]
}
parts.forEach((b,i)=>b.onclick=()=>showPart(i));
hotspots.forEach((b,i)=>b.onclick=()=>showPart(i));
photos.forEach((b,i)=>b.onclick=()=>showNight(i));
$('.show-sky').onclick=()=>openImage('sky',skyIndices[night]);showNight(0);
function measure(){
 W=document.documentElement.clientWidth;H=innerHeight;const dpi=Math.min(2,devicePixelRatio||1);
 if(cv.width!==Math.round(W*dpi)||cv.height!==Math.round(H*dpi)){cv.width=Math.round(W*dpi);cv.height=Math.round(H*dpi)}
 ctx.setTransform(cv.width/W,0,0,cv.height/H,0,0);
 hh=hero.offsetHeight;
 const rect=el=>el.getBoundingClientRect(),top=el=>rect(el).top+scrollY;
 left=rect($('#projects .project-index')).left;
 margin=Math.max(20,Math.min(left*.54,157));
 
 introY=top($('.intro'));topY=top(first);surfaceY=parseFloat(getComputedStyle(plate).top)||0;plateTravel=Math.max(0,first.offsetHeight-plate.offsetHeight);
 start=top(space);ascentLength=Math.max(1,space.offsetHeight-skyDeck.offsetHeight);end=top(astro);
 stops=majors.map((el,i)=>i===0?topY+plate.offsetHeight*.5:top(el)+el.offsetHeight*.5);
 drawSoon();
}
function applyMotion(on){
 animate=on;document.documentElement.classList.toggle('static',!on);
 motion.setAttribute('aria-pressed',String(on));motion.querySelector('span').textContent=on?'Motion on':'Motion off';
 motion.querySelector('path').setAttribute('d',on?'M4 2h3v14H4zM11 2h3v14h-3z':'M4 2L16 9L4 16Z');
 autoPick=-1;autoNight=-1;measure()
}
motion.onclick=()=>{manual=true;applyMotion(!animate)};
pref.addEventListener('change',()=>{if(!manual)applyMotion(!pref.matches)});
function drawSoon(){if(!frame)frame=requestAnimationFrame(tick)}
function tick(t){
 frame=0;
 if(animate&&!document.hidden&&scrollY<hh*.53&&!box.open){
  if(t-prev<15){drawSoon();return}
  t0+=Math.min(60,t-prev)*.001;prev=t;drawSoon()
 }
 draw(scrollY,t0)
}
function linePath(points,dash,c,width=1){
 ctx.save();ctx.beginPath();ctx.setLineDash(dash);ctx.strokeStyle=c;ctx.lineWidth=width;
 points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();ctx.restore()
}
// The longitudinal axis of the model is +z. Invert the projection of that
// axis to match the on-screen tangent, accounting for pitch and camera tilt.
const camera=.57;
function aim(dx,dy,pitch){
 const x=dx*sin(camera),len=Math.hypot(x,dy);
 if(len<1e-7)return Math.PI;
 return Math.atan2(x,dy)-Math.asin(clamp(dx*Math.tan(pitch)*cos(camera)/len,-1,1));
}
function poseAt(track,s,ds,pitch){
 const p=track(s),a=track(s-ds),b=track(s+ds);
 const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1;
 const ax=p[0]-a[0],ay=p[1]-a[1],bx=b[0]-p[0],by=b[1]-p[1];
 const turn=Math.atan2(ax*by-ay*bx,ax*bx+ay*by);
 return {x:p[0],y:p[1],tx:dx/len,ty:dy/len,heading:aim(dx,dy,pitch),pitch,turn};
}
// Ease out of the projected tail along the fuselage before joining the turn.
function wake(p,tail,track,s,step,n){
 const [x,y]=tail,reach=Math.max(2,Math.hypot(x-p.x,y-p.y)),points=[[x,y]];
 let len=0,last=[p.x,p.y];
 for(let i=1;i<=n;i++){
  const q=track(s-i*step);
  len+=Math.hypot(q[0]-last[0],q[1]-last[1]);last=q;
  if(len<reach+2)continue;
  const w=ease(reach,reach*2.3,len);
  points.push([mix(x-p.tx*(len-reach),q[0],w),mix(y-p.ty*(len-reach),q[1],w)]);
 }
 return points
}
function draw(y,t){
 if(!W||!H)return;
 if(animate){
  const progress=plateTravel>10?(y-topY+surfaceY)/plateTravel:(y-topY+H*.53)/Math.max(1,first.offsetHeight);
  const cut=plateTravel>10?[.28,.7]:[.44,.57];
  const n=progress<cut[0]?0:progress<cut[1]?1:2;
  if(n!==autoPick){autoPick=n;showPart(n)}
  const ns=(y-start)/ascentLength,f=ns<.44?0:ns<.79?1:2;
  if(f!==autoNight){autoNight=f;showNight(f)}
 }
 ctx.clearRect(0,0,W,H);
 if(y>=end||y< -hh)return;
 const mobile=W<=700,small=W<=490,h=clamp(y/hh);
 // Parameter increases in the direction of travel. The last turn climbs
 // out of the thermal through the top of the landscape.
 if(y<hh&&(!animate||h<.62)){
  const phase=animate?h*3.84:0,theta=-1.015,cx=W*(mobile?.589:.767),cy=hh*(mobile?.273:.345);
  const rx=(mobile?.242:.144)*W,ry=(mobile?.042:.072)*hh;
  const loop=s=>{
   const radius=1-.34*clamp(-s/16),a=theta+s;
   return [cx+rx*radius*sin(a),cy-(mobile?.019:.031)*hh*s+ry*(cos(theta)-radius*cos(a))-.09*hh*Math.max(0,s)**2-(animate?0:y)];
  };
  const p=poseAt(loop,phase,.014,.082+.11*ease(0,1.65,phase));
  const span=Math.min(mobile?W*.6:W*.28,hh*(mobile?.4:.49))*(1-.68*ease(.13,.54,animate?h:0));
  const bank=clamp(p.turn*3.8,-.29,.29)+.035*sin(t*.93);
  ctx.save();ctx.beginPath();ctx.rect(0,0,W,hh-y);ctx.clip();
  ctx.globalAlpha=animate?1-ease(.4,.6,h):1;
  aircraft(p.x,p.y,span,p.heading,bank,p.pitch,t*5,tail=>{
    const trail=wake(p,tail,loop,phase,.045,337);
    const fadeEnd=mobile?Math.min(p.y+hh*.395,introY-y-8):p.y+hh*.53;
    const g=ctx.createLinearGradient(0,p.y,0,Math.max(p.y+1,fadeEnd));
    g.addColorStop(0,'#fff6dfe8');g.addColorStop(.5,'#ffdfb9cc');g.addColorStop(1,'#ffc39200');
    // A small drift follows the wake back toward the point of departure.
    ctx.lineDashOffset=animate?-t*5:0;
    linePath(trail,[5,6],g,1.45);
    ctx.lineDashOffset=0;
  });
  ctx.restore();
 }
 if(!animate||h<.435)return;
 const liftAt=s=>ease(-.54,.028,(s-start)/H);
 const exitLength=Math.min(.85*H,.45*ascentLength);
 const burn=s=>clamp((s-start+.045*H)/exitLength);
 const lift=liftAt(y),a=burn(y)**2;
 const visible=ease(.435,.68,h)*(1-ease(.74,1,a));
 if(visible<=0)return;
 const railX=Math.min(margin,small?left*.48:margin),px=small?Math.max(2,left*.12):Math.min(48,left*.253);
 const period=Math.max(360,H*.82);
 const corridor=s=>railX+px*sin(TAU*(s-topY)/period+.26);
 const steady=H*.465,railY=steady+H*.31*(1-ease(.44,.9,h));
 // Camera follows the climb. Earlier points move below the drone and
 // upcoming project stops enter from the top as the reader scrolls down.
 function track(s){
  const k=liftAt(s),power=burn(s)**2;
  const x=mix(corridor(s),W*(.455+.116*power+.03*ease(-.18,.52,(s-start)/H)),k);
  return [x,railY+(y-s)-H*(.025*k+.555*power)];
 }
 const p=poseAt(track,y,Math.min(6,H*.006),.25+.1*lift+.14*a);
 const size=mix(small?left*.75:clamp(left*.41,28,79),Math.min(W*.4,420,H*.39),lift)*(1-.94*a);
 const bank=clamp(p.turn*11,-.42,.42);
 ctx.save();ctx.globalAlpha=visible;
 if(lift<.998){
  ctx.save();ctx.globalAlpha*=1-lift;
  const pts=[];
  for(let i=-30;i<railY;i+=6)pts.push([corridor(y+railY-i),i]);
  pts.push([corridor(y),railY]);
  const cr=ctx.createLinearGradient(0,0,0,railY);
  cr.addColorStop(0,'#ffce9f00');cr.addColorStop(.72,'#ffce9f50');cr.addColorStop(1,'#ffcd9f55');
  linePath(pts,[1.6,5.6],cr,small?.83:1.1);
  for(let k=0;k<stops.length;k++){
   const s=stops[k]-steady,yy=railY+y-s;
   if(yy<-20||yy>H+20)continue;
   const x=corridor(s),active=1-ease(.06,.37,abs(yy-railY)/H);
   ctx.beginPath();ctx.arc(x,yy,(small?2.5:4)+active,0,TAU);ctx.fillStyle='#ffcc9f';ctx.fill();
   ctx.beginPath();ctx.arc(x,yy,(small?5:9)+active*2,0,TAU);ctx.strokeStyle='#ffcc9f9c';ctx.lineWidth=1;ctx.stroke()
  }
  ctx.restore()
 }
 if(a>.005){
  ctx.save();ctx.globalAlpha*=Math.sin(a*Math.PI)*.76;
  ctx.beginPath();
  for(let i=0;i<152;i++){
   const dx=sin(i*857.41)*.56, f=(cos(i*20.17)+2.4+a*.95)%1;
   const x=W*(.5+dx),sy=f*H,len=H*(.004+.094*a)*(.6+.4*sin(i*23));
   ctx.moveTo(x,sy);ctx.lineTo(x+dx*H*a*.044,sy+len)
  }
  ctx.strokeStyle='#d6e3ffaf';ctx.lineWidth=1.03;ctx.stroke();ctx.restore()
 }
 aircraft(p.x,p.y,size,p.heading,bank,p.pitch,y*.009,tail=>{
   const points=wake(p,tail,track,y,4,Math.ceil(H*.78/4));
   const grad=ctx.createLinearGradient(0,p.y,0,p.y+H*.565);
   grad.addColorStop(0,'#ffe4bec9');grad.addColorStop(1,'#ffddb700');
   linePath(points,lift<.28?[2.5,5]:[6,8],grad,small?.95:1.25)
 });
 ctx.restore();
}

new ResizeObserver(measure).observe(document.querySelector('main'));
addEventListener('resize',measure,{passive:true});addEventListener('scroll',drawSoon,{passive:true});addEventListener('pageshow',measure);
document.addEventListener('visibilitychange',drawSoon);box.addEventListener('close',drawSoon);
applyMotion(animate);


})();

// Navigation stays available after the project index scrolls away.
(()=>{
const nav=$('#navigator'),meter=$('.route-meter'),list=$('#section-list'),number=$('#section-number'),back=$('#prior'),forward=$('#following'),introLink=$('.airlink'),index=$('.project-index');
const sections=Array.from(list.options,option=>({title:option.textContent,id:option.value,section:document.getElementById(option.value)}));
let old=-1,showing=false,frame=0,position=[],reveal=0,limit=0,check=true;
const top=el=>el.getBoundingClientRect().top+window.scrollY;
function layout(){
 const section=$('#projects'),plane=$('.focus-plane');
 const room=innerHeight-(innerWidth<=830?50:56);
 // A sticky drawing should never trap a control below the screen.
 const compact=section.classList.contains('compact');
 if(compact)section.classList.remove('compact');
 if(!document.documentElement.classList.contains('static')&&getComputedStyle(plane).position==='sticky'&&plane.offsetHeight>room+8)section.classList.add('compact');
 position=sections.map(o=>top(o.section));
 limit=Math.max(1,document.documentElement.scrollHeight-innerHeight);
 reveal=top(index)+Math.min(5,index.offsetHeight/4);
 check=false;
}
function link(a,to,action){
 a.href='#'+to.id;
 a.title=to.title;
 a.setAttribute('aria-label',action+' '+to.title)
}
function update(){
 frame=0;if(check)layout();
 const y=window.scrollY;
 introLink.classList.toggle('subdued',y>14&&!document.documentElement.classList.contains('static'));
 const visible=y>reveal;
 if(visible!==showing){
  showing=visible;nav.classList.toggle('show',visible);nav.inert=!visible;
 }
 if(!visible)return;
 meter.style.setProperty('--progress',Math.min(1,Math.max(0,(y-reveal)/Math.max(1,limit-reveal))));
 let i=0;
 while(i+1<position.length&&position[i+1]<=y+innerHeight*.42)i++;
 if(y>=limit-3)i=sections.length-1;
 if(i===sections.length-2 && (position[i]-limit)<70 && y>=limit-8)i=sections.length-1;
 if(i===old)return;
 old=i;
 list.selectedIndex=i;
 number.textContent=i<6?'0'+(1+i)+' / 06':'';
 const home={id:'top',title:'Back to top'};
 const prevIndex=i===sections.length-1&&position[i-1]-limit<70?i-2:i-1;
 link(back,i===0?{id:'projects',title:'Project index'}:sections[prevIndex],'Previous,');
 link(forward,i+1===sections.length?home:sections[i+1],'Next,');
 forward.classList.toggle('return',i===sections.length-1);
}
function request(){if(!frame)frame=requestAnimationFrame(update)}
function measureNav(){check=true;request()}
list.onchange=()=>{const item=sections[list.selectedIndex];if(item){location.hash=item.id;item.section.scrollIntoView({block:'start'});old=-1}};
new ResizeObserver(measureNav).observe(document.querySelector('main'));
new ResizeObserver(measureNav).observe($('.focus-plane'));
addEventListener('scroll',request,{passive:true});
addEventListener('resize',measureNav,{passive:true});
addEventListener('pageshow',measureNav);
measureNav();
})();

// Use the original clip and let the viewer jump straight to the plume.
const video=$('#clip video');
$('#cue').onclick=async()=>{
 try{
  video.currentTime=10;
  await video.play();
 }catch(e){if(e.name!=='AbortError')video.focus()}
};
const copier=$('#copyEmail'),mail=$('.email');
let copiedTimer;
copier.onclick=async()=>{
 let ok=false;
 try{
  await navigator.clipboard.writeText(mail.textContent.trim());ok=true
 }catch{
  const selection=getSelection(),range=document.createRange();
  range.selectNodeContents(mail);selection.removeAllRanges();selection.addRange(range);
  try{ok=document.execCommand('copy')}catch{}
  if(ok)selection.removeAllRanges()
 }
 const status=ok?'Email copied':'Address selected';
 copier.classList.toggle('copied',ok);
 copier.querySelector('span').textContent=status;$('#copyResult').textContent=status;
 clearTimeout(copiedTimer);
 copiedTimer=setTimeout(()=>{copier.classList.remove('copied');copier.querySelector('span').textContent='Copy email';$('#copyResult').textContent=''},2400)
};

