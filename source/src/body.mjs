import {B,MA as M,abs,sign,min,max,cos,sin,sqrt,PI,pow,atan2,hypot,exp,floor,T,vAdd,sub,mul,dot,cross,len,unit,clamp,lerp,mix,plus,smooth,bell,signPow,X,Y,Z,NX,NY,NZ,range,section,both,single,grid,curve,spline,graph,bez,between,ribbon,loft,tube,line,shape,oval,cap} from './geometry.mjs'
import {front,back,upper,flank,sideP,beltP,windowP} from './profile.mjs'
section('body and fenders')
both(d=>{
 // The major side panel is one continuous skin, including the return into the front lamp.
 // Account for the vertical tangent where the rocker meets each wheel.
 const zs=[back,-1895.5,-1860,-1794,-1640,-1372.5,-1120,-972,-904,-849.5,-706,-205,-32,520,818,845.5,930,1135,1372.5,1610,1660,1780,1860,1899.5,front]
 const stations=zs.slice(0,-1).flatMap((a,i)=>{
  const b=zs[i+1],N=Math.max(1,Math.ceil((b-a)/(a<-800||a>=800?9:16)))
  return range(N,j=>(lerp(a,b,j/N)-back)/(front-back))
 }).concat(1)
 grid(M.body,stations,54,(u,v)=>{
  const z=lerp(back,front,u),low=B.wheel_opening(z,1),y=lerp(low,upper(z),v)
  return sideP(z,y)
 },X,{shade:(u,t,p)=>1-.11*bell((p[1]-B.sill(p[2]))/39)})
 // Panel lines are narrow, paired beveled returns with a dark recessed core.
 function shut(pts,w=1.75){
  const f=curve(pts),P=t=>{let [z,y]=f(t);return sideP(z,y,1)}
  const U=Math.max(24,Math.ceil(hypot(pts.at(-1)[0]-pts[0][0],pts.at(-1)[1]-pts[0][1])/8))
  for(let s of [-1,1]){
   const g=t=>{let [z,y]=f(t),a=f(max(0,t-.0001)),b=f(min(1,t+.0001)),r=hypot(b[0]-a[0],b[1]-a[1])||1;return sideP(z+s*w*(b[1]-a[1])/r,y-s*w*(b[0]-a[0])/r,1.7)}
   ribbon(M.groove,P,g,U,1,X)
   tube(M.body,g,.79,U,5,{axis:X,shade:.62})
  }
 }
 shut([[818,1238],[863,1172],[889,1092],[894,919],[876,735],[846,521],[827,453],[799,426]])
 shut([[-187,1265],[-170,1140],[-160,1040],[-169,817],[-175,646],[-198,447],[-199,426]])
 shut([[-1239,1390],[-1267,1327],[-1290,1206],[-1280,1087],[-1260,973],[-1251,B.wheel_opening(-1251,1)]])
 shut([[1899,965],[1774,945],[1655,905],[1615,B.wheel_opening(1615,1)]],1.6)
 // Bottom return, painted lip and ribbed side step.
 const rocker=t=>{let z=lerp(-858,847,t);return sideP(z,B.sill(z),-.3)}
 ribbon(M.body,rocker,t=>plus(rocker(t),[-136,-17,0]),70,4,NY,{shade:.55})
 const lip=t=>{let z=lerp(-849,841,t);return sideP(z,B.sill(z)+11,1)}
 tube(M.body,lip,5.8,76,10,{axis:Y,dim:.67})
 tube(M.trim,t=>plus(lip(t),[0,-15,0]),3.5,76,7,{axis:Y,dim:.7})
 shape(M.trim,[866,354,-18],107,22,935,.21,64,12,{shade:.89})
 shape(M.insert,[870,373,-18],94,7.2,910,.23,48,8)
 for(let k=0;k<8;k++){
  const x=803+k*20
  line(M.trim,[[x,378,-894],[x,381,-512],[x,381,533],[x,378,845]],2.9,22,5,{axis:Y})
 }
 line(M.satin,[[969,352,-806],[973,354,-444],[973,354,409],[969,351,795]],2.9,28,6,{shade:.4})
 for(let z of [-721,0,714])shape(M.trim,[748,337,z],143,21,42,.28,12,6)
 // Self-coloured, relieved handles. The pockets are also pressed into the skin in Blood.
 for(let [z0,y0] of [[-32,1105],[-1060,1141]]){
  const handle=(u,v,off=0)=>{
   const z=z0+(u-.5)*193,y=y0-(z-z0)*.056
   const depth=flank(z,y)+25*bell((z-z0)/110)+15+off
   return [depth+(14+3*bell((z-z0)/60))*signPow(cos(T*v),.66),y+(18+3*bell((z-z0)/70))*signPow(sin(T*v),.67),z]
  }
  grid(M.handle,36,20,handle,(u,v)=>[cos(T*v),sin(T*v),0])
  for(let s of [-1,1]){
   let z=z0+s*79,y=y0-3*s
   shape(M.handle,sideP(z,y,14),27,20,23,.66,24,10)
   shape(M.trim,sideP(z,y,1),3,17,19,.56,20,8)
  }
  tube(M.groove,u=>handle(.164,u,.25),.67,22,4,{axis:Z})
  if(z0===-32&&d===1)shape(M.satin,sideP(z0-75,y0+2,30),2,5,5,1,14,7)
 }
 // Left-side fuel door with rounded corners.
 if(d===1){
  const gas=t=>{
   let z=-1488+94*signPow(cos(T*t),.47),y=1144+87*signPow(sin(T*t),.47)
   return sideP(z,y,1)
  }
  tube(M.groove,gas,1.58,88,6,{axis:X})
 }
})
section('arch mouldings')
both(()=>{
 for(let zc of [-1372.5,1372.5]){
  const r=B.trim_width(zc)
  const archP=(u,v,off=0)=>{
   const z=zc+(478+r*v)*(2*u-1),y=B.wheel_opening(z,v)
   const swell=4.5*sin(v*PI)+3.7*(1-smooth(.89,1,v))-3*smooth(0,.14,1-v)
   return [min(927.5,flank(z,y)+swell+off),y,z]
  }
  const edge=(u,v)=>archP(u,v,0)
  grid(M.trim,146,12,edge,X,{shade:(u,v)=>1-.39*bell(v/.15)})
  tube(M.seal,t=>archP(t,.997,.55),1.8,146,6,{axis:X})
  const inEdge=t=>edge(t,0),well=t=>[558,inEdge(t)[1]-5,inEdge(t)[2]]
  ribbon(M.well,inEdge,well,146,6,(_,t,p)=>[0,365-p[1],zc-p[2]],{shade:(u,v)=>.86-.74*v})
  ribbon(M.well,well,t=>[559,343,well(t)[2]],130,6,X,{shade:.3})
  // Mud guards behind both tyres
  const p=inEdge(0)
  grid(M.rubber,8,13,(u,v)=>[lerp(657,p[0]+4,u)-8*v*v,lerp(p[1]+8,zc<0?360:311,v)+21*pow(u,8),p[2]-5-12*v*v],NZ)
 }
})
section('underbody')
shape(M.well,[0,472,-8],661,174,1833,.22,58,16,{shade:.44})
for(let z of [-1372.5,1372.5]){
 shape(M.trim,[0,368,z],807,83,86,.69,34,12,{shade:.42})
 shape(M.well,[0,331,z],254,121,174,.78,28,12)
}
shape(M.rubber,[0,302,-1790],364,86,364,.95,56,12,{shade:.45})
