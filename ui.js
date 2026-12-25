let which=0,step=0,only='',yaw=.72,pitch=.54,timer
const paint=['#ed774c','#1c968d','#e7ad31','#5273c1','#c76997']
function render(){
 clearInterval(timer);timer=null
 const item=DATA[which],limit=+item.levels.split('.')[0],parts=[...new Set(item.code.replaceAll('.',''))].sort()
 $main.innerHTML=head()+`<div class="layout"><article style="padding:8px;background:radial-gradient(#fff,#e4e8de)"><canvas aria-label="3D" id="cube" width="1260" height="860" style="width:100%;touch-action:none;cursor:grab"></canvas></article><aside class="stack">
 <div class="actions">${DATA.map((r,i)=>btn('case'+i,r.name,which===i?'primary':'')).join('')}</div>
 <div class="row"><b>${item.n} × ${item.n} × ${item.n}</b><span>${L('moves')} · ${item.levels}</span></div>
 <div class="metric"><small>${L('step')}</small><div class="big" id="position"></div><b id="move" dir="ltr"></b></div>
 <input aria-label="${L('step')}" id="step" type="range" min="0" max="${limit}" value="${step}" dir="ltr">
 <div class="actions" dir="ltr">${btn('prev','◀')+btn('run',L('play'),'primary')+btn('next','▶')+btn('reset',L('reset'))}</div>
 <div><p>${L('part')}</p><div class="actions">${parts.map((c,i)=>`<button id="part${c}" style="border-bottom:5px solid ${paint[i]}">${c}</button>`).join('')}</div></div>
 ${btn('export',L('export')+' JSON')}</aside></div>`
 DATA.forEach((r,i)=>$('#case'+i).onclick=()=>{which=i;step=0;only='';count();render()})
 parts.forEach(c=>$('#part'+c).onclick=()=>{only=c===only?'':c;draw();count()})
 const cv=$('#cube'),ctx=cv.getContext('2d')
 function draw(){
  const offsets=Object.fromEntries(parts.map(c=>[c,[0,0,0]])),n=item.n
  for(const [g,dir,k] of item.moves.slice(0,step))for(const c of g.split('+'))offsets[c]['xyz'.indexOf(dir[1])]+=(dir[0]==='+'?1:-1)*(k==='out'?n+1:+k)
  const sin=Math.sin(yaw),cos=Math.cos(yaw),a=Math.cos(pitch),b=Math.sin(pitch)
  const project=([x,y,z])=>[cos*x-sin*y,b*(sin*x+cos*y)-a*z,a*(sin*x+cos*y)+b*z]
  const cells=[]
  for(let i=0;i<item.code.length;i++){
   const c=item.code[i];if(c==='.'||only&&c!==only)continue
   const p=[Math.floor(i/n/n),Math.floor(i/n)%n,i%n].map((v,j)=>v-(n-1)/2+offsets[c][j])
   cells.push({p,c,d:project(p)})
  }
  let bounds=[0,1].map(j=>[Math.min(...cells.map(v=>v.d[j])),Math.max(...cells.map(v=>v.d[j]))])
  let scale=Math.min(820/(n*1.66),...[1120,775].map((px,i)=>px/(bounds[i][1]-bounds[i][0]+1.65)))
  ctx.clearRect(0,0,1260,860);ctx.save();ctx.translate(...bounds.map(([l,h],i)=>(i?430:630)-(l+h)*scale/2));ctx.scale(scale,scale)
  for(const {p,c} of cells.sort((u,v)=>u.d[2]-v.d[2])){
   ;[a*sin,a*cos,b].forEach((sign,j)=>{
    ctx.beginPath()
    for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
     const q=p.slice();q[j]+=.5*Math.sign(sign);q[(j+1)%3]+=.5*u;q[(j+2)%3]+=.5*v
     const [x,y]=project(q);ctx.lineTo(x,y)
    }
    ctx.closePath();ctx.fillStyle=paint[parts.indexOf(c)];ctx.fill();ctx.fillStyle=['#0002','#00000008','#fff3'][j];ctx.fill();ctx.lineWidth=.012;ctx.strokeStyle='#193c404d';ctx.stroke()
   })
  }
  ctx.restore()
  $('#step').value=step;$('#position').textContent=step+' / '+limit;$('#move').textContent=step?item.moves[step-1].join('  '):'—'
  $('#prev').disabled=!step;$('#next').disabled=step===limit
  parts.forEach(c=>$('#part'+c).className=only===c?'primary':'')
 }
 let point
 cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);point=e}
 cv.onlostpointercapture=()=>point=null
 cv.onpointermove=e=>{if(!point)return;yaw+=(e.clientX-point.clientX)*.012;pitch=Math.min(1.54,Math.max(-1.54,pitch+(e.clientY-point.clientY)*.012));point=e;draw()}
 const stop=()=>{clearInterval(timer);timer=null;$('#run').textContent=L('play')}
 const go=k=>{stop();step=k;draw();count()}
 $('#prev').onclick=()=>go(step-1);$('#next').onclick=()=>go(step+1);$('#step').oninput=e=>{stop();step=+e.target.value;draw()};$('#step').onchange=()=>count()
 $('#run').onclick=()=>{if(timer)return stop();if(step===limit)step=0;only='';draw();count();$('#run').textContent='Ⅱ';timer=setInterval(()=>{step++;draw();if(step===limit)stop()},550)}
 $('#reset').onclick=()=>{only='';yaw=.72;pitch=.54;go(0)}
 $('#export').onclick=()=>download(item.name+'.json',JSON.stringify(item,null,2),'application/json')
 draw()
}
