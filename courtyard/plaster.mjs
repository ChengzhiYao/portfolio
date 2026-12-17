import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
export function portrait(){
const root=new T.Group(), V=T.Vector3, {PI,cos,sin,abs,pow,max,min,exp,sqrt}=Math
root.name='The Unfinished Self'
const pieces=[], vermilion=[]
const sq=x=>x*x, bell=(a,b)=>exp(-a*a-b*b)
let seed=35639;const rand=()=>((seed=seed*16807%2147483647)/2147483647)
const clay=new T.MeshStandardMaterial({color:0xfff8e9,vertexColors:true,roughness:.97,side:T.DoubleSide})
clay.name='Chalk plaster'
function put(g,shade=1,flat=false){
 if(flat)g=g.toNonIndexed()
 g.computeVertexNormals()
 const p=g.attributes.position,col=[]
 for(let j=0;j<p.count;j++){let a=typeof shade==='function'?shade(p.getX(j),p.getY(j),p.getZ(j)):shade;col.push(a,a,a)}
 g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.deleteAttribute('uv')
 if(!g.index)g.setIndex(Array.from({length:p.count},(_,i)=>i))
 pieces.push(g)
}
function grid(n,m,fn){
 const a=[],f=[]
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
 a.push(...fn(i/n,j/m));let k=i+j*(n+1)
 if(i<n&&j<m)f.push(k,k+1,k+n+1,k+1,k+n+2,k+n+1)}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setIndex(f);return g
}
function tube(arr,r,c=1,red=false){
 let g=new T.TubeGeometry(new T.CatmullRomCurve3(arr.map(a=>new V(...a))),arr.length*2,r,7,false)
 if(red)vermilion.push(g);else put(g,c)
}
const fx=-.54,fy=1.64,fz=.035,theta=-.24
function world(x,y,z){return [fx+x*cos(theta)+z*sin(theta),fy+y,fz+z*cos(theta)-x*sin(theta)]}
const curve=new T.CatmullRomCurve3([[.01,0,.41],[.20,.044,.29],[.38,.17,.14],[.52,.34,.035],[.60,.64,-.01],[.61,.93,-.035],[.607,1.18,-.05],[.54,1.42,-.06],[.32,1.59,-.07],[.003,1.65,-.07]].map(p=>new V(...p)))
const rings=Array.from({length:153},(_,j)=>curve.getPoint(j/152))
function features(x,y){
 const a=abs(x),d=(a-.269)/.158,h=y-.805-.058*(a-.27),s=max(0,1-d*d),e=exp(-pow(d,6))
 const b=(cx,cy,w,h)=>bell((a-cx)/w,(y-cy)/h)
 const lip=.318+.012*sq(a/.175)-.004*cos(a*39)
 return -.08*b(.286,.82,.212,.124)+.065*b(.28,.965,.237,.067)+.046*b(.339,.65,.203,.14)
 +.015*b(.265,.886,.15,.055)+e*(.045*exp(-sq(h/.065))-.030*exp(-sq((h-.014-.035*s)/.010))+.018*exp(-sq((h-.029-.039*s)/.016))-.018*exp(-sq((h+.024*s)/.01)))
 +.090*b(0,.692,.088,.216)+.036*b(0,.84,.085,.164)+.125*b(0,.548,.101,.081)+.063*b(.093,.513,.053,.048)-.041*b(.071,.49,.023,.012)-.016*b(.12,.536,.021,.047)
 -.023*b(0,.459,.1,.017)+.008*b(.029,.423,.014,.047)
 +.026*b(0,.34,.21,.092)+.037*b(.043,.35,.102,.026)+.045*b(0,.281,.134,.031)
 -.029*exp(-sq((y-lip)/.009)-pow(a/.168,6))-.019*b(.174,.33,.021,.02)-.021*b(0,.227,.12,.029)+.048*b(0,.137,.152,.088)
}
function facez(r,x){
 let c=sqrt(max(0,1-sq(x/r.x)))
 return r.z+(.7-.54*exp(-r.y*9)-.21*max(0,r.y-1.19))*pow(c,.705)+features(x,r.y)*min(1,c*3)
}
function point(x,y,off=0){
 let j=rings.findIndex(r=>r.y>=y);j=max(1,j)
 let r=rings[j-1].clone().lerp(rings[j],(y-rings[j-1].y)/(rings[j].y-rings[j-1].y))
 return world(x,y,facez(r,x)+off)
}
const g=grid(152,152,(u,v)=>{
 let a=(2*u-1),t=PI*a*(.45+.55*a*a),r=rings[Math.round(v*152)],x=r.x*sin(t),y=r.y
 let z=cos(t)>0?facez(r,x):r.z+cos(t)*(.79-.49*exp(-y*5))*min(1,2.18*sqrt(1.65-y))
 return world(x,y,z)
})
put(g,(x,y,z)=>{let a=abs((x-fx)*cos(theta)-(z-fz)*sin(theta)),b=y-fy;return .975-.26*bell((a-.27)/.17,(b-.81)/.051)-.19*bell(a/.16,(b-.478)/.024)-.105*bell(a/.152,(b-.32)/.012)-.23*bell(a/.58,(b-1.39)/.21)})
for(const s of [-1,1]){
 put(grid(28,6,(u,v)=>{const x=.105+.343*u;return point(s*x,.938+.046*sin(u*PI*.95)-u*.029+v*.037*sin(PI*u),.006*sin(PI*v)*sin(PI*u)-.001)}),.82)
 let ear=new T.SphereGeometry(1,18,16);ear.scale(.085,.175,.108);ear.translate(...world(s*.592,.667,.005));put(ear,.85)
}
// Neck and the collar merge into the shoulder block.
function loft(points,color){
 let path=new T.CatmullRomCurve3(points.map(p=>new V(...p)))
 put(grid(60,32,(u,v)=>{let r=path.getPoint(v),a=(u-.5)*2*PI
 return [fx+r.x*sin(a)+.13*(1-v),r.y+max(0,.19*(1.47-r.y))*cos(a*2),r.z*cos(a)-.095]}),color)
}
loft([[1.36,.22,.75],[1.22,.69,.69],[.72,1.03,.5],[.395,1.27,.4],[.34,1.58,.4],[.4,1.95,.42],[.45,2.24,.45]],(x,y,z)=>.96-.42*bell((x-fx)/.45,(y-1.8)/.22))
loft([[.865,.93,.59],[.46,1.25,.468],[.408,1.43,.45],[.366,1.46,.408]],.86)
for(const side of [-1,1]){
 put(grid(14,12,(u,v)=>[fx+side*(.043+.37*u+.16*v),1.37-.34*v+.04*u-.19*u*v,.39+.128*v-.25*u*u]),.97)
}
// Sculpted swept locks with broad ridges, cut from the same plaster.
put(grid(74,24,(u,v)=>{let a=(u-.5)*2*PI,b=v*(1.72-.53*cos(a))
return world(.686*sin(b)*sin(a),.941+.79*cos(b),-.058+.8*cos(a)*sin(b))}),.73)
function lock(path,w,depth,shade){
 const line=new T.CatmullRomCurve3(path.map(p=>new V(...p)))
 put(grid(12,22,(u,v)=>{
 const p=line.getPoint(v),t=line.getTangent(v),n=new V(p.x*.9,(p.y-1)*.67,p.z+.07).normalize(),across=new V().crossVectors(n,t).normalize(),out=new V().crossVectors(t,across).normalize()
 const a=u*2*PI,f=pow(sin(v*PI),.6)*(1.19-.45*v)
 p.addScaledVector(across,w*f*cos(a)).addScaledVector(out,(depth*(1+.09*sin(a*6+v*3)))*f*sin(a))
 return world(p.x,p.y,p.z)
 }),shade)
}
for(let s of [-1,1]){
 for(let k=0;k<11;k++){
 const a=k/10,side=x=>s*x
 lock([[.07,1.51+.15*a,.48-.58*a],[side(.215),1.60+.12*a,.46-.69*a],[side(.48+.1*a),1.42+.12*a,.428-.83*a],[side(.61+.072*sin(a*PI)),1.14+.22*a,.214-.86*a],[side(.579),.818+.22*a,.113-.69*a]],.148,.095,.82+.07*rand())
 }
 for(let k=0;k<7;k++){
 let a=k/6
 lock([[.066,1.45+.18*a,.44],[s*(.105+.19*a),1.454+.17*a+.04*sin(18*a),.65-.19*a],[s*(.27+.18*a),1.239+.19*a,.61-.19*a],[s*(.48+.14*a),1.11+.05*a,.446-.18*a],[s*(.39+.22*a),.914+.22*a+.075*sin(k*7.4),.411-.204*a]],.079,.064,.90)
 }
}
// Quarried planes, each layer follows the same diagonal tool direction.
function carve(geom,tint){
 // Split edges consistently, then break the slab planes with coarse and fine ridges.
 const p=geom.attributes.position,indices=geom.index.array,verts=[],F=[]
 const warp=(x,y,z)=>{
 let u=y-.588*x,v=x+.54*y
 let d=.029*sin(7*x+2*y-z*3)+.015*cos(12*y+4*x+7*z)+.008*sin(34*x-14*z)*sin(38*y+4*z)
 let e=.056*cos(y*5+z*5)+.019*sin(y*11+x*8+z*8)+.014*sin(31*y+11*z)
 let k=.034*sin(u*32+2*v)+.011*sin(85*u+v*3)+.026*cos(9*v-12*u)+.023*cos(y*14+z*13)
 let gain=.77*(1-.96*min(1,max(0,(u-1.27)*4.2))*min(1,max(0,(2.19-u)*5))*min(1,max(0,(z-.35)*4)))
 let edge=Math.min(1,Math.max(0,(x-.26)*1.8))
 return [x+gain*(d+.092*sin(3*y+4*z)+edge*.20*(z-.63)),max(0,y+gain*(e+edge*.091*sin(3*z+2*y))*min(1,y*5)),z+k*gain+.013*sin(32*u+6*v)*gain]
 }
 function split(a,b,c,level){
 let ab=a.distanceToSquared(b),bc=b.distanceToSquared(c),ca=c.distanceToSquared(a)
 if(level<12&&Math.max(ab,bc,ca)>.044){
 if(bc>=ab&&bc>=ca)[a,b,c]=[b,c,a];else if(ca>=ab)[a,b,c]=[c,a,b]
 let m=a.clone().lerp(b,.5)
 split(a,m,c,level+1);split(m,b,c,level+1);return
 }
 const j=verts.length/3
 for(let v of [a,b,c])verts.push(...warp(v.x,v.y,v.z))
 F.push(j,j+1,j+2)
 }
 for(let j=0;j<indices.length;j+=3)split(...[0,1,2].map(k=>new V().fromBufferAttribute(p,indices[j+k])),0)
 let out=new T.BufferGeometry();out.setAttribute('position',new T.Float32BufferAttribute(verts,3));out.setIndex(F);put(out,tint)
}

