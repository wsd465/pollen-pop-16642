/* Run in a clean checkout. The distribution includes the exact files in the ZIP. */
const assert=require('node:assert/strict');
const {readFileSync:read}=require('node:fs');
const {createHash}=require('node:crypto');
const {execFileSync}=require('node:child_process');
process.chdir(__dirname);
const sha=file=>createHash('sha256').update(read(file)).digest('hex');
const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trim();
const release='8174978887d439ed414db611f361f1d2e2d4e425';
const zip=sha('G16642.zip');
assert.equal(zip,'13f8f986a28d44ae433c64528df22fece875f8ec94ca4cdd973b6a69aa78b7b6');
console.log('G16642.zip SHA256',zip);
const manifest=read('SHA256SUMS.txt','utf8').trim().split(/\r?\n/);
assert.equal(manifest.length,62);
const files=new Set();
for(const line of manifest){
  const [,hash,file]=line.match(/^([0-9a-f]{64})  (.+)$/);
  assert.equal(sha(file),hash,file);
  files.add(file);
}
assert.equal(files.size,62);
console.log('PASS 62 unique manifest entries');
assert.equal(git('bundle','list-heads','history/game.bundle','HEAD'),release+' HEAD');
if(require('node:fs').existsSync('.git')){
  git('diff','--exit-code',release,'HEAD','--','src','assets','design','tests','index.html','RIGHTS.md','README.md');
  const tracked=new Set(git('-c','core.quotepath=false','ls-files','-z').split('\0'));
  for(const f of [...files,'G16642.zip','SHA256SUMS.txt'])assert.ok(tracked.has(f),f);
  console.log('PASS tracked deliverables and unchanged game source',release);
}
const load=folder=>JSON.parse(read(folder+'/report.json','utf8'));
const source=load('evidence/source'),restored=load('evidence/restored');
const measured=process.argv[2]?load(process.argv[2]):restored;
for(const report of [source,restored,measured]){
  assert.ok(report.offline&&report.crossBrowserEqual);
  assert.equal(report.runs.length,2);
  for(const channel of ['chrome','msedge']){
    const run=report.runs.find(r=>r.channel===channel);
    assert.ok(run.pass&&run.errors.length===0&&run.network.length===0);
    const expected=source.runs.find(r=>r.channel===channel);
    assert.deepEqual(run.scenes,expected.scenes);
    const a=run.scenes.A.at(-1),b=run.scenes.B.at(-1);
    assert.deepEqual([a.removed,a.score,a.slots],[4,40,Array(12).fill(0)]);
    assert.deepEqual([b.removed,b.score,b.slots],[0,0,[1,2,...Array(10).fill(0)]]);
    if(report===measured&&process.argv[2])console.log(channel,'A',a.removed,'cleared',a.score,'points | B',b.removed,'cleared',b.score,'points');
  }
}
assert.equal(source.commit,release);assert.equal(restored.commit,release);
if(process.argv[2]&&require('node:fs').existsSync('.git'))assert.equal(measured.commit,git('rev-parse','HEAD'));
console.log('PASS all recorded A/B states agree');
