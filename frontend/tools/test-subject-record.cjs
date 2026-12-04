const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),vm=require('node:vm');
const ts=require('typescript'),root=process.argv[2],p=require(path.join(root,'associations/subject-study-record.js'));
const q=require(path.join(root,'reviews/review-queue.js')),f=require(path.join(root,'forge/forge-engine.js'));
const subjects=f.buildForge(require('../src/assets/kanji-curriculum.json'));
const person=subjects.find(s=>s.id==='k:人'),word=subjects.find(s=>s.id==='v:人:ひと'),radical=subjects.find(s=>s.kind==='radical'),tree=subjects.find(s=>s.id==='k:木');
const now=Date.now(),track=(stage,due,reviews,correct)=>({stage,due,reviews,correct,misses:reviews-correct,updatedAt:1000});
const record=(meaning,reading)=>({meaning,...(reading?{reading}:{}),lessonAt:1000,note:'Keep this story',noteAt:1000});
const forge={...f.emptyForge(),records:{
 [person.id]:record(track(5,now,10,7),track(3,now+3600000,4,2)),
 [word.id]:record(track(1,now+3600000,0,0),track(1,now+3600000,0,0)),
 [radical.id]:record(track(9,null,12,10),track(9,null,100,100))},meaningSynonyms:{[tree.id]:{values:['wood'],updatedAt:1000}}};
const before=JSON.stringify(forge),catalogBefore=JSON.stringify(subjects);
let view=p.subjectStudyRecord(person,forge,now);
assert.equal(view.introduced,true);assert.equal(view.lessonAt,1000);assert.equal(view.due,1);assert.equal(view.reviews,14);assert.equal(view.correct,9);assert.equal(view.misses,5);
assert.equal(view.tracks[0].stage,'Guru I');assert.equal(view.tracks[0].status,'due');assert.equal(view.tracks[1].stage,'Apprentice III');assert.equal(view.tracks[1].status,'upcoming');
assert.equal(p.subjectStudyRecord(person,forge,now+3600000).due,2);
view.tracks[0].correct=999;assert.equal(forge.records[person.id].meaning.correct,7);
view=p.subjectStudyRecord(radical,forge,now);assert.equal(view.tracks.length,1);assert.equal(view.tracks[0].status,'burned');assert.equal(view.tracks[0].due,null);assert.equal(view.reviews,12);assert.equal(view.due,0);
view=p.subjectStudyRecord(word,forge,now);assert.equal(view.reviews,0);assert.equal(view.correct,0);assert.equal(view.tracks.length,2);
view=p.subjectStudyRecord(tree,forge,now);assert.equal(view.introduced,false);assert.equal(view.lessonAt,null);assert.equal(view.tracks.length,0);assert.equal(view.reviews,0);
const items=q.reviewQueue(subjects,forge,now),filters={...q.defaultQueueFilters(),timing:'all',subjectId:person.id};
assert.equal(q.queueMatches(items,filters,now).length,2);assert.ok(q.queueMatches(items,filters,now).every(i=>i.subject.id===person.id));
assert.equal(q.queueMatches(items,{...filters,kind:'vocabulary'},now).length,0);assert.equal(q.queueMatches(items,{...filters,skill:'reading'},now).length,1);
assert.equal(q.queueMatches(items,{...filters,subjectId:'k:missing'},now).length,0);
function service(folder,file,name){
 const compiled=ts.transpileModule(fs.readFileSync(path.join(__dirname,'../src/app/features',folder,file),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,experimentalDecorators:true}}).outputText;
 const exports={};vm.runInNewContext(compiled,{exports,Date,Set,Map,JSON,require:id=>id==='@angular/core'?{Injectable:()=>target=>target}:require(path.join(root,folder,id))});return exports[name];
}
const Records=service('associations','subject-study-record.service.ts','SubjectStudyRecordService'),Queue=service('reviews','review-queue.service.ts','ReviewQueueService');
const sync={ready:true,forgeSubjects:subjects,state:{value:{forge}}},account={account:{id:'guest'},changing:false};
const records=new Records(sync,account),queue=new Queue(sync,account);
assert.equal(records.snapshot(person.id,now).subject,person);assert.equal(records.snapshot('k:missing',now),null);
assert.equal(queue.focusSubject(person.id),true);assert.equal(queue.filters.subjectId,person.id);assert.equal(queue.filters.timing,'all');assert.equal(queue.snapshot(now).subject,person);assert.equal(queue.snapshot(now).matched,2);
assert.ok(queue.scopeForBatch().subjectIds.every(id=>id===person.id));assert.match(queue.scopeForBatch().label,/Subject queue/);
assert.equal(queue.focusSubject('k:missing'),false);assert.equal(queue.filters.subjectId,person.id);
queue.clearSubject();assert.equal(queue.filters.subjectId,undefined);assert.equal(queue.filters.timing,'all');
queue.focusSubject(person.id);queue.clearFilters();assert.equal(queue.filters.subjectId,undefined);assert.equal(queue.filters.timing,'due');
account.changing=true;assert.equal(records.snapshot(person.id),null);assert.equal(queue.focusSubject(person.id),false);account.changing=false;
sync.ready=false;assert.equal(records.snapshot(person.id),null);assert.equal(queue.focusSubject(person.id),false);sync.ready=true;
account.account.id='other';sync.state.value={forge:f.emptyForge()};assert.equal(records.snapshot(person.id,now).introduced,false);queue.snapshot(now);assert.equal(queue.filters.subjectId,undefined);
// Imported/replaced state and catalog identities invalidate cached views.
sync.state.value={forge:{...forge,records:{[person.id]:{...forge.records[person.id],meaning:track(6,now+1000,11,8)}}}};assert.equal(records.snapshot(person.id,now).tracks[0].stage,'Guru II');
const replacement={...person,meaning:'canonical replacement'};sync.forgeSubjects=subjects.map(s=>s.id===person.id?replacement:s);assert.equal(records.snapshot(person.id,now).subject,replacement);
queue.focusSubject(person.id);queue.reset();assert.equal(queue.filters.subjectId,undefined);
assert.equal(JSON.stringify(forge),before);assert.equal(JSON.stringify(subjects),catalogBefore);
console.log('PASS subject study record: independent stages/statuses, due boundary, Burned and unsupported skills, zero/no-record evidence, immutable counters, exact ID queue focus, scope isolation, account/loading/import/catalog refresh and unchanged saved inputs.');
