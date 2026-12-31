import {readFileSync,writeFileSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
import {parts} from './geometry.mjs'
import {walkaround} from './poses.mjs'
const src=path=>readFileSync('src/'+path,'utf8')
const b64=x=>x.toString('base64')
const mesh=readFileSync('out/model.data')
const ao=readFileSync('out/model.ao')
let cursor=0
function take(C,n){const a=new C(mesh.buffer,mesh.byteOffset+cursor,n);cursor+=C.BYTES_PER_ELEMENT*n;return a}
let [n,t]=take(Uint32Array,2)
if(ao.length!==n)throw Error('AO mismatch')
const pos=take(Float32Array,3*n),norm=take(Float32Array,3*n),idx=take(Uint32Array,t),uv=take(Float32Array,n*4),id=take(Uint16Array,n)
const dragging=take(Uint32Array,(mesh.byteLength-cursor)/4)
const allIndices=new Uint32Array(t+dragging.length)
allIndices.set(idx)
allIndices.set(dragging,t)
const place=new Uint16Array(n*4),normal=new Uint16Array(n*3),attr=new Int16Array(n*5)
for(let i=0;i<n;i++){
 for(let k=0;k<3;k++){
  place[i*4+k]=Math.round((pos[i*3+k]+(k===1?10:2560))*65535/5120)
  normal[i*3+k]=Math.round(32767.5*(1+norm[i*3+k]))
 }
 place[4*i+3]=id[i]
 for(let k=0;k<4;k++){
  let v=uv[i*4+k],scale=k<2?512:8191
  if(Math.abs(v*scale)>32767)throw Error('Attribute out of range '+v)
  attr[i*5+k]=Math.round(v*scale)
 }
 attr[5*i+4]=Math.round(ao[i]*8191/255)
}
function pack(a,stride){
 const delta=new a.constructor(a.length)
 for(let i=0,k=0;i<stride;i++)for(let j=i,last=0;j<a.length;j+=stride){
  delta[k++]=a[j]-last;last=a[j]
 }
 return Buffer.from(delta.buffer)
}
const packed=gzipSync(Buffer.concat([readFileSync('src/studio.bin'),mesh.subarray(0,8),Buffer.from(Uint32Array.of(dragging.length).buffer),pack(place,4),pack(normal,3),pack(attr,5),pack(allIndices,1)]),{level:process.env.RELEASE?9:3})
let html=src('studio.html')
const replace=(a,b)=>{if(!html.includes(a))throw Error(a);html=html.replace(a,()=>b)}
const manifest=html.split('\n').find(x=>x.startsWith('<script>window.LIST'))
const looks=JSON.parse(manifest.split('window.LOOKS = ')[1].split(';')[0])
const car=looks.car
const colors=[
 ['Pearl white',[.947,.98,.966],.247,0,.923,.09],
 ['Anthracite',[.022,.025,.029],.48,0],
 ['Ruby lens',[.312,.0028,.011],.144,0,.82,.069],
 ['Tyres',[.027,.029,.034],.665,0],
 ['Privacy glass',[.0049,.006,.013],.092,0,.077,.069],
 ['Gloss black',[.006,.008,.012],.18,0,.33,.086],
 ['Chrome',[.896,.902,.918],.133,1],
 ['Machined alloy',[.776,.781,.792],.243,1],
 ['Light guides',[.736,.813,.89],.225,0,.51,.091],
 ['Recesses',[.003,.004,.006],.8,0]
]
car.finishes=colors.map(([name,tint,rough,metal,coat=0,gloss=.05],i)=>({name,tint,rough,metal:!!metal,coat,gloss,grain:0,fine:80,stretch:1,weave:0,glass:false,pebble:false,glow:i===8?.16:0,film:0,sheen:0}))
const [,,yaw,pitch,far,shift,focus]=walkaround[0]
Object.assign(car,{cam:{yaw,pitch,far,shift,look:[0,.919,0],zoom:1},lens:.003,focus})
replace(manifest,manifest.split('window.LOOKS = ')[0].replace('Racing car','2024 Toyota Fortuner')+'window.LOOKS = '+JSON.stringify(looks)+';</script>')
replace('Blood studio with lens blur (Copy)','2024 Toyota Fortuner · Blood Studio')
html=html.replace(/<meta name="claude:search".*/,'').replace('<link rel="artifact-thumbnail" href="thumb.png">','')
const viewer=src('viewer.js').replace('BLOOD_PROGRAM',b64(readFileSync('model/fortuner.wasm'))).replace('FORTUNER_PARTS',JSON.stringify(parts))
replace('<script src="car.js"></script>','<script id="vehicle-frag" type="x-shader">'+src('automotive.frag')+'</script>\n<script>window.SCENES={car:"'+b64(packed)+'"};\n'+viewer+'</script>')
replace('if (more[10])',`if(id==='car'){
      unpackFortuner(s,take,window.LOOKS.car)
      s.base=light(s.start,s.start.sheet,false)
      return s
    }
    if (more[10])`)
replace('const [R, G, B] = dl',`if(s.id==='car'){
      s.gain=L.plain.map((c,k)=>Math.max(.01,c[0]/s.base.plain[k][0]))
      unit(0,s.floor);gl.generateMipmap(gl.TEXTURE_2D);return
    }
    const [R, G, B] = dl`)
replace('s.buffers.push(buffer(s.block))',`if(s.id==='car'){
      s.buffers.push(buffer(s.extra));at(2,4,gl.SHORT,10,0);at(3,1,gl.SHORT,10,8);s.extra=null
    }else{
    s.buffers.push(buffer(s.block))`)
replace('if (s.norm) { s.buffers','}\n    if (s.norm) { s.buffers')
replace("build('part', 'part-vert', 'part-frag');","gl[sc.id==='car'?'disable':'enable'](gl.CULL_FACE);build('part','part-vert',sc.id==='car'?'vehicle-frag':'part-frag');")
replace('const e = eye(); return { ...e, k, side, view:',`const e = eye()
    if(sc.id==='car'){
      const [scale,cx,cy]=fitVehicle(sc,cam,e,Math.max(1,fw),Math.max(1,fh))
      return {...e,k:scale,side:side+2*cx/(scale*w),view:[2*cam.far/(scale*w),2*cam.far/(scale*h),cam.far,under-2*cy/(scale*h)]}
    }
    return { ...e, k, side, view:`)
replace('if (relight || repaint) { shine();', `const reduced=sc.id==='car' && !still && quality<.9
    const solidCount=reduced?sc.dragCount:sc.solid
    const indexOffset=reduced?sc.t*4:0
    if (relight || repaint) { shine();`)
html=html.replaceAll('gl.drawElements(gl.TRIANGLES, sc.solid, gl.UNSIGNED_INT, 0)', 'gl.drawElements(gl.TRIANGLES, solidCount, gl.UNSIGNED_INT, indexOffset)')
replace('Arrow keys turn, plus and minus zoom.', 'Arrow keys turn, plus and minus zoom. Number keys 1 through 8 select Fortuner camera views.')
replace('  function view() {', src('angles.js').replace('VEHICLE_VIEWS',JSON.stringify(walkaround))+'\n  function view() {')
replace('pages.camera.replaceChildren(group(', "pages.camera.replaceChildren(group(...(sc.id==='car'?[angleMenu()]:[]),")
replace('cam.yaw -= a;', 'clearAngle();cam.yaw -= a;')
replace('if (!cam) return; const s = { ArrowLeft', "if (!cam) return; if(sc.id==='car' && /^[1-8]$/.test(e.key)){e.preventDefault();setAngle(walkaround[Number(e.key)-1]);return} const s = { ArrowLeft")
replace("act('Reset camera', () => { reset();", "act('Reset camera', () => { glide=false;rack=null; if(sc.id==='car')now_.focus=copy(sc.first.focus); reset();")
replace("lamp = which = 0; reset();", "lamp = which = 0;glide=false;rack=null;reset();")
replace('sc = s; now_ = s.state;', 'glide=false;rack=null;sc = s; now_ = s.state;')
html=html.replaceAll("'studio:' + s.id", "(s.id==='car'?'fortuner24:':'studio:') + s.id").replaceAll("'studio:' + sc.id", "(sc.id==='car'?'fortuner24:':'studio:') + sc.id")
writeFileSync('out/index.html',html)
console.log('Studio HTML',Math.round(html.length/1024),'KiB')
