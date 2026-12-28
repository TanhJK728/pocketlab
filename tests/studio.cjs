// Pure accounting. No game is dealt.
'use strict'
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const S=Function(readFileSync(require('node:path').join(__dirname,'../docs/studio.js'),'utf8')+'\nreturn Studio')()
assert.equal(Object.keys(S.titles).length,5)
const a=S.result([],6,110),b=S.result(a,6,-20),c=S.result(b,6,0)
assert.deepEqual(c[6],{won:1,lost:1,tied:1,net:90,last:0})
assert.equal(a[6].net,110)
assert.equal(c[5].net,0)
assert.equal(S.line(c[6]),'1 胜 · 1 负 · 1 平')
assert.equal(S.diff(-20),'-2 BB')
console.log('PASS independent head-to-head totals, rematches, wins, losses and ties')
