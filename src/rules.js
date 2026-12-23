/* Pollen Pop — deterministic simulation, 60 ticks per second. */
(function(root) {
  'use strict';
  const N=12, HZ=60, duration=90*HZ;
  const wrap=i=>(i%N+N)%N;
  function generator(seed){
    let x=seed>>>0;
    return n=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return Math.floor(x/4294967296*n)};
  }
  function groups(slots){
    const start=slots.findIndex((v,i)=>v!==slots[wrap(i-1)]);
    if(start<0) return slots[0]?[Array.from(slots.keys())]:[];
    const matches=[];
    for(let k=0;k<N;){
      const run=[],color=slots[wrap(start+k)];
      do {run.push(wrap(start+k++))} while(k<N && slots[wrap(start+k)]===color);
      if(color && run.length>=4) matches.push(run);
    }
    return matches;
  }
  function resolve(input){
    let slots=input.slice(), waves=[],points=0,removed=0;
    for(let m=groups(slots);m.length;m=groups(slots)){
      const cells=m.flat(),origin=cells[0],before=slots.slice();
      cells.forEach(i=>slots[i]=0);
      const cleared=slots.slice(),after=Array(N).fill(0),moves=[];
      for(let i=0,j=0;i<N;i++){
        const from=wrap(origin+i);
        if(slots[from]){
          const to=wrap(origin+j++);
          after[to]=slots[from];
          moves.push({from,to,color:slots[from]});
        }
      }
      const depth=waves.length+1,delta=cells.length*10*depth;
      waves.push({before,cells,cleared,moves,after,depth,delta});
      slots=after;points+=delta;removed+=cells.length;
    }
    return {slots,waves,points,removed};
  }
  function create(scene='play',seed=16642){
    const rng=generator(seed),bag=[],slots=Array(12).fill(0);
    if(scene!=='B')slots[9]=slots[10]=slots[11]=1;
    if(scene==='play'){slots[3]=2;slots[4]=2;slots[7]=3;}
    const queue=scene==='B'?[1,2,3,3]:[1,2,2,3,3,1,1];
    function draw(){
      if(!bag.length){
        const pairs=[1,2,3,1,2,3];
        while(pairs.length){
          const c=pairs.splice(rng(pairs.length),1)[0];
          bag.push(c,c);
        }
      }
      return bag.shift();
    }
    return {scene,seed,slots,queue,draw,top:0,remaining:duration,frame:0,age:0,
      score:0,removed:0,chain:0,bestChain:0,drops:0,reason:'',paused:false,delay:0};
  }
  const interval=s=>s.drops===0?240:s.remaining>3600?170:s.remaining>1800?137:110;
  function act(s,key){
    if(s.reason)return;
    if(key==='pause'){s.paused=!s.paused;return {type:'pause'}}
    if(s.paused||s.delay)return;
    if(key==='left'||key==='right'){
      const step=key==='left'?1:-1;
      s.top=wrap(s.top+step);
      return {type:'rotate',step};
    }
    if(key!=='drop')return;
    const color=s.queue.shift(),top=s.top;
    s.queue.push(s.draw());s.drops++;s.age=0;s.chain=0;
    if(s.slots[top]){
      s.remaining=Math.max(0,s.remaining-HZ*2);
      if(!s.remaining)s.reason='time';
      s.delay=16;
      return {type:'miss',color,top};
    }
    s.slots[top]=color;
    const result=resolve(s.slots);
    s.slots=result.slots;s.score+=result.points;s.removed+=result.removed;
    s.chain=result.waves.length;s.bestChain=Math.max(s.chain,s.bestChain);
    s.delay=s.chain?34*s.chain:9;
    if(!s.slots.includes(0))s.reason='full';
    return {type:'land',color,top,...result};
  }
  function tick(s){
    if(s.reason||s.paused)return;
    s.frame++;
    if(s.delay){s.delay--;return}
    if(--s.remaining<=0){s.reason='time';return {type:'end'}}
    if(++s.age>=interval(s))return act(s,'drop');
  }
  function snapshot(s){
    return {frame:s.frame,timeMs:Math.round(s.frame*1000/HZ),slots:s.slots.slice(),
      top:s.top,score:s.score,removed:s.removed,remaining:s.remaining,paused:s.paused,
      queue:s.queue.slice(),age:s.age,delay:s.delay,drops:s.drops,chain:s.chain,bestChain:s.bestChain,reason:s.reason};
  }
  const api={create,act,tick,snapshot,interval,groups,resolve,wrap,HZ,duration};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else root.Hive=api;
})(globalThis);
