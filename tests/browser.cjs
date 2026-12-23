/* Run from the project root. No server, external network, or game-state injection. */
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),base=pathToFileURL(path.join(root,'index.html')).href;
const out=path.resolve(process.argv[2]||'review-local');
const reference=process.argv[3]?JSON.parse(fs.readFileSync(process.argv[3],'utf8')):null;
const empty=()=>Array(12).fill(0);
const commit=fs.existsSync(path.join(root,'.git'))?execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim():
  fs.readFileSync(path.join(root,'VERSIONS.md'),'utf8').match(/[0-9a-f]{40}/)[0];
const report={version:'1.0.0',commit,utc:new Date().toISOString(),node:process.version,
  playwright:require('playwright/package.json').version,offline:true,hz:60,colors:['空','黄','粉','青'],runs:[]};
fs.mkdirSync(out,{recursive:true});
async function exercise(channel){
  const browser=await chromium.launch({channel,headless:true});
  const errors=[],network=[];
  const monitor=p=>{
    p.setDefaultTimeout(6000);
    p.on('pageerror',e=>errors.push(String(e)));
    p.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url())});
  };
  const row={channel,browser:browser.version(),scenes:{},checks:[],errors,network};
  report.runs.push(row);
  try{
    const p=await browser.newPage({viewport:{width:1280,height:800},offline:true});monitor(p);
    const click=id=>p.locator('#'+id).click();
    const press=key=>p.keyboard.press(key);
    const advance=n=>p.evaluate(n=>window.review.advance(n),n);
    const snap=()=>p.evaluate(()=>window.review.snapshot());
    const capture=async name=>p.screenshot({path:path.join(out,name),type:'jpeg',quality:92,animations:'disabled'});
    for(const scene of ['A','B']){
      await p.goto(base+'?scene='+scene+'&step=1');
      const log=row.scenes[scene]=[];
      async function take(action,ticks,expected,score,removed,top){
        const s=await advance(ticks);
        assert.deepEqual(s.slots,expected);assert.equal(s.score,score);assert.equal(s.removed,removed);assert.equal(s.top,top);
        assert.equal(await p.locator('#score').textContent(),String(score));
        const image=channel+'-'+scene+'-'+log.length+'.jpg';
        const inputFrame=s.frame-ticks,inputMs=Math.round(inputFrame*1000/60);
        const key=(scene==='A'?['Start',null,'Space',null]:['Restart','Space','ArrowLeft','Space'])[log.length];
        await capture(image);log.push({action,key,inputFrame,inputMs,ticks,image,...s});
      }
      await click('action');
      if(scene==='A'){
        const a=[...Array(9).fill(0),1,1,1];
        await take('开始游戏，顶部待接黄色',12,a,0,0,0);
        await take('等待黄色接近入口',168,a,0,0,0);
        await press('Space');
        await take('空格落下，触发四格消除',5,empty(),40,4,0);
        await take('消除动画结束，核对空盘',35,empty(),40,4,0);
      }else{
        await press('Space');await advance(12);assert.equal((await snap()).drops,1);
        await click('stop');await click('secondary');assert.equal((await snap()).drops,0);
        await take('暂停后重新开始，盘面清空',12,empty(),0,0,0);
        await press('Space');
        const b=empty();b[0]=1;
        await take('空格接住黄色',16,b,0,0,0);
        await press('ArrowLeft');
        await take('左转一格，入口对准 01',26,b,0,0,1);
        await press('Space');b[1]=2;
        await take('空格接住粉色，两色保留',20,b,0,0,1);
      }
    }
    row.checks.push('A / B keyboard and restart');
    await p.goto(base+'?step=1');await click('action');
    await advance(240);assert.equal((await snap()).score,40);
    await advance(34);await press('KeyP');const paused=await snap();assert.ok(paused.paused);
    assert.deepEqual(await advance(100),paused);await press('KeyP');
    await press('ArrowRight');await advance(12);assert.equal((await snap()).top,11);
    await press('Space');let missed=await snap();assert.equal(missed.remaining,paused.remaining-132);assert.equal(missed.score,40);
    await advance(7000);assert.equal((await snap()).reason,'time');
    assert.equal(await p.locator('dialog').isVisible(),true);
    await click('primary');assert.equal((await snap()).score,0);assert.equal((await snap()).remaining,5400);
    row.checks.push('automatic fall / paused clock / occupied slot / timeout / replay');
    // Real-time launch without review flags. Exercise DOM controls and local-file resources.
    await p.goto(base);await p.waitForTimeout(220);
    assert.equal(await p.evaluate(()=>typeof window.review),'undefined');
    await capture(channel+'-home.jpg');
    await click('help');assert.ok(await p.locator('dialog').isVisible());await click('primary');
    await click('audio');assert.ok(await p.locator('#audio use').getAttribute('href')==='#mute');await click('audio');
    await click('action');await press('Space');
    await p.waitForFunction(()=>document.querySelector('#score').textContent==='40');
    await p.waitForTimeout(750);await click('left');await click('right');await click('stop');
    assert.ok(await p.locator('dialog').isVisible());await click('primary');
    row.checks.push('normal offline page / help / sound toggle / real-time first clear / pause and resume');
    await p.close();
    const m=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,offline:true});monitor(m);
    await m.goto(base+'?scene=B&step=1');
    await m.tap('#action');await m.tap('#left');await m.tap('#action');
    let mt=await m.evaluate(()=>window.review.advance(12));assert.equal(mt.slots[1],1);
    const client=await m.context().newCDPSession(m);
    const touch=(type,x)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y:471}]:[]});
    await touch('touchStart',173);await touch('touchMove',225);await touch('touchEnd');
    await m.waitForFunction(()=>window.review.snapshot().top===0);
    await m.tap('#action');mt=await m.evaluate(()=>window.review.advance(12));
    assert.deepEqual(mt.slots,[2,1,...empty().slice(2)]);
    await m.goto(base);await m.screenshot({path:path.join(out,channel+'-mobile.jpg'),type:'jpeg',quality:92});
    for(const [width,height] of [[320,568],[390,844],[844,390],[1024,768],[1920,1080]]){
      await m.setViewportSize({width,height});
      await m.waitForFunction(w=>document.getElementById('field').width===Math.round(w*Math.min(2,devicePixelRatio)),width);
      assert.ok(await m.evaluate(()=>[...document.querySelectorAll('header button:not([hidden]), .card, #controls, #hint')].every(el=>{
        const r=el.getBoundingClientRect();return r.x>=0&&r.y>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1;
      })),width+'x'+height);
    }
    row.checks.push('touch tap / swipe / viewport bounds 320x568, 390x844, 844x390, 1024x768, 1920x1080');
    assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
    if(reference){
      assert.equal(reference.commit,commit);
      assert.deepEqual(row.scenes,reference.runs.find(r=>r.channel===channel).scenes);
      row.matchesSource=true;
    }
    row.pass=true;
    console.log('PASS',channel,row.browser,row.checks.length,'groups');
  }finally{await browser.close()}
}
(async()=>{
  for(const channel of ['chrome','msedge'])await exercise(channel);
  const states=r=>Object.values(r.scenes).flat().map(({image,...s})=>s);
  assert.deepEqual(states(report.runs[0]),states(report.runs[1]));
  report.crossBrowserEqual=true;
  fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');
})().catch(e=>{console.error(e);process.exitCode=1});
