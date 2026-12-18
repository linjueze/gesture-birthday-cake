// 以屏幕中心为原点，两段螺旋从前景绕回星云深处。
const desktop = [[0,0,1],[.312,-.136,.57],[.45,.105,.30],[.319,.254,.21],[.17,.236,.14],[.08,.12,.095],[0,0,.05]]
const mobile = [[0,0,1],[.237,-.248,.405],[-.14,-.287,.235],[-.389,-.208,.15],[-.327,-.122,.10],[-.155,-.03,.07],[0,0,.04]]
function project(path, offset) {
  const n = Math.min(Math.abs(offset),5.999)
  const i = Math.floor(n), t = n-i
  const a = path[i], b = path[i+1], u = path[i-1] || [-b[0],-b[1],b[2]], v = path[i+2] || b
  return a.map((x,k) => {
    const m = (b[k]-u[k])/2, l = (v[k]-x)/2
    const f = x + t*(m + t*(3*(b[k]-x)-2*m-l + t*(2*(x-b[k])+m+l)))
    return k<2 && offset<0 ? -f : f
  })
}

// 所有星点只上传一次随机种子。顶点着色器每帧计算位置、深度和闪烁。
const starVertex = `
precision highp float;
attribute vec4 seed;
attribute vec4 noise;
uniform vec3 path[7];
uniform vec2 size;
uniform vec3 pointer;
uniform float clock, drift, cy, density;
varying vec3 tint;
varying float flare;

vec3 orbit(float a){
  float f=min(abs(a),5.999);
  int i=int(f);
  float t=fract(f);
  vec3 p=path[i], q=path[i+1];
  vec3 before=path[int(max(0.,float(i)-1.))];
  if(i==0) before=vec3(-q.xy,q.z);
  vec3 after=path[int(min(float(i)+2.,6.))];
  vec3 m=(q-before)*.5, n=(after-p)*.5;
  vec3 xyz=p+t*(m+t*(3.*(q-p)-2.*m-n+t*(2.*(p-q)+m+n)));
  xyz.xy*=sign(a);
  return xyz;
}

void main(){
  float u=min(size.x,size.y);
  float phase=6.283185*seed.z;
  float twinkle=.74+.26*sin(clock*(.75+2.3*noise.x)+phase);
  // 蛋糕的金色、奶油白和粉色，远景使用原场景的冷暖星尘。
  const vec3 gold=vec3(255.,207.,138.)/255.;
  const vec3 cream=vec3(255.,243.,223.)/255.;
  const vec3 pink=vec3(255.,182.,195.)/255.;
  const vec3 dustA=vec3(159.,192.,255.)/255.;
  const vec3 dustB=vec3(255.,227.,176.)/255.;
  float depth, diameter, brightness;
  vec3 color;
  vec2 pos;
  flare=0.;
  if(seed.w<.24){
    // 远景星空，按深度投影，近星从视野边缘划过。
    float age=fract(seed.x+clock*(.004+.014*noise.y)+drift*.027);
    depth=.27+.73*age;
    pos=(noise.zw-.5)*size/(1.36-.9*depth);
    float mag=pow(seed.y,7.);
    diameter=(2.9+5.5*mag)*(.62+.65*depth);
    brightness=(.33+.82*mag)*smoothstep(0.,.13,age)*(1.-smoothstep(.88,1.,age));
    color=mix(dustA,dustB,step(.62,seed.z));
    brightness*=.72;
    if(seed.y>.986){
      diameter=13.+17.*noise.x;
      flare=1.;
    }
  }else{
    // 三股交缠的粒子流与相片共用样条，外围星屑速度更慢。
    float band=floor(seed.y*3.);
    float scatter=pow(noise.y,3.);
    float speed=(.012+.009*noise.x)*(1.-.6*scatter);
    float a=12.*fract(seed.x-clock*speed-drift*.026)-6.;
    vec3 p=orbit(a);
    float ang=2.16*a+.22*clock+band*2.094;
    float radius=(.012+.011*sin(1.53*a+clock*.33));
    vec2 coil=vec2(cos(ang),sin(ang))*radius;
    depth=.55+.32*p.z+.24*(seed.z-.5)+.07*cos(ang);
    float rot=phase+clock*(.12+.23*noise.z);
    float dist=(.006+.18*scatter)*noise.w;
    pos=p.xy*size+u*(coil+vec2(cos(rot),sin(rot))*dist)/(.65+.5*depth);
    color=mix(gold,cream,noise.z*.82);
    if(band==1.)color=mix(color,pink,.64+.26*sin(ang));
    brightness=(.51+.63*noise.x)*(1.-.6*scatter)*(1.-smoothstep(4.2,5.9,abs(a)));
    diameter=(4.1+7.1*pow(noise.x,6.))*depth;
    if(noise.x<.055){
      // 稀疏的大光斑跟随流体运动，形成柔和的星云。
      flare=-1.;
      diameter=clamp(u*.16,50.,164.);
      color=mix(vec3(255.,156.,70.)/255.,pink,band==1.?.68:.05);
      brightness*=.076;
    }
    if(noise.x>.996){flare=1.;diameter=10.+10.*noise.y;}
  }
  vec2 delta=(pos-pointer.xy)/u;
  float ripple=exp(-42.*dot(delta,delta))*pointer.z;
  pos+=u*(delta*.43+vec2(-delta.y,delta.x)*.32)*ripple*depth;
  pos+=pointer.xy*(depth-.45)*.04*pointer.z;
  tint=mix(color,cream,max(0.,flare)*.64)*brightness*twinkle*(1.+ripple)*density;
  gl_Position=vec4(2.*pos.x/size.x,1.-2.*(cy+pos.y)/size.y,0.,1.);
  gl_PointSize=max(1.,diameter);
}`

