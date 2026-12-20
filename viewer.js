(()=>{
const T=THREE, V=(...a)=>new T.Vector3(...a),pi=Math.PI,scene=new T.Scene(),cam=new T.PerspectiveCamera(29,1,.1,30);
const host=document.querySelector('.perspective'),canvas=document.querySelector('#turn'),pins=[...host.querySelectorAll('.pin')];
const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
const group=new T.Group();scene.add(group);
const mats=new Map(),metal=0xa2a4a8,black=0x17171a,rubber=0x202024,red=0xb50919,steel=0x505259,gold=0xc89850;
// A tiny studio reflection map, shared by the alloy, paint and chrome finishes.
const studio=new T.CubeTexture(Array.from({length:6},(_,face)=>{
 const c=document.createElement('canvas');c.width=c.height=128;
 const g=c.getContext('2d'),fade=g.createLinearGradient(0,0,0,128);
 for(const [k,color] of [[0,'#b1bcc9'],[.22,'#eef2fa'],[.31,'#606678'],[.47,'#151821'],[.52,'#2c2621'],[.58,'#897c6d'],[.7,'#e6d8c5'],[1,'#574b41']])fade.addColorStop(k,color);
 g.fillStyle=face===2?'#c4cbd9':face===3?'#554637':fade;g.fillRect(0,0,128,128);
 if(face!==3){
  g.fillStyle='white';g.fillRect(11,14,89,9);g.fillRect(11,25,89,3);
  g.fillStyle='#11131a';g.fillRect(79,51,24,34);
  g.fillStyle='#f7faff';g.fillRect(6,33,6,40);g.fillRect(15,33,2,40);
 }
 return c;
}));
studio.colorSpace=T.SRGBColorSpace;studio.needsUpdate=true;
const chrome=0x868c93,alloy=0x50565f,rim=0x0e1015,iron=0x29282a;
function finish(color){
 const refl=color===chrome?.86:color===metal?.52:color===steel?.17:color===alloy?.10:color===rim?.22:color===red?.105:color===black?.036:color===rubber?0:.25;
 return new T.MeshPhongMaterial({color,envMap:refl?studio:null,combine:T.MixOperation,reflectivity:refl,
 specular:color===rubber?0x111215:color===black?0x171719:color===red?0x84848a:0x6c6c6c,
 shininess:color===red?114:color===rubber?12:56,side:T.DoubleSide});
}
function add(g,color,pos=[0,0,0],rot=[0,0,0]){
 if(!mats.has(color))mats.set(color,finish(color));
 const m=new T.Mesh(g,mats.get(color));m.position.set(...pos);m.rotation.set(...rot);group.add(m);return m;
}
function rod(a,b,r,c=metal,r2=r,n=14){
 const d=V(...b).sub(V(...a)),m=add(new T.CylinderGeometry(r2,r,d.length(),r<.012?Math.min(n,6):n,1,r<.007),c,V(...a).lerp(V(...b),.5).toArray());
 m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return m;
}
function pipe(p,r,c){add(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(a=>V(...a))),p.length*5,r,9,false),c)}
function ball(p,s,c){add(new T.SphereGeometry(1,18,10),c,p).scale.set(...s)}
function box(p,s,c,r=0){add(new T.BoxGeometry(...s),c,p,[0,0,r])}
function ring(x,y,z,r,t,c,arc=2*pi,rot=0){add(new T.TorusGeometry(r,t,6,arc<5?32:56,arc),c,[x,y,z],[0,0,rot])}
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
function revolve(x,y,profile,col,n=64){
 const g=new T.LatheGeometry(profile.map(([r,z])=>new T.Vector2(r,z)),n);
 add(g,col,[x,y,0],[pi/2,0,0]);
}
function bolt(x,y,z,r,s=1){
 rod([x,y,z],[x,y,z+s*.012],r,metal,r,6)
}
for(const x of [-1.04,1.04]){
 const y=.52,ty=x<0?.061:.054;
 revolve(x,y,[[.397,-ty*.78],[.424,-ty],[.46,-ty],[.488,-ty*.87],[.512,-ty*.49],[.52,0],[.512,ty*.49],[.488,ty*.87],[.46,ty],[.424,ty],[.397,ty*.78]],rubber,76);
 revolve(x,y,[[.416,-.048],[.397,-.049],[.39,-.035],[.389,-.022],[.379,-.014],[.379,.014],[.389,.022],[.39,.035],[.397,.049],[.416,.048],[.416,-.048]],rim);
 for(const s of [-1,1]){
  ring(x,y,s*.049,.406,.0035,chrome);ring(x,y,s*.044,.39,.004,steel);
  ring(x,y,s*ty,.44,.002,black);
  axle(x,y,s*.066,.086,.018,alloy);
  axle(x,y,s*.083,.055,.022,metal);
  for(let i=0;i<42;i++){
   const a=i*pi/21,rad=(theta,r,z)=>[x+r*Math.cos(theta),y+r*Math.sin(theta),s*z];
   rod(rad(a,.518,.016),rad(a+.038,.491,ty*.86),.0038,black,.002,4);
  }
 }
 axle(x,y,0,.069,.128,steel);axle(x,y,0,.035,.34,metal);
 for(let i=0;i<36;i++){
  const a=i*pi/18,b=a+((i%4<2)?.41:-.41),s=i%2?1:-1;
  const pt=(r,angle,z)=>[x+r*Math.cos(angle),y+r*Math.sin(angle),s*z];
  rod(pt(.079,b,.074),pt(.389,a,.009),.0026,chrome,.0026,5);
  rod(pt(.362,a,.014),pt(.385,a,.01),.0054,metal,.006,6);
 }
 if(x>0){
  revolve(x,y,[[.136,.079],[.199,.079],[.2,.09],[.137,.09],[.136,.079]],metal);
  ring(x,y,.09,.193,.002,alloy);
  for(let i=0;i<8;i++){
   const a=i*pi/4,P=(r,t,z)=>[x+r*Math.cos(t),y+r*Math.sin(t),z];
   rod(P(.054,a,.083),P(.151,a+.44,.083),.018,steel,.012,7);
   bolt(...P(.075,a,.092),.009);
   for(let j=0;j<2;j++)rod(P(.147,a+j*.39,.089),P(.186,a+j*.39+.14,.089),.006,iron,.006,5);
  }
  box([.89,.576,.123],[.078,.14,.077],rim,-.32);
  for(const dy of [-.039,.036]){
   axle(.89+dy*.28,.58+dy,.159,.035,.03,black);
   bolt(.89+dy*.28,.58+dy,.174,.01)
  }
  const fender=new T.LatheGeometry([[-.098,.54],[-.086,.557],[-.05,.57],[0,.576],[.05,.57],[.086,.557],[.098,.54]].map(([z,r])=>new T.Vector2(r,z)),40,0,2.34);
  fender.rotateX(pi/2);fender.rotateZ(pi/2+.55);add(fender,rim,[x,y,0]);
  for(let s of [-1,1])ring(x,y,s*.098,.54,.006,rim,2.34,.55);
 }else{
  axle(x,y,-.109,.161,.02,steel);axle(x,y,.112,.117,.04,metal);
  axle(x,y,.134,.099,.01,alloy);
  for(let i=0;i<6;i++){let a=i*pi/3;bolt(x+.089*Math.cos(a),y+.089*Math.sin(a),.14,.011)}
 }
}
for(const s of [1,-1]){
 rod([-1.1,.51,s*.138],[-.21,.58,s*.138],.042,steel);
 rod([-.22,.5,s*.105],[-.52,1.23,s*.12],.032,black);
 rod([-.25,.59,s*.115],[-.99,1.13,s*.106],.029,black);
 rod([-.52,1.16,s*.093],[.56,1.27,s*.069],.033,black);
 pipe([[.59,1.34,s*.07],[.44,.94,s*.11],[.32,.48,s*.117],[-.21,.49,s*.11]],.029,black);
 const a=V(-1.01,.56,s*.16),b=V(-.76,1.19,s*.16),v=b.clone().sub(a);
 rod(a.toArray(),b.toArray(),.026,metal);
 let coil=[];for(let i=0;i<=100;i++){let t=i/100;coil.push(a.clone().addScaledVector(v,.13+.80*t).add(V(.047*Math.cos(t*20*pi),-.018*Math.cos(t*20*pi),.047*Math.sin(t*20*pi))).toArray())}
 add(new T.TubeGeometry(new T.CatmullRomCurve3(coil.map(p=>V(...p))),112,.011,6,false),black);
 rod([-.99,.71,s*.194],[-.899,.96,s*.194],.035,gold);
 rod([1.04,.52,s*.128],[.885,.99,s*.128],.047,black);
 rod([.885,.99,s*.128],[.692,1.55,s*.128],.032,metal);
 for(let k of [1.24,1.44])rod([.62,k,s*.045],[.796-(k-1.24)*.35,k,s*.134],.04,steel);
 rod([-.58,.94,s*.178],[-.26,.58,s*.18],.033,metal);
 rod([-.58,.94,s*.178],[-.17,.77,s*.18],.024,metal);
 rod([-.18,.55,s*.155],[-.18,.55,s*.31],.026,black);
}
for(let y of [.375,.672])rod([-1.04,y,-.134],[-.17,.55+(y-.52)*.7,-.134],.013,black);
function casting(path,z,depth,c,bevel=.009){
 const shape=new T.Shape(path.map(([x,y])=>new T.Vector2(x,y)));
 const g=new T.ExtrudeGeometry(shape,{depth,bevelThickness:bevel,bevelSize:bevel,bevelSegments:2,curveSegments:4});
 g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i));add(g,c,[0,0,z])
}
casting([[-.25,.72],[-.13,.82],[.18,.81],[.29,.731],[.326,.558],[.256,.479],[-.09,.455],[-.235,.54]],-.151,.302,iron,.018);
for(let s of [-1,1]){
 casting([[-.225,.697],[-.122,.789],[.112,.808],[.227,.77],[.309,.659],[.274,.523],[.12,.484],[-.095,.493],[-.205,.566]],s*.157-.02,.04,alloy,.014);
 axle(.048,.652,s*.18,.159,.047,steel);
 axle(.048,.652,s*.208,.148,.033,alloy);
 ring(.048,.652,s*.221,.136,.005,metal);
 axle(.048,.652,s*.223,.134,.011,alloy);
 axle(.24,.642,s*.185,.075,.051,metal);
 axle(.24,.642,s*.21,.062,.022,alloy);
 for(let i=0;i<10;i++){
  const a=i*pi/5,x=.048+.165*Math.cos(a),y=.652+.165*Math.sin(a);
  axle(x,y,s*.185,.018,.031,alloy);bolt(x,y,s*.2,.012,s)
 }
 for(let i=0;i<3;i++)bolt(.24+.064*Math.cos(i*2*pi/3),.642+.064*Math.sin(i*2*pi/3),s*.221,.008,s);
 rod([-.08,.53,.258*s],[-.108,.842,.258*s],.013,chrome);
 rod([-.108,.842,.258*s],[-.05,.91,.258*s],.016,metal);
 rod([-.05,.91,.258*s],[-.05,.91,.351*s],.021,rubber);
 for(let i=0;i<6;i++)axle(-.18,.55,s*(.236+i*.014),.029,.006,rubber);
 casting([[-.592,.91],[-.558,.922],[-.31,.773],[-.222,.785],[-.199,.594],[-.396,.69]],s*.172-.011,.022,metal);
 casting([[-.532,.871],[-.46,.805],[-.38,.775],[-.428,.823]],s*.196-.001,.002,steel,.003);
 bolt(-.254,.703,s*.196,.019,s);
 rod([-.94,.713,s*.18],[-.55,.766,s*.184],.013,steel);
}
rod([.095,.761,0],[.188,1.187,0],.15,black,.163,20);
for(let i=0;i<14;i++){
 const p=V(.104+i*.0059,.808+i*.026,0),r=.163+(i>8?.012:0);
 const axis=V(.0012,.0054,0);
 rod(p.clone().sub(axis).toArray(),p.clone().add(axis).toArray(),r,steel,r,24);
 rod(p.toArray(),p.clone().addScaledVector(axis,.38).toArray(),r+.0015,metal,r+.0015,24);
}
for(let s of [-1,1]){
 for(let a of [-.091,.091])rod([.1+a,.78,s*.128],[.197+a,1.213,s*.128],.009,metal);
 pipe([[.022,1.071,.026*s],[-.076,1.013,.099*s],[-.125,.844,.114*s],[-.209,.79,.108*s]],.009,black);
}
rod([.176,1.153,0],[.192,1.218,0],.172,alloy,.154,12);
for(let x of [.09,.254])rod([x,1.179,0],[x+.012,1.228,0],.056,metal,.05,12);
rod([.01,1.036,0],[-.163,1.03,0],.056,metal);
rod([-.097,.946,0],[-.079,1.12,0],.065,alloy);
pipe([[.567,1.29,-.051],[.378,1.181,.015],[.299,1.138,.11],[.207,1.05,.164]],.013,black);
const bronze=0x956847;
const header=new T.CatmullRomCurve3([[.296,1.024,.045],[.42,.948,.09],[.437,.722,.108],[.393,.535,.122],[.144,.385,.191],[-.257,.359,.206],[-.535,.467,.229]].map(p=>V(...p)));
add(new T.TubeGeometry(header,56,.038,14,false),bronze);
for(let u of [.055,.063,.56,.65,.735,.822,.861,.912,.969]){
 rod(header.getPointAt(u).toArray(),header.getPointAt(u+.007).toArray(),.0415,steel,.0415,18)
}
function can(a,b,r,r2,c,n=32){
 const p=t=>[-.504-.698*t,.456+.31*t,.235];
 rod(p(a),p(b),r,c,r2,n)
}
can(-.062,.03,.042,.063,alloy);
can(.03,.088,.061,.091,chrome);
can(.088,.906,.091,.094,metal);
can(.906,1,.094,.06,chrome);
can(1,1.078,.06,.069,alloy);
can(1.078,1.081,.058,.058,black);
for(const t of [.088,.121,.88,.916])can(t,t+.011,.095,.095,steel);
for(const t of [.105,.9])bolt(-.504-.698*t,.456+.31*t,.329,.008);
box([-.902,.633,.329],[.192,.073,.005],black,-.418);
for(let i=0;i<4;i++)bolt(-.902+(i%2?.079:-.079),.633+(i%2?-.035:.035)+(i<2?.023:-.023),.331,.004);
function bodyPanel(rows,kind,col){
 const curve=new T.CatmullRomCurve3(rows.map(r=>V(...r.slice(0,3))),false,'catmullrom',.38);
 const widths=new T.CatmullRomCurve3(rows.map((r,i)=>V(i,r[3],0)),false,'catmullrom',.38);
 const panel=[],n=36;
 for(let j=0;j<=n;j++){
  const v=curve.getPoint(j/n);panel.push([v.x,v.y,Math.max(.001,v.z),Math.max(.001,widths.getPoint(j/n).y)])
 }
 shell(panel,col);
 const m=group.children[group.children.length-1],g=m.geometry;
 const art=document.createElement('canvas');art.width=1024;art.height=512;
 const ctx=art.getContext('2d');
 const grad=ctx.createLinearGradient(0,0,0,512);
 grad.addColorStop(0,'#fa1327');grad.addColorStop(.48,'#cc0716');grad.addColorStop(1,'#79000d');
 ctx.fillStyle=grad;ctx.fillRect(0,0,1024,512);
 const silver=ctx.createLinearGradient(0,64,0,438);
 silver.addColorStop(0,'#fafcff');silver.addColorStop(.54,'#99a7b6');silver.addColorStop(.85,'#414554');silver.addColorStop(1,'#f8f8fb');
 function shape(path,color){ctx.fillStyle=color;ctx.fill(new Path2D(path))}
 const lettering=[];function label(text,x,y,size,angle){lettering.push([text,x,y,size,angle]);return;}function write(text,x,y,size,angle){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.font='italic 900 '+size+'px Arial';ctx.strokeStyle='#12131a';ctx.lineWidth=6;ctx.strokeText(text,0,0);ctx.fillStyle='white';ctx.fillText(text,0,0);ctx.restore()
 }
 if(kind==='tank'){
  shape('M208 30 L918 242 992 349 696 251 854 353 745 319 902 424 458 343 276 153 400 202Z','#13141b');
  shape('M194 19L927 237 976 309 583 182 778 330 437 203Z',silver);
  shape('M310 156L576 291 535 256 784 356 725 318 899 410 479 320Z',silver);
  shape('M519 329L628 357 381 352Z','#171826');
  label('HONDA',718,124,46,.27);label('ADVANCE',167,425,27,.17)
 }else if(kind==='tail'){
  shape('M121 93L685 216 1008 485 642 374 693 416 278 260Z','#16181c');
  shape('M140 92L685 218 969 454 573 316 637 372 295 244Z',silver);
  label('MegaPro',319,201,64,.207)
 }else{
  ctx.fillStyle='#19191d';ctx.fillRect(0,0,1024,512);ctx.save();ctx.rotate(.12);
  for(let i=0;i<22;i++)for(let j=0;j<5;j++){ctx.fillStyle=(i+j)%2?'#4c5057':'#18191c';ctx.fillRect(i*32,64+j*44,32,44)}ctx.restore()
 }
 const texture=art.cloneNode(),dst=texture.getContext('2d');dst.drawImage(art,0,0);
 for(const args of lettering){
   write(...args);const [text,x,y,sz,angle]=args;
   dst.save();dst.font='italic 900 '+sz+'px Arial';dst.translate(x,y);dst.rotate(angle);
   dst.translate(dst.measureText(text).width,0);dst.scale(-1,1);dst.lineWidth=6;dst.strokeStyle='#12131a';dst.strokeText(text,0,0);dst.fillStyle='white';dst.fillText(text,0,0);dst.restore()
 }
 const map=new T.CanvasTexture(art);map.colorSpace=T.SRGBColorSpace;map.anisotropy=2;
 m.material=m.material.clone();m.material.color.set(0xffffff);m.material.map=map;m.userData.panel=true;
 const pos=g.attributes.position,uv=[];
 const min=rows[0][0],span=rows.at(-1)[0]-min;
 let low=kind==='tank'?1.177:kind==='tail'?1.014:1.153,high=kind==='tank'?1.62:kind==='tail'?1.445:1.52;
 for(let i=0;i<pos.count;i++){
  const u=(pos.getX(i)-min)/span,v=(pos.getY(i)-low)/(high-low);
  uv.push(u,v)
 }
 if(!lettering.length){
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));return;
 }
 const back=m.material.clone();back.map=new T.CanvasTexture(texture);back.map.colorSpace=T.SRGBColorSpace;
 const ix=[[],[]];
 for(let k=0;k<g.index.count;k+=3){
  const ids=[0,1,2].map(d=>g.index.getX(k+d));
  ix[ids.reduce((a,i)=>a+pos.getZ(i),0)<0?1:0].push(...ids)
 }

 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex([...ix[0],...ix[1]]);
 g.addGroup(0,ix[0].length,0);g.addGroup(ix[0].length,ix[1].length,1);
 m.material=[m.material,back];
}
bodyPanel([[-1.56,1.421,.003,.003],[-1.39,1.327,.101,.098],[-1.09,1.231,.135,.146],[-.765,1.154,.134,.161],[-.58,1.122,.116,.146],[-.36,1.053,.001,.001]],'tail',red);
shell([[-.87,1.212,0,0],[-.52,1.168,.115,.16],[-.221,1.11,.156,.145],[.038,1.217,0,0]],black);
bodyPanel([[-1.408,1.44,.001,.001],[-1.259,1.415,.048,.115],[-.86,1.348,.082,.148],[-.694,1.303,.088,.166],[-.49,1.251,.081,.15],[-.319,1.267,.084,.136],[-.207,1.318,.083,.137],[-.139,1.322,.002,.005]],'seat',rubber);
bodyPanel([[-.276,1.267,.002,.005],[-.169,1.314,.129,.141],[-.015,1.377,.203,.195],[.144,1.422,.185,.218],[.316,1.425,.182,.222],[.445,1.391,.163,.196],[.553,1.356,.105,.14],[.603,1.337,.061,.081],[.625,1.342,.006,.007]],'tank',red);
rod([.263,1.6,0],[.263,1.62,0],.061,chrome);
rod([.263,1.62,0],[.263,1.624,0],.047,steel);
for(let s of [1,-1]){
 pipe([[-1.378,1.453,s*.1],[-1.25,1.43,s*.169],[-1,1.36,s*.18]],.016,metal);
 pipe([[.694,1.55,0],[.71,1.613,s*.15],[.634,1.619,s*.306]],.02,metal);
 rod([.632,1.62,s*.27],[.568,1.62,s*.435],.031,black);
 rod([.71,1.62,s*.249],[.671,1.602,s*.417],.009,metal);
 pipe([[.596,1.62,s*.26],[.778,1.518,s*.2],[.818,1.377,s*.11]],.009,black);
 rod([.817,1.52,s*.061],[.775,1.618,s*.061],.067,black);
}
ball([-1.446,1.336,0],[.042,.052,.107],0xe6260a);
rod([.762,1.392,0],[.91,1.392,0],.092,steel,.138,36);
rod([.911,1.392,0],[.94,1.392,0],.138,metal,.139,36);
ball([.94,1.392,0],[.028,.122,.122],0xcee3ee);
for(const side of [-1,1]){
 pipe([[.53,1.24,.11*side],[.666,1.32,.09*side],[.697,1.52,.095*side]],.026,black);
 pipe([[.315,.78,side*.15],[.449,.934,side*.13],[.542,1.234,side*.106]],.013,steel);
 axle(1.04,.52,.148*side,.037,.04,metal);
 axle(-1.04,.52,.162*side,.03,.035,metal);
}
pipe([[.61,1.61,.31],[.839,1.42,.202],[.74,1.02,.173],[.924,.68,.179],[.87,.58,.16]],.007,black);
for(const s of [-1,1]){
 // Shock caps, dampers and frame lugs.
 rod([-.813,1.052,s*.16],[-.77,1.173,s*.16],.043,steel);
 rod([-.79,1.101,s*.16],[-.769,1.158,s*.16],.05,black);
 axle(-.79,1.127,s*.168,.038,.075,black);
 bolt(-.79,1.127,s*.205,.02,s);
 rod([-.991,.696,s*.196],[-.968,.746,s*.196],.039,steel);
 rod([-.904,.945,s*.195],[-.896,.965,s*.195],.037,chrome);
 rod([-.91,.921,s*.195],[-.86,.92,s*.16],.016,steel);
 axle(-.573,.926,s*.196,.035,.052,metal);
 rod([-.567,.937,s*.227],[-.69,.987,s*.233],.023,rubber);
 bolt(-.575,.938,s*.244,.013,s);
 // Triple clamps, light brackets and fork wipers.
 for(let t of [.98,1.005,1.321,1.453]){
  const X=1.04-(t-.52)*.338;
  rod([X,t,.128*s],[X-.008,t+.023,.128*s],.045,t<1.1?black:chrome);
 }
 casting([[.721,1.467],[.905,1.428],[.905,1.385],[.769,1.342]],s*.144-.005,.01,alloy,.004);
 bolt(.874,1.416,s*.158,.017,s);
 for(let k=0;k<6;k++)rod([.566+k*.01,1.62,s*(.439-k*.026)],[.568+k*.01,1.62,s*(.432-k*.026)],.033,iron);
 ball([.671,1.602,s*.42],[.012,.012,.012],chrome);
 rod([.819,1.51,s*.061],[.81,1.54,s*.061],.071,chrome);
 rod([.781,1.613,s*.061],[.773,1.627,s*.061],.069,chrome);
 rod([.773,1.627,s*.061],[.77,1.63,s*.061],.058,black);
 // Lower rear mudguard.
 rod([-1.19,1.226,s*.074],[-1.333,1.157,s*.068],.028,black);
}
casting([[-1.415,1.267],[-1.186,1.17],[-1.34,1.102],[-1.568,.805],[-1.568,.845]],-.06,.12,black,.004);
box([-1.484,.948,0],[.171,.015,.187],black,.955);
rod([.944,1.392,0],[.947,1.392,0],.117,metal,.119,36);
for(const z of [-.08,-.04,0,.04,.08]){
 const span=Math.sqrt(.115*.115-z*z);
 rod([.964,1.392-span,z],[.964,1.392+span,z],.0018,chrome);
}
for(const z of [-.086,-.042,0,.042,.086]){
 const dy=Math.sqrt(.115**2-z*z);
 rod([.972,1.392-dy,z],[.972,1.392+dy,z],.0013,chrome);
}
for(const side of [-1,1]){
 rod([.69,1.621,.221*side],[.651,1.62,.297*side],.044,black);
 rod([.646,1.62,.292*side],[.64,1.62,.306*side],.046,steel);
 rod([.57,1.62,.432*side],[.562,1.62,.448*side],.032,chrome);
 axle(-.288,.61,.211*side,.034,.043,black);
 bolt(-.288,.61,.234*side,.018,side)
}
rod([.86,1.214,.155],[.86,1.214,-.155],.01,steel);
box([.896,1.2,0],[.104,.012,.3],black,-.35);
pipe([[-.167,.512,.227],[-.11,.447,.273],[.005,.446,.266],[.189,.501,.269]],.012,chrome);
box([.185,.501,.269],[.071,.017,.077],steel,.12);
pipe([[-.17,.49,.093],[-.19,.433,.16],[-.31,.016,.34]],.016,steel);
box([-.316,.015,.34],[.065,.012,.043],black);
pipe([[.026,.776,.203],[.018,.933,.186],[.021,1.097,.166],[-.059,1.12,.125]],.014,black);
for(const x of [-.126,-.045])bolt(x,.576,.213,.014);

