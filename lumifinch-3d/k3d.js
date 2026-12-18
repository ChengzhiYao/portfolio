/* Lumifinch · K3D — interactive 3D scenes for science lessons.
   Replaces the one-line "big text" teach visuals of chosen science pages with a 3D scene the child can drag, slide and tap.
   Which page gets which scene is listed in MAP below (skill id → teach index → scene). Nothing else in the course files changes.
   A scene mounts on any <div class="k3d" data-k3d="name"> that appears in the page (lesson video or step-by-step lesson),
   and stops and frees its WebGL context once the element leaves the page. Without WebGL, the page's original visual is shown. */
(function(root){'use strict';
if(typeof document==='undefined')return;
const zh=()=>root.K8_LANG==='zh'||(root.PLATFORM&&root.PLATFORM.LANG==='zh');
const L=(en,z)=>zh()?z:en;
const FONT='"Noto Sans SC","PingFang SC","Microsoft YaHei",system-ui,sans-serif';

/* ---------- which teach page becomes which scene ---------- */
const MAP={
 s5_space:{0:'spin'},
 s8_space:{0:'seasons',1:'moon'},
 s5_matter:{0:'particles'},
 s6_particles:{0:'particles',2:'particles'},
 s8_cells:{0:'cell'},
 s7_cells:{1:'cell'},
 s8_earth:{0:'plates'},
 s4_waves:{0:'wave',2:'wave'},
 s5_waves:{0:'wave'},
 s6_water:{0:'water',2:'water'},
 s6_solar:{0:'solar',2:'solar'}
};
const ORIG={};
function patch(){const SK=root.K8_SKILLS;if(!SK)return;
 for(const id in MAP){const sk=SK[id];if(!sk||!sk.teach)continue;
  for(const i in MAP[id]){const t=sk.teach[i];if(!t||t._k3d)continue;const key=id+':'+i;ORIG[key]=t.vis;
   t.vis=()=>'<div class="k3d" data-k3d="'+MAP[id][i]+'" data-k3k="'+key+'"></div>';t._k3d=1}}}
patch();
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',patch);

/* ---------- styles ---------- */
const css=`.k3d{position:relative;width:100%;height:100%;min-height:260px;border-radius:18px;overflow:hidden;background:#101536;color:#F3EFE4;font-family:${FONT};user-select:none;-webkit-user-select:none}
.kvis .k3d{height:min(60vh,440px)}
.k3d.lite{background:#F4EEDF;color:#1A2152}
.k3d canvas{display:block;width:100%;height:100%;touch-action:none;cursor:grab}
.k3d canvas:active{cursor:grabbing}
.k3d-info{position:absolute;right:12px;top:12px;max-width:min(270px,58%);background:rgba(13,17,48,.78);color:#F3EFE4;border-radius:14px;padding:10px 12px;font-size:14px;line-height:1.45}
.k3d.lite .k3d-info{background:rgba(255,255,255,.92);color:#1A2152;box-shadow:0 2px 10px rgba(26,33,82,.10)}
.k3d-info b{display:block;font-size:17px;margin-bottom:2px}
.k3d-info small{display:block;opacity:.8;font-size:13px;margin-top:4px}
.k3d-hint{position:absolute;left:12px;top:12px;font-size:12px;padding:5px 10px;border-radius:999px;background:rgba(13,17,48,.6);color:#E7E4F5;pointer-events:none}
.k3d.lite .k3d-hint{background:rgba(26,33,82,.08);color:#1A2152}
.k3d-ui{position:absolute;left:10px;right:10px;bottom:10px;display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center}
.k3d-ui button{min-height:40px;padding:6px 14px;border-radius:12px;border:1px solid rgba(255,255,255,.22);background:rgba(13,17,48,.72);color:#F3EFE4;font:500 14px ${FONT};cursor:pointer}
.k3d.lite .k3d-ui button{background:#fff;border-color:#DED6C3;color:#1A2152}
.k3d-ui button[aria-pressed=true]{background:#F5C451;border-color:#F5C451;color:#1A2152}
.k3d-ui label{display:flex;align-items:center;gap:8px;min-height:40px;padding:4px 12px;border-radius:12px;background:rgba(13,17,48,.72);font-size:14px;flex:1 1 220px;max-width:420px}
.k3d.lite .k3d-ui label{background:#fff;border:1px solid #DED6C3}
.k3d-ui input[type=range]{flex:1;accent-color:#F5C451;min-width:80px;height:28px}
.k3d.lite .k3d-ui input[type=range]{accent-color:#E0623F}
.k3d button:focus-visible,.k3d input:focus-visible{outline:3px solid #F5C451;outline-offset:2px}
.k2{display:grid;grid-template-columns:minmax(0,1.55fr) minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto;gap:0 4px;padding:10px}
.k2>svg{grid-column:1;grid-row:1;width:100%;height:100%;touch-action:none}
.k2 .k3d-info{position:static;grid-column:2;grid-row:1;align-self:center;max-width:none}
.k2 .k3d-ui{position:static;grid-column:1/3;grid-row:2;padding-top:6px}
.k2 .k3d-hint{display:none}
.k2 .drag{cursor:grab}.k2 .drag:active{cursor:grabbing}
@media (max-width:640px){.k2{grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto auto}.k2 .k3d-info{grid-column:1;grid-row:2;margin-top:6px}.k2 .k3d-ui{grid-column:1;grid-row:3}}
.k3d-moon{position:absolute;left:12px;bottom:64px;background:rgba(13,17,48,.78);border-radius:14px;padding:8px;text-align:center;font-size:12px}
.k3d-moon canvas{width:76px;height:76px;cursor:default}
@media (max-width:640px){.k3d-info{font-size:13px;max-width:62%}.k3d-info b{font-size:15px}.k3d-ui label{flex-basis:100%}.k3d-hint{display:none}}`;
function addCss(){if(document.getElementById('k3dcss'))return;const s=document.createElement('style');s.id='k3dcss';s.textContent=css;document.head.appendChild(s)}

/* ---------- three.js ---------- */
let threeP=null;
function loadThree(){if(root.THREE)return Promise.resolve(root.THREE);if(threeP)return threeP;
 threeP=new Promise((res,rej)=>{const s=document.createElement('script');s.src='three.min.js';s.onload=()=>res(root.THREE);s.onerror=e=>{threeP=null;rej(e)};document.head.appendChild(s)});return threeP}
function webgl(){try{const c=document.createElement('canvas');return !!(root.WebGLRenderingContext&&(c.getContext('webgl')||c.getContext('experimental-webgl')))}catch(e){return false}}

function sprite(T,text,o){o=o||{};const c=document.createElement('canvas'),x=c.getContext('2d'),fs=o.size||44;x.font='600 '+fs+'px '+FONT;
 const w=Math.ceil(x.measureText(text).width)+fs*.9,h=Math.ceil(fs*1.6);c.width=w;c.height=h;x.font='600 '+fs+'px '+FONT;
 if(o.bg){x.fillStyle=o.bg;const r=h/2;x.beginPath();x.moveTo(r,0);x.arcTo(w,0,w,h,r);x.arcTo(w,h,0,h,r);x.arcTo(0,h,0,0,r);x.arcTo(0,0,w,0,r);x.fill()}
 x.fillStyle=o.color||'#F3EFE4';x.textAlign='center';x.textBaseline='middle';x.fillText(text,w/2,h/2+1);
 const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;const s=new T.Sprite(new T.SpriteMaterial({map:t,depthWrite:false,depthTest:o.depth!==false}));
 const k=(o.scale||1)*.012;s.scale.set(w*k,h*k,1);s.renderOrder=5;return s}
function glow(T,col,size){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');const g=x.createRadialGradient(64,64,6,64,64,64);
 g.addColorStop(0,col);g.addColorStop(.35,col.replace(/[\d.]+\)$/,'0.35)'));g.addColorStop(1,col.replace(/[\d.]+\)$/,'0)'));x.fillStyle=g;x.fillRect(0,0,128,128);
 const s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),depthWrite:false,blending:T.AdditiveBlending}));s.scale.set(size,size,1);return s}
