import {B,MA as M,abs,sign,min,max,cos,sin,sqrt,PI,pow,atan2,hypot,exp,floor,T,vAdd,sub,mul,dot,cross,len,unit,clamp,lerp,mix,plus,smooth,bell,signPow,X,Y,Z,NX,NY,NZ,range,section,both,single,grid,curve,spline,graph,bez,between,ribbon,loft,tube,line,shape,oval,cap} from './geometry.mjs'
import {weld} from './geometry.mjs'
import {joinTo,sideP,beltP,back,rearBase,returnBelt,flank} from './profile.mjs'
import {toyota} from './badges.mjs'
const dir=(u,t,p)=>[smooth(591,884,p[0]),0,-1+smooth(724,923,p[0])]
const sample=(f,a,b)=>s=>f(lerp(a,b,s))
const raised=(p,d)=>plus(p,unit(dir(0,0,p)),d)
const raisedLine=(f,d)=>u=>raised(f(u),d)
const shoulder=s=>s<=.69?rearBase(s/.69):returnBelt((1-s)/.31)
const seam=.692
// The gate crown is convex near its centre and rolls under the chrome garnish.
const crest=spline([[0,0,1193,-2368],[.18,195,1192,-2364],[.322,345,1188,-2352],[.46,492,1180,-2326],[.61,633,1177,-2292],[seam,714,1173,-2246],[.772,787,1176,-2188],[.855,842,1184,-2104],[.927,871,1198,-2010],[1,...sideP(back,1205)]])
const strip=spline([[0,0,1127,-2390],[.145,159,1127,-2386],[.32,341,1129,-2370],[.455,489,1131,-2344],[.595,632,1131,-2301],[.645,670,1125,-2274],[seam,717,1094,-2252],[.779,796,1090,-2186],[.855,849,1100,-2101],[.929,879,1126,-2010],[1,...sideP(back,1141)]])
const waist=spline([[0,0,1013,-2320],[.212,230,1013,-2317],[.33,348,1010,-2308],[.406,422,1017,-2343],[.478,505,1019,-2337],[.621,653,1024,-2286],[seam,720,1026,-2253],[.793,811,1032,-2176],[.902,872,1040,-2057],[1,...sideP(back,1048)]])
const fold=spline([[0,0,880,-2319],[.182,196,880,-2315],[.254,273,885,-2318],[.293,313,901,-2325],[.369,390,939,-2344],[.52,538,945,-2314],[.628,660,937,-2258],[seam,716,928,-2241],[.784,808,924,-2175],[.889,870,934,-2041],[1,...sideP(back,941)]])
const trough=spline([[0,0,852,-2362],[.16,174,851,-2353],[.254,268,858,-2341],[.3,316,876,-2341],[.39,415,893,-2339],[.56,587,886,-2293],[.651,667,876,-2258],[seam,704,866,-2231],[.804,815,871,-2158],[.924,880,863,-2029],[1,...sideP(back,862)]])
const pad=spline([[0,0,700,-2376],[.226,239,700,-2366],[.45,473,704,-2329],[.557,561,707,-2301],[.606,605,720,-2280],[.658,652,768,-2252],[seam,693,807,-2230],[.792,812,790,-2160],[.93,886,797,-2025],[1,...sideP(back,798)]])
const rim=spline([[0,0,656,-2400],[.21,216,658,-2396],[.431,462,658,-2362],[.54,563,663,-2333],[.617,627,682,-2313],[.689,694,743,-2278],[.809,825,756,-2186],[.928,882,760,-2051],[1,...sideP(back,764)]])
const plinth=spline([[0,0,602,-2408],[.261,274,606,-2399],[.45,475,614,-2378],[.57,588,623,-2355],[.63,641,644,-2338],[.704,714,712,-2295],[.804,830,721,-2198],[.925,884,738,-2062],[1,...sideP(back,734)]])
const reflector=spline([[0,0,496,-2401],[.282,310,498,-2388],[.489,520,502,-2358],[.606,632,496,-2325],[.693,712,519,-2302],[.789,812,520,-2223],[.913,864,544,-2087],[1,...sideP(back,567)]])
const foot=spline([[0,0,451,-2371],[.27,301,451,-2359],[.5,539,453,-2327],[.595,617,454,-2307],[.647,670,455,-2282],[.71,725,452,-2255],[.829,807,465,-2177],[.929,872,479,-2013],[1,...sideP(back,B.sill(back))]])
const inset=(s,y=0)=>plus(raised(strip(s),-64*(1-smooth(.32,.412,s))),Y,y)
const deck=(u,t)=>{
 const p=mix(shoulder(u),crest(u),t)
 return raised(p,sin(PI*t)*lerp(10,32,smooth(.67,.94,u))*(1-u**15))
}
section('tailgate')
weld(joinTo(back,89))
both(()=>{
 grid(M.body,138,17,deck,dir)
 // The end face of the quarter panel returns towards the hatch glass.
 grid(M.body,71,18,(u,t)=>plus(deck(u,t),[0,0,10]),dir,{shade:.8})
 tube(M.seal,u=>shoulder(u),4,110,7,{axis:Y})
 const panel=(s,t)=>raised(mix(crest(s),strip(s),t),4*sin(PI*t))
 grid(M.satin,85,9,(u,t)=>panel(u*seam,t),NZ,{shade:1.02})
 const garnish=u=>strip(u*seam)
 tube(M.chrome,garnish,3.45,89,9,{axis:Y})
 ribbon(M.body,sample(crest,seam,1),sample(strip,seam,1),40,8,dir)
 // Recess folded into the sheet metal. No registration plate or decal geometry.
 const inner=s=>inset(s,-10*(1-s**10))
 ribbon(M.body,strip,inner,178,4,[0,-1,-.4],{shade:.59})
 const top=s=>plus(mix(inner(s),waist(s),.17),Z,4.8*bell(s/.31))
 loft(M.body,[inner,top,waist],178,15,dir,{},[0,.18,1],.84)
 loft(M.body,[waist,u=>mix(waist(u),fold(u),.72),fold,trough,pad],178,35,dir,{},[0,.29,.412,.56,1],.8)
 const bend=s=>plus(mix(pad(s),rim(s),.37),Y,-6*(1-smooth(.5,.715,s)))
 loft(M.body,[pad,bend,rim,plinth],178,24,(u,t,p)=>plus(dir(u,t,p),Y,.32),{},[0,.21,.61,1],.84)
 const gate=s=>pad(s*seam)
 tube(M.groove,gate,1.52,105,7,{axis:Y})
 const border=curve([shoulder(seam),deck(seam,.44),crest(seam),strip(seam),waist(seam),fold(seam),trough(seam),pad(seam)])
 tube(M.groove,t=>raised(border(t),.9),1.84,116,8,{axis:X})
 const round=s=>raised(mix(plinth(s),reflector(s),.12),3*(1-s**12))
 const edge=s=>raised(mix(reflector(s),foot(s),.74),7*(1-s**12))
 loft(M.body,[plinth,round,reflector,edge,foot],178,25,dir,{},[0,.12,.64,.89,1],.88)
 const split=.647
 const trim=t=>plus(raised(foot(t*split),-13),Y,-29*(1-t**6))
 ribbon(M.trim,sample(foot,0,split),trim,68,4,NZ)
 ribbon(M.well,t=>t<split?trim(t/split):foot(t),t=>[t*827,354,-1760],93,3,NY)
 tube(M.trim,trim,3.8,72,7,{axis:Y})
 // Curved reflectors wrap the bumper corners.
 const red=(u,v)=>{
  const s=lerp(.661,.84,u)
  let p=raised(reflector(s),9)
  p[1]+=10-4*sin(PI*u)+5*u
  p[1]+=pow(max(0,sin(PI*(u*.998+.001))),.22)*((v-.5)*57)*(.27+.73*smooth(0,.39,u))
  return raised(p,2.5*sin(v*PI))
 }
 grid(M.brake,46,7,red,dir,{shade:.43})
 for(let t of [0,1])ribbon(M.seal,u=>red(u,t),u=>raised(red(u,t),-19),46,2,Y)
 for(let e of [0,1])tube(M.seal,t=>red(t,e),1.6,53,6,{axis:Y})
 for(let s of [.345,.851]){
  const p=raised(mix(plinth(s),reflector(s),.49),7.1),out=unit(dir(0,0,p)),a=unit(cross(Y,out))
  oval(M.trim,p,mul(a,8.4),[0,8.4,0],.78,25,5,{shade:.6})
  cap(M.body,p,mul(a,8),[0,8,0],1,23,2)
 }
})
// Emblem, casting on the gate trim and the small reversing camera.
shape(M.black,[0,1248,-2348],73,47,8,.96,48,14,{shade:.61})
cap(M.body,[0,1248,-2355],[-68,0,0],[0,45,0],6.3,44,5,{shade:.85})
toyota([0,1248,-2363],NX,Y,NZ,71,5.3)
shape(M.trim,[217,1114,-2362],13,8,11,.44,14,7)
shape(M.head,[217,1114,-2374],7,6,6,1,15,7)
section('tail lamps')
const innerLamp=profile=>spline(profile)
const hi=innerLamp([[0,343,1189,-2363],[.051,369,1215,-2362],[.113,398,1226,-2355],[.32,533,1236,-2332],[.555,715,1253,-2255],[.672,795,1253,-2188],[.755,835,1251,-2115],[.846,869,1246,-2032],[.977,892,1230,-1879],[1,893,1214,-1867]])
const lo=innerLamp([[0,343,1189,-2363],[.083,390,1170,-2362],[.151,436,1154,-2359],[.288,513,1149,-2346],[.438,634,1145,-2308],[.49,671,1137,-2291],[.525,695,1109,-2274],[.555,717,1088,-2254],[.648,786,1087,-2205],[.716,828,1089,-2150],[.796,866,1119,-2080],[.96,891,1193,-1897],[1,893,1214,-1867]])
const lamp=(s,t)=>{
 const p=mix(hi(s),lo(s),t)
 return raised(p,(4.5+3*sin(t*PI))*smooth(0,.077,s)*(1-smooth(.9,1,s)))
}
const bright=graph([[0,1],[.35,.92],[.48,.862],[.543,.59],[.595,.585],[.665,.698],[.734,.962],[.826,.988],[.923,.992],[1,1]])
both(()=>{
 const outer=s=>raised(hi(s),-39)
 ribbon(M.seal,hi,outer,116,3,Y)
 ribbon(M.seal,lo,raisedLine(lo,-28),116,3,NY)
 grid(M.tail,134,20,(s,t)=>lamp(s,bright(s)*t),dir)
 grid(M.head,83,9,(u,t)=>{let s=lerp(.32,1,u);return lamp(s,lerp(bright(s),1,t))},dir)
 // Inner optical blades and return lens.
 const trail=graph([[0,.5],[.126,.333],[.356,.318],[.567,.241],[.703,.218],[.91,.294],[1,.18]])
 for(let i=0;i<3;i++){
  const f=(u,t)=>{
   let s=lerp(.043+.025*i,.966-.119*i,u)
   let y=trail(s)+(.239*i+.071*t)*bright(s)
   const target=1233-18*i-5*t-21*smooth(.6,.967,s)
   const position=(hi(s)[1]-target)/Math.max(1,hi(s)[1]-lo(s)[1])
   y=lerp(y,clamp(position,.1,bright(s)*.9),smooth(.25,.54,s)*.96)
   return raised(lamp(s,y),2.5)
  }
  grid(i===0?M.redStrip:M.red,108,5,f,dir,{shade:1.56-.17*i})
 }
 const returnLens=(u,t)=>{
  const s=lerp(.568,.716,u),v=bright(s)
  return raised(lamp(s,lerp(v+.026,.961,t*(1-.44*u)+.43*u)),1.5)
 }
 grid(M.clear,39,7,returnLens,dir,{shade:.084})
 tube(M.chrome,t=>returnLens(t,.13),1.9,42,6,{axis:Y,shade:.71})
 for(let i=0;i<13;i++){
   let u=(i+1)/15
   tube(M.satin,t=>raised(returnLens(u,.11+.83*t),.86),1.15,5,4,{axis:Z,shade:.27})
 }
 for(let t of [0,1])tube(M.seal,s=>lamp(s,t),2.4,133,7,{axis:Y})
 tube(M.groove,t=>raised(lamp(.555,t),3),3,26,7,{axis:X})
})
section('nameplate')
const letters={
 F:[[[0,0],[0,1],[1,1]],[[0,.52],[.79,.52]]],
 O:[[[.14,0],[.86,0],[1,.16],[1,.84],[.86,1],[.14,1],[0,.84],[0,.16],[.14,0]]],
 R:[[[0,0],[0,1],[.83,1],[1,.89],[1,.64],[.84,.52],[0,.52]],[[.53,.52],[1,0]]],
 T:[[[0,1],[1,1]],[[.5,1],[.5,0]]],
 U:[[[0,1],[0,.17],[.15,0],[.85,0],[1,.17],[1,1]]],
 N:[[[0,0],[0,1],[1,0],[1,1]]],
 E:[[[1,1],[0,1],[0,0],[1,0]],[[0,.52],[.8,.52]]]
}
for(let [i,L] of [...'FORTUNER'].entries()){
 const toPoint=([x,y])=>{
  let a=(3.5-i)*84-(x-.5)*35-4*y
  return [a,1147+18*y,-2388+21*(a/338)**2]
 }
 for(let stroke of letters[L]){
  const corners=stroke.map(toPoint)
  for(let i=1;i<corners.length;i++){
   const along=between(corners[i-1],corners[i])
   tube(M.letter,along,1.98,4,8,{axis:Z,dim:1.12})
   tube(M.insert,t=>plus(along(t),Y,-1.04),2.24,4,6,{axis:Z})
  }
 }
}
