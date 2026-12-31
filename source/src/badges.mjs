import {B,MA as M,abs,sign,min,max,cos,sin,sqrt,PI,pow,atan2,hypot,exp,floor,T,vAdd,sub,mul,dot,cross,len,unit,clamp,lerp,mix,plus,smooth,bell,signPow,X,Y,Z,NX,NY,NZ,range,section,both,single,grid,curve,spline,graph,bez,between,ribbon,loft,tube,line,shape,oval,cap} from './geometry.mjs'
export function toyota(o,a,b,c,r,h=4){
 // Three interlocking ellipses with rounded, machined edges.
 const P=(x,y,z)=>plus(plus(plus(o,a,x*r),b,y*r),c,z)
 for(let [w,k,dy,rad,depth] of [[.958,.668,0,.045,0],[.295,.581,0,.046,.62],[.71,.26,.272,.048,.28]]){
  const f=t=>P(w*cos(t*T),dy+k*sin(t*T),depth*h)
  grid(M.chrome,r>40?76:30,r>40?12:6,(u,v)=>{
   const s=sin(T*u),q=cos(T*u),l=hypot(k*q,w*s)
   return plus(plus(plus(f(u),c,h*sin(T*v)),a,rad*r*k*q*cos(T*v)/l),b,rad*r*w*s*cos(T*v)/l)
  },(u,v,p)=>sub(p,f(u)),{closed:true})
 }
}