function stars(T,n,r){const g=new T.BufferGeometry(),p=[];for(let i=0;i<n;i++){const u=Math.random()*2-1,a=Math.random()*Math.PI*2,s=Math.sqrt(1-u*u);p.push(r*s*Math.cos(a),r*u,r*s*Math.sin(a))}
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));return new T.Points(g,new T.PointsMaterial({color:0xD8DBF2,size:.35,transparent:true,opacity:.7}))}
let EARTH=null;
function earthTex(T){if(EARTH)return EARTH;const W=1024,H=512,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
 const P=(lo,la)=>[(lo+180)/360*W,(90-la)/180*H];x.fillStyle='#2F6FB3';x.fillRect(0,0,W,H);
 const land=[[[-168,66],[-140,70],[-95,72],[-80,63],[-62,58],[-55,48],[-70,42],[-76,35],[-81,25],[-90,29],[-97,26],[-105,20],[-95,16],[-83,9],[-78,8],[-88,15],[-105,22],[-115,30],[-124,40],[-125,49],[-135,58],[-150,60],[-165,60]],
  [[-50,60],[-42,60],[-22,70],[-20,80],[-40,83],[-60,80],[-56,70]],
  [[-78,8],[-60,10],[-50,0],[-35,-6],[-40,-22],[-48,-28],[-58,-38],[-65,-55],[-72,-50],[-72,-30],[-70,-18],[-80,-5],[-80,2]],
  [[-17,15],[-17,21],[-10,30],[-5,36],[10,37],[20,32],[32,31],[35,28],[43,12],[51,12],[40,-2],[40,-15],[33,-26],[20,-35],[15,-28],[12,-15],[9,-1],[5,5],[-8,5],[-15,10]],
  [[-9,37],[-9,43],[-2,44],[-5,48],[5,53],[8,57],[5,62],[15,69],[30,70],[45,68],[70,73],[100,77],[140,72],[180,69],[180,64],[160,60],[142,52],[135,43],[127,35],[122,30],[120,22],[108,20],[105,10],[100,13],[98,8],[92,22],[80,15],[77,8],[72,20],[66,25],[57,25],[58,22],[53,17],[44,13],[38,22],[34,28],[35,33],[28,36],[22,37],[15,42],[8,44],[3,43],[-5,36]],
  [[114,-22],[122,-18],[131,-12],[137,-12],[142,-11],[146,-19],[153,-26],[150,-37],[140,-38],[131,-32],[115,-34]],
  [[-5,50],[1,51],[0,54],[-3,58],[-6,57],[-5,54]],[[130,31],[135,34],[140,36],[142,40],[141,45],[139,41],[135,35]]];
 x.fillStyle='#7FAE6A';x.strokeStyle='#5E8D4E';x.lineWidth=2;x.lineJoin='round';
 land.forEach(a=>{const p=a.map(v=>P(v[0],v[1]));x.beginPath();x.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++){const m=[(p[i-1][0]+p[i][0])/2,(p[i-1][1]+p[i][1])/2];x.quadraticCurveTo(p[i-1][0],p[i-1][1],m[0],m[1])}x.closePath();x.fill();x.stroke()});
 x.fillStyle='#EEF2F5';x.fillRect(0,P(0,-70)[1],W,H);x.fillRect(0,0,W,P(0,82)[1]);
 x.setLineDash([8,7]);x.lineWidth=1.6;x.strokeStyle='rgba(255,255,255,.55)';x.beginPath();x.moveTo(0,H/2);x.lineTo(W,H/2);x.stroke();x.setLineDash([]);
 const n=P(-74,40.7);x.fillStyle='#F5C451';x.strokeStyle='#1A2152';x.lineWidth=3;x.beginPath();x.arc(n[0],n[1],8,0,Math.PI*2);x.fill();x.stroke();
 EARTH=c;return c}
function earthMesh(T,r){const t=new T.CanvasTexture(earthTex(T));t.encoding=T.sRGBEncoding;t.anisotropy=4;
 return new T.Mesh(new T.SphereGeometry(r,64,48),new T.MeshStandardMaterial({map:t,roughness:.85,metalness:0}))}
/* a point on the earth texture (lon, lat in degrees) in the sphere's local space, matching three.js sphere UVs */
function lonLat(T,lo,la,r){const phi=(lo+180)/360*Math.PI*2,th=(90-la)/180*Math.PI;return new T.Vector3(-r*Math.cos(phi)*Math.sin(th),r*Math.cos(th),r*Math.sin(phi)*Math.sin(th))}

/* ---------- the shared rig: renderer, camera, drag to turn, controls, info box ---------- */
function rig(el,T,o){
 const r=new T.WebGLRenderer({antialias:true,alpha:true});r.setPixelRatio(Math.min(2,root.devicePixelRatio||1));r.outputEncoding=T.sRGBEncoding;
 el.appendChild(r.domElement);const scene=new T.Scene();const cam=new T.PerspectiveCamera(o.fov||40,1,.1,600);cam.position.set(o.cam[0],o.cam[1],o.cam[2]);cam.lookAt(o.look?new T.Vector3(...o.look):new T.Vector3());
 const piv=new T.Group();scene.add(piv);if(o.tilt)piv.rotation.x=o.tilt;
 const K=chrome(el);Object.assign(K,{T,r,scene,cam,piv,tick:null,click:null,t:0,alive:true});const {info,ui}=K;const hint=K.hint;
 let down=null,moved=0;const cv=r.domElement;
 cv.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY};moved=0;try{cv.setPointerCapture(e.pointerId)}catch(x){}});
 cv.addEventListener('pointermove',e=>{if(!down)return;const dx=e.clientX-down.x,dy=e.clientY-down.y;moved+=Math.abs(dx)+Math.abs(dy);down={x:e.clientX,y:e.clientY};
  piv.rotation.y+=dx*.008;piv.rotation.x=Math.max(-1.1,Math.min(1.1,piv.rotation.x+dy*.006));hint.style.display='none'});
 const up=e=>{if(down&&moved<6&&K.click){const b=cv.getBoundingClientRect();K.click(new T.Vector2((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1))}down=null};
 cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',()=>{down=null});
 K.pick=(v,list)=>{const rc=new T.Raycaster();rc.setFromCamera(v,cam);const h=rc.intersectObjects(list,true);return h[0]||null};
 const size=()=>{const w=el.clientWidth||1,h=el.clientHeight||1;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();if(o.fit)o.fit(K,w/h)};
 K.ro=new ResizeObserver(size);K.ro.observe(el);size();
 let last=performance.now();
 const loop=now=>{if(!K.alive)return;if(!el.isConnected){stop(K);return}const dt=Math.min(.05,(now-last)/1000);last=now;
  if(!document.hidden){K.t+=dt;if(K.tick)K.tick(dt,K.t);r.render(scene,cam)}requestAnimationFrame(loop)};
 requestAnimationFrame(loop);return K}