// Batch static geometry by finish, then render only on input or resize.
const batches=new Map();
for(const m of [...group.children]){
 if(m.userData.panel)continue;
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
 const ctx=img.getContext('2d');ctx.font='italic 900 96px Arial';ctx.textAlign='center';ctx.fillStyle=color;if(text==='PJR'){
 ctx.fillStyle='#161e2a';ctx.fillRect(0,0,512,128);ctx.fillStyle='#d52228';ctx.fillRect(76,103,352,10);ctx.fillStyle='white';ctx.font='italic 900 112px Arial';
 }ctx.fillText(text,256,100,476);
 const map=new T.CanvasTexture(img);map.colorSpace=T.SRGBColorSpace;
 const plane=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}));
 plane.position.set(x,y,z);plane.rotation.order='ZYX';plane.rotation.z=angle;plane.rotation.y=z<0?pi:0;group.add(plane);
}
decal('HONDA',.05,.66,.231,.17,.039,0,'#d2d5d6');
decal('PJR',-.902,.633,.334,.172,.066,-.418,'white');
scene.add(new T.HemisphereLight(0xf5f6ff,0xcab3a1,1.1));
for(const [pos,intensity] of [[[3,6,3],2.12],[[-4,3,-3],2.32],[[1,2,-5],.7]]){
 const l=new T.DirectionalLight(0xffffff,intensity);l.position.set(...pos);scene.add(l);
}
const img=document.createElement('canvas');img.width=256;img.height=128;
const cx=img.getContext('2d');cx.scale(128,64);const grad=cx.createRadialGradient(1,1,0,1,1,1);
grad.addColorStop(0,'#39231692');grad.addColorStop(.7,'#50332245');grad.addColorStop(1,'#50332200');cx.fillStyle=grad;cx.fillRect(0,0,2,2);
const shadow=new T.MeshBasicMaterial({transparent:true,map:new T.CanvasTexture(img),depthWrite:false});
for(const [x,w,d] of [[0,3.8,1.15],[-1.04,1,.32],[1.04,1,.32],[-1.04,.52,.13],[1.04,.52,.13],[-.31,.22,.14]]){
 const mesh=new T.Mesh(new T.PlaneGeometry(w,d),shadow);mesh.rotation.x=-pi/2;mesh.position.set(x,-.003,x===-.31?.34:0);group.add(mesh)
}
// Only render while the camera moves or the view changes.
const startAngle=-.245, startTarget=V(0,.86,0);
const anchors=[[-.692,.54,.312],[-.85,.955,.21],[-1.33,.295,.037],[.897,.56,.154],[1.49,.32,.015],[.6,1.62,.374]];
const mirrored=new Set([1,2,4,5]), order=[0,1,2,3,4,5];
const partAngles=[-.30,-.28,-.39,.28,.49,.33];
const control=document.querySelector('#degree'),zoomIn=document.querySelector('#zoom-in'),zoomOut=document.querySelector('#zoom-out');
const target=startTarget.clone(),projected=V(),pointers=new Map(),placed=[];
const clamp=(v,min,max)=>T.MathUtils.clamp(v,min,max);
const minZoom=1,maxZoom=2.9;
let angle=startAngle,zoom=1,active=true,raf=0,speed=0,goal=null,last=0,pinch=null,zoomLabel='';
let visible=true;
function draw(){
 if(!active||!visible||!canvas.clientWidth||!canvas.clientHeight)return;
 const width=canvas.clientWidth,height=canvas.clientHeight;
 cam.aspect=width/height;
 const base=(3.93+.47*Math.sin(angle)**2)*Math.max(1,1.77/cam.aspect);
 const distance=base/zoom;
 cam.position.set(target.x+distance*Math.sin(angle),target.y+distance*.162,target.z+distance*Math.cos(angle));
 cam.lookAt(target);cam.updateProjectionMatrix();renderer.render(scene,cam);
 const value=(Math.round(angle*180/pi)%360+360)%360+'° · '+Math.round(zoom*100)+'%';
 if(value!==zoomLabel){control.textContent=zoomLabel=value}
 zoomOut.disabled=zoom<=minZoom+.002;zoomIn.disabled=zoom>=maxZoom-.002;
 placed.length=0;
 function layout(i){
  const [x,y,z]=anchors[i],side=Math.cos(angle),both=mirrored.has(i);
  projected.set(x,y,both&&side<0?-z:z).project(cam);
  const px=(projected.x+1)*width/2,py=(1-projected.y)*height/2;
  let hide=px<17||px>width-17||py<17||py>height-17||projected.z>1||
   (!both&&side<.12)||(Math.abs(side)<.31&&x*Math.sin(angle)<0);
  if(!hide&&placed.some(([a,b])=>Math.hypot(px-a,py-b)<(width<500?36:42)))hide=true;
  const pin=pins[i];pin.hidden=hide;
  if(!hide){pin.style.left=px+'px';pin.style.top=py+'px';placed.push([px,py])}
 }
 layout(selected);for(const i of order)if(i!==selected)layout(i);
}
function resize(){
 if(!active||!visible||!host.clientWidth||!host.clientHeight)return;
 const ratio=Math.min(devicePixelRatio,host.clientWidth<500?1.75:1.5,1200/host.clientWidth);
 renderer.setSize(Math.round(host.clientWidth*ratio),Math.round(host.clientHeight*ratio),false);draw();
}
function step(now){
 raf=0;if(!active||!visible)return;
 const dt=Math.min(38,last?now-last:16);last=now;
 if(goal){
  const mix=reduce.matches?1:1-Math.exp(-dt/86);
  angle+=(goal.angle-angle)*mix;zoom+=(goal.zoom-zoom)*mix;target.lerp(goal.target,mix);
  if(mix===1||(Math.abs(goal.angle-angle)<.002&&Math.abs(goal.zoom-zoom)<.003&&target.distanceToSquared(goal.target)<.000004)){
   angle=goal.angle;zoom=goal.zoom;target.copy(goal.target);goal=null;
  }
 }else if(!pointers.size&&Math.abs(speed)>.00013){angle+=speed*dt;speed*=Math.exp(-dt/175)}
 draw();
 if(goal||(!pointers.size&&Math.abs(speed)>.00013))schedule();else last=0;
}
function schedule(){if(!raf&&active&&visible)raf=requestAnimationFrame(step)}
function aim(a,z=goal?.zoom??zoom,t=goal?.target??target){
 speed=0;goal={angle:angle+Math.atan2(Math.sin(a-angle),Math.cos(a-angle)),zoom:clamp(z,minZoom,maxZoom),target:t.clone()};schedule();
}
function nudge(factor){
 const z=clamp((goal?.zoom??zoom)*factor,minZoom,maxZoom);
 aim(goal?.angle??angle,z,z===minZoom?startTarget:(goal?.target??target));
}
function focusPart(i){
 if(!anchors[i])return;
 // Move the orbit target to the selected physical anchor, not its screen overlay.
 const z=canvas.clientWidth<500?2.1:2.35;
 aim(partAngles[i],z,V(...anchors[i]));
}
function gap(){
 const [p,q]=pointers.values();return Math.hypot(p.x-q.x,p.y-q.y);
}
canvas.addEventListener('pointerdown',e=>{
 if(e.button!==0||pointers.size>=2)return;
 canvas.setPointerCapture(e.pointerId);speed=0;goal=null;
 pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,t:e.timeStamp,type:e.pointerType});
 if(pointers.size===2){
  const [p,q]=pointers.values();if(p.type==='touch'&&q.type==='touch')pinch={start:Math.max(12,gap()),zoom,startTarget:target.clone()};
 }
});
canvas.addEventListener('pointermove',e=>{
 const p=pointers.get(e.pointerId);if(!p)return;
 const shift=(p.x-e.clientX)*5.1/Math.max(canvas.clientWidth,1);
 const elapsed=Math.max(12,e.timeStamp-p.t);
 p.x=e.clientX;p.y=e.clientY;p.t=e.timeStamp;
 if(pinch&&pointers.size===2){
  zoom=clamp(pinch.zoom*gap()/pinch.start,minZoom,maxZoom);speed=0;
  const mix=zoom<pinch.zoom?clamp((zoom-1)/Math.max(.001,pinch.zoom-1),0,1):1;
  target.copy(startTarget).lerp(pinch.startTarget,mix);
 }else if(pointers.size===1){
  angle+=shift;speed=reduce.matches?0:clamp(shift/elapsed,-.006,.006);
 }
 schedule();
});
function release(e){
 const p=pointers.get(e.pointerId);if(!p)return;
 if(pinch||pointers.size>1||e.type==='pointercancel'||e.timeStamp-p.t>80)speed=0;
 pointers.delete(e.pointerId);pinch=null;schedule();
}
for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,release);
canvas.addEventListener('keydown',e=>{
 if(!['ArrowLeft','ArrowRight','+','=','-','0','Home'].includes(e.key))return;
 e.preventDefault();
 if(e.key==='ArrowLeft'||e.key==='ArrowRight')aim(angle+(e.key==='ArrowRight'?1:-1)*pi/6);
 else if(e.key==='0'||e.key==='Home')aim(startAngle,1,startTarget);
 else nudge(e.key==='-'?1/1.23:1.23);
});
zoomIn.onclick=()=>nudge(1.23);zoomOut.onclick=()=>nudge(1/1.23);
document.querySelector('#ccw').onclick=()=>aim(angle-pi/4);
document.querySelector('#cw').onclick=()=>aim(angle+pi/4);
document.querySelector('#reset').onclick=()=>aim(startAngle,1,startTarget);
function mode(on){
 active=on;control.hidden=false;host.classList.toggle('model',on);
 document.querySelector('#view3').setAttribute('aria-pressed',String(on));
 document.querySelector('#view2').setAttribute('aria-pressed',String(!on));
 if(on){zoomLabel="";resize()}
 else{
  if(raf)cancelAnimationFrame(raf);raf=0;speed=0;goal=null;pinch=null;pointers.clear();
  pins.forEach((pin,i)=>{pin.hidden=false;pin.style.left=parts[i][0]+'%';pin.style.top=parts[i][1]+'%'});
 }
}
document.querySelector('#view3').onclick=()=>mode(true);
document.querySelector('#view2').onclick=()=>mode(false);
project.addEventListener('click',e=>{
 const btn=e.target.closest('[data-part]');
 if(btn&&active)focusPart(Number(btn.dataset.part));
});
mode(true);new ResizeObserver(resize).observe(host);
const onScreen=new IntersectionObserver(([entry])=>{
 visible=entry.isIntersecting;
 if(visible){resize();if(goal)schedule()}else{speed=0;last=0;if(raf)cancelAnimationFrame(raf);raf=0}
},{rootMargin:'80px'});
onScreen.observe(host);
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();mode(false)});
canvas.addEventListener('webglcontextrestored',()=>mode(true));
})();
