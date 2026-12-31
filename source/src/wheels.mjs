import {B,MA as M,abs,sign,min,max,cos,sin,sqrt,PI,pow,atan2,hypot,exp,floor,T,vAdd,sub,mul,dot,cross,len,unit,clamp,lerp,mix,plus,smooth,bell,signPow,X,Y,Z,NX,NY,NZ,range,section,both,single,grid,curve,spline,graph,bez,between,ribbon,loft,tube,line,shape,oval,cap} from './geometry.mjs'
import {toyota} from './badges.mjs'
const hubY=373
both(d=>{
 for(let cz of [1372.5,-1372.5]){
  // Axis along X; angles run clockwise looking in at the wheel. Conform the rubber to the floor.
  const axle=cz>0?772.5:777.5
  const pt=(depth,r,a,flatten=false)=>{
   const y=hubY+r*cos(a),f=flatten?1-smooth(-6,55,y):0
   return [axle+depth+f*5*sign(depth),flatten?max(.65,y+f*2):y,cz+r*sin(a)]
  }
  const ring=(m,coords,N=80,K=1,opts={})=>{
   const path=curve(coords,coords.map((p,i)=>i/(coords.length-1)),.69)
   const facing=(u,v)=>{
    const [x,r]=path(v)
    if(opts.tyre)return [x*.012,cos(T*u),sin(T*u)]
    return [1,0,0]
   }
   grid(m,N,(coords.length-1)*K,(u,v)=>{let [x,r]=path(v);return pt(x,r,u*T,!!opts.tyre)},facing,{closed:true,...opts})
  }
  section('tyres')
  // Outwards curve through the bead, sidewall and shoulder. Moulded fine ribs in the shader.
  ring(M.rubber,[[102,218],[110,232],[116,239],[122,247],[127,260],[131,280],[133,300],[131,322],[127,340],[121,359],[113,373],[106,380],[97,384],[88,386]],96,2,{tyre:true,shade:(s,t)=>.74+.24*smooth(.05,.34,t)})
  ring(M.tread,[[89,386],[74,387],[46,387.7],[0,388],[-49,387.7],[-81,386],[-101,383],[-116,374],[-125,350],[-131,320],[-132,283],[-117,241],[-101,218]],112,1,{tyre:true})
  for(let [x,r] of [[121,245],[128,265],[133,289],[133,298],[130,330],[126,344],[123,352]]){
   ring(M.rubber,[[x-2,r-1.4],[x+1,r],[x-2,r+1.4]],96,1,{tyre:true,shade:.85})
  }
  section('brakes and rims')
  ring(M.black,[[-108,218],[-86,222],[92,222],[113,226],[117,232],[106,237],[-106,236]],88,1,{shade:.5})
  ring(M.alloy,[[110,229],[114,232],[119,233],[120,231],[119,227],[114,225],[110,223]],112,2)
  ring(M.black,[[94,191],[106,200],[109,221],[104,224]],96,1)
  const brake=cz>0?159:151
  ring(M.well,[[-107,214],[-106,203],[-103,184]],82,1,{shade:.4})
  ring(M.disc,[[22,52],[32,64],[35,76],[35,brake-3],[32,brake],[16,brake],[13,brake-4],[13,55]],80,1,{shade:.43})
  for(let i=0;i<4;i++)ring(M.disc,[[35,brake-4-i*10],[35.5,brake-5-i*10],[35,brake-6-i*10]],72,1,{shade:.22})
  shape(M.insert,[axle+42,hubY+9,cz-124],31,78,47,.57,20,10,{shade:.74})
  ring(M.black,[[31,2],[42,63],[76,91],[90,93],[96,79],[98,61],[102,38],[102,1]],72,1)
  ring(M.alloy,[[103,27],[106,39],[104,49],[98,58],[94,71],[91,73]],72,2,{shade:.94})
  // The reference wheel has six forked spokes with dark pockets, machined fronts
  // and a dog-leg that moves the polished face towards the rim.
  section('split spokes')
  for(let i=0;i<6;i++){
   // The four photographed wheels stop at different angles.
   const a=i*T/6+(cz>0?(d>0?-.035:-.138):(d>0?.346:-.402))
   for(let s of [-1,1]){
    const track=spline([[0,39,10,11.6,104],[.09,56,13.7,13.5,104],[.171,72,15.2,15.4,103],[.235,83,19,15.5,104],[.304,95,27,13.5,106],[.38,109,25,12,110],[.49,130,22.4,11.6,113.7],[.551,142,22.5,11,114.3],[.844,196,24.7,8.7,116],[1,227,26,8.1,116]])
    const blade=(u,v,offset=0)=>{
     const [r,k,w,x]=track(u)
     const dr=k+v*w,theta=a+s*Math.atan(dr/r)
     return pt(x+offset-.46*v*v,hypot(r,dr),theta)
    }
    grid(M.wheel,25,6,(u,v)=>blade(u,(v-.5)*3.92,-3.7),X)
    // Cast charcoal bridge between the two machined faces.
    ribbon(M.wheel,t=>blade(t,-1.64,-3.8),t=>pt(track(t)[3]-7.6,track(t)[0],a),24,3,X,{shade:.54})
    for(let b of [-1,1]){
     ribbon(M.wheel,t=>blade(t,b*1.96,-3.7),t=>blade(t,b*2.01,-46),23,1,null,{shade:.55})
     ribbon(M.alloy,t=>blade(t,b,-1.0),t=>blade(t,b*1.12,-4.2),29,1,X,{shade:.62})
    }
    grid(M.alloy,32,5,(u,v)=>blade(u,v*2-1,-1.0),X,{shade:(u,v)=>.93+.08*cos((v-.5)*PI)})
   }
   // dark lug recess, nut with six flats and a bright chamfer
   const socket=pt(108,68,a+PI/6)
   const local=(x,r,t)=>plus(plus(plus(socket,X,x),Y,r*cos(t)),Z,r*sin(t))
   for(let [m,x0,r0,x1,r1,count] of [[M.black,-15,15,-.5,17,20],[M.satin,-.5,17,0,15.5,20],[M.well,0,15.5,1,.01,20],[M.chrome,1,10,5.2,9.6,6],[M.alloy,5.2,9.6,7.5,7.7,6],[M.chrome,7.5,7.7,9,.001,12]]){
    grid(m,count,1,(u,v)=>local(lerp(x0,x1,v),lerp(r0,r1,v),u*T+a),X,{shade:.93})
   }
  }
  ring(M.black,[[88,49],[92,73],[94,80],[93,85]],72,1,{shade:.46})
  ring(M.chrome,[[105,26],[108,34],[109,37],[106,39],[103,40]],60,1)
  cap(M.alloy,pt(108.3,0,0),[0,37,0],[0,0,37],2,48,3,{shade:.72})
  toyota([axle+110.5,hubY,cz],Z,Y,X,25,1.92)
  shape(M.rubber,pt(112,210,1.63),9,5,5,.7,12,6)
 }
})