function slab(x,y,w,h,angle,z,depth,seedTilt=.0){
 const ring=[[0,.16],[.065,0],[.8,0],[1,.14],[1,.85],[.93,1],[.18,1],[0,.67]]
 const pt=(u,v,l)=>[x+cos(angle)*w*u-sin(angle)*h*v,y+sin(angle)*w*u+cos(angle)*h*v,z-depth*l+seedTilt*u-.06*v]
 const a=[],f=[]
 for(let l of [0,1])for(let [u,v] of ring)a.push(...pt(u,v,l))
 for(let i=1;i<7;i++)f.push(0,i,i+1,8,9+i,8+i)
 for(let i=0;i<8;i++){let j=(i+1)%8;f.push(i,i+8,j,j,i+8,j+8)}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setIndex(f);carve(g,.88+rand()*.10)

}
function block(points,front,back){
 const p=points.map(([x,y])=>new T.Vector2(x,y)),f=[],a=[]
 for(let z of [front,back])for(let [x,y] of points)a.push(x,y,z)
 const n=p.length
 for(let [i,j,k] of T.ShapeUtils.triangulateShape(p,[]))f.push(i,j,k,k+n,j+n,i+n)
 for(let i=0;i<n;i++){let j=(i+1)%n;f.push(i,i+n,j,j,i+n,j+n)}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setIndex(f);carve(g,.87)
}
block([[-1.49,0],[.99,0],[1.36,.82],[1.21,1.51],[1.65,2.55],[.79,3.38],[-.54,3.05],[-.91,1.22],[-1.46,.48]],.165,-.69)
block([[-1.55,0],[1.07,0],[1.23,.48],[.84,.9],[-.64,.59],[-1.48,.38]],.702,-.46)
slab(-1.49,.04,3.03,.48,.152,.81,1.46,-.108)
slab(-1.20,.06,2.65,.36,.227,.94,.53,-.15)
slab(-1.47,.19,3.59,.44,.365,.9,1.52,-.23)
slab(-1.22,.35,3.08,.42,.426,.78,1.42,-.035)
slab(-.43,.85,2.43,.61,.58,.49,1.15,-.12)
slab(-.07,1.33,2.13,.53,.56,.641,1.25,-.08)
slab(-.13,1.81,2.04,.45,.515,.667,1.55,-.025)
slab(-.20,2.14,1.94,.315,.667,.58,1.31,-.25)
slab(-.26,2.36,1.52,.32,.765,.536,1.22,-.14)
slab(-.19,2.55,1.29,.262,.71,.432,1.17,-.12)
for(let i=0;i<14;i++){
 let u=i/14
 slab(-1.47+u*.52+rand()*.28,.038+u*.35,1.29+rand()*.53,.105+rand()*.076,.23+u*.35,.982-u*.16,.23,-.1)
}
for(let i=0;i<11;i++){
 let u=i/11
 slab(-.31+u*.17+rand()*.17,1.57+u*.96,.73+rand()*.63,.09+rand()*.12,.53+u*.29,.688-.13*u,.25,-.093)
}
const wave=[]
for(let i=0;i<=120;i++){
 let u=i/120,t=.30+.56*u,v=.69-.57*u+(.013+.31*exp(-sq((u-.56)*7)))*sin(119*u)*(.4+.6*rand())
 wave.push([-.13+cos(.515)*2.04*t-sin(.515)*.45*v,1.81+sin(.515)*2.04*t+cos(.515)*.45*v,.667-.025*t-.06*v+.017])
}
tube(wave,.007,1,true)
for(let [a,m,n] of [[pieces,clay,'Carved plaster'],[vermilion,new T.MeshStandardMaterial({color:0xb5210b,roughness:.8}),'Sound inlay']]){
 const obj=new T.Mesh(mergeGeometries(a),m);obj.name=n;obj.castShadow=obj.receiveShadow=true;root.add(obj)
}
return root
}
