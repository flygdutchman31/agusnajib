const links = { Facebook:'', Instagram:'', TikTok:'', Gmail:'' };
const icons = [
'M14 22V13h3l.5-4H14V7q0-2 2-2h2V2h-3q-5 0-5 5v2H7v4h3v9Z',
'M8 2H16Q22 2 22 8V16Q22 22 16 22H8Q2 22 2 16V8Q2 2 8 2ZM8 4Q4 4 4 8V16Q4 20 8 20H16Q20 20 20 16V8Q20 4 16 4ZM12 7a5 5 0 1 0 .01 0M12 9a3 3 0 1 0 .01 0M17.5 5.5a1.2 1.2 0 1 0 .01 0',
'M13 2h3.6q.6 5 5.4 5.5V11q-3 0-5.4-2v7a6.6 6.6 0 1 1-7-7v3.7a3 3 0 1 0 3.4 3Z',
'M1 20V5Q1 2 4 4L12 10L20 4Q23 2 23 5V20H19V10L12 15L5 10V20Z'
];
const panel = id => {
  document.querySelector('dialog[open]')?.close();
  document.getElementById(id).showModal();
};
document.querySelectorAll('[data-panel]').forEach(el=>el.onclick=()=>panel(el.dataset.panel));
document.querySelectorAll('.social').forEach(row=>{
  const list = !!row.closest('dialog');
  Object.entries(links).forEach(([name,url],i)=>{
    const el = document.createElement(url?'a':list?'span':'button');
    if(url) el.href=url;
    else if(!list) el.onclick=()=>panel('contact');
    el.setAttribute('aria-label',name);
    el.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="'+icons[i]+'"/></svg>'+(list?name:'');
    row.append(el);
  });
});
document.querySelector('#notice').hidden=Object.values(links).every(Boolean);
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
for(let i=0;i<32;i++){
  const dot=document.createElement('i');
  dot.style.cssText='left:'+Math.random()*98+'%;top:'+Math.random()*110+'%;animation-delay:-'+Math.random()*10+'s';
  document.querySelector('#dust').append(dot);
}
