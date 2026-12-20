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
 cancelAnimationFrame(sandFrame);
 if(homeVisible&&!reduce.matches&&!document.hidden)sandFrame=requestAnimationFrame(wind);
}
document.addEventListener('visibilitychange',sync);
reduce.addEventListener('change',sync);
new IntersectionObserver(([e])=>{homeVisible=e.isIntersecting;sync()}).observe(sand);
new IntersectionObserver(([e])=>{if(e.isIntersecting)e.target.classList.add('written')}).observe(document.querySelector('.signature'));
