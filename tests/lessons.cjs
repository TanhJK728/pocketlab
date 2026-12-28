// Fixed examples, UTC dates, and UI state transitions only. No RNG or network.
'use strict'
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs'),{join}=require('node:path')
const source=['engine','lessons'].map(name=>readFileSync(join(__dirname,'../docs/'+name+'.js'),'utf8')).join('\n')
const L=Function(source+'\nreturn Lessons')()
const day='2024-02-29',quiz=L.daily(day)
assert(L.validDay(day))
for(const invalid of ['2025-02-29','2024-03-32','2024-2-3','not-a-date','2024-01-02#other',null]){
 assert(!L.validDay(invalid))
 assert.throws(()=>L.daily(invalid),RangeError)
}
assert.deepEqual(quiz,L.daily(day))
assert.notDeepEqual(quiz,L.daily('2024-03-01'))
for(const date of [day,'2024-03-01','2024-03-02','2026-12-28']){
 const questions=L.daily(date)
 assert.equal(questions.length,5)
 for(const {options,answer,scene} of questions){
  assert.equal(new Set(options).size,3)
  assert(options[answer])
  if(!scene.hole)continue
  const cards=[...scene.hole,...scene.board,...scene.other]
  assert.equal(new Set(cards).size,cards.length)
  assert(cards.every(v=>Number.isInteger(v)&&v>=0&&v<52))
 }
}
const answers=quiz.map(q=>q.answer),wrong=answers.map(i=>(i+1)%3)
assert.equal(L.score(quiz,answers),100)
assert.equal(L.score(quiz,wrong),0)
const data={},ui={icon:()=>'',cards:()=>'',portrait:()=>'',card:()=>'',
 read:(k,v)=>structuredClone(data[k]??v),save:(k,v)=>{data[k]=structuredClone(v)}}
const root={
 addEventListener(type,f){assert.equal(type,'click');this.listener=f},
 removeEventListener(type,f){assert.equal(f,this.listener);this.listener=null},
 contains:()=>true,querySelector:()=>null
}
const act=(ls,i)=>root.listener({target:{closest:()=>({dataset:{ls,i}})}})
let close=L.academy(root,ui)
act('lesson',0)
act('answer',0)
assert(!data.academy)
act('retry')
act('answer',1)
assert.deepEqual(data.academy.done,[0])
act('catalog')
act('lesson',6)
act('answer',1)
assert.deepEqual(data.academy.done,[0,6])
close()
close=L.challenge(root,ui,day)
act('answer',wrong[0])
act('answer',answers[0])
assert.deepEqual(data.challenge.days[day].picks,[wrong[0]])
close()
close=L.challenge(root,ui,day)
for(const i of answers.slice(1)){act('answer',i);act('next')}
assert.equal(data.challenge.days[day].score,80)
assert(root.innerHTML.includes('首答成绩'))
act('retry')
for(const i of answers){act('answer',i);act('next')}
assert(root.innerHTML.includes('练习成绩 · 首答 80 分'))
assert.equal(data.challenge.days[day].score,80)
close()
assert(!root.listener)
console.log('PASS Academy progression, UTC calendar, partial answers and first-attempt protection')
