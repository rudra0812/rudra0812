// A family of streamlines displaced by a common radial exclusion zone.
function scene(cover=false){
 let paths=''
 for(let i=-65;i<=65;i++){
  const t=i/65, color=i%13===0?'#ffbc79':i<0?'#83f9e0':'#79afff'
  paths+='<path stroke="'+color+'" stroke-opacity="'+(.22+.55*(1-t*t))+'"/><path class="pulse" stroke="'+color+'" stroke-width="1.9" stroke-linecap="round" stroke-dasharray="2 '+(66+i*i%113)+'" style="--shift:-'+((68+i*i%113)*8)+';animation-duration:'+(5+i*i%8)+'s;animation-delay:-'+(i*i%53)+'s"/>'
 }
 const title=cover?'<text x="55" y="72" fill="#eefcff" font-family="Georgia,serif" font-size="42">Common Current</text><text x="1145" y="64" text-anchor="end" fill="#bceadf" font-family="monospace" font-size="15" letter-spacing="2">OPEN INTERACTIVE ↗</text><text x="55" y="518" font-family="monospace" fill="#adcdce" font-size="16" letter-spacing="2">A STUDY IN COLLECTIVE MOTION</text>':''
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 560" role="img" aria-label="Currents split around an amber sun and reunite"><style>@keyframes travel{to{stroke-dashoffset:var(--shift)}}.pulse{animation:travel linear infinite}.paused .pulse{animation-play-state:paused}@media(prefers-reduced-motion:reduce){svg:not(.active) .pulse{animation:none}}</style><defs><radialGradient id="halo"><stop stop-color="#ffb567" stop-opacity=".5"/><stop offset="1" stop-color="#fc7044" stop-opacity="0"/></radialGradient><linearGradient id="sun" x2="0" y2="1"><stop stop-color="#fff4c3"/><stop offset="1" stop-color="#ff6843"/></linearGradient></defs><rect width="1200" height="560" fill="#030d19"/><g id="core"><circle r="203" fill="url(#halo)"/><circle r="69" fill="url(#sun)"/><circle r="77" fill="none" stroke="#ffcc93" stroke-opacity=".5"/></g><g id="rays" stroke-width=".72" fill="none">'+paths+'</g>'+title+'</svg>'
}
function geometry(x,y,write){
 for(let i=-65;i<=65;i++){
  let d=''
  for(let u=-10;u<=1210;u+=8){
   const t=i/65, v=u/1200, q=(u-x)/155
   const base=285+106*t+51*Math.sin(9*v+1.9*t)+28*Math.sin(16*v-2*t)
   const a=Math.exp(-q*q), r=Math.sqrt(Math.max(0,95**2-(u-x)**2))
   let h=base*(1-a)+a*(y+Math.sign(i+.5)*(98+78*Math.abs(t)))
   if(r)h=i<0?Math.min(y-r,h):Math.max(y+r,h)
   d+=(d?'L':'M')+u+' '+Math.round(h*10)/10
  }
  write((i+65)*2,d)
 }
}
if(typeof document==='undefined'){
 const data=[]
 geometry(655,258,(_,d)=>data.push(d,d))
 let j=0
 require('fs').writeFileSync('docs/current.svg',scene(true).replace('id="core"','id="core" transform="translate(655 258)"').replace(/<path /g,()=>'<path d="'+data[j++]+'" '))
}else{
 document.querySelector('main').innerHTML=scene()
 const svg=document.querySelector('svg'), lines=document.querySelector('#rays').children
 const draw=(x=655,y=258)=>{
  document.querySelector('#core').setAttribute('transform','translate('+x+' '+y+')')
  geometry(x,y,(i,d)=>{lines[i].setAttribute('d',d);lines[i+1].setAttribute('d',d)})
 }
 draw()
 let pending=false, latest, cx=655, cy=258
 function move(x,y){cx=Math.max(120,Math.min(1080,x));cy=Math.max(160,Math.min(400,y));draw(cx,cy)}
 svg.setAttribute("tabindex","0")
 svg.setAttribute("aria-label","Move the sun with arrow keys. Press Home to recenter.")
 svg.onkeydown=e=>{
  const delta={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],Home:[0,0]}[e.key]
  if(!delta)return
  e.preventDefault();latest=null
  const step=e.shiftKey?50:12
  if(e.key==="Home")move(655,258);else move(cx+step*delta[0],cy+step*delta[1])
 }
 function drag(e){
  latest=e
  if(pending)return
  pending=true
  requestAnimationFrame(()=>{
   pending=false
   if(!latest)return
   const p=new DOMPoint(latest.clientX,latest.clientY).matrixTransform(svg.getScreenCTM().inverse())
   move(p.x,p.y)
  })
 }
 svg.onpointerdown=e=>{svg.setPointerCapture(e.pointerId);drag(e)}
 svg.onpointerup=e=>{if(svg.hasPointerCapture(e.pointerId))drag(e)}
 svg.onpointermove=e=>{if(svg.hasPointerCapture(e.pointerId))drag(e)}
 const btn=id=>document.getElementById(id)
 btn('reset').onclick=()=>{latest=null;move(655,258)}
 let paused=matchMedia('(prefers-reduced-motion: reduce)').matches
 function update(){
  svg.classList.toggle('paused',paused)
  svg.classList.toggle('active',!paused)
  btn('play').textContent=paused?'Play':'Pause'
 }
 update()
 btn('play').onclick=()=>{paused=!paused;update()}
 btn('full').hidden=!document.fullscreenEnabled
 btn('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
 document.onfullscreenchange=()=>btn('full').textContent=document.fullscreenElement?'Exit full screen':'Full screen'
}