const starFragment = `
precision mediump float;
varying vec3 tint;
varying float flare;
void main(){
  vec2 p=abs(2.*gl_PointCoord-1.);
  float d=dot(p,p);
  float light=exp(-6.*d)*.35+exp(-18.*d)*.75;
  if(flare<-.5)light=exp(-4.*d);
  if(flare>.5){
    light=.16*exp(-4.*d)+exp(-80.*d)+.65*exp(-55.*min(p.x,p.y))*(1.-max(p.x,p.y));
  }
  gl_FragColor=vec4(tint*light,min(1.,light*(flare<-.5?.003:.08)));
}`

function createSky(canvas) {
  const gl=canvas.getContext('webgl',{alpha:true,antialias:false,depth:false,powerPreference:'low-power'})
  const count=matchMedia('(max-width: 760px)').matches?11000:23000
  const seeds=new Float32Array(count*8)
  let random=21
  for(let i=0;i<seeds.length;i++)seeds[i]=(random=random*16807%2147483647)/2147483647
  let w,h,cy,path,loc,ctx,scale,clock=0,drift=0,previous=0
  let px=0,py=0,power=0,targetX=0,targetY=0,targetPower=0
  function init(){
    if(!gl){ctx=canvas.getContext('2d');return}
    const program=gl.createProgram()
    for(const [kind,source] of [[gl.VERTEX_SHADER,starVertex],[gl.FRAGMENT_SHADER,starFragment]]){
      const shader=gl.createShader(kind)
      gl.shaderSource(shader,source)
      gl.compileShader(shader)
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
      gl.attachShader(program,shader)
      gl.deleteShader(shader)
    }
    gl.linkProgram(program)
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
    gl.useProgram(program)
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER,seeds,gl.STATIC_DRAW)
    for(const [name,offset] of [['seed',0],['noise',16]]){
      const a=gl.getAttribLocation(program,name)
      gl.enableVertexAttribArray(a)
      gl.vertexAttribPointer(a,4,gl.FLOAT,false,32,offset)
    }
    loc={}
    for(const name of ['size','cy','path','clock','drift','pointer','density'])
      loc[name]=gl.getUniformLocation(program,name==='path'?'path[0]':name)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE,gl.ONE)
  }
  function resize(curve,width,height,center){
    w=width;h=height;cy=center;path=curve
    scale=Math.min(devicePixelRatio,1.65,Math.sqrt(2200000/(w*h)))
    canvas.width=Math.round(w*scale)
    canvas.height=Math.round(h*scale)
    if(gl){
      gl.viewport(0,0,canvas.width,canvas.height)
      gl.uniform2f(loc.size,canvas.width,canvas.height)
      gl.uniform1f(loc.cy,cy*scale)
      gl.uniform3fv(loc.path,path.flat())
      gl.uniform1f(loc.density,Math.min(1.8,Math.max(.55,Math.sqrt(canvas.width*canvas.height/count)/7)))
    }
    render()
  }
  function render(){
    if(gl){
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.uniform1f(loc.clock,clock)
      gl.uniform1f(loc.drift,drift)
      gl.uniform3f(loc.pointer,px*scale,py*scale,power)
      gl.drawArrays(gl.POINTS,0,count)
    }else{
      // 无 WebGL 的浏览器仍保留低密度动态星空。
      ctx.setTransform(scale,0,0,scale,w*scale*.5,cy*scale)
      ctx.clearRect(-w,-h,2*w,2*h)
      for(let i=0;i<1600;i++){
        const k=i*8
        const t=seeds[k]-clock*.016-drift*.026
        let x=(seeds[k+1]-.5)*w,y=(seeds[k+2]-.5)*h
        if(i>410){
          const p=project(path,12*(t-Math.floor(t))-6)
          x=p[0]*w+x*.15
          y=p[1]*h+y*.15
        }
        ctx.globalAlpha=.42+.32*Math.sin(i+clock*seeds[k+4]*3)
        ctx.fillStyle=i<=410 ? (seeds[k+3]<.62?'#9fc0ff':'#ffe3b0')
          : ['#ffcf8a','#fff3df','#ffb6c3','#ffcf8a'][i%4]
        const s=.7+seeds[k+3]*1.3
        ctx.fillRect(x,y,s,s)
      }
    }
  }
  function tick(dt,position,playing){
    const delta=position-previous
    previous=position
    if(!playing && Math.abs(delta)<.001 && power<.002 && !targetPower)return
    if(playing)clock+=dt
    drift+=Math.max(-.2,Math.min(.2,delta))
    const ease=1-Math.exp(-dt*6)
    px+=(targetX-px)*ease;py+=(targetY-py)*ease
    power+=(targetPower-power)*ease
    render()
  }
  function point(event){
    if(!event){targetPower=0;return}
    targetX=event.clientX-w/2
    targetY=event.clientY-cy
    targetPower=1
  }
  canvas.addEventListener('webglcontextlost',event=>event.preventDefault())
  canvas.addEventListener('webglcontextrestored',()=>{init();if(path)resize(path,w,h,cy)})
  init()
  return {resize,tick,point}
}

