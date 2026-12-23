/* Short synthesized notes. The context is opened by a user gesture. */
const Chimes=(()=>{
  let ctx,enabled=true;
  function wake(){
    if(!enabled||!window.AudioContext)return;
    try{ctx ||= new AudioContext();if(ctx.state==='suspended')ctx.resume().catch(()=>{});}catch{}
  }
  function note(hz,duration,delay=0,volume=.06,wave='sine',end=hz){
    if(!enabled||!ctx)return;
    const t=ctx.currentTime+delay,osc=ctx.createOscillator(),env=ctx.createGain();
    osc.type=wave;osc.frequency.setValueAtTime(hz,t);osc.frequency.exponentialRampToValueAtTime(end,t+duration);
    env.gain.setValueAtTime(.0001,t);env.gain.exponentialRampToValueAtTime(volume,t+.009);
    env.gain.exponentialRampToValueAtTime(.0001,t+duration);
    osc.connect(env);env.connect(ctx.destination);osc.start(t);osc.stop(t+duration+.02);
  }
  const chord=(list,gap=.085)=>list.forEach((f,i)=>note(f,.39,i*gap,.078));
  return {wake,toggle(){enabled=!enabled;if(enabled){wake();note(660,.21)}else if(ctx)ctx.suspend().catch(()=>{});return enabled},
    start:()=>chord([523,659,784,1047]),turn:()=>note(360,.085,0,.037,'sine',610),
    land:()=>note(500,.17,0,.08,'sine',260),miss:()=>note(230,.27,0,.05,'triangle',114),
    end:()=>chord([784,659,523,392],.14),flower:depth=>chord([523,659,784,1047].map(f=>f*Math.pow(2,(depth-1)/4)))};
})();