/* info box, hint and the control row, shared by 3D and flat scenes */
function chrome(el){
 const info=document.createElement('div');info.className='k3d-info';info.setAttribute('aria-live','polite');el.appendChild(info);
 const hint=document.createElement('div');hint.className='k3d-hint';hint.textContent=L('Drag to turn','拖动可以转着看');el.appendChild(hint);
 const ui=document.createElement('div');ui.className='k3d-ui';el.appendChild(ui);
 const K={el,info,ui,hint};
 K.btns=(opts,val,on)=>{const w=document.createElement('div');w.style.cssText='display:flex;gap:8px;flex-wrap:wrap;justify-content:center';w.setAttribute('role','group');
  opts.forEach(([k,lab])=>{const b=document.createElement('button');b.type='button';b.textContent=lab;b.setAttribute('aria-pressed',k===val);b.onclick=()=>{w.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));on(k)};w.appendChild(b)});ui.appendChild(w);return w};
 K.toggle=(lab,val,on)=>{const b=document.createElement('button');b.type='button';b.textContent=lab;b.setAttribute('aria-pressed',!!val);b.onclick=()=>{val=!val;b.setAttribute('aria-pressed',val);on(val)};ui.appendChild(b);return b};
 K.range=(lab,min,max,step,val,on)=>{const l=document.createElement('label');const s=document.createElement('span');s.textContent=lab;const i=document.createElement('input');i.type='range';i.min=min;i.max=max;i.step=step;i.value=val;i.setAttribute('aria-label',lab);
  i.oninput=()=>on(+i.value);l.appendChild(s);l.appendChild(i);ui.appendChild(l);return i};
 K.say=(title,body,note)=>{const k=title+'|'+body+'|'+note;if(K._said===k)return;K._said=k;info.innerHTML='';const b=document.createElement('b');b.textContent=title;info.appendChild(b);if(body){const s=document.createElement('span');s.textContent=body;info.appendChild(s)}if(note){const n=document.createElement('small');n.textContent=note;info.appendChild(n)}};
 return K}
function stop(K){K.alive=false;try{K.ro.disconnect()}catch(e){}
 try{K.scene.traverse(o=>{if(o.geometry)o.geometry.dispose();const m=o.material;if(m){(Array.isArray(m)?m:[m]).forEach(x=>{if(x.map)x.map.dispose();x.dispose()})}})}catch(e){}
 try{K.r.dispose();K.r.forceContextLoss()}catch(e){}}

const SCENES={};

