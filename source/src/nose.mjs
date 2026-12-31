import {B,MA as M,abs,sign,min,max,cos,sin,sqrt,PI,pow,atan2,hypot,exp,floor,T,vAdd,sub,mul,dot,cross,len,unit,clamp,lerp,mix,plus,smooth,bell,signPow,X,Y,Z,NX,NY,NZ,range,section,both,single,grid,curve,spline,graph,bez,between,ribbon,loft,tube,line,shape,oval,cap} from './geometry.mjs'
import {weld} from './geometry.mjs'
import {joinTo,front,upper,sideP,beltP,cowl,frontPillarFoot} from './profile.mjs'
import {toyota} from './badges.mjs'
const OUT=[.47,.08,1]
const offset=(p,d)=>[p[0]+d*smooth(350,872,p[0])*.94,p[1],p[2]+d*(1-.70*smooth(645,881,p[0]))]
const up=(f,y)=>t=>plus(f(t),Y,y)
const move=(f,d)=>t=>offset(f(t),d)
const sample=(f,a,b)=>t=>f(lerp(a,b,t))
const profile=(rows,s=1)=>spline(rows,s)
const P=profile([
 [0,0,1078,2322],[.18,169,1076,2318],[.34,321,1073,2299],[.48,449,1072,2267],
 [.56,524,1074,2238],[.68,637,1081,2179],[.79,747,1092,2078],[.88,822,1104,1953],
 [.944,862,1114,1813],[1,...beltP(1660)]
])
const edge=curve([P(1),[860,1144,1550],[825,1176,1402],[795,1206,1252],[751,1242,1077],cowl(1)])
// Set a C1 rolled leading edge and the pair of pressed lines down the bonnet.
function bonnet(u,t){
 const left=P(u),right=cowl(u)
 const s=1-(1-t)**1.37
 const part=mix(left,right,s)
 const delta=sub(edge(s),mix(P(1),cowl(1),s))
 const ridge=B.bonnet(u,t)
 const rise=12*(1-Math.exp(-t*19))*(1-t)*(1-u**6)
 return plus(plus(part,delta,u**4.5),Y,ridge+rise)
}
section('hood')
both(()=>{
 grid(M.body,92,60,bonnet,Y)
 const seam=t=>bonnet(1,t)
 // Slim body-colour shoulders between the pressed hood and front doors.
 const side=t=>beltP(lerp(1660,820,t))
 const fender=(u,t)=>{
  let p=mix(seam(t),side(t),u)
  return plus(p,[6,8,0],sin(PI*u)*smooth(0,.19,t)*(1-smooth(.83,1,t)))
 }
 grid(M.body,20,48,fender,[.55,1,0])
 tube(M.groove,t=>seam(t),2.25,54,8,{axis:Y})
 tube(M.seal,t=>cowl(t),3.35,61,7,{axis:Y})
 ribbon(M.body,P,up(P,-5),110,2,Z)
 tube(M.body,P,2.25,142,7,{axis:Y})
 tube(M.groove,up(P,-7),4.15,144,9,{axis:Y})
})
// Conformal fascia sections, centre to arch. Rails continue into the curved fender skins.
// Stations on the upper edge occupy 46%..100% under the projector lens.
const top=profile([[0,0,939,2280],[.31,324,948,2260],[.425,446,954,2240],[.472,500,950,2225],[.53,555,952,2205],[.64,649,949,2145],[.75,740,959,2057],[.87,823,963,1968],[.915,848,963,1936],[1,...beltP(front)]])
const waist=profile([[0,0,765,2323],[.286,302,765,2313],[.39,416,763,2299],[.452,481,769,2281],[.493,527,777,2261],[.536,569,789,2239],[.58,611,810,2210],[.63,665,819,2170],[.738,754,823,2096],[.807,797,822,2061],[.845,813,809,2045],[.866,821,780,2039],[.944,866,768,1964],[1,...sideP(front,764)]])
const jaw=profile([[0,0,737,2348],[.27,296,737,2331],[.39,416,742,2317],[.452,474,758,2281],[.493,...waist(.493)],[.536,565,755,2237],[.58,606,704,2201],[.64,669,634,2163],[.69,710,607,2135],[.75,763,601,2094],[.824,807,605,2058],[.85,817,614,2046],[.866,826,627,2039],[.944,869,641,1958],[1,...sideP(front,647)]],{4:0,11:.69})
const shelf=profile([[0,0,714,2391],[.21,220,714,2384],[.32,336,712,2371],[.365,379,707,2364],[.402,411,689,2355],[.453,452,636,2344],[.521,508,565,2327],[.565,552,540,2308],[.614,602,538,2272],[.75,735,545,2178],[.841,828,552,2057],[.92,861,556,1989],[1,...sideP(front,565)]])
const lower=profile([[0,0,663,2380],[.202,214,663,2370],[.319,332,660,2365],[.362,370,654,2354],[.399,401,631,2349],[.464,458,560,2330],[.528,515,494,2308],[.566,555,485,2280],[.624,616,486,2235],[.75,735,495,2141],[.84,826,507,2035],[.937,864,518,1964],[1,...sideP(front,521)]])
const foot=profile([[0,0,424,2301],[.237,247,411,2296],[.403,412,411,2293],[.504,523,414,2272],[.569,583,419,2252],[.697,707,411,2174],[.85,813,412,2052],[.95,866,416,1967],[1,...sideP(front,B.sill(front))]])
function bulb(a,b,extra,dy=0){
 return u=>plus(offset(mix(a(u),b(u),.5),extra*4*u*(1-u)+extra*(1-u)),Y,dy*(1-u))
}
const stops=[0,.493,.561,.866,1],density=[90,16,62,36]
 const arc=(start,end)=>{
   const r=[]
   for(let i=start;i<end;i++){
    for(let j=0;j<density[i];j++)r.push((lerp(stops[i],stops[i+1],j/density[i])-stops[start])/(stops[end]-stops[start]))
   }
   return r.concat(1)
 }
 const panel=arc(0,4)
