const icons = [
'M14 22V13h3l.5-4H14V7q0-2 2-2h2V2h-3q-5 0-5 5v2H7v4h3v9Z',
'M8 2H16Q22 2 22 8V16Q22 22 16 22H8Q2 22 2 16V8Q2 2 8 2ZM8 4Q4 4 4 8V16Q4 20 8 20H16Q20 20 20 16V8Q20 4 16 4ZM12 7a5 5 0 1 0 .01 0M12 9a3 3 0 1 0 .01 0M17.5 5.5a1.2 1.2 0 1 0 .01 0',
'M13 2h3.6q.6 5 5.4 5.5V11q-3 0-5.4-2v7a6.6 6.6 0 1 1-7-7v3.7a3 3 0 1 0 3.4 3Z',
'M1 20V5Q1 2 4 4L12 10L20 4Q23 2 23 5V20H19V10L12 15L5 10V20Z'
];

for(const row of document.querySelectorAll('.social')){
 for(const [name,url,i] of [['TikTok','https://www.tiktok.com/@najibbsh',2],['Instagram','https://www.instagram.com/agusssze?lqvp=MTBqcWV5cHc2NTA3Mw==',1]]){
 const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener noreferrer';
 a.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="'+icons[i]+'"/></svg>'+name;
 row.append(a);
 }
}
const language=document.querySelector('#language');
language.onclick=()=>{
  const id=document.documentElement.lang==='en';
  document.documentElement.lang=id?'id':'en';
  language.textContent=id?'EN':'ID';
  language.setAttribute('aria-label',id?'English':'Bahasa Indonesia');
  document.querySelectorAll('[data-id]').forEach(el=>{
    el.dataset.en ||= el.textContent;
    el.textContent=id?el.dataset.id:el.dataset.en;
  });
};
const reduce=matchMedia('(prefers-reduced-motion:reduce)');
const sand=document.querySelector('#sand'),brush=sand.getContext('2d');
let homeVisible=false,sandFrame,prev=0,time=0;
// Project the original dune crests into the visible part of the cover image.
const tau=2*Math.PI, sin=Math.sin, wrap=n=>n-Math.floor(n);
const ridge=[[0,.838],[.15,.806],[.29,.784],[.43,.78],[.56,.758],[.7,.723],[.82,.698],[1,.744]];
const haze=document.createElement('canvas');haze.width=256;haze.height=56;
const fog=haze.getContext('2d');
fog.scale(128,28);
const fade=fog.createRadialGradient(1,1,0,1,1,1);
fade.addColorStop(0,'#ffefccaa');fade.addColorStop(.46,'#ffdfa566');fade.addColorStop(1,'#ffe4ac00');
fog.fillStyle=fade;fog.fillRect(0,0,2,2);
const grains=Array.from({length:570},()=>[Math.random(),Math.random(),Math.random(),Math.random()]);
const camel=new Path2D('M-40 -42 Q-44 -55 -33 -60 C-17 -63 -15 -85 -2 -81 C10 -80 10 -63 23 -62 Q34 -62 37 -51 C49 -49 43 -82 55 -87 L54 -94 L60 -89 L65 -90 Q71 -91 74 -84 L82 -80 Q84 -74 78 -74 L65 -76 C54 -68 64 -32 36 -33 Q30 -25 20 -31 C5 -29 -4 -24 -24 -34 Q-36 -28 -40 -42Z');
const robe=new Path2D('M-8 -66 Q-1 -71 7 -66 L10 -51 L6 -45 L12 -14 L1 -12 L-4 -14 L-17 -12 L-9 -43 L-12 -57Z');
const scarf=new Path2D('M-8 -69 L-7 -77 Q-5 -85 4 -82 L9 -77 L8 -73 L10 -71 L7 -68 L4 -67 L5 -63 L-6 -64 L-16 -56Z');
let w,h,fullH,fullW,left,base,unit;
function size(){
 const ratio=Math.min(devicePixelRatio,2,1920/sand.clientWidth);
 w=sand.width=Math.round(sand.clientWidth*ratio);
 h=sand.height=Math.round(sand.clientHeight*ratio);
 const sceneH=sand.parentElement.clientHeight*ratio;
 fullH=Math.max(sceneH,w*941/1672);fullW=fullH*1672/941;
 left=(w-fullW)*(matchMedia('(max-aspect-ratio:1/1)').matches?.86:.69);
 base=h-(sceneH+fullH)/2;
 unit=Math.max(19*ratio,Math.min(53*ratio,sceneH*.059))/90;
 paint();
}
function crest(x){
 const u=Math.max(0,Math.min(1,(x-left)/fullW));
 let i=1;while(i<ridge.length-1 && u>ridge[i][0])i++;
 const [x1,y1]=ridge[i-1],[x2,y2]=ridge[i];
 return base+fullH*(y1+(y2-y1)*(u-x1)/(x2-x1));
}
function track(x){
 return h*(.69-.075*x/w+.016*sin(x/w*7));
}
function line(width,...points){
 brush.lineWidth=width;brush.beginPath();brush.moveTo(points[0],points[1]);
 for(let i=2;i<points.length;i+=2)brush.lineTo(points[i],points[i+1]);
 brush.stroke();
}
// During stance the foot travels backwards at the same speed as the body advances.
function leg(x,phase,human,hind,bob,dy){
 const a=wrap(phase),swing=Math.max(0,(a-.6)/.4);
 const stride=human?34:54;
 const dx=stride*(a<.6?.3-a:-.3+.6*swing*swing*(3-2*swing));
 const lift=sin(Math.PI*swing)*(human?6:9);
 const knee=x+dx*.48+(hind?-1:1)*(3+lift*.75);
 const foot=x+dx;
 const y=dy-lift-bob;
 line(human?5:7,x,-41,knee,-23-lift*.48);
 line(human?4:3.4,knee,-23-lift*.48,foot-1,y-6,foot,y-2);
 line(3.5,foot-1,y-1,foot+4,y-1);
}
function caravan(){
 const c=brush,dist=time*34;
 const x=wrap(.44+dist/(w/unit+330))*(w+330*unit)-170*unit;
 const lead=x+142*unit;
 const step=dist/54,walk=dist/34;
 const bob=1.7*sin(2*tau*step),rise=1.5*sin(2*tau*walk);
 const y=track(x),ly=track(lead);
 const ink='#57381f';
 c.save();c.lineCap='round';c.lineJoin='round';
 for(const [xx,yy,span] of [[x,y,62],[lead,ly,26]]){
  c.save();c.translate(xx,yy);c.scale(unit,unit);
  c.fillStyle='#65391255';c.beginPath();c.ellipse(13,1,span,3.7,.03,0,tau);c.fill();c.restore();
 }
 c.globalAlpha=.92;
 c.save();c.translate(x,y);c.scale(unit,unit);
 c.strokeStyle=ink;c.lineWidth=1.35;c.beginPath();c.moveTo(76,-76+bob);
 c.quadraticCurveTo(95,-40+sin(walk*tau)*2,123,(ly-y)/unit-51+rise);c.stroke();
 c.translate(0,bob);
 for(let i=0;i<4;i++){
  const hind=i%2===0,px=hind?-32:28;
  c.strokeStyle=i<2?'#795034':ink;
  leg(px+(i<2?-2:2),step+(i<2?.5:0)+(hind?0:.16),false,hind,bob,(track(x+px*unit)-y)/unit);
 }
 c.fillStyle=ink;c.fill(camel);
 c.strokeStyle=ink;line(2.6,-35,-56,-44,-49,-48+sin(step*tau)*3,-29);
 line(4,-48+sin(step*tau)*3,-29,-50+sin(step*tau)*3,-24);
 c.strokeStyle='#b4783e';line(2,70,-86,68,-77);
 c.restore();
 c.translate(lead,ly);c.scale(unit,unit);c.translate(0,rise);
 c.strokeStyle=ink;c.fillStyle=ink;
 leg(0,walk,true,false,rise,0);leg(0,walk+.5,true,false,rise,0);
 c.fill(robe);c.fill(scarf);
 line(5,-6,-60,-13,-49,-19,-51);
 line(4,5,-60,10,-47,17+sin(tau*walk)*7,-42);
 line(2.5,-6,-75,-17,-71,-25,-73+sin(walk*tau)*2);
 c.restore();
}
function drift(front){
 const c=brush;
 for(let i=0;i<18;i++){
  const u=wrap(.618*i+time*(.043+.008*(i%5)));
  const x=w*(u*1.68-.34),spread=front?.22:.13;
  const gust=.5+.5*sin(time*1.5+i*9);
  const y=crest(x)+h*(front?.16:-.02)+h*.035*sin(i+time*1.8)-gust*h*.04;
  c.globalAlpha=(front?.13:.23)+gust*.27;
  c.drawImage(haze,x-.34*w,y-spread*h/2,w*.68,spread*h);
 }
}
function paint(){
 const c=brush;c.clearRect(0,0,w,h);drift(false);c.globalAlpha=1;caravan();drift(true);
 c.fillStyle='#fff0c8';
 for(let i=0;i<(w<900?320:570);i++){
  const [a,b,d,e]=grains[i],u=wrap(a+time*(.06+.17*d)+.014*sin(time*2+e*8));
  const x=u*w,y=crest(x)+h*(b*b*.45-.09+.046*sin(time*2+e*12+u*10));
  c.globalAlpha=(.15+e*.58)*sin(u*Math.PI);
  c.fillRect(x,y,1+d*w*.0018,.6+d*.95);
 }
 c.globalAlpha=1;
}
function wind(t){
 sandFrame=requestAnimationFrame(wind);
 if(t-prev<30)return;
 time+=Math.min(t-prev,60)/1000;prev=t;paint();
}
function sync(){
 cancelAnimationFrame(sandFrame);
 if(homeVisible&&!reduce.matches&&!document.hidden)sandFrame=requestAnimationFrame(wind);
}
size();new ResizeObserver(size).observe(sand);
document.addEventListener('visibilitychange',sync);reduce.addEventListener('change',sync);
new IntersectionObserver(([e])=>{homeVisible=e.isIntersecting;sync()}).observe(sand);
new IntersectionObserver(([e])=>{if(e.isIntersecting)e.target.classList.add('written')}).observe(document.querySelector('.signature'));

