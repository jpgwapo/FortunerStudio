// CAD helpers. Coordinates and radii are millimetres, Y up, +Z at the grille.
// A patch is sampled once at build time; the offline viewer only uploads GPU buffers.
import {readFileSync,writeFileSync} from 'node:fs'
export const B=new WebAssembly.Instance(new WebAssembly.Module(readFileSync(new URL('../model/fortuner.wasm',import.meta.url))),{}).exports
export const {abs,sign,min,max,cos,sin,sqrt,PI,pow,atan2,hypot,exp,floor}=Math,T=PI*2
export const vAdd=([a,b,c],[x,y,z])=>[a+x,b+y,c+z],sub=([a,b,c],[x,y,z])=>[a-x,b-y,c-z],mul=([x,y,z],t)=>[x*t,y*t,z*t]
export const dot=([a,b,c],[x,y,z])=>a*x+b*y+c*z,cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x]
export const len=p=>sqrt(dot(p,p)),unit=p=>mul(p,1/(len(p)||1)),clamp=(x,a=0,b=1)=>min(b,max(a,x))
export const lerp=(a,b,t)=>a+(b-a)*t, mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t), plus=(a,b,t=1)=>vAdd(a,mul(b,t))
export const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
export const bell=(v,w=1)=>1/(1+(v/w)**2)**2
export const signPow=(v,r)=>sign(v)*pow(abs(v),r)
export const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],NX=[-1,0,0],NY=[0,-1,0],NZ=[0,0,-1]
export const range=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
export const MA={body:0,trim:1,red:2,rubber:3,window:4,black:5,chrome:6,aluminium:7,led:8,dark:9,
 wheel:10,lens:11,tail:12,mirror:13,ledGlass:14,groove:15,tread:16,handle:17,mesh:18,letter:19,roof:20,head:21,seal:22,satin:23,redStrip:24,disc:25,windscreen:26,brake:27,clear:28,alloy:29,well:30,insert:31}
