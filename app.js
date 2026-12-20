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
const rev=document.querySelector('#rev'),rpm=document.querySelector('#rpm');
const ctx=document.querySelector('#wheels').getContext('2d');
const front=new Path2D('M510 1020L508 932L533 888L551 852L572 836L586 891L558 927L558 1003L612 1007L638 1028L693 1010V1160H607Z M609 825L693 814V928L668 919L631 924Z');
const rear=new Path2D('M27 812L27 694L88 689L57 764L53 795Z M73 881L103 907L137 914L102 916L74 906Z M121 805L149 721L176 755L183 843Z');
const rim=document.createElement('canvas');
rim.width=rim.height=420;
const c=rim.getContext('2d');
c.translate(210,210);c.scale(2,2);
for(const [radius,width,dash,color] of [[98,8,[],'#c55bff55'],[98,2.6,[31,38,6,83,2,13,15,19],'#fff0ff'],[102,2,[80,244],'#c284ff'],[69,47,[1.5,10.543],'#eeeaffba']]){
 c.beginPath();c.arc(0,0,radius,0,Math.PI*2);c.strokeStyle=color;c.lineWidth=width;c.setLineDash(dash);c.stroke();
}
function spin(mask,x,y,tilt,rx,ry){
 ctx.save();ctx.translate(-24,-500);ctx.clip(mask);ctx.translate(x,y);
 ctx.rotate(tilt);ctx.scale(rx,ry);ctx.rotate(angle*Math.PI/180);
 ctx.drawImage(rim,-105,-105,210,210);ctx.restore();
}
function draw(){
 ctx.clearRect(0,0,669,724);
 spin(front,665,977,-.314,1.29,1.57);
 spin(rear,111,801,-.157,.71,1.06);
}
const reduce=matchMedia('(prefers-reduced-motion:reduce)');
let frame,angle=0,last=0,start=-5000;
function tick(t){
 const x=Math.max(0,t-start);
 const power=Math.min(1,x/360)*Math.max(0,1-Math.max(0,x-600)/1400)**2;
 const speed=1200+Math.round(power*7000/100)*100;
 angle=(angle+Math.min(50,t-last)*(.049+power*.4))%360;
 last=t;
 draw();
 const label=speed.toLocaleString('en-US');
 if(rpm.textContent!==label){
  rpm.textContent=label;
  rev.style.setProperty('--level',speed/8600);
 }
 frame=requestAnimationFrame(tick);
}
function run(){
 cancelAnimationFrame(frame);
 if(!document.hidden&&garageVisible&&!paused&&!reduce.matches)frame=requestAnimationFrame(tick);
}
rev.onclick=()=>{
 if(reduce.matches||paused){rpm.textContent='8,200';setTimeout(()=>rpm.textContent='1,200',650);return}
 start=performance.now();
};
const sand=document.querySelector('#sand'),brush=sand.getContext('2d'),motion=document.querySelector('#motion');
let paused=false,garageVisible=false,homeVisible=false,sandFrame,prev=0,time=0;
const grains=Array.from({length:360},()=>[Math.random(),Math.random(),Math.random(),Math.random()]);
const haze=document.createElement('canvas');haze.width=256;haze.height=48;
const fog=haze.getContext('2d');fog.scale(128,24);
const fade=fog.createRadialGradient(1,1,0,1,1,1);fade.addColorStop(0,'rgba(255,235,190,.42)');fade.addColorStop(1,'rgba(255,228,174,0)');fog.fillStyle=fade;fog.fillRect(0,0,2,2);
function size(){sand.width=Math.min(1600,Math.round(sand.clientWidth*Math.min(2,devicePixelRatio)));sand.height=Math.round(sand.width*sand.clientHeight/sand.clientWidth)}
size();new ResizeObserver(size).observe(sand);
function wind(t){
 sandFrame=requestAnimationFrame(wind);
 if(t-prev<30)return;
 time+=Math.min(60,t-prev)/1000;prev=t;
 const w=sand.width,h=sand.height;
 brush.clearRect(0,0,w,h);
 for(let i=0;i<24;i++){
  const x=((i*.371+time*(.05+.009*(i%4)))%1)*1.7-.35;
  const y=.62-.26*x+.06*Math.sin(i*7+time*1.2)+.16*(i%3-1);
  brush.globalAlpha=.32+.22*Math.sin(i+time);
  brush.drawImage(haze,w*(x-.32),h*(y-.09),w*.64,h*.18);
 }
 brush.fillStyle='#fff1c8';
 for(const [a,b,c,d] of grains){
  const x=(a+time*(.075+c*.15))%1;
  const y=.55-.21*x+.47*(b-.34)+.045*Math.sin(time*3+d*30+x*8);
  brush.globalAlpha=(.28+.62*d)*Math.sin(x*Math.PI);
  brush.fillRect(x*w,y*h,1+c*3,.7+d*1.35);
 }
}
function sync(){
 run();cancelAnimationFrame(sandFrame);
 if(homeVisible&&!paused&&!reduce.matches&&!document.hidden)sandFrame=requestAnimationFrame(wind);
 motion.hidden=reduce.matches;
 motion.style.display=reduce.matches?'none':'inline-flex';
 motion.firstElementChild.textContent=paused?'▷':'Ⅱ';
 motion.setAttribute('aria-label',language.textContent==='EN'?(paused?'Putar animasi':'Jeda animasi'):(paused?'Play animation':'Pause animation'));
}
motion.onclick=()=>{paused=!paused;sync()};
language.addEventListener('click',sync);
document.addEventListener('visibilitychange',sync);
reduce.addEventListener('change',sync);
new IntersectionObserver(([e])=>{garageVisible=e.isIntersecting;sync()}).observe(document.querySelector('#garage'));
new IntersectionObserver(([e])=>{homeVisible=e.isIntersecting;sync()}).observe(sand);
new IntersectionObserver(([e])=>{if(e.isIntersecting)e.target.classList.add('written')}).observe(document.querySelector('.signature'));
