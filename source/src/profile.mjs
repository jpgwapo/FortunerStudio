import {B,MA as M,abs,sign,min,max,cos,sin,sqrt,PI,pow,atan2,hypot,exp,floor,T,vAdd,sub,mul,dot,cross,len,unit,clamp,lerp,mix,plus,smooth,bell,signPow,X,Y,Z,NX,NY,NZ,range,section,both,single,grid,curve,spline,graph,bez,between,ribbon,loft,tube,line,shape,oval,cap} from './geometry.mjs'
// Longitudinal stations shared by the bodysides, greenhouse and the front/rear fascias.
export const front=1900,back=-1908
export const upper=z=>z<=1660?B.belt(z):sideLens(z)
const sideLens=graph([[1660,1125],[1680,1103],[1745,1050],[1840,985],[1900,965]])
export const winX=(z,y)=>B.glass(z,y)+6
export const flank=(z,y)=>{
 const end=smooth(1650,1980,z),aft=smooth(-1480,-2110,z)
 const d=abs(abs(z)-1372.5)
 const blend=smooth(740,1000,z)
 const shoulder=smooth(B.belt(z)-142,B.belt(z),y)
 const beltX=winX(z,B.belt(z))+5
 const upperShift=(beltX-B.body_x(z,B.belt(z)))*(1-blend)*shoulder
 const crown=(1-smooth(150,780,d))*(1-smooth(526,962,y))
 const arch=3.5*bell((d-468)/85)*(1-smooth(500,810,y))
 const base=min(923,B.body_x(z,y)+upperShift-21*end-15*aft+arch+12*crown)+end*(14*smooth(690,965,y))
 const flare=smooth(1540,1840,abs(z))
 const shoulderLimit=z>0?685:724
 const relief=(1-smooth(402,shoulderLimit,y))*flare
 return base+relief*(z>0?33:35)
}
export const sideP=(z,y,dx=0)=>[flank(z,y)+dx,y,z]
export const beltP=z=>sideP(z,upper(z))
export const windowP=(z,y,dx=0)=>[winX(z,y)+dx,y,z]
export const fromSide=(z,y,off=0)=>sideP(z,y,off)
export const lay=(f,off)=>u=>vAdd(f(u),off)
export const normalToward=(P,u,v,ref)=>{
 const a=sub(P(u+.00004,v),P(u-.00004,v)),b=sub(P(u,v+.00004),P(u,v-.00004)),n=unit(cross(a,b))
 return dot(n,ref)<0?mul(n,-1):n
}
export const makePoly=(pts,tension=0)=>{
 const p=pts.map(a=>a.slice());p.push(p[0])
 return curve(p,null,tension)
}
export function through(m,path,lo,hi,outDir,steps=36,sub=2,opts={}){
 ribbon(m,u=>plus(path(u),outDir,lo),u=>plus(path(u),outDir,hi),steps,sub,opts.normal||null,opts)
}
// Windscreen and hood meet on this bowed line, well ahead of the A pillars at its centre.
export const cowl=u=>[750*u,1268-6*u*u,1168-202*u*u]
export const windshieldTop=u=>[609*u,1731-18*u*u-14*u**6,391-114*u*u]
export const frontPillarFoot=u=>mix(cowl(1),beltP(820),u)
export const greenhouse=graph([[-1908,1657],[-1780,1682],[-1440,1702],[-850,1708],[-300,1703],[-100,1693],[70,1677],[181,1650],[277,1602],[410,1520],[630,1378],[765,1291],[820,1238]])
export const topWindow=z=>windowP(z,greenhouse(z))
export const rearTop=u=>[606*u,1682-15*u*u,-2001+53*u*u]
export const rearBase=u=>[711*u,1323+8*u*u,-2302+98*u*u]
export const returnBelt=curve([beltP(back),[758,1364,-2023],[743,1349,-2133],rearBase(1)])
export const windscreen=(u,t)=>{
 const p=mix(cowl(u),windshieldTop(u),t)
 return [p[0]+7*t*(1-t)*u,p[1]+4*t*(1-t)*(12+10*u*u),p[2]+22*t*(1-t)]
}
export const hatchGlass=(u,t)=>{
 const p=mix(rearBase(u),rearTop(u),t)
 return [p[0]+15*t*(1-t)*u,p[1]+35*t*(1-t),p[2]-73*t*(1-t)]
}
// Return the final millimetres of a bumper to exactly the same shoulder section as the flank.
export const joinTo=(z0,depth)=>p=>{
 const d=sign(z0)*(p[2]-z0)
 if(p[0]<718||d>depth||d<-.01)return p
 const z=p[2]-sign(z0)*.7*(1-smooth(0,8,d))
 const h=sideP(z0,p[1])[0],k=(h-flank(z0-2*sign(z0),p[1]))/2
 const bend=h+clamp(k,-.14,.08)*d
 return [lerp(bend,p[0],smooth(0,depth,d)),p[1],z]
}
