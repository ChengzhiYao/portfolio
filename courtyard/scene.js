import {portrait} from './plaster.mjs'
import * as T from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js'
const $=id=>document.getElementById(id),PI=Math.PI,V=T.Vector3
const renderer=new T.WebGLRenderer({canvas:$('stage'),antialias:true,alpha:false,powerPreference:'low-power'})
renderer.shadowMap.enabled=true; renderer.shadowMap.type=T.PCFSoftShadowMap
renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true
const scene=new T.Scene(),cam=new T.PerspectiveCamera(55,1,.08,92)
const env=new T.PMREMGenerator(renderer),room=new RoomEnvironment()
scene.environment=env.fromScene(room,.02).texture;env.dispose();room.dispose()
scene.environmentIntensity=.36
function canvas(w,h,paint){const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);let tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex}
let seed=34;const rand=()=>((seed=seed*16807%2147483647)/2147483647)
const stone=canvas(512,512,(g,w,h)=>{g.fillStyle='#e3dfd7';g.fillRect(0,0,w,h)
for(let i=0;i<65000;i++){g.fillStyle='rgba(55,48,44,'+rand()*.12+')';g.fillRect(rand()*w,rand()*h,rand()*2,rand()*3)}
for(let i=0;i<1800;i++){g.fillStyle='rgba(90,78,70,.024)';g.fillRect(rand()*w,rand()*h,rand()*5,rand()*75)}
for(let i=0;i<55;i++){g.fillStyle='rgba(59,47,36,.24)';g.fillRect(rand()*w,rand()*h,1+rand()*2,1+rand()*2)}})
const mat=(color,roughness=.78,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness})
const cement=mat(0xffffff);cement.map=stone
const ink=mat(0x201f1f,.46,.32),metal=mat(0x999795,.34,.87),rust=mat(0xfb390f,.3,.22),seam=mat(0x79766f)
const cube=new T.BoxGeometry(1,1,1)
function mesh(group,geom,m,x,y,z,shadow=true){let a=new T.Mesh(geom,m);a.position.set(x,y,z);a.castShadow=shadow;a.receiveShadow=true;group.add(a);return a}
function box(group,m,x,y,z,w,h,d,shadow=true){let a=mesh(group,cube,m,x,y,z,shadow);a.scale.set(w,h,d);return a}
function cyl(group,m,x,y,z,r,h){return mesh(group,new T.CylinderGeometry(r,r,h,80),m,x,y,z)}
function art(group,tex,x,y,z,w,h,lit=false){const m=lit?new T.MeshStandardMaterial({map:tex,transparent:true}):new T.MeshBasicMaterial({map:tex,transparent:true});return mesh(group,new T.PlaneGeometry(w,h),m,x,y,z,false)}
function radial(parent,x,y,z,w,h,a){let tex=canvas(128,128,g=>{let r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(27,20,14,'+a+')');r.addColorStop(1,'rgba(27,20,14,0)');g.fillStyle=r;g.fillRect(0,0,128,128)});let b=art(parent,tex,x,y,z,w,h);b.rotation.x=-PI/2;b.material.depthWrite=false}
const sky=mesh(scene,new T.SphereGeometry(75,48,32),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 p;void main(){float t=smoothstep(-.1,.68,normalize(p).y); gl_FragColor=vec4(mix(vec3(.99,.958,.858),vec3(.20,.46,.81),pow(t,.63)),1.);
#include <colorspace_fragment>
}`}),0,0,0,false)
scene.fog=new T.FogExp2(0xe5e7e1,.012)
const sun=new T.DirectionalLight(0xffedcf,2.18);sun.position.set(-11,17,8);scene.add(sun);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
Object.assign(sun.shadow.camera,{left:-17,right:17,top:17,bottom:-17,near:.1,far:52});sun.shadow.normalBias=.018;sun.shadow.bias=-.00012
scene.add(new T.HemisphereLight(0xd5e5ff,0xeacdb5,1.1))
const ground=mat(0xf3f1ee,.52);ground.map=stone.clone();ground.map.wrapS=ground.map.wrapT=T.RepeatWrapping;ground.map.repeat.set(9,9)
box(scene,ground,0,-.14,0,52,.28,52,false)
for(let i=-8;i<=8;i++){box(scene,seam,i*2,.002,0,.009,.003,35,false);box(scene,seam,0,.002,i*2,35,.003,.009,false)}
for(let r of [2.35,2.4,5.25]){let ring=mesh(scene,new T.RingGeometry(r,r+.023,140),ink,0,.007,0,false);ring.rotation.x=-PI/2}
const hub=new T.Group();scene.add(hub)
radial(hub,0,.012,0,5.2,5.2,.75)
cyl(hub,ink,0,.16,0,1.96,.32)
cyl(hub,metal,0,.328,0,1.92,.016)
const self=portrait()
self.position.y=.337
self.rotation.y=-.41
hub.add(self);hub.scale.setScalar(.80)
radial(hub,0,.34,0,3.9,3.6,.7)
const bust=self.children[0]
bust.material.color.set(0xd6ccbb)
bust.material.envMapIntensity=.06
const names=['Linger','MystNight','Demon Rising','ZERO','Orphius','Meridian','Director','Lumifinch']
const subs=['AI COMPANIONS','INTERACTIVE FICTION','STRATEGY GAME','MOTION STUDY','ORIGINAL MUSIC','DESIGN SYSTEM','SUPPLY CHAIN AI','EDUCATION']
const urls=['projects/linger.html','projects/mystnight.html','demon-rising/index.html','#zero','https://www.orphiusmusic.com','projects/meridian.html','projects/director.html','projects/lumifinch.html']
const descriptions=['What happens when an AI companion has its own plans? I designed a clock, a memory and a reason to text first.','I let players take the storyteller’s seat and gave the AI the dice, character sheets and rules.','A roguelike where you lead a demon court. Keeping your officers loyal can be harder than winning a battle.','I’m matching 3D dance performance to illustrated close-ups, one camera angle at a time.','The name I make music under. Put on headphones and explore the songs behind this space.','A banking dashboard built from a shared library of Figma variables and React components.','Five agents read the same supply chain data. I designed the moment a person has to resolve their disagreement.','A parent asked me to help organize her children’s studies. That conversation grew into a bilingual learning platform.']
const walls=[],targets=[],labels=[],step=PI/4
function poster(i){return canvas(1024,768,(g,w,h)=>{
 const bg=['#161227','#191819','#562537','#fc4721','#0b161b','#d9e4fe','#202026','#10214b'][i]
 g.fillStyle=bg;g.fillRect(0,0,w,h);g.translate(512,375)
 if(i===4){
 for(let k=-49;k<=49;k++){
 let z=(Math.sin(k*.24)+Math.sin(k*.52)+2.6)*61
 g.fillStyle=k<0?'#67bbb6':'#e1e6d8'
 g.fillRect(k*8,-z,4,z*2)
 }
 }else if(i===0){
 g.globalCompositeOperation='lighter'
 for(let j=0;j<175;j++){g.strokeStyle=i?'rgba(95,216,250,.10)':'rgba(167,120,250,.102)';g.lineWidth=1.4;g.beginPath()
 for(let k=0;k<=320;k++){let a=k/320*PI*2,r=221+96*Math.sin(3*a+j*.017)+45*Math.cos(2*a+j*.032);g.lineTo(r*Math.cos(a+j*.003),r*Math.sin(a+j*.003))}g.closePath();g.stroke()}g.globalCompositeOperation='source-over'
 }else if(i===2){
 g.fillStyle='#ff5644'
 for(let y=0;y<14;y++)for(let x=0;x<16;x++){
 if(parseInt(['8001','c003','e007','ffff','7ffe','3ffc','799e','700e','7c3e','3ffc','1ff8','0ff0','0db0','0db0'][y],16)&(1<<x))g.fillRect((x-8)*40,(y-7)*40,39,39)}
 }else if(i===3){g.strokeStyle='#171619';g.lineWidth=62;g.beginPath();g.ellipse(0,0,157,263,.56,0,2*PI);g.stroke()
 g.fillStyle='white';g.font='bold 102px Arial';g.fillText('ZERO',-144,40)
 }else if(i===1){let f=g.createLinearGradient(0,-320,0,240);f.addColorStop(0,'#ffba69');f.addColorStop(1,'#ff2907');g.fillStyle=f;g.beginPath();g.arc(0,-23,274,0,PI*2);g.fill()
 for(let j=0;j<5;j++){g.fillStyle=['#ae331d','#872616','#56201a','#301e1c','#141414'][j];g.beginPath();g.moveTo(-520,400);for(let x=-520;x<522;x+=3)g.lineTo(x,85+j*52+Math.sin(x*.009+j*5)*65+Math.sin(x*.019)*22-rand()*20);g.lineTo(520,400);g.fill()}
 }else if(i===7){g.translate(-38,12);for(let k=0;k<6;k++){g.fillStyle=['#f79612','#ffa824','#ffba1d','#ffd167','#fff3b5','#fff5d0'][k];g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-90,34,-345,-32,-331,-241);g.bezierCurveTo(-169,-92,-47,-208,0,0);g.fill();g.rotate(PI/3)}}
 else{for(let j=0;j<35;j++){g.rotate(.085);g.strokeStyle=i===5?'#1e46ed':'#fff3d7';g.lineWidth=5;g.strokeRect(-240+j*5,-240+j*5,480-j*10,480-j*10)}}
 g.setTransform(1,0,0,1,0,0);g.fillStyle=i===5?'#163bbe':'white';g.font='bold 22px Arial';g.fillText('JY   /   0'+(i+1),32,47);g.textAlign='right';g.fillText(subs[i],993,730)
})}
const sign=new T.PlaneGeometry()
for(let i=0;i<8;i++){
 const group=new T.Group();scene.add(group);group.rotation.y=-i*step;walls.push(group)
 const z=-10
 box(group,cement,0,2.94,z,6.72,5.88,.55)
 box(group,cement,-3.24,3.16,z-.52,.54,6.32,1.5)
 box(group,ink,0,5.96,z,6.72,.15,.72)
 box(group,cement,0,6.18,z,7.05,.32,1.12)
 for(let y of [1.96,3.92])box(group,seam,0,y,z+.276,6.71,.009,.004,false)
 for(let x of [-1.23,1.07])box(group,seam,x,2.92,z+.276,.009,5.83,.004,false)
 for(let y of [.36,1.65,2.26,3.62,4.21,5.52])for(let x of [-2.98,-1.52,-.92,.78,1.35,3.02])box(group,seam,x,y,z+.28,.036,.036,.006,false)
 const frame=box(group,ink,.99,2.9,z+.418,4.16,3.16,.27)
 const print=art(group,poster(i),.99,2.9,z+.56,4.05,3.04)
 targets.push(frame,print);frame.userData.id=print.userData.id=i
 let title=canvas(540,900,g=>{g.fillStyle='#19191c';g.font='bold 300px Arial';g.fillText('0'+(i+1),6,260);g.font='bold 72px Arial';g.fillText(names[i],14,401,508);g.font='bold 25px Arial';g.fillText(subs[i],17,465);g.fillRect(15,530,464,4);g.font='30px monospace';g.fillText('JESTAZ YAO',15,602);g.fillText('QUEENS / NY',15,649)})
 let label=art(group,title,-2.16,2.9,z+.285,1.87,3.12,true);targets.push(label);label.userData.id=i
 radial(group,0,.009,z+.46,10,2.3,.56)
 for(let k=0;k<7;k++)box(group,cement,3.57+k*.19,3.46,-11.45,.088,6.92,1.65)
 box(group,cement,0,7.24,-12,10.25,.74,2.8)
 for(let k=0;k<14;k++)box(group,ink,-4.83+k*.74,7.69,-11.15,.09,.16,3.74)
 for(let k=0;k<3;k++)box(group,cement,0,.055+k*.11,-10.52-k*.37,9.1,.11,2.8)
 for(let k=0;k<12;k++){let h=4+rand()*6;box(group,cement,-10+rand()*22,h/2,-23-rand()*6,2+rand()*2,h,3)}
 let btn=document.createElement('button');btn.className='pin';btn.innerHTML='<i>0'+(i+1)+'</i>'+names[i]+'<span>↗︎</span>';btn.onclick=()=>focus(i);$('pins').append(btn);labels.push(btn)
}
scene.updateMatrixWorld(true)
for(const m of [cement,ink,seam]){
 for(const shadow of [true,false]){
 const parts=[]
 scene.traverse(o=>{if(o.geometry===cube&&o.material===m&&o.castShadow===shadow&&!targets.includes(o))parts.push(o)})
 if(!parts.length)continue
 const batch=new T.InstancedMesh(cube,m,parts.length)
 parts.forEach((o,i)=>{batch.setMatrixAt(i,o.matrixWorld);o.removeFromParent()})
 batch.castShadow=shadow;batch.receiveShadow=true;scene.add(batch)
 }}
const stage=$('stage'),reduced=matchMedia('(prefers-reduced-motion: reduce)')
let examining=false,orbit=0,desired=0,tilt=0,dist=0
let angle=0,goal=0,zoom=0,tz=0,drag=null,raf=0,prev=0,px=0,py=0,mx=0,my=0
const mod=a=>(a%8+8)%8,active=()=>mod(Math.round(goal/step))
function focus(i){
 if(examining)leave()
 goal+=(((i-goal/step+12)%8+8)%8-4)*step
 tz=1;document.body.classList.add('in')
 $('caption').textContent='0'+(i+1)+'   /   '+subs[i];$('title').textContent=names[i];$('desc').textContent=descriptions[i]
 $('case').href=urls[i];$('case').textContent=(i===4?'Listen':i===3?'Studio notes':'Open case')+' ↗︎'
 draw()
}
$('case').onclick=e=>{if(active()===3){e.preventDefault();window.zero()}}
function reset(){if(examining)leave();tz=0;goal=Math.round(goal/step)*step;document.body.classList.remove('in');draw()}
$('back').onclick=reset
function turn(d){if(examining){desired+=d*.5;draw();return}if(tz)focus(mod(active()+d));else{goal=(Math.round(goal/step)+d)*step;draw()}}
$('next').onclick=()=>turn(1);$('prev').onclick=()=>turn(-1)
$('enter').onclick=()=>focus(active())
$('home').onclick=()=>{reset();goal=Math.round(goal/PI/2)*2*PI;draw()}
window.addEventListener('keydown',e=>{if($('panel').open)return;if(e.key==='Escape')reset();if(e.key==='ArrowRight')turn(1);if(e.key==='ArrowLeft')turn(-1)})
const ray=new T.Raycaster()
function pick(e){if(tz||examining)return;ray.setFromCamera(new T.Vector2(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight),cam);return ray.intersectObjects([...targets,bust],false)[0]?.object}
stage.onpointerdown=e=>{stage.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,a:angle,orb:desired,ty:tilt};stage.style.cursor='grabbing'}
stage.onpointermove=e=>{
 if(examining&&drag){desired=drag.orb+(drag.x-e.clientX)*.009;tilt=Math.max(-.33,Math.min(.55,drag.ty+(e.clientY-drag.y)*.005));draw();return}
 if(drag){let dx=drag.x-e.clientX;if(Math.abs(dx)>7){if(tz)reset();goal=drag.a+dx/Math.max(300,innerWidth)*1.78;draw()}}
 else if(!examining&&!reduced.matches&&e.pointerType==='mouse'){mx=(e.clientX/innerWidth-.5)*.52;my=(e.clientY/innerHeight-.5)*.26;draw();stage.style.cursor='grab'}
}
stage.onpointerup=e=>{if(!drag)return;if(examining){drag=null;stage.style.cursor='grab';return}let dx=drag.x-e.clientX,dragStart=drag.a;drag=null;stage.style.cursor='grab'
 if(Math.abs(dx)<8){let what=pick(e);if(what===bust)inspect();else if(what)focus(what.userData.id);else if(tz)reset()}
 else{goal=(Math.abs(dx)>innerWidth*.12&&Math.round(goal/step)===Math.round(dragStart/step)?Math.round(dragStart/step)+Math.sign(dx):Math.round(goal/step))*step;draw()}}
stage.onpointercancel=()=>{drag=null;goal=Math.round(goal/step)*step;draw()}
function leave(){examining=false;document.body.classList.remove('inspect');$('detail').textContent='Detail +'}
function inspect(){tz=0;examining=true;orbit=desired=tilt=dist=0;document.body.classList.remove('in');document.body.classList.add('inspect');draw()}
$('artbtn').onclick=inspect;$('exit').onclick=reset
$('detail').onclick=()=>{dist=dist?0:1;$('detail').textContent=dist?'Full view':'Detail +';draw()}
function size(){cam.aspect=innerWidth/innerHeight;if(examining){dist=0;$('detail').textContent='Detail +'}renderer.setPixelRatio(Math.min(1.5,devicePixelRatio,Math.sqrt(2600000/innerWidth/innerHeight)));renderer.setSize(innerWidth,innerHeight);draw()}
function draw(){if(!raf)raf=requestAnimationFrame(frame)}
let slow=false,continuous=false
function frame(t){
 raf=0;let dt=Math.min(.1,(t-prev)/1000);prev=t
 slow=continuous&&dt>.095
 const s=(reduced.matches||dt>.095&&renderer.info.render.frame>1&&slow)?1:1-Math.exp(-dt*(drag?18:6.5))
 angle+=(goal-angle)*s;zoom+=(tz-zoom)*s;px+=(mx-px)*s;py+=(my-py)*s
 const small=cam.aspect<1,dir=new V(0,1,0),r=-angle
 const mix=(a,b)=>a+(b-a)*zoom
 cam.fov=mix(small?69:Math.min(70,Math.max(43,89/cam.aspect)),small?Math.max(73,Math.atan(.44/cam.aspect)*360/PI):51)
 cam.position.set(mix((small?-1.28:-3.18)+px,.28)+Math.sin(zoom*PI)*-1.55,mix(2.7+py,2.7),mix(small?8.55:6.85,small?-1.64:-2.42)).applyAxisAngle(dir,r)
 cam.lookAt(new V(mix(small?-.69:-1.42,0),mix(small?2.16:2.89,small?1.74:2.59),mix(-6,-9.5)).applyAxisAngle(dir,r))
 if(examining){
 orbit+=(desired-orbit)*s
 const a=orbit-.48
 const distance=dist?(small?Math.max(3.15,1.06/cam.aspect):2.64):(small?Math.max(5.35,3.66/cam.aspect):5.62)
 cam.fov=small?52:46
 const y=dist?2.21:1.49
 const x=dist?-.405:0,z=dist?.09:0
 cam.position.set(x+distance*Math.sin(a)*Math.cos(tilt),y+distance*Math.sin(tilt),z+distance*Math.cos(a)*Math.cos(tilt))
 cam.lookAt(x,y,z)
 }
 cam.updateProjectionMatrix();cam.updateMatrixWorld()
 labels.forEach((el,i)=>{
 let p=new V(.99,1.0,-9.35).applyAxisAngle(dir,-i*step).project(cam)
 const delta=Math.abs(Math.atan2(Math.sin(i*step-angle),Math.cos(i*step-angle)))
 el.hidden=examining||tz||zoom>.12||delta>1.19||p.z>1||Math.abs(p.x)>(small?.69:.85)
 if(!el.hidden){el.style.left=(p.x*.5+.5)*100+'%';el.style.top=((.5-p.y*.5)*100-(small?26:Math.min(38,50/cam.aspect)))+'%'}
 })
 $('count').textContent='0'+(active()+1)+' / 08';$('now').textContent=names[active()]
 renderer.render(scene,cam)
 continuous=(examining?Math.abs(desired-orbit):0)+Math.abs(goal-angle)+Math.abs(zoom-tz)+Math.abs(px-mx)+Math.abs(py-my)>.001;if(continuous)draw()
}
window.addEventListener('resize',size);size()
window.galleryReady=true
stage.addEventListener('webglcontextlost',()=>window.work())
