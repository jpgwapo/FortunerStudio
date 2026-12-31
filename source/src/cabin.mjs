import {B,MA as M,abs,sign,min,max,cos,sin,sqrt,PI,pow,atan2,hypot,exp,floor,T,vAdd,sub,mul,dot,cross,len,unit,clamp,lerp,mix,plus,smooth,bell,signPow,X,Y,Z,NX,NY,NZ,range,section,both,single,grid,curve,spline,graph,bez,between,ribbon,loft,tube,line,shape,oval,cap} from './geometry.mjs'
import {front,back,upper,flank,sideP,beltP,windowP,winX,cowl,windscreen,windshieldTop,greenhouse,topWindow,rearTop,rearBase,hatchGlass,returnBelt} from './profile.mjs'
const roofLine=(u,t)=>{
 let z=lerp(windshieldTop(u)[2],rearTop(u)[2],t)
 const x=u*(609-3*t+9*sin(PI*t)),y=B.roof(z,x)
 const fa=windshieldTop(u)[1]-B.roof(windshieldTop(u)[2],609*u)
 const fb=rearTop(u)[1]-B.roof(rearTop(u)[2],606*u)
 return [x,y+fa*(1-smooth(0,.18,t))+fb*smooth(.85,1,t),z]
}
const cant=(u,t)=>{
 const p=roofLine(1,t),q=topWindow(lerp(277,back,t))
 let a=mix(p,q,u)
 const d=1-(1-u)**2.65
 a[0]=lerp(p[0],q[0]+4,d)+4*u
 a[1]=lerp(p[1],q[1]+3,u**1.46)
 return a
}
const win=(z,t)=>windowP(z,lerp(upper(z),greenhouse(z),t))
const sill=z=>windowP(z,upper(z))
function spread(f,delta){return t=>plus(f(t),delta)}
section('greenhouse')
both(()=>{
 grid(M.windscreen,46,29,windscreen,[0,1,1],{uv:(u,v)=>[(1+u)/2,v]})
 grid(M.window,40,26,hatchGlass,[0,.5,-1],{uv:(u,v)=>[(1+u)/2,v],param:1})
 // Black ceramic perimeter on glass, under the painted pillar.
 for(let [surface,frontPane] of [[windscreen,true],[hatchGlass,false]]){
  const toward=frontPane?[0,.8,.6]:[0,.7,-.8]
  grid(M.black,3,26,(u,t)=>plus(surface(1-(.029+.035*t**8+.022*(1-t)**8)*u,t),toward,1.4),toward,{shade:.78})
  grid(M.black,52,3,(u,t)=>plus(surface(u,1-t*(.029+.018*u**12)),toward,1.8),toward,{shade:.69})
  grid(M.black,52,3,(u,t)=>plus(surface(u,t*(.057-.015*u)),toward,1.75),toward,{shade:.7})
  tube(M.seal,t=>surface(1,t),4.7,34,7,{axis:X})
  tube(M.seal,u=>surface(u,1),4,50,7,{axis:Y})
 }
 // Curved greenhouse with a continuous C-pillar kick, including the rear black surround.
 const params=range(129,i=>i/128)
 grid(M.window,params,20,(u,t)=>win(lerp(back,820,u),t),X)
 ribbon(M.body,u=>beltP(lerp(back,820,u)),u=>sill(lerp(back,820,u)),128,1,Y)
 tube(M.trim,t=>plus(sill(lerp(back,820,t)),[2,3,0]),7,140,9,{axis:Y})
 tube(M.satin,t=>plus(sill(lerp(back,820,t)),[8,2,0]),3.9,140,7,{axis:Y,dim:.69})
 const topEdge=u=>topWindow(lerp(back,820,u))
 tube(M.seal,topEdge,8.5,144,10,{axis:X})
 tube(M.black,spread(topEdge,[5,-6,0]),5.1,145,7,{axis:X})
 for(let [z1,z2,w] of [[-184,-213,103],[-897,-914,42],[-1267,-930,53]]){
  const pillar=(u,t)=>{
   const z=lerp(z1,z2,t)+(u-.5)*w
   return plus(win(z,t),[6+u*(1-u)*7,0,0])
  }
  grid(M.black,8,33,pillar,X,{shade:.69})
  for(let i of [0,1])tube(M.seal,t=>pillar(i,t),3.3,32,7,{axis:X})
  if(z1===-184)tube(M.groove,t=>pillar(.48,t),2.1,30,5,{axis:X})
 }
 // Face of the A-pillar blends into its roof cant at the top.
 const A=(u,t)=>{
  const w=windscreen(1,t),s=topWindow(lerp(820,277,t))
  const p=mix(w,s,u)
  const q=mix(windshieldTop(1),topWindow(277),u)
  const adjust=sub(cant(u,0),q)
  const rise=sin(PI*u)
  return plus(plus(p,adjust,t),[24*rise,14*rise,14*rise],1-t)
 }
 grid(M.body,15,44,A,[.68,.56,.43])
 tube(M.body,t=>A(1,t),4.9,45,8,{axis:X})
 tube(M.seal,u=>A(u,0),1.5,12,5,{axis:Y})
 // The floating rear side window joins the backlight in a wide glossy black band.
 const qtop=u=>mix(topWindow(back),rearTop(1),u)
 const wrap=(u,t)=>{
  let a=mix(win(back,t),hatchGlass(1,t),u)
  return plus(plus(a,sub(returnBelt(u),mix(sill(back),rearBase(1),u)),1-t),[9,3,-11],4*(1-u)*u*t)
 }
 grid(M.black,26,25,wrap,[1,0,-.53],{shade:.74})
 tube(M.trim,u=>returnBelt(u),6,34,8,{axis:X})
 tube(M.black,t=>plus(wrap(.67,t),[1,0,-1]),5.1,33,7,{axis:X})
 tube(M.groove,t=>plus(wrap(.69,t),[1,1,-2]),2,33,7,{axis:X})
 // Crown, rain channels and narrow factory roof rails.
 grid(M.roof,42,92,roofLine,Y)
 grid(M.body,20,100,cant,[.51,1,0])
 ribbon(M.body,u=>cant(u,1),qtop,18,4,NZ)
 tube(M.groove,u=>cant(.095,u),3.6,88,6,{axis:X})
 tube(M.seal,u=>plus(roofLine(.958,u),[0,1,0]),3,88,7,{axis:Y})
 // Low-profile silver channels nest in the shoulder, as on the photographed car.
 const rail=t=>plus(roofLine(.979,.06+.852*t),[0,7.4*smooth(0,.11,t)*(1-smooth(.858,1,t)),0])
 tube(M.satin,rail,7,121,10,{axis:Y,dim:2.32})
 tube(M.trim,t=>plus(rail(t),[0,-6,0]),5,121,8,{axis:Y,dim:3.56})
})
// Rear roof extension. White upper lip, a deep piano-black lower surface and integrated stop lamp.
section('spoiler')
both(()=>{
 // Swept, closed aerofoil. The side cap follows the same cross section as the lip.
 const edge=u=>u**8
 const front=u=>plus(roofLine(u,.908),[0,1,0])
 const joint=u=>hatchGlass(u,.896-.054*edge(u))
 const lip=u=>[596*u,1739-17*u*u-10*edge(u),-2240+60*u*u+14*u**21]
 const corner=u=>plus(lip(u),[-u,-15,-15])
 const underside=u=>plus(lip(u),[-2*u,-74-25*edge(u),14])
 const roll=u=>plus(underside(u),[0,6,-8])
 const rib=(u,t)=>{
  const a=front(u),b=lip(u),p=mix(a,b,t)
  const q=sin(PI*t)
  return plus(p,[u*(16+7*edge(u))*q,q*(9+4*edge(u)),0])
 }
 const end=(u,t)=>curve([lip(u),corner(u),roll(u),underside(u)],[0,.213,.908,1],[1,.4,.78,1])(t)
 const base=(u,t)=>plus(mix(joint(u),underside(u),t),[10*u*sin(PI*t),4*sin(PI*t),0])
 grid(M.body,64,32,rib,Y)
 grid(M.body,64,24,end,NZ)
 grid(M.black,64,22,base,NY,{shade:.56})
 tube(M.seal,underside,2.6,72,8,{axis:Y})
 // Loft directly from the leading seam to the round-over at the rear, avoiding any free corners.
 const side=(s,t)=>{
  const a=rib(1,s),b=base(1,s)
  const sweep=sub(end(1,t),mix(lip(1),underside(1),t))
  const x=(35-16*s)*(1-s**5)*sin(PI*t)**.68
  return plus(plus(mix(a,b,t),sweep,s),X,x)
 }
 grid(M.body,44,32,side,X)
 const wall=t=>side(0,t)
 const seam=t=>mix(cant(.05,.908),plus(topWindow(back),[-22,-45,-32]),t)
 ribbon(M.body,wall,seam,32,10,X)
 ribbon(M.body,t=>cant(t,.908),t=>wall(t*.65),34,11,[1,.45,0])
 // Outboard skin blends the protruding lip into the black upper corner of the rear pane.
 const lower=t=>mix(plus(topWindow(back),[0,-5,0]),joint(1),t)
 const cut=t=>cant(1,.908+.092*t)
 const edgeCap=t=>side(0,t*.82)
 ribbon(M.body,t=>mix(cut(0),lower(1),t),edgeCap,35,9,X)
 ribbon(M.body,cut,t=>mix(cut(0),lower(1),t),35,8,X)
 ribbon(M.body,lower,t=>mix(topWindow(back),edgeCap(1),t),28,6,X)
})
shape(M.black,[0,1705,-2253],144,17.4,7,.28,48,10)
shape(M.brake,[0,1706,-2260],137,11.2,4,.28,54,9,{shade:.27})
// Low black base and swept shark-fin antenna, close to the crown.
shape(M.seal,[0,1786,-1590],28,9,82,.7,26,8)
grid(M.body,32,10,(t,u)=>[24*cos(T*t)*(1-u*.88),1789+46*u,-1590-42*u+85*sin(T*t)*(1-u*.92)],t=>[cos(T*t),.33,sin(T*t)])
// Rear glass wiper, spindle and lower trim.
tube(M.trim,t=>hatchGlass(t,.005),3.3,50,6,{axis:Y})
shape(M.black,[0,1380,-2295],43,27,21,.7,20,12)
line(M.trim,[[8,1378,-2311],[72,1392,-2310],[264,1396,-2294],[416,1389,-2264]],10,27,8,{axis:Y,dim:1.32})
line(M.rubber,[[62,1375,-2309],[268,1378,-2294],[430,1370,-2261]],4.5,30,6,{axis:Y})
// Mirror housings. Separate signal strip, black stalk, glass and body cap.
section('mirrors')
both(()=>{
 const root=[834,1242,694]
 shape(M.trim,root,38,30,51,.62,24,11)
 grid(M.black,11,9,(u,t)=>mix(windowP(807-t*224,upper(807-t*224)+10,5),windowP(686-t*99,upper(686-t*99)+86*(1-t),5),u),X)
 // The mounting plinth rises directly into the dark lower shell.
 shape(M.black,[872,1254,678],[95,13,-37],[0,23,0],[22,0,68],.41,31,17)
 shape(M.seal,[839,1251,687],25,29,70,.54,25,14)
 const mirror=(u,t)=>{
  let x=signPow(sin(T*t),.62),y=signPow(cos(T*t),.68)
  let w=pow(max(0,1-u**2.35),.49)
  return [957+126*x*w-2*u,1323+74*y*w-7*u-6*x*w,573+21*x*w+216*u+12*y*w]
 }
 const outer=(u,t)=>[sin(T*t),cos(T*t),u]
 const cover=(u,t,dist=0)=>{
  let v=(t-.5)*(.492+.065*u)
  return plus(mirror(u,v),outer(u,v),dist+2.1)
 }
 grid(M.black,31,64,mirror,outer)
 grid(M.body,32,40,(u,t)=>cover(.041+.959*u,t),(u,t)=>outer(u,(t-.5)*.5))
 const indicator=(u,t)=>{
  let a=.046+.895*u
  return plus(cover(a,1),[2.3,-3-8.3*t,a*1.7])
 }
 grid(M.satin,37,5,indicator,[.9,0,.66],{shade:.68})
 grid(M.clear,39,5,(u,t)=>plus(indicator(.018+.935*u,.12+.76*t),[1,0,.81]),[.68,0,.91],{shade:.73})
 tube(M.seal,t=>indicator(t,1),1.5,38,5,{axis:Y})
 const rear=t=>mirror(0,t)
 ribbon(M.mirror,rear,t=>[957,1323,573],62,7,[.14,.12,-1],{shade:.57})
 tube(M.black,rear,5.4,62,9,{axis:Z})
})