/* ---------- Earth spinning: day and night ---------- */
SCENES.spin=(el,T)=>{const K=rig(el,T,{cam:[0,1,10.5],tilt:.2,fit:(K,a)=>{K.cam.position.z=a<1?15:10.5}});const {scene,piv}=K;
 scene.add(stars(T,700,120));const sun=new T.DirectionalLight(0xfff1d6,1.6);sun.position.set(30,0,0);scene.add(sun);scene.add(new T.AmbientLight(0x8a92c8,.12));
 const sg=glow(T,'rgba(255,210,110,1)',8);sg.position.set(7.5,0,-2);scene.add(sg);const sunLab=sprite(T,L('← sunlight','← 阳光'),{size:40,color:'#F5C451',depth:false});sunLab.position.set(4.6,-2.4,0);scene.add(sunLab);
 const tg=new T.Group();tg.rotation.z=-23.44*Math.PI/180;piv.add(tg);const e=earthMesh(T,2);tg.add(e);
 const ax=new T.Mesh(new T.CylinderGeometry(.03,.03,5,8),new T.MeshBasicMaterial({color:0xE0623F}));tg.add(ax);
 const ny=lonLat(T,-74,40.7,2);let play=true;const pb=K.toggle(L('Spinning','正在自转'),true,v=>{play=v;pb.textContent=v?L('Spinning','正在自转'):L('Paused','已暂停')});
 const rg=K.range(L('Turn Earth','转动地球'),0,360,1,0,v=>{e.rotation.y=v*Math.PI/180});
 const w=new T.Vector3();
 K.tick=dt=>{if(play){e.rotation.y=(e.rotation.y+dt*.5)%(Math.PI*2);rg.value=Math.round(e.rotation.y*180/Math.PI)}
  w.copy(ny);e.localToWorld(w);piv.worldToLocal(w);const ang=Math.atan2(-w.z,w.x);let hr=(12+ang/(Math.PI*2)*24+24)%24;const day=hr>6&&hr<18;
  const hh=Math.floor(hr),mm=Math.floor((hr-hh)*60/15)*15;K.say(L('New York: ','纽约：')+(day?L('daytime','白天'):L('night','夜晚')),L('About ','大约当地 ')+String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0'),L('One full spin = 24 hours. The side facing the sun has day.','转一整圈 = 24 小时。朝着太阳的一面是白天。'))};
 return K};

/* ---------- seasons: tilted Earth going around the sun ---------- */
SCENES.seasons=(el,T)=>{const K=rig(el,T,{cam:[0,15,25],fov:42,fit:(K,a)=>{K.cam.position.set(0,15,a<1?36:25);K.cam.lookAt(0,-1,0)}});const {scene,piv}=K;
 scene.add(stars(T,900,150));const sun=new T.Mesh(new T.SphereGeometry(2.4,40,28),new T.MeshBasicMaterial({color:0xFFD36B}));piv.add(sun);piv.add(glow(T,'rgba(255,200,100,1)',12));
 piv.add(new T.PointLight(0xfff1d6,1.8,0));scene.add(new T.AmbientLight(0x8a92c8,.15));
 const R=12,op=[];for(let i=0;i<=160;i++){const a=i/160*Math.PI*2;op.push(R*Math.cos(a),0,R*Math.sin(a))}const og=new T.BufferGeometry();og.setAttribute('position',new T.Float32BufferAttribute(op,3));
 piv.add(new T.Line(og,new T.LineBasicMaterial({color:0x8D93C9,transparent:true,opacity:.5})));
 const th=d=>Math.PI+(d-172)/365.25*Math.PI*2;
 [[172,L('June','6月')],[355,L('December','12月')],[80,L('March','3月')],[266,L('September','9月')]].forEach(([d,t])=>{const a=th(d),s=sprite(T,t,{size:40,color:'#C9CCE8',scale:2.4});s.position.set((R+3)*Math.cos(a),.4,(R+2.6)*Math.sin(a));piv.add(s)});
 const eg=new T.Group();piv.add(eg);const tg=new T.Group();eg.add(tg);const e=earthMesh(T,1.5);tg.add(e);
 const ax=new T.Mesh(new T.CylinderGeometry(.05,.05,4.6,8),new T.MeshBasicMaterial({color:0xE0623F}));tg.add(ax);const nl=sprite(T,'N',{size:40,color:'#E0623F',scale:1.8});nl.position.y=2.7;tg.add(nl);
 let day=172,tilt=true,cur=23.44,play=false;const months=[31,28,31,30,31,30,31,31,30,31,30,31];
 const date=d=>{let m=0;d=Math.round(d);while(d>months[m]){d-=months[m];m++}return zh()?(m+1)+'月'+d+'日':['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][m]+' '+d};
 const rg=K.range(L('Date','日期'),1,365,1,day,v=>{day=v;place()});
 const pb=K.toggle(L('Play a year','播放一年'),false,v=>{play=v});
 K.toggle(L('Tilt 23.5°','地轴倾斜 23.5°'),true,v=>{tilt=v});
 const place=()=>{const a=th(day);eg.position.set(R*Math.cos(a),0,R*Math.sin(a))};place();
 K.tick=dt=>{if(play){day+=dt*22;if(day>365)day-=365;rg.value=Math.round(day);place()}
  cur+=((tilt?23.44:0)-cur)*Math.min(1,dt*4);tg.rotation.z=-cur*Math.PI/180;e.rotation.y+=dt*.6;
  const dec=Math.asin(-Math.cos(th(day))*Math.sin(cur*Math.PI/180))*180/Math.PI;let c=-Math.tan(40.7*Math.PI/180)*Math.tan(dec*Math.PI/180);c=Math.max(-1,Math.min(1,c));
  const hrs=2*Math.acos(c)*180/Math.PI/15,alt=90-40.7+dec,tm=Math.round(hrs*60),h=Math.floor(tm/60),mi=tm%60;
  const sz=cur<1?L('No seasons','没有四季'):dec>4?L('Summer in New York','纽约是夏天'):dec<-4?L('Winter in New York','纽约是冬天'):L('Spring or fall','春天或秋天');
  K.say(date(day)+' · '+sz,L('Daylight ','白天 ')+h+L(' h ',' 小时 ')+mi+L(' min',' 分')+L(' · noon sun ',' · 正午太阳高 ')+alt.toFixed(0)+'°',
   cur<1?L('With no tilt, every day is about 12 hours long.','地轴不倾斜，每天都是约 12 小时白天。'):L('Seasons come from the tilt, not from distance.','四季来自地轴倾斜，不是离太阳远近。'))};
 return K};

/* ---------- moon phases ---------- */
SCENES.moon=(el,T)=>{const K=rig(el,T,{cam:[0,13,13],fov:42,fit:(K,a)=>{K.cam.position.set(0,a<1?17:13,a<1?17:13);K.cam.lookAt(0,0,0)}});const {scene,piv}=K;
 scene.add(stars(T,800,150));const sun=new T.DirectionalLight(0xfff1d6,1.7);sun.position.set(40,0,0);scene.add(sun);scene.add(new T.AmbientLight(0x8a92c8,.1));
 const sl=sprite(T,L('← sunlight','← 阳光'),{size:40,color:'#F5C451',scale:1.8,depth:false});sl.position.set(8.2,0,1.2);piv.add(sl);
 const e=earthMesh(T,1.6);piv.add(e);const R=6.5,op=[];for(let i=0;i<=120;i++){const a=i/120*Math.PI*2;op.push(R*Math.cos(a),0,R*Math.sin(a))}const og=new T.BufferGeometry();og.setAttribute('position',new T.Float32BufferAttribute(op,3));
 piv.add(new T.Line(og,new T.LineBasicMaterial({color:0x8D93C9,transparent:true,opacity:.45})));
 const m=new T.Mesh(new T.SphereGeometry(.6,40,28),new T.MeshStandardMaterial({color:0xD9D6CC,roughness:1}));piv.add(m);
 const box=document.createElement('div');box.className='k3d-moon';const cv=document.createElement('canvas');cv.width=cv.height=152;const cap=document.createElement('div');cap.textContent=L('From Earth','从地球看');box.appendChild(cv);box.appendChild(cap);el.appendChild(box);
 const cx=cv.getContext('2d');
 const draw=a=>{const r=66,c=Math.cos(a),wax=Math.sin(a)>=0;cx.clearRect(0,0,152,152);cx.save();cx.translate(76,76);cx.fillStyle='#2A2F55';cx.beginPath();cx.arc(0,0,r,0,Math.PI*2);cx.fill();cx.fillStyle='#EEEADF';
  for(let y=-r;y<=r;y++){const half=Math.sqrt(r*r-y*y),t=c*half;if(wax)cx.fillRect(t,y,half-t,1.2);else cx.fillRect(-half,y,half-t,1.2)}cx.restore()};
 let d=7.4,play=false;const rg=K.range(L('Day of the cycle','第几天'),0,29.5,.1,d,v=>{d=v});K.toggle(L('Play a month','播放一个月'),false,v=>{play=v});
 const names=zh()?['新月','娥眉月','上弦月','盈凸月','满月','亏凸月','下弦月','残月']:['New moon','Waxing crescent','First quarter','Waxing gibbous','Full moon','Waning gibbous','Last quarter','Waning crescent'];
 K.tick=dt=>{if(play){d=(d+dt*2.2)%29.5;rg.value=d}const a=d/29.5*Math.PI*2;m.position.set(R*Math.cos(a),0,-R*Math.sin(a));e.rotation.y+=dt*.4;draw(a);
  const k=Math.round(d/29.5*8)%8;K.say(names[k],L('Day ','第 ')+d.toFixed(0)+L(' of 29.5',' 天 / 共 29.5 天'),L('Half the moon is always lit. We see different amounts of that half.','月亮总有一半被照亮，我们看到的那部分在变。'))};
 return K};

/* ---------- particles: solid, liquid, gas ---------- */
SCENES.particles=(el,T)=>{el.classList.add('lite');const K=rig(el,T,{cam:[-1.6,1.2,11.5],tilt:.15,look:[-.8,-.3,0],fit:(K,a)=>{K.cam.position.z=a<1?17:11.5}});const {scene,piv}=K;
 scene.add(new T.AmbientLight(0xffffff,.65));const dl=new T.DirectionalLight(0xffffff,.8);dl.position.set(4,6,6);scene.add(dl);
 const S=2.2;piv.add(new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(S*2,S*2,S*2)),new T.LineBasicMaterial({color:0x1A2152,transparent:true,opacity:.35})));
 const N=64,P=[],geo=new T.SphereGeometry(.2,18,12);
 for(let i=0;i<N;i++){const gx=i%4,gy=Math.floor(i/16),gz=Math.floor(i/4)%4;const home=new T.Vector3((gx-1.5)*.46,-S+.3+gy*.46,(gz-1.5)*.46);
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({color:0x2F6FB3,roughness:.5}));mesh.position.copy(home);piv.add(mesh);
  P.push({m:mesh,home,v:new T.Vector3(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize(),ph:Math.random()*9})}
 let temp=-10;const rg=K.range(L('Temperature','温度'),-30,130,1,temp,v=>{temp=v});
 K.btns([['-10',L('Ice','冰')],['40',L('Water','水')],['110',L('Steam','水蒸气')]],'-10',k=>{temp=+k;rg.value=temp});
 const cold=new T.Color(0x2F6FB3),hot=new T.Color(0xE0623F),tmp=new T.Color();
 K.tick=(dt,t)=>{const st=temp<0?0:temp<100?1:2,heat=Math.max(0,Math.min(1,(temp+30)/160));tmp.copy(cold).lerp(hot,heat);
  P.forEach((p,i)=>{p.m.material.color.copy(tmp);const pos=p.m.position;
   if(st===0){const a=.03+heat*.06;pos.set(p.home.x+Math.sin(t*17+p.ph)*a,p.home.y+Math.sin(t*19+p.ph*2)*a,p.home.z+Math.cos(t*15+p.ph)*a)}
   else{const sp=st===1?.9+heat:3.2+heat*2.5,top=st===1?-S+1.5:S-.2;pos.addScaledVector(p.v,sp*dt);
    if(st===1)p.v.add(new T.Vector3((Math.random()-.5)*.3,(Math.random()-.5)*.3-.05,(Math.random()-.5)*.3)).normalize();
    ['x','y','z'].forEach(k=>{const lo=-S+.2,hi=k==='y'?top:S-.2;if(pos[k]<lo){pos[k]=lo;p.v[k]=Math.abs(p.v[k])}if(pos[k]>hi){pos[k]=hi;p.v[k]=-Math.abs(p.v[k])}})}});
  K.say([L('Solid','固体'),L('Liquid','液体'),L('Gas','气体')][st]+' · '+temp+'°C',
   [L('Particles packed tight, only vibrating in place.','粒子挤得很紧，只在原地振动。'),L('Particles stay close but slide past each other.','粒子靠得近，但能互相滑动。'),L('Particles fly fast and spread out to fill the box.','粒子飞得很快，散开充满整个盒子。')][st],
   L('Hotter = particles move faster.','越热，粒子动得越快。'))};
 return K};

/* ---------- cell: animal or plant, tap a part ---------- */
SCENES.cell=(el,T)=>{el.classList.add('lite');const K=rig(el,T,{cam:[-1.5,0,14],look:[-1,-.4,0],fit:(K,a)=>{K.cam.position.z=a<1?20:14}});const {scene,piv}=K;
 scene.add(new T.AmbientLight(0xffffff,.6));const dl=new T.DirectionalLight(0xffffff,.8);dl.position.set(5,6,8);scene.add(dl);
 const INFO={membrane:[L('Cell membrane','细胞膜'),L('Controls what goes in and out.','控制什么能进出细胞。'),L('Plant and animal','动植物都有')],
  nucleus:[L('Nucleus','细胞核'),L('Holds the DNA and directs the cell.','储存 DNA，指挥整个细胞。'),L('Plant and animal','动植物都有')],
  mito:[L('Mitochondria','线粒体'),L('Release energy from sugar.','把糖里的能量释放出来，是「能量工厂」。'),L('Plant and animal','动植物都有')],
  er:[L('Endoplasmic reticulum','内质网'),L('Makes and moves proteins.','制造并运送蛋白质。'),L('Plant and animal','动植物都有')],
  golgi:[L('Golgi apparatus','高尔基体'),L('Packs and ships proteins.','给蛋白质加工、打包、送出去。'),L('Plant and animal','动植物都有')],
  wall:[L('Cell wall','细胞壁'),L('A stiff outer layer that supports the plant.','硬硬的外层，撑起整株植物。'),L('Plant only','只有植物细胞有')],
  chloro:[L('Chloroplast','叶绿体'),L('Uses sunlight to make sugar (photosynthesis).','用阳光制造糖，进行光合作用。'),L('Plant only','只有植物细胞有')],
  vacuole:[L('Central vacuole','中央液泡'),L('Stores water and keeps the cell firm.','储存水分，让细胞保持饱满。'),L('Big in plant cells','植物细胞里特别大')]};
 const mat=(c,o)=>new T.MeshStandardMaterial({color:c,roughness:.45,transparent:o<1,opacity:o,depthWrite:o>=.9});
 const pick=[];let sel=null;const add=(g,m,key,p)=>{m.userData.key=key;m.userData.col=m.material.color.getHex();if(p)m.position.set(...p);g.add(m);pick.push(m);return m};
 const animal=new T.Group(),plant=new T.Group();piv.add(animal);piv.add(plant);
 add(animal,new T.Mesh(new T.SphereGeometry(4,48,36),new T.MeshStandardMaterial({color:0x8FB8F5,transparent:true,opacity:.18,side:T.DoubleSide,depthWrite:false})),'membrane');
 const kids=(g,nucP)=>{add(g,new T.Mesh(new T.SphereGeometry(1.15,40,28),mat(0x6C5BD4,.95)),'nucleus',nucP);
  for(let i=0;i<3;i++){const t=new T.Mesh(new T.TorusGeometry(1.55+i*.25,.07,8,70,Math.PI*1.3),mat(0x14A383,.95));t.rotation.set(Math.PI/2+i*.25,i*.6,1+i*.4);add(g,t,'er',nucP)}
  for(let i=0;i<4;i++){const gg=new T.Mesh(new T.TorusGeometry(.7-i*.08,.1,8,32,Math.PI*.9),mat(0xD97B1F,1));gg.rotation.set(1.3,0,-.4);add(g,gg,'golgi',[2.1,-1.2+i*.2,.8])}
  [[2.4,1.4,.4],[-2.4,-1.3,.9],[1,2.4,-.6],[-1.6,2,1.2],[-.4,-2.5,-1]].forEach((p,i)=>{const m=new T.Mesh(new T.CapsuleGeometry(.24,.5,6,12),mat(0xE85D94,1));m.rotation.set(i,i*1.7,i*.6);add(g,m,'mito',p)})};
 kids(animal,[-.4,.3,0]);
 const wall=add(plant,new T.Mesh(new T.BoxGeometry(8.2,6.2,5.2),new T.MeshStandardMaterial({color:0x5E9E4A,transparent:true,opacity:.22,depthWrite:false})),'wall');
 plant.add(new T.LineSegments(new T.EdgesGeometry(wall.geometry),new T.LineBasicMaterial({color:0x3F7A30})));
 add(plant,new T.Mesh(new T.BoxGeometry(7.7,5.7,4.7),new T.MeshStandardMaterial({color:0x8FB8F5,transparent:true,opacity:.12,depthWrite:false})),'membrane');
 const vac=new T.Mesh(new T.SphereGeometry(1.9,36,24),mat(0x9ED2F0,.55));vac.scale.set(1.3,1,1);add(plant,vac,'vacuole',[.6,.1,0]);
 kids(plant,[-2.4,1.2,.4]);plant.children.filter(c=>c.userData.key==='golgi').forEach(c=>c.position.x=-1.3);
 [[2.9,1.8,1.4],[-3,-1.8,1.4],[2.8,-1.9,-1.4],[-.5,2.3,1.6],[.8,-2.3,1.6],[3.2,.1,-1.6]].forEach((p,i)=>{const c=new T.Mesh(new T.SphereGeometry(.42,24,16),mat(0x3F9E3A,1));c.scale.set(1.5,.75,.9);c.rotation.set(i,i*.8,0);add(plant,c,'chloro',p)});
 let kind='animal';const show=()=>{animal.visible=kind==='animal';plant.visible=kind==='plant';select(null)};
 K.btns([['animal',L('Animal cell','动物细胞')],['plant',L('Plant cell','植物细胞')]],'animal',k=>{kind=k;show()});
 const select=key=>{sel=key;pick.forEach(m=>{const on=!key||m.userData.key===key;m.material.color.setHex(m.userData.col);m.material.emissive&&m.material.emissive.setHex(key&&m.userData.key===key?0x3A3010:0x000000)});
  if(!key)K.say(kind==='animal'?L('Animal cell','动物细胞'):L('Plant cell','植物细胞'),L('Tap any part to see its job.','点任意一个部分，看它负责什么。'),kind==='plant'?L('Find the 3 parts only plants have.','找一找：哪 3 个部分只有植物细胞有？'):L('Animal cells have no cell wall or chloroplasts.','动物细胞没有细胞壁和叶绿体。'));
  else{const I=INFO[key];K.say(I[0],I[1],I[2])}};
 K.click=v=>{const h=K.pick(v,pick.filter(m=>m.parent.visible));let key=h?h.object.userData.key:null;
  if(h&&(key==='membrane'||key==='wall')){const deeper=K.pick(v,pick.filter(m=>m.parent.visible&&m.userData.key!=='membrane'&&m.userData.key!=='wall'));if(deeper)key=deeper.object.userData.key}select(key===sel?null:key)};
 show();K.tick=dt=>{piv.rotation.y+=dt*.08};return K};

/* ---------- Earth's layers and moving plates ---------- */
SCENES.plates=(el,T)=>{const K=rig(el,T,{cam:[-1,1.5,13.5],tilt:.25,look:[-.6,-.4,0],fit:(K,a)=>{K.cam.position.z=a<1?19:13.5}});const {scene,piv}=K;
 scene.add(stars(T,500,120));scene.add(new T.AmbientLight(0xffffff,.55));const dl=new T.DirectionalLight(0xffffff,.9);dl.position.set(-4,6,8);scene.add(dl);
 const globe=new T.Group();piv.add(globe);const cut=Math.PI*1.5;
 [[3,0x7FAE6A,'crust'],[2.82,0xE0823F,'mantle'],[1.6,0xF2A93B,'outer'],[.85,0xFFE08A,'inner']].forEach(([r,c,k],i)=>{const m=new T.Mesh(new T.SphereGeometry(r,56,40,0,i===3?Math.PI*2:cut),new T.MeshStandardMaterial({color:c,side:T.DoubleSide,roughness:.8}));m.rotation.y=Math.PI*.75;globe.add(m)});
 const lb=[[L('Crust (plates)','地壳（板块）'),[3.3,2.4,0]],[L('Mantle','地幔'),[1.9,1.5,2.4]],[L('Outer core (liquid)','外核（液态）'),[1.4,-.3,2.6]],[L('Inner core (solid)','内核（固态）'),[.2,-1.6,2.6]]];
 lb.forEach(([t,p])=>{const s=sprite(T,t,{size:30,bg:'rgba(13,17,48,.75)',depth:false,scale:.8});s.position.set(...p);globe.add(s)});
 const blk=new T.Group();piv.add(blk);const man=new T.Mesh(new T.BoxGeometry(9,1.2,3.4),new T.MeshStandardMaterial({color:0xE0823F,roughness:.9}));man.position.y=-1.4;blk.add(man);
 const pm=new T.MeshStandardMaterial({color:0x7FAE6A,roughness:.85}),pa=new T.Mesh(new T.BoxGeometry(4.2,.8,3.2),pm),pb=new T.Mesh(new T.BoxGeometry(4.2,.8,3.2),pm.clone());pb.material.color.setHex(0x9C8E6A);blk.add(pa);blk.add(pb);
 const mtn=new T.Mesh(new T.ConeGeometry(1.6,1,6),new T.MeshStandardMaterial({color:0x8B7B5B,flatShading:true}));blk.add(mtn);const cap=new T.Mesh(new T.ConeGeometry(.55,.4,6),new T.MeshStandardMaterial({color:0xF4F4F0,flatShading:true}));blk.add(cap);
 const lava=new T.Mesh(new T.BoxGeometry(1,.75,3.1),new T.MeshStandardMaterial({color:0xFF5A1F,emissive:0xC2410C,emissiveIntensity:.8}));blk.add(lava);
 const ar=['→','←','←','→'].map(c=>{const a=sprite(T,c,{size:64,color:'#F5C451',depth:false});blk.add(a);return a});
 let mode='layers',my=0;const sl=K.range(L('Millions of years','几百万年'),0,100,1,0,v=>{my=v});sl.parentNode.style.display='none';
 K.btns([['layers',L('Inside Earth','地球内部')],['col',L('Plates collide','板块相撞')],['sep',L('Plates pull apart','板块分开')]],'layers',k=>{mode=k;my=0;sl.value=0;sl.parentNode.style.display=k==='layers'?'none':''});
 K.tick=dt=>{globe.visible=mode==='layers';blk.visible=!globe.visible;if(globe.visible){globe.rotation.y=Math.sin(K.t*.35)*.35;
   K.say(L('Inside Earth','地球内部'),L('Crust, mantle, outer core, inner core.','地壳、地幔、外核、内核。'),L('The crust is broken into plates that ride on the mantle.','地壳碎成很多板块，漂在地幔上缓慢移动。'));return}
  const f=my/100;if(mode==='col'){pa.position.set(-2.3+f*.25,0,0);pb.position.set(2.3-f*.25,0,0);mtn.visible=cap.visible=f>.02;mtn.scale.set(1,.1+f*2.6,1);mtn.position.set(0,.4+(.1+f*2.6)*.5,0);cap.position.set(0,.4+(.1+f*2.6)-.1,0);cap.scale.setScalar(Math.max(.01,f));lava.visible=false;
    ar[0].position.set(-2.4,1.4,1.8);ar[1].position.set(2.4,1.4,1.8);
    K.say(L('Plates collide','板块相撞'),L('The crust crumples upward into mountains.','地壳被挤得往上拱，形成山脉。'),L('This is how the Himalayas formed.','喜马拉雅山就是这样形成的。'))}
  else{pa.position.set(-2.3-f*.9,0,0);pb.position.set(2.3+f*.9,0,0);mtn.visible=cap.visible=false;lava.visible=f>.02;lava.scale.set(Math.max(.01,f*1.8),1,1);lava.position.set(0,-.05,0);ar[2].position.set(-3.4-f*.9,1.4,1.8);ar[3].position.set(3.4+f*.9,1.4,1.8);
    K.say(L('Plates pull apart','板块分开'),L('Magma rises into the gap and cools into new crust.','岩浆从缝里涌上来，冷却后变成新的地壳。'),L('This is how the Atlantic Ocean keeps widening.','大西洋就这样每年变宽几厘米。'))}
  ar.forEach((a,i)=>a.visible=(mode==='col')===(i<2))};
 return K};

/* ---------- waves ---------- */
SCENES.wave=(el,T)=>{el.classList.add('lite');const K=rig(el,T,{cam:[0,6,13],tilt:.05,look:[0,-.4,0],fit:(K,a)=>{K.cam.position.z=a<1?20:13}});const {scene,piv}=K;
 scene.add(new T.AmbientLight(0xffffff,.55));const dl=new T.DirectionalLight(0xffffff,.9);dl.position.set(-3,8,6);scene.add(dl);
 const g=new T.PlaneGeometry(14,6,140,40);g.rotateX(-Math.PI/2);const base=g.attributes.position.array.slice();
 const water=new T.Mesh(g,new T.MeshStandardMaterial({color:0x2F78BF,roughness:.35,metalness:.05,flatShading:false,side:T.DoubleSide}));piv.add(water);
 const duck=new T.Group(),dm=new T.MeshStandardMaterial({color:0xF5C451,roughness:.6});const b=new T.Mesh(new T.SphereGeometry(.42,24,16),dm);b.scale.set(1.25,.8,1);duck.add(b);
 const h=new T.Mesh(new T.SphereGeometry(.26,20,14),dm);h.position.set(.38,.42,0);duck.add(h);const bk=new T.Mesh(new T.ConeGeometry(.09,.24,10),new T.MeshStandardMaterial({color:0xE0623F}));bk.rotation.z=-Math.PI/2;bk.position.set(.66,.4,0);duck.add(bk);
 const ey=new T.Mesh(new T.SphereGeometry(.04,8,6),new T.MeshBasicMaterial({color:0x1A2152}));ey.position.set(.5,.5,.16);duck.add(ey);duck.position.z=1.2;piv.add(duck);
 const crest=sprite(T,L('crest','波峰'),{size:34,color:'#1A2152',bg:'rgba(255,255,255,.9)',depth:false}),trough=sprite(T,L('trough','波谷'),{size:34,color:'#1A2152',bg:'rgba(255,255,255,.9)',depth:false});piv.add(crest);piv.add(trough);
 const arrow=sprite(T,L('energy moves this way →','能量往这边走 →'),{size:32,color:'#E0623F',depth:false});arrow.position.set(-3.2,-2.2,3.2);piv.add(arrow);
 let A=.6,lam=4;K.range(L('Amplitude','振幅'),.1,1.2,.05,A,v=>{A=v});K.range(L('Wavelength','波长'),2,8,.1,lam,v=>{lam=v});
 const y=(x,t)=>A*Math.sin(2*Math.PI*(x/lam)-t*2.4);
 K.tick=(dt,t)=>{const p=g.attributes.position.array;for(let i=0;i<p.length;i+=3)p[i+1]=y(base[i],t);g.attributes.position.needsUpdate=true;g.computeVertexNormals();
  duck.position.y=y(0,t)+.1;duck.rotation.z=Math.cos(2*Math.PI*(0/lam)-t*2.4)*A*.5;
  let cx=((t*2.4/(2*Math.PI)+.25)*lam)%lam;if(cx>3)cx-=lam;crest.position.set(cx,A+.8,-2.2);const tx=cx+lam/2>5?cx-lam/2:cx+lam/2;trough.position.set(tx,-A-.6,-2.2);
  K.say(L('Watch the duck','看那只小鸭子'),L('The wave moves forward, but the duck only bobs up and down.','波一直往前走，小鸭子却只在原地上下浮动。'),L('Amplitude ','振幅 ')+A.toFixed(2)+L(' · wavelength ',' · 波长 ')+lam.toFixed(1)+L('. Bigger amplitude = more energy.','。振幅越大，能量越多。'))};
 return K};

/* ---------- the water cycle ---------- */
SCENES.water=(el,T)=>{el.classList.add('lite');const K=rig(el,T,{cam:[-2,5,17],tilt:.12,look:[-1.2,1.2,0],fit:(K,a)=>{K.cam.position.z=a<1?25:17}});const {scene,piv}=K;
 scene.add(new T.AmbientLight(0xffffff,.6));const dl=new T.DirectionalLight(0xfff1d6,.9);dl.position.set(-6,8,6);scene.add(dl);
 const sea=new T.Mesh(new T.BoxGeometry(6,.6,5),new T.MeshStandardMaterial({color:0x2F78BF,roughness:.3}));sea.position.set(-3.5,-.3,0);piv.add(sea);
 const land=new T.Mesh(new T.BoxGeometry(7,1,5),new T.MeshStandardMaterial({color:0x7FAE6A,roughness:.9}));land.position.set(3,0,0);piv.add(land);
 const mtn=new T.Mesh(new T.ConeGeometry(2,3,7),new T.MeshStandardMaterial({color:0x8B7B5B,flatShading:true}));mtn.position.set(3.6,2,-.6);piv.add(mtn);
 const snow=new T.Mesh(new T.ConeGeometry(.7,1,7),new T.MeshStandardMaterial({color:0xF7F7F2,flatShading:true}));snow.position.set(3.6,3.05,-.6);piv.add(snow);
 const river=new T.Mesh(new T.BoxGeometry(5.2,.05,.5),new T.MeshStandardMaterial({color:0x4C9BE0}));river.position.set(1.2,.53,1.4);river.rotation.y=.18;piv.add(river);
 const ground=new T.Mesh(new T.BoxGeometry(7,.9,5),new T.MeshStandardMaterial({color:0x8A6A48}));ground.position.set(3,-.95,0);piv.add(ground);
 const gw=new T.Mesh(new T.BoxGeometry(6.8,.25,4.8),new T.MeshStandardMaterial({color:0x5DA9E9,transparent:true,opacity:.0}));gw.position.set(3,-1.2,0);piv.add(gw);
 const sun=new T.Mesh(new T.SphereGeometry(.7,24,16),new T.MeshBasicMaterial({color:0xFFC845}));sun.position.set(-5.5,4.6,-1.5);piv.add(sun);
 const cloud=new T.Group();[[0,0,0,1],[.8,.1,.2,.8],[-.8,0,.1,.75],[.3,.45,0,.7]].forEach(([x,y,z,r])=>{const c=new T.Mesh(new T.SphereGeometry(r,20,14),new T.MeshStandardMaterial({color:0xFFFFFF,roughness:1}));c.position.set(x,y,z);cloud.add(c)});cloud.position.set(.5,4.6,0);piv.add(cloud);
 const mk=(n,c,s)=>{const g=new T.BufferGeometry(),a=new Float32Array(n*3);g.setAttribute('position',new T.BufferAttribute(a,3));const p=new T.Points(g,new T.PointsMaterial({color:c,size:s,transparent:true,opacity:.85}));piv.add(p);return p};
 const vap=mk(120,0xA7C7E7,.16),rain=mk(160,0x2F78BF,.13);const V=[],Rn=[];for(let i=0;i<120;i++)V.push({x:-5+Math.random()*4,y:Math.random()*4,z:-2+Math.random()*4});for(let i=0;i<160;i++)Rn.push({x:2+Math.random()*3.2,y:4-Math.random()*3.5,z:-1.5+Math.random()*3});
 const tags=[[L('Evaporation','蒸发'),[-4.2,2.6,2.2]],[L('Condensation','凝结'),[-1.2,5.9,1]],[L('Precipitation','降水'),[5.6,4.2,1.4]],[L('Runoff','径流'),[0,1.1,2.6]]].map(([t,p])=>{const s=sprite(T,t,{size:32,color:'#1A2152',bg:'rgba(255,255,255,.92)',depth:false});s.position.set(...p);piv.add(s);return s});
 const gwTag=sprite(T,L('Groundwater','地下水'),{size:30,color:'#1A2152',bg:'rgba(255,255,255,.92)',depth:false});gwTag.position.set(6.2,-1.2,2.4);piv.add(gwTag);
 let heat=60,store=.3;K.range(L('Sun heating','太阳加热'),0,100,1,heat,v=>{heat=v});
 K.tick=(dt,t)=>{const k=heat/100,va=vap.geometry.attributes.position.array,ra=rain.geometry.attributes.position.array;sun.scale.setScalar(.7+k*.6);
  V.forEach((p,i)=>{if(i<k*120){p.y+=dt*(.6+k*1.6);if(p.y>4.4){p.y=0;p.x=-5+Math.random()*4;store=Math.min(1.6,store+.004)}va[i*3]=p.x+Math.sin(t+i)*.1+(p.y/4.4)*(3.5+(p.x+5)*.1)*.6;va[i*3+1]=p.y;va[i*3+2]=p.z}else va[i*3+1]=-50});
  vap.geometry.attributes.position.needsUpdate=true;cloud.scale.setScalar(.7+store*.45);cloud.position.x=.5+store*1.6;
  const raining=store>.75;Rn.forEach((p,i)=>{if(raining){p.y-=dt*7;if(p.y<.6){p.y=4.1;store=Math.max(.2,store-.0012)}ra[i*3]=p.x;ra[i*3+1]=p.y;ra[i*3+2]=p.z}else ra[i*3+1]=-50});
  rain.geometry.attributes.position.needsUpdate=true;gw.material.opacity=Math.min(.75,gw.material.opacity+(raining?dt*.08:-dt*.01));if(gw.material.opacity<0)gw.material.opacity=0;
  K.say(raining?L('Precipitation','降水'):heat<8?L('Too little heat','阳光太弱'):L('Evaporation','蒸发'),
   raining?L('The cloud is full, so water falls as rain on the mountain, runs off into the river and soaks into the ground.','云装满了，水变成雨落到山上，流进河里，也渗进地下。'):heat<8?L('With little sun, very little water evaporates.','太阳太弱，几乎没有水蒸发。'):L('The sun heats the ocean; water vapor rises, cools and condenses into a cloud.','太阳加热海水，水蒸气上升、变冷，凝结成云。'),
   L('The sun lifts water up; gravity brings it down.','太阳把水带上天，重力把水拉下来。'))};
 return K};

/* ---------- the solar system ---------- */
SCENES.solar=(el,T)=>{const K=rig(el,T,{cam:[0,22,30],fov:40,fit:(K,a)=>{K.cam.position.set(0,a<1?32:22,a<1?44:30);K.cam.lookAt(0,0,0)}});const {scene,piv}=K;
 scene.add(stars(T,1100,220));piv.add(new T.PointLight(0xfff1d6,2,0));scene.add(new T.AmbientLight(0x8a92c8,.18));const front=new T.DirectionalLight(0xffffff,1.1);front.position.set(0,6,30);front.visible=false;scene.add(front);
 const sun=new T.Mesh(new T.SphereGeometry(2.2,40,28),new T.MeshBasicMaterial({color:0xFFD36B}));piv.add(sun);const sg=glow(T,'rgba(255,200,100,1)',10);piv.add(sg);
 const PL=[[L('Mercury','水星'),0x9C9890,.38,3.6,.24,.38],[L('Venus','金星'),0xE3C27A,.95,5,.62,.72],[L('Earth','地球'),0x2F78BF,1,6.6,1,1],[L('Mars','火星'),0xC1502E,.53,8.2,1.88,1.52],
  [L('Jupiter','木星'),0xD9A86C,11.2,11.5,11.9,5.2],[L('Saturn','土星'),0xE6CF95,9.45,14.6,29.5,9.5],[L('Uranus','天王星'),0x8FD3DE,4,17.4,84,19.2],[L('Neptune','海王星'),0x4F6FD6,3.88,20,165,30]];
 const bodies=PL.map((p,i)=>{const viewR=Math.max(.22,Math.pow(p[2],.5)*.42);const m=new T.Mesh(new T.SphereGeometry(viewR,28,20),new T.MeshStandardMaterial({color:p[1],roughness:.8}));m.userData.i=i;piv.add(m);
  if(i===5){const ring=new T.Mesh(new T.RingGeometry(viewR*1.4,viewR*2.2,48),new T.MeshBasicMaterial({color:0xD9C38A,side:T.DoubleSide,transparent:true,opacity:.7}));ring.rotation.x=Math.PI/2.3;m.add(ring)}
  const op=[];for(let k=0;k<=128;k++){const a=k/128*Math.PI*2;op.push(p[3]*Math.cos(a),0,p[3]*Math.sin(a))}const og=new T.BufferGeometry();og.setAttribute('position',new T.Float32BufferAttribute(op,3));
  const ln=new T.Line(og,new T.LineBasicMaterial({color:0x8D93C9,transparent:true,opacity:.3}));piv.add(ln);const lab=sprite(T,p[0],{size:36,color:'#D8DBF2',depth:false,scale:2});piv.add(lab);
  return {m,ln,lab,viewR,a:i*1.7}});
 let mode='orbit',speed=1,sel=2;
 const spd=K.range(L('Speed','速度'),0,4,.1,speed,v=>{speed=v});
 K.btns([['orbit',L('Orbits','看轨道')],['size',L('Compare sizes','比一比大小')]],'orbit',k=>{mode=k;spd.parentNode.style.display=k==='orbit'?'':'none'});
 K.click=v=>{const h=K.pick(v,bodies.map(b=>b.m));if(h)sel=h.object.userData.i};
 K.tick=dt=>{const sz=mode==='size';front.visible=sz;bodies.forEach((b,i)=>{const p=PL[i];b.ln.visible=!sz;
  if(!sz){b.a+=dt*speed*.9/Math.sqrt(p[4]);b.m.scale.setScalar(1);b.m.position.set(p[3]*Math.cos(b.a),0,-p[3]*Math.sin(b.a));sun.scale.setScalar(1);sun.position.set(0,0,0);sg.visible=true}
  else{const s=p[2]*.32/b.viewR;b.m.scale.setScalar(s);let x=-6;for(let k=0;k<i;k++)x+=PL[k][2]*.32*2+.5;b.m.position.set(x+p[2]*.32,0,6);sun.scale.setScalar(109*.32/2.2);sun.position.set(-6-109*.32-.3,0,6);sg.visible=false}
  b.lab.visible=sz?(i===2||i>3):(i>1||i===sel);b.lab.position.set(b.m.position.x,b.m.position.y+(sz?p[2]*.32:b.viewR)+.8,b.m.position.z)});
  const p=PL[sel];K.say(sz?L('Real sizes','真实大小比例'):p[0],
   sz?L('Jupiter is about 11 times as wide as Earth. The sun (the giant curve on the left) is about 109 times as wide.','木星大约是地球的 11 倍宽，左边那条巨大的弧是太阳，约为地球的 109 倍宽。'):
   L(p[5]+' times as far from the sun as Earth · one orbit takes '+p[4]+' Earth years.','离太阳的距离是地球的 '+p[5]+' 倍 · 绕一圈要 '+p[4]+' 个地球年。'),
   sz?L('Most of the solar system is empty space.','太阳系里绝大部分是空荡荡的太空。'):L('The sun’s gravity holds every planet. Farther planets move more slowly. Tap a planet.','太阳的引力拉住每颗行星，越远的转得越慢。点一颗行星看看。'))};
 return K};

/* ---------- mounting ---------- */
function fallback(el){const f=ORIG[el.dataset.k3k];el.classList.remove('k3d');el.removeAttribute('style');let v='';try{v=f?f():''}catch(e){}el.innerHTML=v}
function mount(el){if(el.dataset.on)return;el.dataset.on='1';const full=el.dataset.k3d||'',name=full.split(':')[0],make=SCENES[name];el.dataset.opt=full.split(':')[1]||'';if(!make||(!make.flat&&!webgl())){fallback(el);return}addCss();
 if(make.flat){try{make(el)}catch(e){console.warn('k3d',name,e);el.innerHTML='';fallback(el)}return}
 el.setAttribute('role','group');el.setAttribute('aria-label',L('Interactive 3D model','可以动手操作的 3D 模型'));
 loadThree().then(T=>{if(!el.isConnected)return;try{make(el,T)}catch(e){console.warn('k3d',name,e);el.innerHTML='';fallback(el)}}).catch(()=>fallback(el))}
function scan(n){(n&&n.querySelectorAll?n:document).querySelectorAll('.k3d:not([data-on])').forEach(mount)}
const mo=new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes){if(n.nodeType!==1)continue;if(n.classList&&n.classList.contains('k3d')&&!n.dataset.on)mount(n);else if(n.querySelector&&n.querySelector('.k3d'))scan(n)}});
const start=()=>{addCss();mo.observe(document.body,{childList:true,subtree:true});scan()};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
const addMap=m=>{for(const k in m)MAP[k]=Object.assign(MAP[k]||{},m[k]);patch()};
root.K3D={MAP,SCENES,mount,patch,addMap,rig,chrome,sprite,glow,stars,L,zh,addCss,stop};
})(typeof window!=='undefined'?window:globalThis);