const frontDir=(s,t,p)=>[smooth(350,860,p[0]),.04,1-smooth(618,910,p[0])]
const outer=(a,b,r)=>u=>offset(mix(a(u),b(u),r),0)
section('bumper')
weld(joinTo(front,74))
both(()=>{
 // The ridge above the honeycomb intake carries around to the wheel.
 const shoulder=s=>{
  const p=mix(top(s),waist(s),.57),z=front
  return mix(offset(p,15*smooth(.42,.69,s)),sideP(z,p[1]),smooth(.92,1,s))
 }
 const ridge=s=>offset(mix(shoulder(s),waist(s),.24),1.45*(1-s**7))
 const lip=s=>{let v=mix(ridge(s),waist(s),.89);return offset(v,1.25*(1-s**9))}
 loft(M.body,[top,shoulder,ridge,lip,waist],panel,28,frontDir,{},[0,.56,.66,.94,1],.8)
 // Lower ledge folds inwards, with a sharp crease at the bottom of the grille.
 const crease=s=>offset(mix(jaw(s),shelf(s),.25),-4.8*smooth(.36,.68,s)*(1-smooth(.83,1,s)))
 const rise=s=>offset(mix(jaw(s),shelf(s),.77),-2.7*(1-s**5))
 loft(M.body,[jaw,crease,rise,shelf],panel,20,(u,t,p)=>[smooth(420,854,p[0]),.4,1-smooth(641,912,p[0])],{},[0,.25,.77,1],.83)
 ribbon(M.body,sample(waist,0,.493),sample(jaw,0,.493),arc(0,1),3,frontDir)
 const ductA=sample(waist,.493,.866),ductB=sample(jaw,.493,.866)
 const vent=(u,v)=>{
  let p=mix(ductA(u),ductB(u),v)
  return offset(p,-6.0*pow(max(0,sin(u*PI)*sin(PI*v)),.31))
 }
 grid(M.mesh,arc(1,3),23,vent,frontDir,{uv:(u,t,p)=>[(p[0]*.73-p[2]*.72)/22,p[1]/15],shade:(u,t)=>.64+.44*sin(PI*t)})
 ribbon(M.trim,ductA,move(ductA,-9),61,2,NY)
 ribbon(M.trim,ductB,move(ductB,-9),61,2,Y)
 tube(M.trim,ductA,3.6,73,8,{axis:Y})
 tube(M.trim,ductB,3.6,73,8,{axis:Y})
 const finish=s=>plus(mix(waist(.866),jaw(.866),s),X,6*sin(s*PI))
 const far=s=>sideP(front,lerp(waist(1)[1],jaw(1)[1],s))
 grid(M.body,arc(3,4),15,(s,t)=>{
  let p=mix(waist(lerp(.866,1,s)),jaw(lerp(.866,1,s)),t)
  let turn=vAdd(sub(finish(t),mix(waist(.866),jaw(.866),t)),[0,0,0])
  return plus(plus(p,turn,1-s),sub(far(t),mix(waist(1),jaw(1),t)),s)
 },X)
 ribbon(M.trim,t=>vent(1,t),finish,15,2,Z)
 tube(M.trim,finish,2.6,19,8,{axis:Z})
 const bend=s=>offset(mix(shelf(s),lower(s),.16),1.7*(1-s**8))
 loft(M.body,[shelf,bend,lower],panel,12,frontDir,{},[0,.2,1])
 tube(M.body,t=>shelf(.864*t),t=>1.8*(1-t**15),170,7,{axis:Y})
 // Slim clear running lamps match the strips tucked below the side intake.
 const led=(u,t)=>{
  let s=lerp(.566,.856,u),v=.27+.045*u+.618*t*pow(max(0,sin(PI*u)),.107)
  return offset(mix(shelf(s),lower(s),v),6.2+2*sin(PI*t))
 }
 grid(M.head,71,9,led,frontDir)
 grid(M.clear,71,7,(u,t)=>offset(led(.012+.976*u,.161+.68*t),1.1),frontDir,{shade:.14})
 for(let i=0;i<13;i++){
   let u=(i+1)/15
   const a=t=>offset(led(u,.18+t*.58),2)
   tube(M.chrome,a,.83,4,5,{axis:Z,shade:.63})
 }
 // Small reflector cups sit behind a continuous clear lower running light.
 for(let i=0;i<6;i++){
  const s=.49+i*.067
  const cup=(u,v)=>{
    const t=T*u
    return offset(led(s+.017*cos(t)*v,.49+.203*sin(t)*v),3.7-1.6*(1-v*v))
  }
  grid(M.chrome,18,3,cup,frontDir,{shade:(u,t)=>.58+.31*cos(T*u)})
  grid(M.clear,11,2,(u,t)=>offset(cup(u,t*.58),1.2),frontDir,{shade:.62})
 }
 const split=.561
 loft(M.body,[sample(lower,split,1),sample(bulb(lower,foot,6),split,1),sample(foot,split,1)],arc(2,4),12,frontDir)
 // Undertray, deep black lower duct and angled satin surround.
 const start=sample(lower,0,split),end=sample(foot,0,split)
 const step=t=>offset(mix(start(t),end(t),.091),-5)
 loft(M.trim,[start,step,t=>offset(mix(start(t),end(t),.4),-28*(1-t**6)),end],arc(0,2),14,frontDir,{},[0,.13,.4,1])
 const chin=s=>offset(mix(start(s),end(s),.89),8*(1-s**4))
 ribbon(M.insert,chin,end,72,3,frontDir,{shade:.78})
 ribbon(M.well,foot,t=>[798*t,374,1720],panel,3,NY)
 grid(M.well,24,6,(u,t)=>[720*u,383+t*151,1718],Z,{shade:.19})
 const low=t=>offset(start(t),1.3)
 tube(M.seal,low,5.5,77,9,{axis:Y})
 const inlet=t=>[t*445,556-7*t,2342-39*t*t]
 grid(M.well,41,5,(u,t)=>plus(inlet(u),Y,(t-.5)*36*smooth(1,.923,u)),Z)
 tube(M.insert,u=>plus(inlet(u),Y,-18*smooth(1,.923,u)),3.1,41,6,{axis:Y})
})
section('grille and chrome')
const border=curve([[452,1065,2268],[432,1015,2290],[414,952,2307],[393,878,2323],[363,811,2338],[356,774,2340]])
const casing=curve([[547,1064,2234],[516,1038,2244],[482,981,2250],[438,898,2284],[413,813,2308],[426,773,2313]])
const grille=(u,t)=>{
 const q=border(t)
 const y=lerp(1067,761,t)
 return [q[0]*u,lerp(y,q[1],u*u),lerp(2311+21*t+11*sin(PI*t)+12*smooth(.64,1,t),q[2],u*u)]
}
both(()=>{
 grid(M.head,62,38,grille,Z,{shade:.48})
 // Rolled bands in the piano-black grille, including the three central stepped teeth.
 for(let [i,y] of [.279,.592,.87].entries()){
  const curl=u=>i!==2?0:.078*(1-smooth(.066,.151,u))+.07*smooth(.216,.306,u)*(1-smooth(.443,.515,u))
  const spine=(u,t)=>{
   const a=grille(u,y-curl(u)*(1-.76*t)+(.099-.024*i)*(t-.5))
   a[2]+=11+6*sin(PI*t)
   return a
  }
  grid(M.black,72,9,spine,Z,{shade:.9})
  const inset=t=>spine(t,.67)
  tube(M.satin,inset,3.17,79,8,{axis:Y,dim:.66,shade:.37})
  ribbon(M.trim,t=>spine(t,.999),t=>plus(spine(t,.999),NZ,23),71,2,NY)
  if(i<2){
   for(let k=0;k<4;k++){
    let q=.161+.22*k
    const tooth=curve([plus(grille(q-.095,y+.202),Z,4),plus(grille(q-.033,y+.156),Z,4),plus(grille(q+.035,y+.156),Z,4),plus(grille(q+.092,y+.206),Z,4)],null,.15)
    tube(M.insert,tooth,3.2,15,6,{axis:Y,dim:1.8,shade:.29})
   }
  }
 }
 const surround=(t,u)=>{
  let p=mix(border(t),casing(t),u)
  return offset(p,8+4*sin(PI*u)+5*sin(PI*t))
 }
 grid(M.satin,54,20,surround,[.46,.27,1],{shade:(s,t)=>.82-.16*t})
 ribbon(M.chrome,t=>surround(t,0),t=>plus(border(t),NZ,6),40,2,[-1,0,.5],{shade:.7})
 tube(M.chrome,t=>surround(t,.023),2.5,39,8,{axis:Y})
 const reveal=t=>plus(casing(t),[1,0,-102])
 ribbon(M.satin,t=>surround(t,1),reveal,54,10,X,{shade:.73})
 tube(M.groove,t=>surround(t,1),1.1,54,7,{axis:X})
 // Narrow dark wedge connecting each corner vent to the lower edge of the grille.
 const joint=surround(1,.97)
 const towards=u=>waist(lerp(.391,.566,u))
 const mouth=(u,t)=>{
   const p=towards(u)
   const rim=plus(joint,[0,-15*t,-3*t])
   const q=[p[0],p[1]+3-.044*(p[0]-joint[0])*sin(u*PI)-t*16*(1-smooth(.51,1,u)),p[2]+(12-3*t)*(1-smooth(.75,1,u))]
   return mix(rim,q,smooth(0,.33,u))
 }
 grid(M.black,66,5,mouth,[.24,0,1],{shade:.32})
 tube(M.seal,u=>mouth(u,.18),u=>3.2*(1-u**5),64,6,{axis:Y})
 ribbon(M.trim,u=>mouth(u,1),u=>plus(mouth(u,1),NZ,22),60,3,NY)
 ribbon(M.black,t=>surround(1,t),t=>plus(surround(1,t),[0,-15,-3]),22,4,Z,{shade:.65})
 const lowerEdge=u=>u<.86?grille(u/.86,1):surround(1,(u-.86)/.14)
 ribbon(M.black,lowerEdge,t=>mix([0,756,2352],[420,764,2319],t),78,3,Z)
 tube(M.black,t=>plus(grille(t,.991),Z,7),7.4,61,9,{axis:Y})
 ribbon(M.black,t=>grille(t,0),t=>plus(P(.48*t),Y,-5),50,3,Z)
})
// Circular retaining bezel and the three machined Toyota ellipses.
shape(M.black,[0,971,2353],116,87,12,.87,66,32)
cap(M.head,[0,971,2362],[111,0,0],[0,78,0],3,74,9)
oval(M.chrome,[0,971,2366],[110,0,0],[0,79,0],2.45,88,8,{shade:.8})
toyota([0,971,2367],X,Y,Z,104,5.8)
section('headlamps')
const headA=spline([[0,.48],[.14,.572],[.36,.692],[.574,.803],[.72,.883],[.81,.921],[1,1]])
const upperLamp=u=>plus(P(headA(u)[0]),Y,-7*(1-.96*u**6))
const headB=graph([[0,.472],[.14,.558],[.36,.68],[.574,.82],[.72,.958],[.775,1]])
const lowerLamp=u=>u<=.775?top(headB(u)):beltP(lerp(1900,1660,(u-.775)/.225))
const lamp=(u,t)=>{
 const a=upperLamp(u),b=lowerLamp(u)
 return offset(mix(a,b,t),3.1*sin(t*PI)*(1-u**6))
}
const guide=graph([[0,.842],[.155,.797],[.238,.737],[.27,.744],[.321,.868],[.398,.895],[.51,.874],[.582,.811],[.666,.568],[.734,.453],[.822,.444],[.938,.391],[1,.335]])
both(()=>{
 // Dark lens, black seal and continuous satin brow swept up the side.
 grid(M.head,101,21,lamp,frontDir,{shade:.85})
 tube(M.seal,u=>lowerLamp(u),2.4,111,7,{axis:Y})
 const brim=(u,t)=>{
  let width=.231-.115*u
  return offset(lamp(u,width*t),4.1*(1-u**4)+.8)
 }
 grid(M.satin,112,7,brim,frontDir,{shade:1.08})
 tube(M.chrome,t=>brim(t,.96),1.6,109,6,{axis:Y})
 tube(M.seal,t=>lamp(t,.262-.120*t),1.75,102,6,{axis:Y})
 const ribbonEdge=u=>offset(lamp(u,guide(u)),3.7)
 tube(M.chrome,ribbonEdge,t=>5.7*(1-t**4),103,9,{axis:Y,shade:.71})
 tube(M.led,t=>plus(ribbonEdge(t),Y,1.7),t=>3.21*(1-t**4),106,7,{axis:Y,dim:1.05,shade:.66})
 const eyelid=t=>offset(lamp(t,.371-.115*t),3)
 tube(M.chrome,eyelid,t=>1.8*(1-t**4),110,6,{axis:Y,shade:.75})
 grid(M.lens,71,8,(u,v)=>offset(lamp(u,.392-.13*u+v*(guide(u)-.40+.111*u)),1.6),frontDir,{shade:.32})
 for(let j=0;j<5;j++){
  const span=.021
  grid(M.satin,3,6,(u,t)=>offset(lamp(.102+j*.052+u*span-.024*t,.433+.171*t),3.2+1.7*sin(u*T)),frontDir,{shade:.22})
 }
 // Recessed projector, black annulus, bright barrel and convex tinted lens.
 const normal=unit([.686,0,.728]),along=[normal[2],0,-normal[0]],o=offset(lamp(.556,.559),9.9)
 const ellipse=(r,z)=>t=>plus(plus(plus(o,normal,z),along,r*cos(t*T)*1.12),Y,r*sin(t*T))
 for(let [m,r,R,Z1,Z2,shade] of [[M.head,28,31,5,-6,.55],[M.satin,25,28,4,5,.15],[M.black,19,25,5,4,.67],[M.chrome,18.2,19,3,6,.41]]){
  ribbon(m,ellipse(r,Z1),ellipse(R,Z2),52,3,normal,{shade})
 }
 cap(M.lens,plus(o,normal,4),mul(along,20.2),[0,18.4,0],7.6,52,10,{shade:.76})
 for(let j=0;j<3;j++){
  let c=plus(plus(plus(o,normal,11),along,5.5-j*4),Y,9-j*2)
  cap(M.clear,c,mul(along,1.6-j*.25),[0,1.8-j*.24,0],.56,15,3,{shade:1.29})
 }
 const bar=u=>offset(lamp(.068+u*.304,.40),2.2)
 tube(M.satin,bar,1.35,32,6,{axis:Y,shade:.51})
 for(let j=0;j<7;j++){
  grid(M.chrome,3,5,(u,v)=>offset(lamp(.712+j*.019+u*.009+.012*v,.419+v*.069),2.52+1.2*sin(PI*u)),frontDir,{shade:.67})
 }
 tube(M.chrome,u=>offset(lamp(.67+.135*u,.595-.14*u),4),1.4,21,6,{axis:Y,shade:.83})
 // The hood sweeps over the vertical chrome blade at the inner edge.
 ribbon(M.satin,t=>surroundEdge(t),t=>lamp(.004,t*.325),18,5,frontDir)
 function surroundEdge(t){return offset(casing(.103*t),4)}
})