const shapes={
  prev:'<path d="m15 5-7 7 7 7"/>', next:'<path d="m9 5 7 7-7 7"/>',
  play:'<path d="M6 3v18l15-9Z"/>', pause:'<path d="M6 4h4v16H6zM14 4h4v16h-4z"/>',
  back:'<path d="M4 12h16M10 6l-6 6 6 6"/>',
  close:'<path d="m6 6 12 12M6 18 18 6"/>',
  cam:'<rect x="2" y="5" width="14" height="14" rx="3"/><path d="m16 10 6-4v12l-6-4"/>',
  restart:'<path d="M4 11a8 8 0 1 1 2 6M4 4v7h7"/>'
}
const icon = key => '<svg viewBox="0 0 24 24" aria-hidden="true">'+shapes[key]+'</svg>'
const pad = n => String(n).padStart(2,'0')

export function createRiver(items, {onReturn, onCamera, onPhoto}={}) {
  const root=document.createElement('section')
  root.id='stardust'
  root.setAttribute('aria-label','时光星河')
  const total=items.length
  root.innerHTML = `
    <canvas aria-hidden="true"></canvas><div class="river-deck"></div>
    <div class="river-title"><i>✦</i>时光星河<i>✦</i></div>
    ${onCamera?'<button class="river-cam"></button>':''}
    <div class="river-loading" role="status" hidden>正在加载照片…</div>
    <button class="river-retry" hidden>重新加载照片</button>
    <button class="river-resolution" hidden disabled aria-live="polite"></button>
    <button class="river-return"></button>
    <div class="river-count"><b>01</b><span>/</span>${pad(total)}</div>
    <div class="river-tools">
      <button aria-label="上一张">${icon('prev')}</button>
      <button class="river-play"></button>
      <button aria-label="下一张">${icon('next')}</button>
    </div>
    <div class="river-help">左右滑动 · 轻点放大</div>
    <input type="range" min="1" max="${total}" value="1" aria-label="跳到第几张照片">`
  document.body.append(root)
  const find = s=>root.querySelector(s)
  const deck=find('.river-deck'), slider=find('input'), count=find('b'), back=find('.river-return')
  const [prev,play,next]=root.querySelectorAll('.river-tools button')
  const cam=find('.river-cam')
  const loading=find('.river-loading')
  const retry=find('.river-retry')
  const resolution=find('.river-resolution')
  retry.onclick=()=>sharpen(wrap(current),shown.get(wrap(current)))
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
  let active=false, zoom=false, paused=reduce, current=0, progress=0, time=0, last=0, raf=0, drag=null
  let w,h,path,cy,base,ready=false, flight=null
  const wrap=i=>(i%total+total)%total
  const shown = new Map()
  let sky, crossing=false
  function size(){
    if(!active)return
    w=root.clientWidth; h=root.clientHeight
    path=w/h<.93?mobile:desktop
    cy=h*(path===mobile?.486:.473)
    base=Math.min(w*(path===mobile?.745:.385),h*(path===mobile?.58:.73),780)
    sky ??= createSky(find('canvas'))
    sky.resize(path,w,h,cy)
    ready=true
    draw()
  }
  // 每个相框独立显示小图、预览、高清图。新图解码成功后才替换，迟到的小图不会覆盖大图。
  async function display(card,blob,quality){
    const {signal}=card.controller
    if(signal.aborted || card.quality>=quality)return
    const url=URL.createObjectURL(blob)
    const next=new Image()
    next.alt=card.image.alt
    try{
      if(next.decode){
        next.src=url
        await next.decode()
      }else{
        await new Promise((resolve,reject)=>{
          next.onload=resolve
          next.onerror=reject
          next.src=url
        })
      }
      if(signal.aborted || card.quality>=quality)return
      const previous=card.blobUrl
      card.quality=quality
      card.ratio=next.naturalWidth/next.naturalHeight
      card.image.replaceWith(next)
      card.image=next
      card.blobUrl=url
      card.button.style.visibility=''
      if(previous)URL.revokeObjectURL(previous)
      if(active)draw()
    }finally{
      if(card.blobUrl!==url)URL.revokeObjectURL(url)
    }
  }
  // 放大时仅保留一张原尺寸图片。切换或退出放大立即中止旧请求，释放像素和临时地址。
  let nativeView
  function releaseNative(){
    if(!nativeView)return
    const {controller,image,url,card}=nativeView
    nativeView=null
    controller.abort()
    image.remove()
    image.removeAttribute('src')
    card.button.classList.remove('has-native')
    if(url)URL.revokeObjectURL(url)
    resolution.hidden=true
  }
  async function syncNative(){
    const index=wrap(current)
    const card=zoom&&active&&items[index].native ? shown.get(index) : null
    if(card && card===nativeView?.card)return
    releaseNative()
    if(!card)return
    const controller=new AbortController()
    const {signal}=controller
    const image=new Image()
    const view=nativeView={card,controller,image}
    resolution.disabled=true
    resolution.hidden=false
    resolution.textContent='正在加载原图…'
    try{
      const blob=await items[index].native(signal,percent=>{
        if(!signal.aborted)resolution.textContent='正在加载原图 '+percent+'%'
      })
      if(signal.aborted)return
      image.className='river-native'
      image.alt=card.image.alt
      image.src=view.url=URL.createObjectURL(blob)
      await image.decode()
      if(signal.aborted)return
      card.button.append(image)
      card.button.classList.add('has-native')
      resolution.textContent='原图 · '+image.naturalWidth+' × '+image.naturalHeight
    }catch{
      if(signal.aborted)return
      resolution.textContent='重试加载原图'
      resolution.disabled=false
    }
  }
  resolution.onclick=()=>{releaseNative();syncNative()}
  // 仅解码看过的高清图。滑走时销毁相框，不取消整本相册的后台下载。
  let sharpTimer, sharpIndex=-1
  async function sharpen(index,card){
    if(!card || card.quality===3 || card.loading || !items[index].full)return
    const signal=card.controller.signal
    if(signal.aborted)return
    card.loading=true
    card.failed=false
    clearTimeout(card.retryTimer)
    try{
      await display(card,await items[index].full(),3)
    }catch{
      if(!signal.aborted){
        card.failed=true
        if(!card.retried){
          card.retried=true
          card.retryTimer=setTimeout(()=>sharpen(index,card),3500)
        }
      }
    }finally{
      card.loading=false
    }
  }
  function requestSharp(index){
    if(!items[index].preview || sharpIndex===index)return
    sharpIndex=index
    clearTimeout(sharpTimer)
    sharpTimer=setTimeout(()=>sharpen(index,shown.get(index)),zoom?0:70)
  }
  function mount(index){
    const button=document.createElement('button')
    button.className='river-photo'
    const image=new Image()
    button.append(image)
    button.dataset.index=index
    const card={button,image,ratio:1.5,quality:0}
    image.alt='第 '+(index+1)+' 张照片'
    image.onload=()=>{
      card.ratio=image.naturalWidth/image.naturalHeight
      button.style.visibility=''
      if(active)draw()
    }
    const item=items[index]
    image.onerror=()=>{image.alt='照片暂时无法显示'}
    if(item.decrypt){
      button.style.visibility='hidden'
      card.controller=new AbortController()
      const {signal}=card.controller
      // 不能让侧边照片只等待预览包；网络断开时也能从已解密的目录填满整条星河。
      const thumb=item.thumb && display(card,item.thumb,1).catch(()=>sharpen(index,card))
      const preview=item.preview ? item.preview() : item.decrypt(signal)
      preview.then(blob=>display(card,blob,item.preview?2:3))
        .catch(()=>{
          if(signal.aborted)return
          if(item.full)sharpen(index,card)
          else {button.style.visibility='';image.onerror()}
        })
      if(!thumb && item.full){
        card.fallbackTimer=setTimeout(()=>{if(!card.quality)sharpen(index,card)},2500)
      }
    }else image.src=item.url
    button.onclick=()=>focus(index)
    deck.append(button)
    shown.set(index,card)
    return card
  }
  function discard(card){
    card.controller?.abort()
    clearTimeout(card.retryTimer)
    clearTimeout(card.fallbackTimer)
    if(card.blobUrl)URL.revokeObjectURL(card.blobUrl)
    card.button.remove()
  }
  function draw(){
    if(!ready)return
    const keep=new Set()
    const center=Math.round(progress)
    for(const offset of [0,-1,1,-2,2,-3,3,-4,4,-5,5]){
      const index=wrap(center+offset)
      if(keep.has(index))continue
      keep.add(index)
      const {button,image,ratio}=shown.get(index)||mount(index)
      const d=center+offset-progress, a=Math.abs(d)
      const [x,y,z]=project(path,d)
      const maxHeight=h*(path===mobile?.355:.53)
      const width=zoom?Math.min(w*.94,h*.76*ratio,Math.max(140,h-172)*ratio):Math.min(base,maxHeight/(.948/ratio+.052))
      const pad=zoom?0:width*.026
      const ih=(width-2*pad)/ratio
      const height=ih+pad*2
      const tilt=zoom?0:Math.sin(index*7.2-.65)*3.2+Math.sin(d*1.9)*9
      const cx=w*(.5+x), yy=cy+h*y
      const alpha=zoom?(index===wrap(current)?1:0):Math.max(0,Math.min(1,1.16-a*.218))
      const style=button.style
      style.width=width+'px'
      style.padding=pad+'px'
      image.style.height=ih+'px'
      style.opacity=alpha
      style.zIndex=String(Math.round(z*100))
      style.transform=zoom
        ? `translate(${Math.round(cx-width/2)}px,${Math.round(yy-height/2)}px)`
        : `translate3d(${cx-width/2}px,${yy-height/2}px,0) perspective(1100px) rotateY(${Math.sin(d)*-14}deg) rotateZ(${tilt}deg) scale(${z})`
      style.pointerEvents=alpha>.38?'auto':'none'
      button.tabIndex=index===wrap(current)?0:-1
    }
    for(const [i,c] of shown)if(!keep.has(i)){discard(c);shown.delete(i)}
    requestSharp(wrap(center))
    syncNative()
  }

  function update(){
    const index=wrap(current)
    count.textContent=pad(index+1)
    slider.value=index+1
    slider.style.setProperty('--progress',100*index/Math.max(1,total-1)+'%')
    root.classList.toggle('still',paused||zoom)
    play.innerHTML=icon(paused||zoom?'play':'pause')
    play.setAttribute('aria-label',paused||zoom?'播放':'暂停')
    back.innerHTML=zoom?icon('close')+'收起':onReturn?icon('back')+'回到蛋糕':icon('restart')+'重新播放'
    root.classList.toggle('zoom',zoom)
    syncCamera()
  }
  function syncCamera(){
    if(!cam)return
    const enabled=document.body.classList.contains('cam-open')
    cam.innerHTML=icon('cam')+(enabled?'关闭手势':'开启手势')
    find('.river-help').textContent=enabled?'比赞回蛋糕 · 轻点放大':'左右滑动 · 轻点放大'
  }
  if(cam)new MutationObserver(syncCamera).observe(document.body,{attributes:true,attributeFilter:['class']})
  function move(to,instant=false,seconds=.68){
    flight=null
    current=to
    time=0
    if(reduce||zoom||instant||Math.abs(progress-current)>3)progress=current
    else flight={start:progress,elapsed:0,seconds}
    update()
    draw()
  }
  function focus(index){
    zoom=index!=null
    sharpIndex=-1
    sky?.point(null)
    onPhoto?.()
    move(zoom?index:current,true)
    return zoom?index:null
  }
  function step(dt){
    if(!drag && !document.hidden){
      const center=shown.get(wrap(current))
      const waiting=center?.button.style.visibility==='hidden'
      const failed=!!center?.failed && (waiting||zoom) && !center.button.classList.contains('has-native')
      if(loading.hidden===(waiting&&!failed))loading.hidden=!waiting||failed
      if(retry.hidden===failed)retry.hidden=!failed
      if(!paused && !zoom && !waiting && (time+=dt)>=4.4)move(current+1,false,1.85)
      if(flight){
        const t=Math.min(1,(flight.elapsed+=dt)/flight.seconds)
        progress=flight.start+(current-flight.start)*t*t*(3-2*t)
        if(t===1)flight=null
        draw()
      }
    }
  }
  function frame(now){
    if(!active)return
    const dt=Math.min(.12,(now-last)/1000)
    if(!crossing)step(dt)
    if(!reduce&&!document.hidden)sky.tick(dt,progress,!paused&&!zoom)
    last=now
    raf=requestAnimationFrame(frame)
  }
  // 把相片轨道和相纸上的取样点交给蛋糕着色器，坐标统一为屏幕 NDC。
  function seedOrbit(points, colors) {
    const unit=Math.min(w,h)
    for(let i=0;i<points.length;i+=3){
      const t=(Math.random()-.5)*8.8
      const [x,y]=project(path,t)
      const r=unit*(.008+Math.random()**3*.065)
      const angle=t*2.16+Math.floor(Math.random()*3)*2.094
      points[i]=2*(x+(Math.cos(angle)*.018*unit+r*(Math.random()-.5))/w)
      points[i+1]=1-2*(cy/h+y+(Math.sin(angle)*.018*unit+r*(Math.random()-.5))/h)
      points[i+2]=Math.random()*.18
      colors[i]=1
      colors[i+1]=.71+.22*Math.random()
      colors[i+2]=.45+.32*Math.random()
    }
  }

  // 仅在离开时读取当前几张图的低分辨率色样。实际尺寸包含留白、旋转和透视。
  function samplePhotos(points,colors){
    const frames=[]
    let sum=0
    const deckY=deck.getBoundingClientRect().top
    for(const {button,image} of shown.values()){
      const opacity=Number(button.style.opacity)
      if(opacity<.12)continue
      const style=getComputedStyle(button)
      const matrix=new DOMMatrix(style.transform)
      const width=button.offsetWidth,height=button.offsetHeight
      const area=width*height*(matrix.m11*matrix.m22-matrix.m12*matrix.m21)
      sum+=Math.max(1,area*opacity)
      const cv=document.createElement('canvas')
      cv.width=96;cv.height=72
      const ctx=cv.getContext('2d',{willReadFrequently:true})
      ctx.fillStyle='#fff3df'
      ctx.fillRect(0,0,96,72)
      const sx=96/width,sy=72/height
      if(image.naturalWidth)ctx.drawImage(image,image.offsetLeft*sx,image.offsetTop*sy,image.offsetWidth*sx,image.offsetHeight*sy)
      let pixels
      try{pixels=ctx.getImageData(0,0,96,72).data}catch{ /* 跨域图片使用暖金色 */ }
      frames.push({sum,matrix,width,height,pixels})
    }
    if(!frames.length)return
    for(let i=0;i<points.length;i+=3){
      const pick=Math.random()*sum
      const {matrix:m,width,height,pixels}=frames.find(f=>pick<f.sum)
      const u=Math.random(),v=Math.random(),x=(u-.5)*width,y=(v-.5)*height
      const q=m.m14*x+m.m24*y+m.m44
      points[i]=2*(width/2+(m.m11*x+m.m21*y+m.m41)/q)/w-1
      points[i+1]=1-2*(deckY+height/2+(m.m12*x+m.m22*y+m.m42)/q)/h
      // 与相纸的椭圆蒙版同步，由外向内剥离。
      const radius=Math.hypot(u-.5,v-.5)*Math.SQRT2
      points[i+2]=.04+.38*(1-radius)+.028*Math.random()
      const k=4*(Math.floor(v*72)*96+Math.floor(u*96))
      colors[i]=pixels ? pixels[k]/255 : 1
      colors[i+1]=pixels ? pixels[k+1]/255 : .81
      colors[i+2]=pixels ? pixels[k+2]/255 : .54
    }
  }

  function beginPass(entering,points,colors){
    crossing=true
    root.inert=true
    root.classList.add('crossing')
    drag=null
    flight=null
    if(entering){
      open()
      seedOrbit(points,colors)
    }else{
      sky.point(null)
      samplePhotos(points,colors)
      deck.classList.add('dissolving')
    }
    pass(entering,0)
  }
  function pass(entering,t){
    const ease=(a,b)=>{
      const x=Math.min(1,Math.max(0,(t-a)/(b-a)))
      return x*x*(3-2*x)
    }
    const haze=entering?ease(.51,.91):1-ease(0,.23)
    const stars=entering?ease(.38,.79):1-ease(.03,.62)
    const controls=entering?ease(.79,1):1-ease(0,.13)
    root.style.setProperty('--haze',haze)
    root.style.setProperty('--stars',stars)
    root.style.setProperty('--controls',controls)
    if(entering){
      const show=ease(.57,.99)
      deck.style.opacity=show
      deck.style.transform='scale('+(.81+.19*show)+')'
    }else{
      deck.style.setProperty('--cut',((.435-t)/.38*100)+'%')
    }
    if(t>=1){
      if(!entering)close()
      crossing=false
      root.inert=false
      root.classList.remove('crossing')
      deck.classList.remove('dissolving')
      deck.style.removeProperty('opacity')
      deck.style.removeProperty('transform')
      for(const p of ['--haze','--stars','--controls'])root.style.removeProperty(p)
    }
  }
  // 花束展示时预热着色器并解码首屏的 11 张照片。
  function prepare(){
    const warm=()=>{
      if(active)return
      sky ??= createSky(find('canvas'))
      for(const offset of [0,-1,1,-2,2,-3,3,-4,4,-5,5]){
        const i=wrap(offset)
        if(!shown.has(i))mount(i)
      }
      requestSharp(0)
    }
    if(window.requestIdleCallback)requestIdleCallback(warm,{timeout:800})
    else setTimeout(warm,260)
  }
  function open(){
    if(active)return
    items.warm?.()
    active=true; last=performance.now()
    zoom=false;paused=reduce
    root.classList.remove('finished')
    root.classList.add('open')
    size();move(0,true)
    raf=requestAnimationFrame(frame)
  }
  function close(){
    active=false;drag=null;sky.point(null)
    releaseNative()
    clearTimeout(sharpTimer)
    sharpIndex=-1
    items.release?.()
    for(const card of shown.values())card.controller?.abort()
    cancelAnimationFrame(raf)
    root.classList.add('finished')
    root.classList.remove('open')
    setTimeout(()=>{
      if(!active){
        shown.forEach(discard)
        shown.clear()
        find('canvas').width=1
        ready=false
      }
    },800)
  }
  window.addEventListener('resize',size)
  window.addEventListener('online',()=>{
    if(!active)return
    items.warm?.()
    for(const [i,card] of shown)if(card.failed)sharpen(i,card)
  })
  prev.onclick=()=>move(current-1)
  next.onclick=()=>move(current+1)
  play.onclick=()=>{
    if(zoom){focus(null);paused=false}
    else paused=!paused
    time=0;update()
  }
  back.onclick=()=>{
    if(zoom)focus(null)
    else if(onReturn)onReturn()
    else {paused=false;move(0,true)}
  }
  if(cam)cam.onclick=async()=>{
    cam.disabled=true
    try{await onCamera()}finally{cam.disabled=false;syncCamera()}
  }
  slider.oninput=()=>move(+slider.value-1,true)
  let wheelAt=-Infinity
  root.addEventListener('wheel',e=>{
    e.preventDefault()
    const delta=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY
    if(Math.abs(delta)>2 && performance.now()-wheelAt>420){
      wheelAt=performance.now()
      move(current+Math.sign(delta))
    }
  },{passive:false})
  let swiped=false
  root.addEventListener('pointerdown',e=>{
    swiped=false
    if(!e.isPrimary||e.button!==0||e.target.closest('input,button:not(.river-photo)'))return
    drag={x:e.clientX,y:e.clientY,start:progress,id:e.pointerId}
    e.target.setPointerCapture(e.pointerId)
  })
  root.addEventListener('pointerleave',()=>sky?.point(null))
  root.addEventListener('pointermove',e=>{
    if(!zoom&&!reduce)sky?.point(e)
    if(!drag||e.pointerId!==drag.id)return
    const dx=drag.x-e.clientX,dy=drag.y-e.clientY
    if(Math.hypot(dx,dy)>9)swiped=true
    if(!swiped)return
    const amount=Math.abs(dx)>=Math.abs(dy)?dx:dy
    drag.amount=amount
    if(!zoom){
      progress=drag.start+amount/Math.min(370,w*.56)
      draw()
    }
  })
  function release(e){
    if(e.pointerType!=='mouse')sky?.point(null)
    if(!drag||e.pointerId!==drag.id)return
    if(swiped){
      let n=Math.round(progress)
      if(zoom||n===current)n=current+(Math.abs(drag.amount)>32?Math.sign(drag.amount):0)
      move(n)
    }
    drag=null
  }
  root.onpointerup=root.onpointercancel=release
  root.addEventListener('click',e=>{
    if(swiped&&e.detail){e.stopPropagation();swiped=false;return}
    if(zoom&&e.target===root)focus(null)
  },true)
  window.addEventListener('keydown',e=>{
    if(!active||crossing||(e.target===slider&&e.key!=='Escape'))return
    if(e.key==='ArrowLeft')prev.click()
    else if(e.key==='ArrowRight')next.click()
    else if(e.key==='Escape'&&zoom)focus(null)
    else if(e.code==='Space'&&!e.target.closest('button')){e.preventDefault();play.click()}
  })
  return {open,close,focus,prepare,beginPass,pass,focused:()=>zoom?wrap(current):null}
}
