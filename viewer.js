(()=>{
const T=THREE, V=(...a)=>new T.Vector3(...a),pi=Math.PI,scene=new T.Scene(),cam=new T.PerspectiveCamera(29,1,.1,30);
const host=document.querySelector('.perspective'),canvas=document.querySelector('#turn'),pins=[...host.querySelectorAll('.pin')];
const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
const group=new T.Group();scene.add(group);
const mats=new Map(),metal=0xa2a4a8,black=0x17171a,rubber=0x202024,red=0xb50919,steel=0x505259,gold=0xc89850;
function add(g,color,pos=[0,0,0],rot=[0,0,0]){
 if(!mats.has(color))mats.set(color,new T.MeshPhongMaterial({color,specular:color===rubber?0x212121:color===black?0x383838:0xb8b8b8,shininess:color===red?65:36,side:T.DoubleSide}));
 const m=new T.Mesh(g,mats.get(color));m.position.set(...pos);m.rotation.set(...rot);group.add(m);return m;
}
function rod(a,b,r,c=metal,r2=r,n=14){
 const d=V(...b).sub(V(...a)),m=add(new T.CylinderGeometry(r2,r,d.length(),n),c,V(...a).lerp(V(...b),.5).toArray());
 m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return m;
}
function pipe(p,r,c){add(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(a=>V(...a))),p.length*5,r,9,false),c)}
function ball(p,s,c){add(new T.SphereGeometry(1,22,14),c,p).scale.set(...s)}
function box(p,s,c,r=0){add(new T.BoxGeometry(...s),c,p,[0,0,r])}
function ring(x,y,z,r,t,c,arc=2*pi,rot=0){add(new T.TorusGeometry(r,t,10,60,arc),c,[x,y,z],[0,0,rot])}
function axle(x,y,z,r,l,c){rod([x,y,z-l/2],[x,y,z+l/2],r,c,r,32)}
function shell(rows,color){
 const pts=[],tri=[],n=28;
 rows.forEach(([x,y,h,w],j)=>{
  for(let i=0;i<n;i++){
   const a=i*2*pi/n,f=v=>Math.sign(v)*Math.pow(Math.abs(v),.74);
   pts.push(x,y+h*f(Math.cos(a)),w*f(Math.sin(a)));
   if(j){const k=(j-1)*n+i,l=(j-1)*n+(i+1)%n;tri.push(k,l,k+n,l,l+n,k+n)}
  }
 });
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(tri);g.computeVertexNormals();add(g,color)
}
for(const x of [-1.04,1.04]){
 const y=.52;
 ring(x,y,0,.449,.072,rubber);
 for(const z of [-.04,0,.04])ring(x,y,z,z?.507:.52,.0035,black);
 ring(x,y,0,.391,.031,black);
 for(const z of [-.032,.032])ring(x,y,z,.398,.006,steel);
 axle(x,y,0,.094,.187,metal);axle(x,y,0,.049,.34,steel);
 for(let i=0;i<36;i++){
  const a=i*pi/18,b=a+((i%2)?.30:-.30);
  rod([x+.076*Math.cos(b),y+.076*Math.sin(b),i%2?.068:-.068],[x+.383*Math.cos(a),y+.383*Math.sin(a),0],.0031,metal,.0031,5);
 }
 if(x>0){
  axle(x,y,.086,.194,.013,metal);axle(x,y,.098,.137,.014,steel);
  for(let i=0;i<16;i++){let a=i*pi/8;axle(x+.165*Math.cos(a),y+.165*Math.sin(a),.096,.01,.008,black)}
  box([.89,.576,.113],[.085,.17,.086],black,-.32);axle(.89,.59,.16,.028,.02,steel);
  ring(x,y,0,.561,.018,black,2.43,.63);
  for(let j=-4;j<=4;j++)ring(x,y,j*.021,.565-j*j*.002,.017,black,2.34,.65);
 }else{axle(x,y,-.109,.161,.02,steel);axle(x,y,.112,.11,.04,metal)}
}
for(const s of [1,-1]){
 rod([-1.1,.51,s*.138],[-.21,.58,s*.138],.042,steel);
 rod([-.22,.5,s*.105],[-.52,1.23,s*.12],.032,black);
 rod([-.25,.55,s*.12],[-1.29,1.25,s*.115],.029,black);
 rod([-1.32,1.29,s*.112],[.56,1.27,s*.069],.033,black);
 pipe([[.59,1.34,s*.07],[.44,.94,s*.11],[.32,.48,s*.117],[-.21,.49,s*.11]],.029,black);
 const a=V(-1.01,.56,s*.16),b=V(-.76,1.19,s*.16),v=b.clone().sub(a);
 rod(a.toArray(),b.toArray(),.026,metal);
 let coil=[];for(let i=0;i<=100;i++){let t=i/100;coil.push(a.clone().addScaledVector(v,.13+.80*t).add(V(.047*Math.cos(t*20*pi),-.018*Math.cos(t*20*pi),.047*Math.sin(t*20*pi))).toArray())}
 add(new T.TubeGeometry(new T.CatmullRomCurve3(coil.map(p=>V(...p))),130,.011,7,false),black);
 rod([-.99,.71,s*.194],[-.899,.96,s*.194],.035,gold);
 rod([1.04,.52,s*.128],[.885,.99,s*.128],.047,black);
 rod([.885,.99,s*.128],[.692,1.55,s*.128],.032,metal);
 for(let k of [1.24,1.44])rod([.62,k,s*.045],[.796-(k-1.24)*.35,k,s*.134],.04,steel);
 rod([-.58,.94,s*.18],[-.26,.58,s*.18],.033,metal);
 rod([-.58,.94,s*.18],[-.17,.77,s*.18],.024,metal);
 rod([-.18,.55,s*.155],[-.18,.55,s*.31],.026,black);
}
for(let y of [.375,.672])rod([-1.04,y,-.134],[-.17,.55+(y-.52)*.7,-.134],.013,black);
ball([.01,.666,0],[.35,.22,.196],steel);
for(let s of [-1,1]){
 axle(.07,.655,s*.16,.176,.082,metal);axle(.07,.655,s*.21,.143,.028,steel);
 axle(-.118,.642,s*.178,.094,.06,metal);
 for(let i=0;i<8;i++)axle(.07+.154*Math.cos(i*pi/4),.655+.154*Math.sin(i*pi/4),s*.206,.011,.022,black)
}
box([.148,.966,0],[.285,.4,.28],black,-.22);
for(let i=0;i<11;i++)box([.109+i*.007,.82+i*.031,0],[.319,.013,.327],i%2?metal:steel,-.22);
box([.191,1.174,0],[.31,.078,.297],metal,-.22);
pipe([[.275,1.025,.116],[.42,.917,.146],[.418,.656,.155],[.292,.4,.178],[-.27,.395,.202],[-.63,.499,.224]],.037,0x90674d);
rod([-.506,.465,.225],[-1.199,.756,.23],.079,metal,.099,32);
rod([-1.2,.756,.23],[-1.28,.79,.23],.071,steel,.066);
rod([-1.28,.79,.23],[-1.288,.794,.23],.053,black);
box([-.914,.644,.32],[.186,.066,.012],black,-.4);
for(let [x,y,r] of [[-.572,.491,.081],[-1.155,.738,.099]])rod([x,y,.23],[x-.02,y+.008,.23],r,steel);
shell([[-1.52,1.407,.005,.01],[-1.37,1.32,.103,.108],[-1.1,1.247,.131,.139],[-.74,1.178,.144,.163],[-.45,1.142,.10,.126],[-.38,1.16,.001,.001]],red);
shell([[-.87,1.212,0,0],[-.52,1.168,.115,.16],[-.221,1.11,.156,.145],[.038,1.217,0,0]],black);
shell([[-1.417,1.444,0,0],[-1.299,1.412,.052,.122],[-.93,1.364,.07,.155],[-.62,1.313,.082,.159],[-.402,1.28,.073,.141],[-.18,1.33,.081,.13],[-.127,1.36,0,0]],rubber);
shell([[-.26,1.252,0,0],[-.16,1.318,.121,.134],[.055,1.374,.182,.205],[.28,1.396,.204,.225],[.46,1.395,.182,.197],[.615,1.346,.109,.112],[.638,1.337,0,0]],red);
rod([.259,1.591,0],[.259,1.608,0],.056,metal);
for(let s of [1,-1]){
 pipe([[-1.378,1.453,s*.1],[-1.25,1.43,s*.169],[-1,1.36,s*.18]],.016,metal);
 pipe([[.033,1.48,s*.19],[.21,1.407,s*.229],[.33,1.39,s*.228],[.51,1.307,s*.18]],.019,metal);
 pipe([[.03,1.416,s*.21],[.25,1.324,s*.227],[.455,1.282,s*.19]],.011,black);
 pipe([[-1.297,1.327,s*.13],[-1.023,1.232,s*.152],[-.735,1.154,s*.17]],.016,metal);
 pipe([[.694,1.55,0],[.71,1.613,s*.15],[.634,1.619,s*.306]],.02,metal);
 rod([.632,1.62,s*.27],[.568,1.62,s*.435],.031,black);
 rod([.71,1.62,s*.249],[.671,1.602,s*.417],.009,metal);
 pipe([[.596,1.62,s*.26],[.778,1.518,s*.2],[.818,1.377,s*.11]],.009,black);
 rod([.817,1.52,s*.061],[.775,1.618,s*.061],.067,black);
}
pipe([[-1.189,1.24,0],[-1.35,1.08,0],[-1.55,.81,0]],.036,black);
ball([-1.446,1.336,0],[.042,.052,.107],0xe6260a);
rod([.762,1.392,0],[.91,1.392,0],.092,steel,.138,36);
rod([.911,1.392,0],[.94,1.392,0],.138,metal,.139,36);
ball([.94,1.392,0],[.028,.122,.122],0xffefcd);
for(const side of [-1,1]){
 for(let n=0;n<10;n++)for(let j=0;j<2;j++){
  const x=-1.21+n*.049,y=1.404-(x+1.21)*.14+j*.038-.037;
  box([x,y,side*(.142+n*.0028)],[.049,.036,.005],(j+n)%2?steel:black,-.14)
 }
 pipe([[.53,1.24,.11*side],[.666,1.32,.09*side],[.697,1.52,.095*side]],.026,black);
 pipe([[.315,.78,side*.15],[.449,.934,side*.13],[.542,1.234,side*.106]],.013,steel);
 axle(1.04,.52,.148*side,.037,.04,metal);
 axle(-1.04,.52,.162*side,.03,.035,metal);
}
pipe([[.61,1.61,.31],[.839,1.42,.202],[.74,1.02,.173],[.924,.68,.179],[.87,.58,.16]],.007,black);
// Batch static geometry by finish, then render only on input or resize.
const batches=new Map();
for(const m of [...group.children]){
 m.updateMatrix();
 const g=m.geometry.applyMatrix4(m.matrix),a=g.attributes.position,n=g.attributes.normal;
 if(!batches.has(m.material))batches.set(m.material,{p:[],n:[],ix:[]});
 const batch=batches.get(m.material),offset=batch.p.length/3;
 batch.p.push(...a.array);batch.n.push(...n.array);
 for(let j=0;j<g.index.count;j++)batch.ix.push(offset+g.index.array[j]);
 group.remove(m);g.dispose();
}
for(const [mat,{p,n,ix}] of batches){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setIndex(ix);
 group.add(new T.Mesh(g,mat));
}
batches.clear();
function decal(text,x,y,z,w,h,angle,color){
 const img=document.createElement('canvas');img.width=512;img.height=128;
 const ctx=img.getContext('2d');ctx.font='italic 900 96px Arial';ctx.textAlign='center';ctx.fillStyle=color;ctx.fillText(text,256,100,476);
 const map=new T.CanvasTexture(img);map.colorSpace=T.SRGBColorSpace;
 const plane=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}));
 plane.position.set(x,y,z);plane.rotation.order='ZYX';plane.rotation.z=angle;plane.rotation.y=z<0?pi:0;group.add(plane);
}
for(let side of [1,-1]){
 decal('HONDA',.311,1.498,.218*side,.22,.052,-.145,'white');
 decal('MegaPro',-1.03,1.256,side*.177,.349,.079,-.24,'white');
}
decal('HONDA',.07,.66,.227,.173,.046,0,'#ccc');
decal('PJR',-.91,.644,.33,.146,.055,-.4,'#fff');
scene.add(new T.HemisphereLight(0xfff7ed,0xad978e,1.32));
for(const [pos,intensity] of [[[3,6,3],2.12],[[-4,3,-3],2.32],[[1,2,-5],.7]]){
 const l=new T.DirectionalLight(0xffffff,intensity);l.position.set(...pos);scene.add(l);
}
const img=document.createElement('canvas');img.width=256;img.height=128;
const cx=img.getContext('2d');cx.scale(128,64);const grad=cx.createRadialGradient(1,1,0,1,1,1);
grad.addColorStop(0,'#39231692');grad.addColorStop(.7,'#50332245');grad.addColorStop(1,'#50332200');cx.fillStyle=grad;cx.fillRect(0,0,2,2);
const shadow=new T.MeshBasicMaterial({transparent:true,map:new T.CanvasTexture(img),depthWrite:false});
for(const [x,w,d] of [[0,3.8,1.15],[-1.04,1,.32],[1.04,1,.32]]){
 const mesh=new T.Mesh(new T.PlaneGeometry(w,d),shadow);mesh.rotation.x=-pi/2;mesh.position.set(x,-.004,0);group.add(mesh)
}
let angle=.28,active=true,drag=null,raf=0,speed=0,goal=null,prev=0;
const anchors=[[-.91,.644,.33],[-.85,.955,.21],[-1.33,.295,.037],[.897,.56,.154],[1.49,.32,.015],[.6,1.62,.374]];
const mirrored=[1,2,4,5],control=document.querySelector('#degree'),projected=new T.Vector3();
function draw(){
 if(!active)return;
 cam.aspect=canvas.clientWidth/canvas.clientHeight;
 const distance=3.93*Math.max(1,1.8/cam.aspect);
 cam.position.set(distance*Math.sin(angle),.85+distance*.215,distance*Math.cos(angle));
 cam.lookAt(0,.841,0);cam.updateProjectionMatrix();renderer.render(scene,cam);
 control.textContent=(Math.round(angle*180/pi)%360+360)%360+'°';
 const placed=[];
 for(const i of [selected,...[0,1,2,3,4,5].filter(i=>i!==selected)]){
  const [x,y,z]=anchors[i],side=Math.cos(angle),both=mirrored.includes(i);
  projected.set(x,y,both&&side<0?-z:z).project(cam);
  const px=(projected.x+1)*50,py=(1-projected.y)*50;
  const pin=pins[i];
  let hide=(!both&&side<.12)||(Math.abs(side)<.31&&x*Math.sin(angle)<0);
  if(placed.some(([a,b])=>Math.hypot((px-a)*canvas.clientWidth/100,(py-b)*canvas.clientHeight/100)<(canvas.clientWidth<500?27:38)))hide=true;
  pin.hidden=hide;
  if(!hide){pin.style.left=px+'%';pin.style.top=py+'%';placed.push([px,py])}
 }
}
function resize(){
 const ratio=Math.min(devicePixelRatio,1.7,1350/host.clientWidth);
 renderer.setSize(Math.round(host.clientWidth*ratio),Math.round(host.clientHeight*ratio),false);draw();
}
function step(now){
 raf=0;const dt=Math.min(38,now-prev||16);prev=now;
 if(goal!==null){
  const delta=goal-angle;
  angle+=delta*(1-Math.exp(-dt/86));
  if(Math.abs(delta)<.003||reduce.matches){angle=goal;goal=null}
 }else if(!drag){angle+=speed*dt;speed*=Math.exp(-dt/175)}
 draw();if(goal!==null||(!drag&&Math.abs(speed)>.00013))schedule();
}
function schedule(){if(!raf)raf=requestAnimationFrame(step)}
function aim(a){speed=0;goal=angle+Math.atan2(Math.sin(a-angle),Math.cos(a-angle));schedule()}
canvas.onpointerdown=e=>{
 if(drag||e.button!==0)return;
 canvas.setPointerCapture(e.pointerId);speed=0;goal=null;
 drag={id:e.pointerId,x:e.clientX,t:e.timeStamp}
};
canvas.onpointermove=e=>{
 if(!drag||e.pointerId!==drag.id)return;
 const shift=(drag.x-e.clientX)*5.1/canvas.clientWidth;
 angle+=shift;speed=reduce.matches?0:T.MathUtils.clamp(shift/Math.max(12,e.timeStamp-drag.t),-.006,.006);
 drag.x=e.clientX;drag.t=e.timeStamp;schedule()
};
canvas.onlostpointercapture=e=>{
 if(!drag||e.pointerId!==drag.id)return;
 if(performance.now()-drag.t>80)speed=0;drag=null;schedule()
};
canvas.onkeydown=e=>{
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();aim(angle+(e.key==='ArrowRight'?1:-1)*pi/6)}
};
document.querySelector('#ccw').onclick=()=>aim(angle-pi/4);
document.querySelector('#cw').onclick=()=>aim(angle+pi/4);
document.querySelector('#reset').onclick=()=>aim(.28);
function mode(on){
 active=on;control.hidden=!on;host.classList.toggle('model',on);
 document.querySelector('#view3').setAttribute('aria-pressed',String(on));
 document.querySelector('#view2').setAttribute('aria-pressed',String(!on));
 if(on)resize();
 else pins.forEach((pin,i)=>{pin.hidden=false;pin.style.left=parts[i][0]+'%';pin.style.top=parts[i][1]+'%'})
}
document.querySelector('#view3').onclick=()=>mode(true);
document.querySelector('#view2').onclick=()=>mode(false);
project.addEventListener('click',e=>{
 const btn=e.target.closest('[data-part]');
 if(!btn||!active)return;
 if(btn.classList.contains('choice'))aim([-.44,-.25,-.65,.46,.66,.34][+btn.dataset.part]);
 else draw()
});
mode(true);new ResizeObserver(resize).observe(host);
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();mode(false)});
canvas.addEventListener('webglcontextrestored',()=>mode(true));
})();
