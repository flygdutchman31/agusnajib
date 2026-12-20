(()=>{
 const profile=document.querySelector('#profile'),tray=document.querySelector('#profile-sound');
 const player=document.querySelector('#profile-audio'),toggle=document.querySelector('#music-toggle'),label=document.querySelector('#music-action');
 if(!profile||!tray||!player||!toggle||!label)return;
 let inView=false,pausedByUser=false,playPending=false,needsTap=false;
 const canPlayHere=()=>!document.hidden&&inView&&!pausedByUser;
 function update(){
  const id=document.documentElement.lang==='id', playing=!player.paused&&!player.ended;
  label.textContent=playing?(id?'Jeda':'Pause music'):(id?'Putar musik':'Play music');
  toggle.setAttribute('aria-label',label.textContent);
  tray.classList.toggle('playing',playing);
 }
 function tryPlay(manual=false){
  if(document.hidden||!inView||pausedByUser||(!manual&&(playPending||needsTap||navigator.connection?.saveData)))return;
  if(!player.getAttribute('src'))player.src=player.dataset.src;
  playPending=true;
  player.play().catch(error=>{if(error?.name==='NotAllowedError')needsTap=true})
   .finally(()=>{playPending=false;if(!canPlayHere())player.pause();update()});
 }
 toggle.addEventListener('click',()=>{
  if(!player.paused||playPending){
   pausedByUser=true;player.pause();update();return;
  }
  pausedByUser=false;needsTap=false;
  if(!inView){
   const r=profile.getBoundingClientRect();inView=r.bottom>0&&r.top<window.innerHeight;
  }
  tryPlay(true);
 });
 for(const e of ['play','pause','ended','error'])player.addEventListener(e,update);
 new MutationObserver(update).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{
  inView=entry.isIntersecting&&entry.intersectionRatio>=.16;
  if(!inView)player.pause();else tryPlay();
 },{threshold:[0,.16],rootMargin:'-6% 0px -10%'}).observe(profile);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)player.pause();else tryPlay()});
 tray.hidden=false;update();
})();