const parts=[
 [23.4,64,'PJR','Exhaust','Knalpot','A brushed metal silencer with a short, angled outlet.','Tabung knalpot berwarna perak dengan ujung pendek yang sedikit menanjak.'],
 [29,49,'Honda Tiger','Rear shocks','Sok belakang','Original Honda Tiger shocks with black springs.','Sok belakang bawaan Honda Tiger dengan per berwarna hitam.'],
 [12,76,'TK Racing','Rims','Pelek','Original black TK Racing rims with wire spokes.','Pelek TK Racing orisinal berwarna hitam dengan jari-jari logam.'],
 [81,63,'Brembo','Front brake','Rem depan','An original Brembo front brake paired with a disc.','Rem depan Brembo orisinal dengan sistem cakram.'],
 [93,73,'Michelin','Tires','Ban','A brand to consider for a future tire change. Check rim size before choosing a model.','Pilihan merek untuk penggantian ban berikutnya. Sesuaikan ukurannya dengan pelek.'],
 [68,19,'Domino','Grips','Grip setang','A grip option for a future build. Check the handlebar and throttle tube dimensions.','Pilihan grip untuk pengembangan berikutnya. Sesuaikan dengan ukuran setang dan selongsong gas.']
];
const project=document.querySelector('#project'),plate=project.querySelector('.plate');
const pick=s=>project.querySelector(s);
let selected=0,settle;
function tilt(x,y){
 plate.style.setProperty('--rx',(50-y)*.085+'deg');
 plate.style.setProperty('--ry',(x-50)*.092+'deg');
}
function showPart(i,motion=true){
 selected=i;
 const id=document.documentElement.lang==='id',part=parts[i];
 const title=p=>p[id?4:3];
 pick("#ask").href="https://wa.me/6287895217012?text="+encodeURIComponent(id?"Halo Agus, saya ingin bertanya tentang "+title(part).toLowerCase()+" "+part[2]+". Apakah tersedia?":"Hi Agus, is the "+part[2]+" "+title(part).toLowerCase()+" available?");
 const lens=pick(".lens");lens.style.backgroundPosition=Math.min(100,Math.max(0,(part[0]*6-50)/5))+"% "+Math.min(100,Math.max(0,(part[1]*4-50)/3))+"%";
 pick('.kind').textContent='0'+(i+1)+' / 06   ·   '+(i<4?(id?'Terpasang':'Installed'):(id?'Rekomendasi':'Suggested upgrade'));
 pick('h3').textContent=title(part);
 pick('.brand').textContent=part[2];
 pick('.info p').textContent=part[id?6:5];
 project.querySelectorAll('[data-part]').forEach(el=>{
  const n=Number(el.dataset.part);
  el.setAttribute('aria-pressed',String(i===n));
  el.setAttribute('aria-label',title(parts[n])+' · '+parts[n][2]);
  if(el.classList.contains('choice'))el.textContent=title(parts[n]);
 });
 if(motion&&!reduce.matches){
  clearTimeout(settle);tilt(part[0],part[1]);
  settle=setTimeout(()=>tilt(50,50),850);
  pick('.info').animate([{opacity:.45,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:220});
 }
}
parts.forEach(([x,y],i)=>{
 for(const type of ['pin','choice']){
  const button=document.createElement('button');
  button.className=type;button.dataset.part=i;
  if(type==='pin'){button.style.left=x+'%';button.style.top=y+'%'}
  button.onclick=()=>showPart(i);
  pick(type==='pin'?'.pins':'.choices').append(button);
 }
});
plate.parentElement.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse'||reduce.matches)return;
 const r=plate.parentElement.getBoundingClientRect();
 tilt((e.clientX-r.left)*100/r.width,(e.clientY-r.top)*100/r.height);
});
plate.parentElement.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')tilt(50,50)});
language.addEventListener('click',()=>showPart(selected,false));
showPart(0,false);
const bikePhoto=plate.querySelector("img");
function fillLens(){pick(".lens").style.backgroundImage="url(megapro.webp)"}
if(bikePhoto.complete)fillLens();else bikePhoto.addEventListener("load",fillLens,{once:true});
const loader=new IntersectionObserver(([entry])=>{
 if(!entry.isIntersecting)return;
 loader.disconnect();
 const fallback=()=>{pick('#view3').hidden=true;pick('#view3').style.display='none';};
 function loadScript(src,done){
 const script=document.createElement('script');script.src=src;script.onload=done;script.onerror=fallback;
 document.head.append(script)
 }
 if(document.createElement('canvas').getContext('webgl2')||document.createElement('canvas').getContext('webgl')){
 loadScript('three.min.js',()=>loadScript('viewer.js?v=focus-2',()=>{if(!pick('.model'))fallback()}))
 }else fallback()
},{rootMargin:'600px'});
loader.observe(project);
const markers=pick('#markers');
markers.onclick=()=>{
 const clean=plate.parentElement.classList.toggle('clean');
 markers.setAttribute('aria-pressed',String(!clean));
};

