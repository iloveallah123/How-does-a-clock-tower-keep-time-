const get = id => document.getElementById(id)
const pins = document.querySelectorAll('.pin')
const heading = document.querySelector('h1')
heading.innerHTML = heading.innerHTML.split('<br>').map(line=>line.replace(/[a-z?]/gi, (letter,i) =>
  '<span style="transform:rotate('+[2,-3,0,4,-2][i%5]+'deg)">'+letter+'</span>')).join('<br>')

// Draw the minute marks and numbers around the dial.
for(let i=0;i<60;i++){
  get('dial').innerHTML += `<path transform="rotate(${6*i} 200 337)" stroke-width="2" d="M200 251v${i%5 ? 4:9}"/>`
  if(i%5===0){
    const angle=i*Math.PI/30
    get('dial').innerHTML += `<text x="${200+65*Math.sin(angle)}" y="${344-65*Math.cos(angle)}" text-anchor="middle" font-family="Arial" font-size="20" font-weight="bold" fill="#222550" stroke="none">${i/5||12}</text>`
  }
}

function gear(id,teeth,r,color){
  let shape=''
  for(let i=0;i<teeth;i++){
    shape+=`<rect x="-6" y="${-r-8}" width="12" height="16" rx="2" transform="rotate(${360*i/teeth})"/>`
  }
  shape+=`<circle r="${r}"/><circle r="${r-12}" fill="#354273"/>`
  for(let i=0;i<3;i++) shape+=`<rect x="-4" y="${-r+10}" width="8" height="${2*r-20}" transform="rotate(${60*i})"/>`
  get(id).innerHTML=shape+'<circle r="7" fill="#fff1be"/>'
  get(id).setAttribute('fill',color)
  get(id).setAttribute('stroke-width',3)
}
gear('big',12,42,'#ffbd39')
gear('small',8,27,'#ff9150')

const parts = [
 ['The clock face','Drag the slider to set the time. Watch the short hand creep forward as the long hand goes around. One full turn of the minute hand moves the hour hand just one number.','Set the time',0,719],
 ['The gears','A chain of gears turns the minute hand 12 times for every turn of the hour hand. Speed up the model to see the difference. The two wheels here show how neighbors turn in opposite directions.','Model speed',1,120],
 ['The pendulum','Each swing lets a little toothed wheel move one step. This stop-and-go mechanism is called the escapement. Shorten the pendulum and see how much faster the clock ticks.','Pendulum length',40,120],
 ['The weight','Gravity pulls the weight down, unwinding a cable that turns the gears. Lower it to zero to stop the clock, then wind it back up. The drop is sped up here.','Wind the weight',0,100]
]
let part=0, minutes=610, speed=1, lengthCm=100, power=90
let paused=matchMedia('(prefers-reduced-motion: reduce)').matches
let beats=0
function show(index){
  part=index
  const [title,description,label,min,max]=parts[index]
  pins.forEach((pin,i)=>pin.setAttribute('aria-pressed',i===index))
  get('count').textContent='Part '+(index+1)+' of 4'
  document.querySelector('h2').textContent=title
  document.querySelector('p').textContent=description
  get('next').textContent=index===3?'Start over ↻':'Next part →'
  get('experiment').innerHTML=`<label for="control">${label}<output id="value"></output></label>
    <input id="control" type="range" min="${min}" max="${max}">`
  get('control').oninput=e=>{
    const n=Number(e.target.value)
    if(part===0) minutes=n
    if(part===1) speed=n
    if(part===2) lengthCm=n
    if(part===3) power=n
  }
  display()
}
pins.forEach((pin,i)=>pin.onclick=()=>show(i))
get('next').onclick=()=>{
  if(part===3){
    minutes=610
    power=90
    speed=1
    lengthCm=100
    beats=0
  }
  show((part+1)%4)
}
get('pause').onclick=()=>{
  if(!power){power=100;paused=false}
  else paused=!paused
}
function setText(id,text){
  if(get(id).textContent!==text) get(id).textContent=text
}
function display(){
  const time=(Math.floor(minutes/60)%12||12)+':'+String(Math.floor(minutes%60)).padStart(2,'0')
  setText('value',[time,speed+'×',lengthCm+' cm',Math.ceil(power)+'%'][part])
  get('control').value=[Math.floor(minutes),speed,lengthCm,Math.ceil(power)][part]
  setText('pause',!power?'Wind up':paused?'▶  Play':'Ⅱ  Pause')
  const rotate=(id,angle,x,y)=>get(id).setAttribute('transform',`rotate(${angle} ${x} ${y})`)
  rotate('minute',minutes*6,200,337)
  rotate('hour',minutes/2,200,337)
  const turn=Math.floor(beats)*5
  get('big').setAttribute('transform',`translate(183 557) rotate(${turn})`)
  get('small').setAttribute('transform',`translate(249 598) rotate(${-turn*1.5+13})`)
  rotate('pendulum',13*Math.cos(beats*Math.PI),225,590)
  const y=632+lengthCm*.75
  get('rod').setAttribute('d','M225 590V'+y)
  get('bob').setAttribute('transform','translate(225 '+y+')')
  get('cable').setAttribute('d','M137 564V'+(603+(100-power)*.9))
  get('weight').setAttribute('transform','translate(0 '+(100-power)*.9+')')
}
show(0)
let last=performance.now()
function animate(now){
  const dt=Math.min(.1,(now-last)/1000)
  last=now
  if(!paused && power>0){
    const ticks=dt/Math.sqrt(lengthCm/100)
    beats+=ticks
    minutes=(minutes+ticks*speed/60)%720
    power=Math.max(0,power-ticks/3)
  }
  display()
  requestAnimationFrame(animate)
}
requestAnimationFrame(animate)
