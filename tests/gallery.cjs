/* Generate a file:// compatible gallery directly from the two measured reports. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(process.argv[2]||'evidence');
const read=dir=>JSON.parse(fs.readFileSync(path.join(root,dir,'report.json'),'utf8'));
const reports=[read('source'),read('restored')];
assert.equal(reports[0].commit,reports[1].commit);
assert.ok(reports.every(r=>r.crossBrowserEqual&&r.runs.every(b=>b.pass)));
assert.ok(reports[1].runs.every(b=>b.matchesSource));
const json=JSON.stringify(reports).replace(/</g,'\\u003c');
fs.writeFileSync(path.join(root,'index.html'),`<!doctype html>
<html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>蜂巢拾色 · 验收图册</title>
<style>
*{box-sizing:border-box}body{max-width:1240px;padding:24px;margin:auto;background:#fff9e8;color:#5c3617;font:16px/1.6 "Microsoft YaHei",sans-serif}
header,nav,footer{display:flex;align-items:center;flex-wrap:wrap;gap:12px}header{justify-content:space-between}h1{font-size:27px;margin:0}p{margin:6px 0 16px}
a{color:#17635c}main{display:grid;grid-template-columns:minmax(0,1fr) 315px;gap:20px;margin:18px 0}img{display:block;width:100%;border-radius:18px}
select,button{border:1px solid #daab68;font:inherit;background:#fffffb;color:inherit;padding:7px 14px;border-radius:12px;cursor:pointer}
aside{display:flex;flex-direction:column;gap:9px}button{text-align:left;width:100%}button[aria-current=true]{background:#ffdf75;border-color:#aa5919}
small{display:block;color:#815832}b{color:#0e6959}.data{background:#fff;border-radius:16px;padding:15px;border:1px solid #f3d9af}
#cells{display:grid;grid-template-columns:repeat(6,1fr);gap:5px;margin-top:9px;text-align:center}
#cells span{border-radius:9px;padding:4px 0;background:#fcf4dd;font-weight:bold;font-size:14px}
#cells .c1{background:#ffdc69}#cells .c2{background:#ffadb0}#cells .c3{background:#75e1cd}
#cells .top{outline:2px solid #803d16}footer{font-size:14px} @media(max-width:850px){main{display:block}aside{margin-top:12px}body{padding:14px}}
</style>
<header><h1>蜂巢拾色 · 验收图册</h1><a href="../index.html">试玩游戏</a></header>
<p>G16642　v1.0.0　·　${reports[0].commit.slice(0,12)}　·　<b>两种浏览器与还原工程的逐步状态一致</b></p>
<nav><select id="src" aria-label="工程"><option>原始工程</option><option>还原工程</option></select>
<select id="browser" aria-label="浏览器"><option>Chrome</option><option>Edge</option></select>
<select id="scene" aria-label="场景"><option value="A">A　四黄消除</option><option value="B">B　异色保留</option></select></nav>
<main><section><a id="large"><img id="shot" alt="游戏实测截图"></a><p id="note"></p></section>
<aside><div id="entries" style="display:grid;gap:8px"></div><div class="data"><b id="score"></b><div id="cells"></div><small>深色框标出顶部接收格</small></div></aside></main>
<footer><span id="version"></span><a id="raw">查看 JSON</a><a href="../tests/scenes.html">手动复验</a><a href="REVIEW.md">自测说明</a></footer>
<script>
const reports=${json},get=id=>document.getElementById(id);
let index=3;
function render(){
 const s=get('src').selectedIndex,b=get('browser').selectedIndex,base=s?'restored/':'source/';
 const run=reports[s].runs[b],steps=run.scenes[get('scene').value],item=steps[index];
 get('shot').src=base+item.image;get('large').href=base+item.image;get('raw').href=base+'report.json';
 get('version').textContent=get('browser').value+' '+run.browser+' · 离线 · 60 Hz';
 get('entries').replaceChildren();
 steps.forEach((r,i)=>{const el=document.createElement('button');el.textContent=(i+1)+'　'+r.action;
 const time=document.createElement('small');time.textContent='F'+r.frame+'　'+r.timeMs+' ms';
 el.append(time);el.setAttribute('aria-current',i===index);el.onclick=()=>{index=i;render()};get('entries').append(el)});
 get('score').textContent=item.score+' 分　·　已消 '+item.removed+' 颗';
 get('cells').replaceChildren();
 item.slots.forEach((v,i)=>{const cell=document.createElement('span');cell.className='c'+v+(i===item.top?' top':'');
 const n=document.createElement('small');n.textContent=String(i).padStart(2,'0');cell.append(n,reports[s].colors[v]);get('cells').append(cell)});
 get('note').textContent='F'+item.inputFrame+'（'+item.inputMs+' ms）'+(item.key||'等待')+' → F'+item.frame+'（'+item.timeMs+' ms）截图。'+(item.delay?'规则已结算，正在播放消除动画。':'点击截图可查看原图。');
}
document.querySelectorAll('select').forEach(el=>el.onchange=render);render();
</script></html>`);
