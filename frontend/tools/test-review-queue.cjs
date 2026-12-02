const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),vm=require('node:vm');
const ts=require('typescript'),root=process.argv[2];
const q=require(path.join(root,'reviews/review-queue.js')),r=require(path.join(root,'reviews/review-session.js')),f=require(path.join(root,'forge/forge-engine.js'));
const subjects=f.buildForge(require('../src/assets/kanji-curriculum.json'));
const person=subjects.find(s=>s.id==='k:人'),word=subjects.find(s=>s.id==='v:人:ひと'),radical=subjects.find(s=>s.kind==='radical');
const now=Date.now(),day=24*3600000;
const track=due=>({stage:3,due,reviews:4,correct:3,misses:1,updatedAt:1000});
const record=(meaning,reading)=>({meaning,...(reading?{reading}:{}),lessonAt:1000,note:'Preserve my note',noteAt:1000});
const forge={...f.emptyForge(),records:{
 [person.id]:record(track(now),track(now+10000)),
 [word.id]:record(track(now-1000),{...track(null),stage:9}),
 [radical.id]:record(track(now+day)),'k:missing':record(track(now-1000))}};
const before=JSON.stringify(forge),catalogBefore=JSON.stringify(subjects);
let all=q.reviewQueue([...subjects,person],forge,now);
assert.equal(all.length,4);assert.equal(all.filter(i=>i.due).length,2);assert.equal(all[0].subject,word);
assert.deepEqual(all.filter(i=>i.due).map(i=>i.subject.id+i.skill),f.dueQuestions(subjects,forge,now).map(i=>i.subject.id+i.skill));
assert.equal(q.reviewQueue([],forge,now).length,0);
assert.equal(q.reviewQueue([radical],{...forge,records:{[radical.id]:record(track(now),track(now))}},now).length,1);
const defaults=q.defaultQueueFilters();
assert.equal(q.queueMatches(all,defaults,now).length,2);
assert.equal(q.queueMatches(all,{...defaults,timing:'day'},now).length,4); // inclusive 24-hour boundary
assert.equal(q.queueMatches(all,{...defaults,timing:'day'},now-1).length,3);
assert.equal(q.queueMatches(all,{...defaults,skill:'reading',timing:'all'},now).length,1);
assert.equal(q.queueMatches(all,{...defaults,kind:'vocabulary'},now).length,1);
assert.equal(q.queueMatches(all,{...defaults,query:'ニン human',timing:'all'},now).length,2);
assert.equal(q.queueMatches(all,{...defaults,query:'no-such-word'},now).length,0);
assert.equal(q.reviewQueue(subjects,forge,now+10000).find(i=>i.subject===person&&i.skill==='reading').due,true);
// Skill filtering must happen before the batch limit, and must not select future skills.
const many=subjects.filter(s=>s.kind==='kanji').slice(0,15),manyForge={...f.emptyForge(),records:Object.fromEntries(many.map(s=>[s.id,record(track(now-1000),track(now-1000))]))};
const readings=r.createReviewBatch(many,manyForge,10,now,undefined,['reading']);
assert.equal(readings.tickets.length,10);assert.ok(readings.tickets.every(t=>t.question.skill==='reading'));
assert.equal(r.createReviewBatch(subjects,forge,10,now,[person.id],['reading']).tickets.length,0);
assert.equal(r.createReviewBatch(subjects,forge,10,now,[person.id],['meaning']).tickets.length,1);
assert.equal(r.createReviewBatch(subjects,forge,10,now,undefined,[]).tickets.length,0);
assert.equal(r.createReviewBatch(subjects,forge,10,now,[]).tickets.length,0);
// Exercise actual tab services with fake account/profile boundaries.
function service(file,name){
 const compiled=ts.transpileModule(fs.readFileSync(path.join(__dirname,'../src/app/features/reviews',file),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,experimentalDecorators:true}}).outputText;
 const exports={};vm.runInNewContext(compiled,{exports,Date,Set,Map,JSON,require:id=>id==='@angular/core'?{Injectable:()=>target=>target}:require(path.join(root,'reviews',id))});return exports[name];
}
const Queue=service('review-queue.service.ts','ReviewQueueService'),Reviews=service('review-session.service.ts','ReviewSessionService');
let writes=0;const sync={ready:true,forgeSubjects:subjects,state:{value:{forge}},updateForge(){writes++;}},account={account:{id:'guest'},changing:false};
const queue=new Queue(sync,account),reviews=new Reviews(sync,account);
assert.equal(queue.scopeForBatch(),null);assert.equal(queue.snapshot(now).due,2);
queue.filters.skill='meaning';queue.filters.kind='vocabulary';queue.batchSize=10;queue.limit=1;
let scope=queue.scopeForBatch();assert.deepEqual([...scope.subjectIds],[word.id]);assert.deepEqual([...scope.skills],['meaning']);
reviews.begin(queue.batchSize,scope);assert.equal(reviews.batch.tickets.length,1);assert.equal(reviews.question.skill,'meaning');
scope.subjectIds.push('k:other');scope.skills.push('reading');assert.equal(reviews.includesSubject('k:other'),false);assert.equal(reviews.includesSkill('reading'),false);
reviews.draft='person';reviews.check();assert.equal(writes,1);reviews.finish();reviews.restart(10);assert.equal(reviews.question.skill,'meaning');
queue.filters.skill='reading';queue.filters.kind='kanji';queue.filters.timing='all';const open=reviews.batch;assert.equal(queue.scopeForBatch(),null);assert.equal(reviews.batch,open);
queue.batchSize=5;assert.equal(queue.scopeForBatch(),null);queue.batchSize=20;
account.changing=true;assert.equal(queue.snapshot(now),null);assert.equal(queue.scopeForBatch(),null);account.changing=false;
account.account.id='other';assert.equal(queue.scopeForBatch(),null);queue.snapshot(now);assert.equal(queue.filters.kind,'all');assert.equal(queue.filters.skill,'all');assert.equal(queue.batchSize,20);assert.equal(queue.returnItem,'');
queue.filters.query='pending';queue.reset();assert.equal(queue.filters.query,'');assert.equal(queue.limit,20);
sync.ready=false;assert.equal(queue.snapshot(now),null);sync.ready=true;
queue.snapshot(now);sync.state.value={forge:f.emptyForge()};assert.equal(queue.snapshot(now).total,0);
assert.equal(JSON.stringify(forge),before);assert.equal(JSON.stringify(subjects),catalogBefore);
console.log('PASS review queue: due/24h boundaries, canonical independent tracks, Burned/missing/unsupported exclusions, normalized filters, preview/scheduler order, filter-before-limit, skill-safe restart, scope copies, empty-selection preservation, account/loading/import reset and unchanged saved inputs.');
