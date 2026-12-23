(()=>{
'use strict';
const $=id=>document.getElementById(id),R=Hive,c=$('field').getContext('2d'),a=artwork(c);
const qs=new URLSearchParams(location.search),scene=['A','B'].includes(qs.get('scene'))?qs.get('scene'):'play';
const stepMode=qs.get('step')==='1',reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let state,mode,dialogMode,scale,cx,cy,width,height,dpr,cache,rotation=0,fx=null,clock=0,best=0,lastTime=0,carry=0;
const thresholds=[80,180,320],seed=()=>scene==='play'&&!stepMode?Math.floor(Math.random()*4294967295):16642;
try{best=Number(localStorage.getItem('pollen-pop.best.v1'))||0}catch{}
const mini=artwork($('logo').getContext('2d'));
mini.at(76,76,1.79,0,()=>{mini.hex(41,11,'#fff8d7','#985522',3);mini.bloom(0,-2,34,1,.08)});
const q=artwork($('queue').getContext('2d'));
function resize(){
  width=innerWidth;height=innerHeight;dpr=Math.min(2,devicePixelRatio||1);
  const compact=width/height<1.07;
  document.body.classList.toggle('compact',compact);
  scale=compact?Math.min(width/570,height/1150):Math.min(width/1210,height/900);
  cx=width/2;cy=height/2+(compact?88:-22)*scale;
  document.documentElement.style.fontSize=scale+'px';
  document.body.style.setProperty('--cy',cy+'px');
  paintMeadow($('sky'),width,height,dpr);
  c.canvas.width=Math.round(width*dpr);c.canvas.height=Math.round(height*dpr);
  cache=document.createElement('canvas');cache.width=cache.height=Math.ceil(600*scale*dpr);
  const bg=cache.getContext('2d');bg.translate(cache.width/2,cache.width/2);bg.scale(cache.width/600,cache.width/600);
  artwork(bg).base();draw();
}
function fresh(){
  state=R.create(scene,seed());mode='ready';rotation=0;fx=null;clock=0;carry=0;
  $('action').querySelector('span').textContent='开始游戏';
  $('action').querySelector('use').setAttribute('href','#play');$('stop').hidden=true;
  $('hint').textContent='转动蜂巢，让相邻的 4 颗同色花粉开花！';
  hud(true);
}
function begin(){
  Chimes.wake();Chimes.start();mode='running';carry=0;lastTime=performance.now();
  $('stop').hidden=false;$('action').querySelector('span').textContent='快速落下';
  $('action').querySelector('use').setAttribute('href','#down');
  $('hint').textContent=matchMedia('(pointer:coarse)').matches?'点两侧箭头旋转 · 接住 4 颗相邻同色花粉':'←  → 旋转蜂巢　·　空格 落下　·　P 暂停';
  hud(true);
}
function hud(full=false){
  const s=state,t=Math.ceil(s.remaining/R.HZ);
  const label=('0'+Math.floor(t/60)).slice(-2)+':'+('0'+t%60).slice(-2);
  if($('time').textContent!==label||full){
    $('time').textContent=label;$('time').style.color=t<=10?'#c33c22':'';
    $('bar').style.width=t/90*100+'%';$('bar').style.background=t<=10?'#e35329':'';
  }
  if(scene!=='play'||stepMode){
    $('test').hidden=false;$('test').textContent='G16642 · '+scene+' · F'+s.frame+' · '+Math.round(s.frame*1000/60)+' ms · 已消 '+s.removed;
  }
  if(!full)return;
  $('score').textContent=s.score;$('record').textContent=best;
  [...$('stars').children].forEach((el,i)=>el.classList.toggle('on',s.score>=thresholds[i]));
  const ctx=$('queue').getContext('2d');ctx.clearRect(0,0,376,146);
  for(let i=0;i<3;i++){
    const x=67+123*i;
    q.oval(x,72,57,57,'#f4dfad','#e6b966',3);q.bloom(x,70,52,s.queue[i+1]);
  }
}
function finish(){
  mode='over';Chimes.end();
  if(scene==='play'&&!stepMode&&state.score>best){
    best=state.score;try{localStorage.setItem('pollen-pop.best.v1',String(best))}catch{}
  }
  hud(true);overlay('over');
}
function handle(event){
  if(!event)return;
  if(event.type==='rotate'){rotation+=event.step;Chimes.turn()}
  if(event.type==='land'||event.type==='miss'){
    rotation=0;fx={event,born:state.frame};
    if(event.type==='miss')Chimes.miss();else if(event.waves.length)Chimes.flower(1);else Chimes.land();
    hud(true);
  }
  if(state.reason)finish();
}
function input(key){
  if($('dialog').open||mode==='over')return;
  Chimes.wake();
  if(key==='drop'&&mode==='ready')begin();
  else handle(R.act(state,key));
  if(stepMode)draw();
}
function tick(){
  if(state.paused||mode!=='running')return;
  handle(R.tick(state));
  if(fx?.event.waves?.length>1){
    const elapsed=state.frame-fx.born;
    if(elapsed%34===0&&elapsed/34<fx.event.waves.length)Chimes.flower(1+elapsed/34);
  }
  hud();
}
function overlay(kind){
  dialogMode=kind;
  if(mode==='running'&&!state.paused)R.act(state,'pause');
  const help=kind==='help',over=kind==='over';
  $('heading').textContent=help?'怎样让花粉开花？':over?(state.reason==='full'?'蜂巢装满啦':'采蜜结束'):'休息一下';
  $('message').innerHTML=help?
    '<p>① 点箭头或在蜂巢上左右滑动，让顶部空格接住花粉。点「快速落下」或按空格立即接住。</p><p>② 相邻同色满 4 颗一起消除，每颗 10 分。补位后再次消除，得分依次为 2 倍、3 倍。</p><p>③ 落到已占格会损失 2 秒。90 秒用完或蜂巢填满，本局结束。</p><p>得分达到 80、180、320 各亮一星。方向键或 A / D 旋转，P 暂停。</p>':
    over?'<strong>'+state.score+'</strong> 分<br>消除 '+state.removed+' 颗 · 最高 '+state.bestChain+' 连消<br>获得 '+thresholds.filter(x=>state.score>=x).length+' / 3 颗星':
    '本局 '+state.score+' 分 · 还剩 '+Math.ceil(state.remaining/60)+' 秒';
  $('primary').textContent=help?'知道了':over?'再玩一局':'继续游戏';
  $('secondary').hidden=help;$('secondary').textContent=over?'返回首页':'重新开始';
  $('dialog').showModal();$('primary').focus();
}
function close(restart=false){
  $('dialog').close();lastTime=performance.now();carry=0;
  if(restart||mode==='over'){fresh();if(restart)begin()}
  else if(state.paused)R.act(state,'pause');
  if(stepMode)draw();
}
function draw(){
  const s=state,t=clock,elapsed=fx?s.frame-fx.born:1000;
  c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,width,height);
  c.translate(cx,cy);c.scale(scale,scale);
  if(!reduced)for(let i=0;i<22;i++){
    const x=Math.sin(31.72*i)*width/scale*.48+14*Math.sin(i+t/1600);
    const y=((i*768-t*.018)%(height/scale)+height/scale)%(height/scale)-cy/scale;
    if(Math.abs(x)>265)a.star(x,y,4+2*Math.sin(t*.002+i),'#fffbea',.28);
  }
  c.drawImage(cache,-300,-300,600,600);
  const bob=reduced?0:4*Math.sin(t*.003);
  a.bee(0,-5+bob,1.02,t,t%4150>3990||s.chain&&s.delay>17);
  const y0=a.pos(0)[1];
  const blocked=s.slots[s.top]!==0;
  a.at(0,y0,1,0,()=>a.hex(56,13,null,blocked?'#fa6247':'#fffef0',6));
  const e=fx?.event,wave=e?.waves?.[Math.floor(elapsed/34)],phase=elapsed%34;
  function flower(i,col,size=43){
    const [x,y]=a.pos(i-s.top+rotation);
    a.bloom(x,y-1,size,col);
  }
  if(wave){
    if(phase<12){
      wave.before.forEach((v,i)=>v&&flower(i,v,wave.cells.includes(i)?43+5*Math.sin(phase*.3):43));
    }else{
      const p=1-Math.pow(1-Math.min(1,(phase-12)/20),3);
      for(const m of wave.moves){
        const dist=R.wrap(m.from-m.to);
        flower(m.from-dist*p,m.color);
      }
    }
    for(const i of wave.cells){
      const [x,y]=a.pos(i-s.top);
      for(let j=0;j<9;j++){
        const angle=j*2.4,r=phase*(2+j%3);
        a.star(x+Math.sin(angle)*r,y+Math.cos(angle)*r+phase*phase*.04,Math.max(0,11-phase*.32),j%2?'#fffcdf':'#ffe22b',angle);
      }
    }
  }else{
    s.slots.forEach((v,i)=>v&&flower(i,v,elapsed<9&&i===e?.top?43+4*Math.sin(elapsed*.35):43));
  }
  if(e&&((e.type==='miss'&&elapsed<35)||(e.points&&elapsed<34*e.waves.length+15))){
    const i=Math.min(Math.floor(elapsed/34),(e.waves?.length||1)-1),w=e.waves?.[i];
    const caption=w?'+'+w.delta+(i?'  '+(i+1)+'连消':''):'−2 秒';
    const age=w?elapsed-i*34:elapsed;
    c.save();c.globalAlpha=Math.min(1,((w?49:35)-age)/14);c.textAlign='center';c.font='900 36px "Microsoft YaHei",sans-serif';
    c.strokeStyle='#733708';c.lineWidth=7;c.strokeText(caption,0,129-age*.6);c.fillStyle=w?'#fffcd0':'#ffbda6';c.fillText(caption,0,129-age*.6);c.restore();
  }
  const progress=mode==='ready'?0:s.age/R.interval(s);
  const py=-352+progress*(y0+352)+(mode==='ready'?bob:0);
  if(progress<.12){
    a.path('M-14 -297L0 -284L14 -297',null,'#fffbe0',12);
    a.path('M-14 -297L0 -284L14 -297',null,'#d8781b',6);
  }
  if(blocked&&!s.delay&&mode==='running'){
    c.font='bold 20px "Microsoft YaHei",sans-serif';c.textAlign='center';c.strokeStyle='#fff9d7';c.lineWidth=6;
    c.strokeText('转到空格',0,119);c.fillStyle='#a23116';c.fillText('转到空格',0,119);
  }
  if(!s.delay||mode==='ready'){
    a.oval(0,py,46,46,'#fffceaab','#fffef5',3);
    a.bloom(0,py,43,s.queue[0],Math.sin(t*.002)*.09);
  }
}
function loop(now){
  const dt=Math.max(0,Math.min(200,now-lastTime));lastTime=now;
  if(!$('dialog').open){
    if(!reduced)clock+=dt;
    carry+=dt;
    while(carry>=1000/60){tick();carry-=1000/60}
    rotation=reduced?0:rotation*Math.pow(.0000000004,dt/1000);
    if(Math.abs(rotation)<.003)rotation=0;
    draw();
  }
  requestAnimationFrame(loop);
}
for(const [id,key] of [['action','drop'],['left','left'],['right','right']]){
  const button=$(id);
  button.onpointerup=e=>{
    if(e.pointerType==='touch'&&e.isPrimary&&button.contains(document.elementFromPoint(e.clientX,e.clientY)))input(key);
  };
  button.onclick=e=>{if(e.pointerType!=='touch'&&!e.sourceCapabilities?.firesTouchEvents)input(key)};
}
let drag=null;
$('field').onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||Math.hypot(e.clientX-cx,e.clientY-cy)>300*scale)return;
  drag={id:e.pointerId,x:e.clientX};
  $('field').setPointerCapture(e.pointerId);
};
$('field').onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const step=60*scale;
  while(Math.abs(e.clientX-drag.x)>=step){
    const dir=Math.sign(e.clientX-drag.x);
    input(dir<0?'left':'right');drag.x+=step*dir;
  }
};
$('field').onlostpointercapture=()=>{drag=null};
$('audio').onclick=()=>{
  const on=Chimes.toggle();$('audio').querySelector('use').setAttribute('href',on?'#sound':'#mute');
  $('audio').title=on?'关闭声音':'打开声音';$('audio').setAttribute('aria-label',$('audio').title);
};
$('help').onclick=()=>overlay('help');$('stop').onclick=()=>overlay('pause');
$('primary').onclick=()=>close(mode==='over');$('secondary').onclick=()=>close(mode!=='over');
$('dialog').oncancel=e=>{e.preventDefault();close()};
window.addEventListener('keydown',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey)return;
  if($('dialog').open){
    if(e.code==='KeyP'&&dialogMode==='pause'&&!e.repeat)close();
    return;
  }
  if(e.code==='Escape'||e.code==='KeyP'){if(mode==='running'&&!e.repeat)overlay('pause');return}
  const key=({KeyA:'left',KeyD:'right',ArrowLeft:'left',ArrowRight:'right',Space:'drop',ArrowDown:'drop'})[e.code];
  if(!key)return;e.preventDefault();
  if(key==='drop'&&e.repeat)return;
  input(key);
});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&mode==='running'&&!$('dialog').open&&!stepMode)overlay('pause');
});
window.addEventListener('resize',resize);
fresh();resize();
if(stepMode){
  window.review={snapshot:()=>({...R.snapshot(state),mode,scene,seed:state.seed}),
    advance(n){for(let i=0;i<n;i++){tick();if(!state.paused)clock+=1000/60}
      rotation=0;hud(true);draw();return this.snapshot()}};
}else requestAnimationFrame(loop);
})();
