// The vehicle buffers are a column-delta encoded stream of 16-bit attributes and 32-bit indices.
function unpackFortuner(s,take,looks) {
 const count=take(Uint32Array,3)
 const decode=(C,n,stride)=>{
  const delta=take(C,n*stride), values=new C(n*stride)
  for(let i=0,k=0;i<stride;i++)for(let p=i,last=0;p<values.length;p+=stride){
   values[p]=last+delta[k++];last=values[p]
  }
  return values
 }
 s.n=s.full=count[0];s.solid=s.t=count[1];s.dragCount=count[2]
 s.place=decode(Uint16Array,s.n,4);s.norm=decode(Uint16Array,s.n,3)
 s.extra=decode(Int16Array,s.n,5);s.index=decode(Uint32Array,s.t+s.dragCount,1)
 s.parts=FORTUNER_PARTS
 s.low=[-2.56,-.01,-2.56];s.span=5.12
 s.home={eye:[-4,1.7,4],look:[0,.919,0],wide:5.9,tall:3.32,lens:.009}
 s.start=JSON.parse(JSON.stringify(looks))
 s.first=JSON.parse(JSON.stringify(looks))
 s.stand=s.first.cam
 s.fn=512;s.half=5.2
 const code=Uint8Array.from(atob('BLOOD_PROGRAM'),c=>c.charCodeAt(0))
 const runtime=new WebAssembly.Instance(new WebAssembly.Module(code),{}).exports
 runtime.__wasm_call_ctors?.()
 s.shade=Float32Array.from({length:s.fn*s.fn},(_,i)=>runtime.shadow(((i%512)/511-.5)*10400,((i>>9)/511-.5)*10400))
 const pts=[]
 for(let i=0;i<s.n;i+=39){
   const j=i*4
   pts.push([s.place[j]*s.span/65535+s.low[0],s.place[j+1]*s.span/65535+s.low[1],s.place[j+2]*s.span/65535+s.low[2]])
 }
 s.bounds=pts
}
// Fit at the default zoom for each angle. Fit the unpanned camera so hand panning stays independent.
function fitVehicle(s,cam,e,fw,fh){
 const m=e.m,far=cam.far,[dx,dy]=cam.shift||[0,0]
 // The camera rotates around the vertical centreline exactly as in the original studio.
 e.at=e.at.map((v,i)=>v+e.x[i]*dx+e.y[i]*dy)
 let xmin=1e5,ymin=1e5,xmax=-1e5,ymax=-1e5
 for(const a of s.bounds){
  const x=a[0],y=a[1]-.919,z=a[2],f=far/(far-m[6]*x-m[7]*y-m[8]*z)
  const X=(m[0]*x+m[1]*y+m[2]*z-dx)*f,Y=(m[3]*x+m[4]*y+m[5]*z-dy)*f
  if(X<xmin)xmin=X;if(X>xmax)xmax=X;if(Y<ymin)ymin=Y;if(Y>ymax)ymax=Y
 }
 const width=Math.max(xmax-xmin,2.4),height=Math.max(ymax-ymin,2.01)
 return [Math.max(width/(fw*.86),height/(fh*.775))/cam.zoom,(xmin+xmax)*.5,(ymin+ymax)*.5-.011*height]
}
