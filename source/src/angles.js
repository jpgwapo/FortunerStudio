// Camera directions fitted to the six supplied views, plus both full profiles.
// Keep the studio's pan, lens, orbit and lighting controls after moving to a view.
const walkaround = VEHICLE_VIEWS
function angleMenu() {
  const active = walkaround.find(([, , yaw, pitch,far])=>Math.abs(cam.yaw-yaw)+Math.abs(cam.pitch-pitch)+Math.abs(cam.far-far)<.0003)
  const labels=[['','Free orbit'], ...walkaround.map(([value,label])=>[value,label])]
  const row=choose('View', labels, active?.[0]||'', value=>{
    if (!value) { row.querySelector('output').textContent=labels[0][1]; return }
    setAngle(walkaround.find(v=>v[0]===value))
    pages.camera.querySelector('select').focus({preventScroll:true})
  })
  return row
}
function setAngle([, ,yaw,pitch,far,shift,focus]) {
  if(sc.id!=='car')return
  glide=false
  rack=null
  cam={yaw,pitch,far,shift,zoom:1,look:[...sc.home.look]}
  now_.focus=[...focus]
  dirty=true
  if(root.classList.contains('open'))view()
  if(showing('light'))mark()
}
function clearAngle() {
  if(sc.id!=='car'||!root.classList.contains('open'))return
  const select=pages.camera.querySelector('select')
  if(select?.value){
    select.value=''
    select.parentNode.querySelector('output').textContent=select.selectedOptions[0].textContent
  }
}
