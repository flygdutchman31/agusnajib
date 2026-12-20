(()=>{
 const card=document.querySelector('#profile-tiktok');
 if(!card||!('IntersectionObserver' in window)||navigator.connection?.saveData)return;
 const origin='https://www.tiktok.com';
 const frame=document.createElement('iframe');
 frame.title='Shinae — TikTok';
 frame.allow='autoplay; fullscreen';
 let visible=false,ready=false,attempted=false,playing=false;
 const eligible=()=>visible&&!document.hidden;
 const post=type=>frame.contentWindow?.postMessage({type,'x-tiktok-player':true},origin);
 const sync=()=>{
  if(!ready)return;
  if(!eligible()){if(playing)post('pause');return}
  if(!attempted){attempted=true;post('play')}
 };
 window.addEventListener('message',event=>{
  if(event.origin!==origin||event.source!==frame.contentWindow||event.data?.['x-tiktok-player']!==true)return;
  if(event.data.type==='onPlayerReady'){ready=true;sync()}
  if(event.data.type==='onStateChange'){playing=event.data.value===1;if(playing&&!eligible())post('pause')}
  if(event.data.type==='onPlayerError'&&[1001,2001].includes(event.data.value?.errorCode)){card.hidden=true;frame.remove()}
 });
 card.hidden=false;
 new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting&&entry.intersectionRatio>=.3;
  if(visible&&!frame.hasAttribute('src')){
   frame.src=origin+'/player/v1/7281515095174270213?controls=1&music_info=1';
   card.append(frame);
  }
  sync();
 },{threshold:[0,.3]}).observe(card);
 document.addEventListener('visibilitychange',sync);
})();