// Keep part zoom available even when WebGL is unavailable.
(()=>{
 const host=plate.parentElement,pins=[...pick('.pins').children],touches=new Map();
 const limit=(x,min,max)=>Math.min(max,Math.max(min,x));
 const isPhoto=()=>!host.classList.contains('model');
 const hint=pick('#view-hint'),modelNote=hint.nextElementSibling;
 function modeCopy(){
  const photo=isPhoto();
  hint.dataset.en=photo?'Pinch to zoom. Tap a pin to focus.':'Drag to rotate, pinch to zoom. Tap a pin to focus.';
  hint.dataset.id=photo?'Cubit untuk zoom. Ketuk titik untuk fokus.':'Geser untuk memutar, cubit untuk zoom. Ketuk titik untuk fokus.';
  hint.textContent=hint.dataset[document.documentElement.lang==='id'?'id':'en'];
  modelNote.hidden=photo;
 }
 let z=1,x=50,y=50,pinch=null,frame=0;
 function paint(animate=false){
  if(!isPhoto())return;
  host.classList.toggle('photo-focus',z>1.001);
  host.classList.toggle('photo-ease',animate&&!reduce.matches);
  host.classList.toggle('photo-drag',!animate&&touches.size>0);
  const offset=c=>limit(50-c*z,100*(1-z),0),tx=offset(x),ty=offset(y);
  plate.style.setProperty('--photoZoom',z);
  plate.style.setProperty('--photoX',tx+'%');plate.style.setProperty('--photoY',ty+'%');
  pins.forEach((pin,i)=>{
   const [px,py]=parts[i],u=px*z+tx,v=py*z+ty;
   pin.hidden=u<4||u>96||v<6||v>94;
   pin.style.left=u+'%';pin.style.top=v+'%';
  });
  pick('#zoom-in').disabled=z>=2.9;pick('#zoom-out').disabled=z<=1;
  pick('#degree').hidden=false;pick('#degree').textContent=Math.round(z*100)+'%';
 }
 function reset(){z=1;x=y=50;paint(true)}
 const dist=()=>{const [a,b]=touches.values();return Math.hypot(a.x-b.x,a.y-b.y)};
 new MutationObserver(()=>{modeCopy();if(isPhoto())reset();else{pinch=null;touches.clear()}})
  .observe(pick('#view2'),{attributes:true,attributeFilter:['aria-pressed']});
 project.addEventListener('click',e=>{
  if(!isPhoto())return;
  const pin=e.target.closest('[data-part]');
  if(pin){const item=parts[Number(pin.dataset.part)];if(!item)return;[x,y]=item;z=2.15;paint(true)}
  else if(e.target.closest('#reset'))reset();
  else if(e.target.closest('#zoom-in,#zoom-out')){
   z=limit(z*(e.target.closest('#zoom-in')?1.23:1/1.23),1,2.9);
   if(z===1)x=y=50;
   paint(true);
  }
 });
 plate.addEventListener('pointerdown',e=>{
  if(!isPhoto()||e.pointerType!=='touch'||touches.size>=2)return;
  plate.setPointerCapture(e.pointerId);
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(touches.size===2)pinch={distance:Math.max(12,dist()),zoom:z};
 });
 plate.addEventListener('pointermove',e=>{
  const p=touches.get(e.pointerId);if(!p||!isPhoto())return;
  p.x=e.clientX;p.y=e.clientY;
  if(pinch&&touches.size===2){
   z=limit(pinch.zoom*dist()/pinch.distance,1,2.9);
   if(!frame)frame=requestAnimationFrame(()=>{frame=0;paint()});
  }
 });
 for(const type of ['pointerup','pointercancel','lostpointercapture'])plate.addEventListener(type,e=>{
  touches.delete(e.pointerId);pinch=null;if(!touches.size)host.classList.remove('photo-drag');
 });
 modeCopy();paint();
})();
