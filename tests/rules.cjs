'use strict';
const assert=require('node:assert/strict'),R=require('../src/rules.js');
const empty=()=>Array(12).fill(0);
const advance=(s,n)=>{for(let i=0;i<n;i++)R.tick(s)};
let s=R.create('A');
R.act(s,'drop');
assert.deepEqual(s.slots,empty());assert.equal(s.score,40);assert.equal(s.removed,4);
s=R.create('B');
assert.equal(s.queue.length>=4,true,'current flower plus three previews');
R.act(s,'drop'); advance(s,9);R.act(s,'left');R.act(s,'drop');
assert.deepEqual(s.slots,[1,2,...empty().slice(2)]);assert.equal(s.score,0);assert.equal(s.removed,0);
const chain=R.resolve([1,1,1,1,2,2,0,2,2,3,0,0]);
assert.equal(chain.points,120);assert.equal(chain.removed,8);assert.equal(chain.waves.length,2);
assert.deepEqual(chain.slots,[3,...empty().slice(1)]);
assert.deepEqual(R.groups([2,2,0,0,0,0,0,0,0,0,2,2]),[[10,11,0,1]]);
assert.equal(R.resolve(Array(12).fill(1)).points,120);
assert.equal(R.resolve([1,1,1,1,2,2,2,2,3,3,3,0]).points,80);
s=R.create('B');R.act(s,'right');assert.equal(s.top,11);R.act(s,'left');assert.equal(s.top,0);
R.act(s,'pause');let frozen=R.snapshot(s);advance(s,300);R.act(s,'drop');assert.deepEqual(R.snapshot(s),frozen);
R.act(s,'pause');advance(s,240);assert.equal(s.drops,1);advance(s,9);
assert.equal(R.act(s,'drop').type,'miss');assert.equal(s.remaining,5040);assert.equal(s.slots[0],1);
s=R.create();s.remaining=1;R.tick(s);assert.equal(s.reason,'time');
s=R.create('B');s.slots=[0,2,3,1,2,3,1,2,3,1,2,3];R.act(s,'drop');assert.equal(s.reason,'full');
for(let seed=1;seed<=100;seed++){
  const a=R.create('play',seed), b=R.create('play',seed);
  for(let i=0;i<9000&&!a.reason;i++){
    for(const t of [a,b]){
      if(i%37===0)R.act(t,'left');
      if(i%53===0)R.act(t,'drop');
      R.tick(t);
      assert.equal(t.slots.filter(Boolean).length+t.removed<=t.drops+6,true);
      assert.equal(R.groups(t.slots).length,0);
    }
  }
  assert.ok(a.reason);assert.deepEqual(R.snapshot(a),R.snapshot(b));
}
console.log('PASS A/B, circular adjacency, two waves, full ring, simultaneous matches, controls, timer, misses, 100 repeatable rounds');