export const parts=[0,1,2,3,4,5,6,7,8,9,5,4,2,6,8,9,3,0,1,6,0,5,1,7,2,7,4,2,8,7,9,1]
const v=[],n=[],tags=[],uvs=[],indices=[],names=[],motion=[]
let side=1,group='shell',conform=null
export const weld=f=>{conform=f}
export const section=g=>{group=g;conform=null}
export function both(make){side=1;make(1);side=-1;make(-1);side=1}
export function single(d,make){side=d;make(d);side=1}
function push(m,p,N,u,w,shade,parm){
 const i=v.length/3
 if(!Number.isFinite(p[0]+p[1]+p[2]+N[0]+N[1]+N[2]+u+w+shade+parm)||m===undefined)throw Error('Invalid vertex in '+group+' at '+[u,w,p,N,shade,parm,m])
 v.push(p[0]*side,p[1],p[2]); n.push(N[0]*side,N[1],N[2]); tags.push(m);uvs.push(u,w,shade,parm);names.push(group);return i
}
function tri(i,j,k){
 if(side===1)indices.push(i,j,k);else indices.push(i,k,j)
}
const val=(k,u,w,p)=>typeof k==='function'?k(u,w,p):k
export function grid(m,U,V,fn,orient,opts={}){
 if(conform&&m===MA.body){const raw=fn,junction=conform;fn=(u,t)=>junction(raw(u,t))}
 const {shade=1,param=0,normal,uv,closed=false}=opts
 const start=v.length/3
 const ucount=Array.isArray(U)?U.length-1:U,vcount=Array.isArray(V)?V.length-1:V

 for(let j=0;j<=vcount;j++){
  const t=Array.isArray(V)?V[j]:j/vcount
  for(let i=0;i<=ucount;i++){
   let s=Array.isArray(U)?U[i]:i/ucount
   const p=fn(s,t)
   let N
   if(normal) N=unit(normal(s,t,p))
   else {
    const a=closed?s-.00001:max(0,s-.00001),b=closed?s+.00001:min(1,s+.00001)
    const du=sub(fn(b,t),fn(a,t)),dv=sub(fn(s,min(1,t+.00001)),fn(s,max(0,t-.00001)))
    N=unit(cross(du,dv))
    if(len(N)<.5) {
     let tu=clamp(s,.001,.999),tv=clamp(t,.001,.999)
     N=unit(cross(sub(fn(tu+.00001,tv),fn(tu-.00001,tv)),sub(fn(tu,tv+.00001),fn(tu,tv-.00001))))
    }
   }
   if(orient){
    const ref=val(orient,s,t,p)
    if(dot(N,ref)<0) N=mul(N,-1)
   }
   const [u,w]=uv?uv(s,t,p):[s,t]
   let b=push(m,p,N,u,w,val(shade,s,t,p),val(param,s,t,p))
   if(i&&j){
    let a=b-ucount-2
    tri(a,a+1,b);tri(a,b,b-1)
   }
  }
 }
 // Reuse the full vertex data with a smaller triangle list on devices that fall behind.
 // The full tessellation returns when movement stops, and for all depth picks.
 const samples=count=>{
   const cap=count<7?1:count<60?2:count<100?3:4
   const segments=Math.ceil(count/cap)
   return range(segments+1,i=>Math.round(i*count/segments))
 }
 const rows=samples(vcount),columns=samples(ucount)
 for(let j=1;j<rows.length;j++)for(let i=1;i<columns.length;i++){
   const row=start+(ucount+1)*rows[j-1],next=start+(ucount+1)*rows[j]
   const a=row+columns[i-1],b=row+columns[i],c=next+columns[i],d=next+columns[i-1]
   if(side>0)motion.push(a,b,c,a,c,d)
   else motion.push(a,c,b,a,d,c)
 }
 // Keep broad reflections smooth across the shallow changes of curvature in the formed panels.
 if(conform && m===MA.body && ucount>=20 && vcount>2){
  const stride=ucount+1, end=n.length
  for(let pass=0;pass<3;pass++){
   const buf=n.slice(3*start,end)
   for(let j=0;j<=vcount;j++)for(let i=0;i<=ucount;i++){
    const id=3*(j*stride+i)
    let x=buf[id],y=buf[id+1],z=buf[id+2]
    for(const off of [-3,3,-3*stride,3*stride]){
     if((i===0&&off===-3)||(i===ucount&&off===3)||(j===0&&off< -3)||(j===vcount&&off>3))continue
     const q=id+off
     const w=clamp((buf[id]*buf[q]+buf[id+1]*buf[q+1]+buf[id+2]*buf[q+2]-.73)/.25)
     x+=w*buf[q];y+=w*buf[q+1];z+=w*buf[q+2]
    }
    const l=hypot(x,y,z)||1
    n[id+3*start]=x/l;n[id+3*start+1]=y/l;n[id+3*start+2]=z/l
   }
  }
 }
 return start
}
// C1 interpolating splines with derivatives scaled for uneven stations.
export function curve(points,params=null,tension=1){
 const last=points.length-1
 if(!params){
  params=[0]
  for(let i=1;i<=last;i++)params.push(params[i-1]+max(1e-5,hypot(...points[i].map((a,j)=>a-points[i-1][j]))))
  params=params.map(t=>t/params[last])
 }
 const tangents=points.map((p,i)=>{
  const a=max(0,i-1),b=min(last,i+1),scale=typeof tension==='number'?tension:tension[i]??1
  return p.map((x,j)=>{
   const left=(x-points[a][j])/(params[i]-params[a]||1),right=(points[b][j]-x)/(params[b]-params[i]||1)
   if(!i)return right*scale
   if(i===last)return left*scale
   return (left*(params[b]-params[i])+right*(params[i]-params[a]))*scale/(params[b]-params[a])
  })
 })
 return t=>{
  let i=0
  while(i<last-1&&t>params[i+1])i++
  const h=params[i+1]-params[i],f=clamp((t-params[i])/h),q=f*f*(3-2*f),j=h*f*(1-f)
  return points[i].map((a,k)=>a+(points[i+1][k]-a)*q+j*((1-f)*tangents[i][k]-f*tangents[i+1][k]))
 }
}
export const spline=(pts,tension=1)=>curve(pts.map(a=>a.slice(1)),pts.map(a=>a[0]),tension)
export const graph=(pts,tension=1)=>{let fn=spline(pts,tension);return x=>fn(x)[0]}
export const bez=(a,b,c,d)=>t=>mix(mix(mix(a,b,t),mix(b,c,t),t),mix(mix(b,c,t),mix(c,d,t),t),t)
export const between=(a,b)=>t=>mix(a,b,t)
export const ribbon=(m,A,D,U,V=1,normal=null,opts={})=>grid(m,U,V,(u,t)=>mix(A(u),D(u),t),normal,opts)
// Interpolate a panel through ordered transverse contours. For unequal distances use explicit keys.
export const loft=(m,sections,U,V,normal,opts={},ts=null,tension=1)=>{
 let last=-1,fn
 const keys=ts||sections.map((r,i)=>i/(sections.length-1))
 grid(m,U,V,(u,t)=>{if(last!==u){last=u;fn=curve(sections.map(s=>s(u)),keys,tension)}return fn(t)},normal,opts)
}
export function tube(m,line,r,U=32,V=8,opts={}){
 const {axis=Y,dim=1}=opts
 const system=t=>{
  let p=line(t),d=unit(sub(line(min(1,t+.00005)),line(max(0,t-.00005))))
  const up=val(axis,t,0,p),b=unit(cross(d,abs(dot(up,d))>.999?Z:up)),a=cross(b,d)
  return [p,a,b]
 }
 grid(m,U,V,(u,t)=>{
  let [p,a,b]=system(u),R=val(r,u,t,p)
  return plus(plus(p,a,R*cos(t*T)),b,R*dim*sin(t*T))
 },(u,t,p)=>sub(p,line(u)),opts)
}
export const line=(m,pts,r,U=32,V=8,opts={})=>tube(m,curve(pts),r,U,V,opts)
export function shape(m,o,a,b,c,r=.35,U=28,V=14,opts={}){
 const A=typeof a==='number'?[a,0,0]:a,Bb=typeof b==='number'?[0,b,0]:b,C=typeof c==='number'?[0,0,c]:c
 function fn(u,t){
  let theta=u*T,phi=(t-.5)*PI,k=signPow(cos(phi),r)
  return plus(plus(plus(o,A,k*signPow(cos(theta),r)),Bb,signPow(sin(phi),r)),C,k*signPow(sin(theta),r))
 }
 grid(m,U,V,fn,(u,t,p)=>sub(p,o),{closed:true,...opts})
}
export function oval(m,o,a,b,r,U=48,V=8,opts={}){
 let axis=unit(cross(a,b))
 tube(m,t=>plus(plus(o,a,cos(t*T)),b,sin(t*T)),r,U,V,{axis,...opts})
}
export function cap(m,o,a,b,h=1,U=48,V=4,opts={}){
 const axis=unit(cross(a,b))
 grid(m,U,V,(s,t)=>plus(plus(plus(o,a,t*cos(T*s)),b,t*sin(T*s)),axis,h*(1-t*t)),axis,{closed:true,...opts})
}
export function writeMesh(base){
 const count=tags.length
 // Set the final bumper-to-bumper extent while keeping the wheelbase and cabin fixed.
 let zmin=Infinity,zmax=-Infinity
 for(let j=2;j<v.length;j+=3){zmin=min(zmin,v[j]);zmax=max(zmax,v[j])}
 const ends=[-2407,2388]
 for(let j=2;j<v.length;j+=3){
  const z=v[j]
  v[j]=z+(z>0?ends[1]-zmax:ends[0]-zmin)*smooth(1950,abs(z>0?zmax:zmin),abs(z))
 }
 const points=Float32Array.from(v),normals=Float32Array.from(n),attr=Float32Array.from(uvs),ids=Uint16Array.from(tags),faces=Uint32Array.from(indices)
 const counts={}
 for(let i=0;i<count;i++)counts[names[i]]=(counts[names[i]]||0)+1
 console.log(count+' vertices, '+faces.length/3+' triangles',counts)
 const bounds=[[1e5,1e5,1e5],[-1e5,-1e5,-1e5]]
 for(let i=0;i<v.length;i++){let k=i%3;bounds[0][k]=min(bounds[0][k],v[i]);bounds[1][k]=max(bounds[1][k],v[i])}
 console.log('Bounds, mm',bounds.map(a=>a.map(t=>t.toFixed(2))))
 // Validate the rolled body before compression. Door hardware, running boards and mirrors
 // project outside the body width. The widest painted arches define the envelope.
 let archWidth=0
 for(let i=0;i<count;i++){
   if(names[i]==='arch mouldings'&&tags[i]===MA.trim)archWidth=max(archWidth,2*abs(points[3*i]))
   if(parts[ids[i]]===undefined)throw Error('Unknown surface '+ids[i])
 }
 if(abs(archWidth-1855)>.01||abs(bounds[1][2]-bounds[0][2]-4795)>.01||abs(bounds[1][1]-1835)>.01||bounds[0][1]<-.1)
   throw Error('Unexpected body dimensions')
 const dragging=Uint32Array.from(motion)
 console.log(dragging.length/3,'triangles during reduced resolution movement')
 const buffers=[Uint32Array.of(count,faces.length),points,normals,faces,attr,ids,dragging]
 writeFileSync(base+'.data',Buffer.concat(buffers.map(x=>Buffer.from(x.buffer))))
}
