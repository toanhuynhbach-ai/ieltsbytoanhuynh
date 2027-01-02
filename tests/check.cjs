/* Run with node tests/check.cjs from the project root. No keys required. */
const assert=require('node:assert/strict'), fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const dir=path.resolve(__dirname,'..');
const js=['journey','levels','review-bank','exercises','review','fast'].map(file=>fs.readFileSync(path.join(dir,'assets/'+file+'.js'),'utf8')).join('\n')+'\n'+fs.readFileSync(path.join(dir,'index.html'),'utf8').split('<script>').at(-1).split('</script>')[0];
const edge=fs.readFileSync(path.join(dir,'supabase/functions/ielts-card/index.js'),'utf8');
const mem=()=>{const data=new Map();return {setItem:(k,v)=>data.set(k,v),getItem:k=>data.get(k)??null,removeItem:k=>data.delete(k)};};
function box(){
 return {style:{removeProperty(){},setProperty(k,v){this[k]=v;}},dataset:{},value:'',checked:false,hidden:false,innerText:'',textContent:'',children:[],open:false,
 options:['noun','adjective','verb','phrase'].map(value=>({value})),
 append(...items){this.children.push(...items);},add(item){this.append(item);},replaceChildren(...items){this.children=items;},
 setAttribute(){},removeAttribute(){},querySelector(){return box();},querySelectorAll(){return [];},focus(){},select(){},scrollIntoView(){},
 addEventListener(){},classList:{toggle(){},add(){},remove(){},contains(){return false;}}};
}
const mockClock={setTimeout(){return 1;},clearTimeout(){},setInterval(){},clearInterval(){}};
function device(localStorage=mem()) {
 const byId=new Map();
 const doc={getElementById(id){if(!byId.has(id))byId.set(id,box());return byId.get(id);},
  createElement:box,createElementNS:box,createDocumentFragment:box,createTextNode:t=>t,querySelectorAll(){return [];},
  querySelector:s=>s==='dialog[open]'?null:box(),addEventListener(){},body:box()};
 const ctx=vm.createContext({console,localStorage,sessionStorage:mem(),document:doc,Option:function(label,value){this.value=value;},
  window:{addEventListener(){},scrollTo(){},crypto:require('node:crypto').webcrypto},navigator:{onLine:false},
  URL,URLSearchParams,AbortController,fetch:stubRest,Response,assert,...mockClock});
 vm.runInContext(js,ctx);
 vm.runInContext(`
   function quizTest(w,at=Date.now(),miss=-1) {
     const item=Exercises.entry(w,state);
     item.marks.fill(true);
     if(miss>=0)item.marks[miss]=false;
     Exercises.fallback(item);
     return Exercises.grade(item,state,at);
   }
 `,ctx);
 return expr=>vm.runInContext(expr,ctx);
}
let cloud=null, writes=0,forceRace=false;
async function stubRest(url,opts) {
 if(!opts.headers.Authorization)throw Error('Test expected access token');
 if(url.includes('/rest/v1/ielts_library_v4?')) return Response.json(cloud?[cloud]:[]);
 assert(url.includes('rpc/ielts_save_v4'));
 const req=JSON.parse(opts.body);
 if(forceRace){
    forceRace=false;cloud.payload.words[1].meaning='Update during sync';cloud.payload.words[1].edited=Date.now();
    cloud.revision++;return Response.json(0);
 }
 if((cloud?.revision||0)!==req.expected_revision)return Response.json(0);
 cloud={revision:req.expected_revision+1,payload:req.document};writes++;
 return Response.json(cloud.revision);
}
async function main(){
 const A=device();
 const journey=mem(), J=device(journey);
 J(`
  assert.equal(Journey.validDate('2027-02-29'),false);
  assert.equal(Journey.validDate('2028-02-29'),true);
  assert.equal(Journey.daysLeft('2027-01-01','2026-12-31'),1);
  assert.equal(Journey.daysLeft('2028-03-01','2028-02-28'),2);
  assert.equal(Journey.daysLeft('2027-03-15','2027-03-14'),1);
  assert.equal(Journey.daysLeft('','2027-02-01'),null);
  assert.equal(Journey.countdown(-1),'Đã qua ngày thi');
  assert.equal(Journey.countdown(0),'Hôm nay thi IELTS!');
  assert.equal(Journey.monthKey('2027-01',-1),'2026-12');
  assert.equal(Journey.monthKey('2026-12',1),'2027-01');
  assert.equal(Journey.monthGrid('2028-02').days.length,29);
  assert.equal(Journey.monthGrid('2027-02').offset,0);
  assert.equal(Journey.monthGrid('2027-08').offset,6);
  assert.equal(Journey.monthGrid('2027-08').days[30],'2027-08-31');
  const series=new Set(['2026-12-28','2026-12-30','2026-12-31','2027-01-01']);
  assert.equal(Journey.streak(series,'2026-12-31'),2);
  assert.equal(Journey.streak(series,'2027-01-01'),3);
  assert.equal(Journey.streak(series,'2027-01-02'),3);
  assert.equal(Journey.streak(series,'2027-01-03'),0);
  assert.equal(Journey.progress(4,10,2).pct,'40%');
  assert.equal(Journey.progress(2,3,1).pct,'66,7%');
  assert.equal(Journey.progress(1,1000,99).pct,'0,1%');
  assert.equal(Journey.progress(9999,10000,1).pct,'99,9%');
  assert.equal(Journey.progress(13,11,-1).pct,'100%');
  assert.equal(Journey.progress(4,11,2).pace,'Học 4 từ mới/ngày');
  assert.equal(Journey.progress(1,2,null).pace,'Còn 1 từ nữa');
  assert.equal(state.plan.exam,'');
  assert.equal(state.plan.target,1000);
  const prior = Journey.prepare({progress:{one:{lastReview:new Date(2024,11,31,23,58).getTime()},two:{due:1, last:1}}});
  assert.equal(prior.studyDays.join(),'2024-12-31');
  assert.equal(Journey.merge(prior,{studyDays:['x','2025-01-01','2024-12-31']}).studyDays.join(),'2024-12-31,2025-01-01');
  assert.equal(Journey.merge({plan:{exam:'wrong',examEdited:1000,target:0,targetEdited:1000}}).plan.target,1000);
  const empty=state.plan;
  const dated=Journey.updatePlan(empty,'2027-02-20',1000,100);
  const aimed=Journey.updatePlan(empty,'',2400,90);
  const cleared=Journey.updatePlan(dated,'',1000,110);
  const both=Journey.merge({plan:dated},{plan:aimed});
  assert.equal(both.plan.exam,'2027-02-20');
  assert.equal(both.plan.target,2400);
  assert.equal(Journey.merge(both,{plan:cleared}).plan.exam,'');
  assert.equal(Journey.merge({plan:cleared},both).plan.exam,'');
  options.auto=false;options.images=false;
  openFlashcards(['0-0']);flip(true);advance();home();assert.equal(state.studyDays.length,0);
  assert.equal(Object.keys(state.progress).length,0);
  for(let n=0;n<2;n++)assert.equal(persist(quizTest(state.words[0]).next),'');
  home();
  assert.equal(state.studyDays.length,1);
  assert.equal($('goalStudied').textContent,'1');
  assert.equal($('streakDays').textContent,'1');
  assert.equal(state.progress['0-0'].reviews,2);
  assert.equal(persist({...state,plan:both.plan}),'');
 `);
 const restored=device(journey);
 restored('assert.equal(state.studyDays.length,1);assert.equal(state.plan.target,2400);assert.equal(state.plan.exam,"2027-02-20");');
 console.log('OK local dates, streak, goal, exam calendar, migration, repeated quizzes, non-graded flashcard, reload');
 const reviewStorage=mem();
 const L=device(reviewStorage);
 L(`
  const hour=3600000;
  const start=new Date(2027,0,1,9,30).getTime();
  const expected=[start+2*hour, ...[1,2,3,5,8].map(days=>new Date(2027,0,1+days,9,30).getTime()),new Date(2027,1,1,9,30).getTime()];
  assert.equal(MemoryLevels.method(state),'levels');
  assert.equal(MemoryLevels.counts(state).join(),'30,0,0,0,0,0,0,0');
  assert.equal(MemoryLevels.of(null),0);
  for(let n=1;n<=7;n++) assert.equal(MemoryLevels.dueAt(start,n),expected[n-1]);
  assert.equal(MemoryLevels.dueAt(new Date(2027,0,31,9).getTime(),7),new Date(2027,1,28,9).getTime());
  assert.equal(MemoryLevels.dueAt(new Date(2028,0,31,9).getTime(),7),new Date(2028,1,29,9).getTime());
  assert.equal(MemoryLevels.dueAt(new Date(2028,11,31,8).getTime(),7),new Date(2029,0,31,8).getTime());
  assert.equal(MemoryLevels.dueAt(new Date(2027,2,13,10).getTime(),2),new Date(2027,2,14,10).getTime());
  const legacy=[0,1,2,3,4,5,7,8,28,30,46].map(interval=>({interval,due:start}));
  assert.equal(legacy.map(MemoryLevels.of).join(),'1,2,3,4,4,5,5,6,6,7,7');
  assert(legacy.every(p=>p.due===start&&!p.level));
  const word=state.words[0];
  const bands=['B1','B1','B1','B2','B2','C1','C1','C2'];
  const unfinished=Exercises.entry(word,state);
  assert.throws(()=>Exercises.grade(unfinished,state,start));
  unfinished.marks=new Array(5);
  assert.throws(()=>Exercises.grade(unfinished,state,start));
  const skipped=Exercises.entry(word,state);
  skipped.marks.fill(false);skipped.attempted=false;Exercises.fallback(skipped);
  assert.equal(Exercises.grade(skipped,state,start).next.studyDays.length,0);
  const failed=quizTest(word,start,2);
  assert.equal(failed.score,4);assert.equal(failed.level,0);
  assert.equal(failed.next.progress[word.id],undefined);
  assert.equal(persist(failed.next),'');
  assert.equal(MemoryLevels.counts(state)[0],30);
  assert.equal(state.examLog[word.id].score,4);
  assert.equal(state.studyDays.length,1);
  for(let n=0;n<=7;n++) {
    const last=state.progress[word.id];
    const t=n<2?start+(n+1)*1000:last.due;
    assert.equal(Exercises.entry(word,state).band,bands[n]);
    for(let miss=0;miss<5;miss++) {
      const result=quizTest(word,t,miss);
      assert.equal(result.score,4);assert.equal(result.level,n);
      assert.equal(result.pass,false);
      assert.equal(result.next.progress[word.id],last);
      assert.equal(result.next.examLog[word.id].marks[miss],false);
    }
    const success=quizTest(word,t);
    const goal=Math.min(n+1,7);
    assert(success.pass);assert.equal(success.score,5);
    assert.equal(success.level,goal);assert.equal(success.before,n);
    assert.notEqual(success.next.examLog[word.id].line,state.examLog[word.id].line);
    assert.equal(persist(success.next),'');
    assert.equal(state.progress[word.id].reviews,n+1);
    assert.equal(state.progress[word.id].due,MemoryLevels.dueAt(t,goal));
    assert.equal(MemoryLevels.counts(state)[goal],1);
    assert.equal(MemoryLevels.counts(state)[0],29);
  }
  const master=state.progress[word.id];
  const str=Exercises.norm("   I'LL    COME   ");
  assert.equal(str,"i'll come");
  assert.equal(Exercises.mask('We look forward to this trip.','look forward to'),'We ~ this trip.');
  assert.equal(Exercises.mask('The car was parked by another car.','car'),'');
  assert.equal(Exercises.mask('The card is missing.','car'),'');
  for(const [key,w] of localBank) {
    assert(ReviewBank.has(key),key);
    assert.equal(Exercises.clue(w),ReviewBank.get(key).definition,key);
    const material=Exercises.entry(w,state);
    let lastLine='';
    for(let i=0;i<=7;i++){
      const variant={...material,attempt:i+1,band:bands[i],previous:lastLine};
      Exercises.fallback(variant);
      assert.notEqual(variant.line,lastLine,key);
      assert.equal(variant.line.split('~').length,2,key);
      lastLine=variant.line;
    }
    for(const s of ReviewBank.get(key).lines)assert.equal(s.split('~').length,2,key);
    Exercises.fallback(material);
    assert.equal(material.line.split('~').length,2);
    for(const k of ['word','meaning']){
      const choices=Exercises.alternatives(w,state.words,k,material);
      assert.equal(new Set(choices.map(Exercises.norm)).size,4,key);
      assert(choices.includes(w[k]));
    }
  }
  assert.equal([...ReviewBank.entries()].filter(([k])=>k!=='urbanization').reduce((n,[k,v])=>n+v.lines.length,0),348);
  const q=Exercises.entry(word,state);
  const ai={word:word.word,definition:'Important enough to be noticed.',sentence:'There was a ____ fall in farm incomes during the drought.',distractors:['wooden','friendly','edible']};
  assert(Exercises.accept(q,ai,'AI'));
  assert.equal(Exercises.alternatives(word,state.words,'word',q).sort().join(),[word.word,...ai.distractors].sort().join());
  q.previous=q.line;
  assert(!Exercises.accept(q,ai,'AI'));
  assert(!Exercises.accept(q,{...ai,sentence:'This ____ sentence has two ____ blank spaces.'},'AI'));
  assert(!Exercises.accept(q,{...ai,sentence:'A significant event had a ____ impact.'},'AI'));
  q.gapLocked=true;
  assert(!Exercises.accept(q,{...ai,sentence:'Sales took a ____ hit during the drought.'},'AI'));
  console.log('OK five independent marks, zero through Master, incomplete attempts, bank, definitions, four choices, AI response validation');
  const unchanged=JSON.stringify(state.progress);
  const fsrsMode={reviewMode:{method:'fsrs',edited:40}};
  const levelsMode={reviewMode:{method:'levels',edited:41}};
  assert.equal(persist({...state,...fsrsMode}),'');
  assert.equal(JSON.stringify(state.progress),unchanged);
  assert.equal(quizTest(word,master.due).next.progress[word.id].due,FSRS.choices(master,master.due,.9)[2].due);
  assert.equal(MemoryLevels.method(mergeStates(state,{...state,...levelsMode})),'levels');
  assert.equal(MemoryLevels.method(mergeStates({...state,...levelsMode},state)),'levels');
  assert.equal(MemoryLevels.method(mergeStates(initial(),state)),'fsrs');
 `);
 const fastStorage=mem(),quick=device(fastStorage);
 quick(`
  const t=new Date(2027,0,31,12,0,0).getTime(),first=state.words[0],id=first.id;
  const sample=n=>({...state,progress:{[id]:{...FSRS.choices(null,t-DAY,.9)[2],level:n,due:t-1}}});
  assert.equal(FastReview.candidates(state,'cards').length,0);
  assert.equal(FastReview.candidates(state,'write').length,0);
  for(let n=1;n<=7;n++){
    const data=sample(n),old=data.progress[id],item=Exercises.entry(first,data);
    const type=n<4?'cards':'write';
    assert.equal(FastReview.candidates(data,type,n,first.deck).length,1);
    assert.equal(FastReview.candidates(data,type,n,'other-deck').length,0);
    assert.equal(FastReview.candidates(data,type,n===1?2:1).length,0);
    assert.equal(FastReview.candidates(data,n<4?'write':'cards').length,0);
    assert.throws(()=>FastReview.grade(item,sample(n===1?2:1),1,t));
    if(n<4) {
      assert.throws(()=>FastReview.grade(item,data,1,t));
      item.revealed=true;
      for(let d=-2;d<=4;d++){
        if(d< -1||d>3||d+n<1||d+n>4) {
          assert.throws(()=>FastReview.grade(item,data,d,t));
          continue;
        }
        const result=FastReview.grade(item,data,d,t),after=result.next.progress[id];
        assert.equal(result.level,n+d);
        assert.equal(after.level,n+d);
        if(d===0)assert.equal(after,old);
        else assert.equal(after.due,MemoryLevels.dueAt(t,n+d));
        assert.equal(result.next.studyDays.length,1);
      }
    }else{
      assert.throws(()=>FastReview.grade(item,data,'   ',t));
      const miss=FastReview.grade(item,data,first.word+'x',t);
      assert.equal(miss.correct,false);
      assert.equal(miss.next.progress[id],old);
      const hit=FastReview.grade(item,data,'  '+first.word.toUpperCase()+'  ',t);
      assert.equal(hit.correct,true);
      assert.equal(hit.next.progress[id].level,Math.min(7,n+1));
      assert.equal(hit.next.progress[id].due,MemoryLevels.dueAt(t,Math.min(7,n+1)));
      assert.equal(hit.next.examLog,data.examLog);
      if(n===7)assert.equal(persist(hit.next),'');
    }
    assert.equal(data.progress[id].level,n);
    assert.equal(data.progress[id].due,t-1);
  }
 `);
 device(fastStorage)('assert.equal(state.progress[state.words[0].id].level,7);assert.equal(state.studyDays.length,1);');
 console.log('OK quick review, flip required, level limits, unchanged wrong answers, Master renewal, filters, reload');
 const reloadedLevels=device(reviewStorage);
 reloadedLevels(`
  assert.equal(MemoryLevels.method(state),'fsrs');
  assert.equal(MemoryLevels.counts(state).join(),'29,0,0,0,0,0,0,1');
  assert.equal(state.progress['0-0'].level,7);
  assert.equal($('levelBars').children.length,7);
  assert.equal($('levelRows').children.length,7);
  $('levelBars').children[6].onclick();
  assert.equal($('filterLevel').value,'7');
  assert.equal($('wordCount').textContent,'1 / 30 từ');
  openList();
  assert.equal($('filterLevel').value,'');
 `);
 console.log('OK level intervals, month ends, early/late ratings, Master, old cards, FSRS switch, chart filters and reload');
 A('assert.equal(state.words.length,30);assert.ok(checkedData(state));assert.ok(checkedProject(PROJECT));');
 const seed=A('JSON.stringify(seed)');
 const saved=mem(), old=JSON.parse(seed).slice(1);
 old[0].meaning='Edited';old.push({...old[0],id:'u-abc',word:'Legacy'});
 saved.setItem('ieltsbytoan-vocabulary-v1.1',JSON.stringify({words:old,progress:{'0-1':{last:2,reviews:3,due:1800000000000,interval:3}}}));
 const M=device(saved);
 M('assert.equal(state.words.length,30);assert.ok(state.removed["0-0"]);assert.equal(state.words[0].meaning,"Edited");assert.equal(state.progress["0-1"].due,1800000000000);assert.equal(state.words.at(-1).word,"Legacy");assert.equal(mergeStates(state,initial()).words.length,30);assert.equal(quizTest(state.words[0]).next.progress[state.words[0].id].reviews,4);');
 console.log('OK v1.1 migration, deleted words, due date, initial content');
 A('const t=1799999977000, first=FSRS.choices(null,t,.9);assert.equal(first.map(p=>p.delay).join(","),"60000,330000,600000,691200000");assert.equal(first[2].stability,2.3065);assert.equal(first[2].stage,"learning");assert.equal(first[3].stage,"review");assert(Math.abs(FSRS.memory(2.3065,2.3065)-.9)<1e-9);');
 A('const graduate=FSRS.choices(first[2],t+600000,.9)[2];assert.equal(graduate.stage,"review");assert(graduate.interval>=2);const later=FSRS.choices(graduate,graduate.due,.90);assert(later[1].interval<later[2].interval);assert(later[2].interval<later[3].interval);assert.equal(later[0].stage,"relearning");assert.equal(later[0].lapses,1);assert.equal(later[0].delay,600000);assert(FSRS.interval(65,.95)<FSRS.interval(65,.9));');
 A('let prev=null;for(let i=0;i<2000;i++){const p=FSRS.choices(prev,prev?.due||t,.9)[i%4];assert.ok(Number.isFinite(p.stability)&&p.stability>0&&p.difficulty>=1&&p.difficulty<=10&&p.due>p.lastReview);prev=p;}');
 console.log('OK FSRS-6 learning, retention, relearning, long-run numeric checks');
 await A('createSmart("astronaut")'); await A('createSmart(" ASTRONAUT ")');await A('createSmart("galaxy")');
 A('assert.equal(state.words.length,32);assert.equal(state.custom.length,1);assert.equal(state.custom[0],"Science & Space");assert.equal(state.words[1].meaning,"Phi hành gia");assert.equal(state.words[1].type,"noun");assert.equal(ready(state.words[0]),true);assert(backupSpeech.astronaut.length>1000);assert(Object.keys(backupSpeech).length>=79);assert(localBank.size>100);assert([...Object.keys(backupSpeech)].every(k=>localBank.has(k)));');
 await A('createSmart("unlisted offline term")');
 A('assert.equal(state.words.length,32);assert(state.words.every(ready));assert.equal($("newTerm").value,"unlisted offline term");assert.equal(safeImage("javascript:bad"),"");assert.equal(creditLink("https://invalid.com"),"");');
 console.log('OK auto-created deck, duplicate guard, local fallback, offline rejection, speech coverage');
 const browser=mem(),Z=device(browser),mixed='apple\r\napplle\n\n BANANA  \napple\nclimate   change\ninvalid!';
 await Z('createSmart('+JSON.stringify(mixed)+')');
 Z('assert.equal(state.words.length,33);assert(state.words.every(ready));assert.equal(lastBatch.length,6);assert.equal(lastBatch[4].line,6);assert(lastBatch[3].duplicate);assert.equal(lastBatch[1].suggestion,"apple");assert.equal(lastBatch[5].issue,"format");');
 assert.equal(Z('$("newTerm").value'),'applle\ninvalid!');
 Z('assert.equal(wordSet.size>110000,true);assert(inDictionary("organise")&&inDictionary("organize"));assert(!inDictionary("recieve"));assert.equal(suggestWord("recieve"),"receive");');
 const reloaded=device(browser);
 reloaded('assert.equal(state.words.length,33);assert(state.words.every(ready));assert(!state.words.some(w=>w.word==="applle"));assert(state.words.some(w=>w.word==="climate change"));');
 Z('correction(lastBatch[1]);');assert.equal(Z('$("newTerm").value'),'apple\ninvalid!');
 const before=Z('localStorage.getItem(KEY)');
 await Z('createSmart("apple\\ninvalid!\\napplle")');
 assert.equal(Z('localStorage.getItem(KEY)'),before);
 Z('navigator.onLine=true;options.images=false;fetch=async(url)=>url.includes("mymemory")?Response.json({responseStatus:200,responseData:{translatedText:"dịch giả"}}):new Response("",{status:404})');
 await Z('createSmart("impoorrtannt\\nneww termm")');
 assert.equal(Z('localStorage.getItem(KEY)'),before);assert.equal(await Z('spelling("applle")'),'missing');
 Z('assert.equal(lastBatch[0].issue,"missing");assert.equal(lastBatch[1].issue,"missing");assert(!lastBatch[0].id);');
 Z('fetch=async()=>Response.json([{word:"applle",meanings:[{definitions:[{definition:"Misspelling of apple"}]}]}]);');
 assert.equal(await Z('spelling("applle")'),'missing');
 Z('fetch=async()=>{throw Error("offline");}');
 assert.equal(await Z('spelling("xzyzwwzz")'),'unavailable');assert.equal(await Z('spelling("water")'),'');
 Z('assert.equal(pictureQuery("resilient"),"seedling cracked asphalt");assert.equal(pictureQuery("constructor"),"constructor");assert(!validPhoto(corePictures.apple));assert.equal(imagePath(corePictures.apple),"./photos/apple.jpg");assert.equal(imagePath({file:"../../untrusted",url:"javascript:bad"}),"");');
 Z('assert(badLabel.test("Label with caption"));assert(badLabel.test("Street sign"));assert(!badLabel.test("Cat in the garden"));assert(relevance("sleeping cat","sleeping cat","")>relevance("sleeping cat","sleeping dog",""));');
 Z('assert.equal(photoRecords({query:{pages:[{title:"File:Cat logo.jpg",imageinfo:[{thumburl:corePictures.cat.url,descriptionurl:corePictures.cat.page,mime:"image/jpeg",extmetadata:{LicenseShortName:{value:"Public domain"}}}]}]}},"cat").length,0)');
 Z('options.images=true;');assert.equal(await Z('inspectPhoto(corePictures.apple)'),true);
 assert.equal(await Z('checkPixels({})'),false);
 console.log('OK mixed lines, duplicates, correction, no invalid drafts after reload, offline, dictionary errors, photo filters');
 const R=device();
 R('assert.equal(photoSense("train","noun","tàu hỏa"),"passenger train railway");assert.equal(photoSense("train","verb","huấn luyện"),"athlete workout");assert.equal(photoSense("bank","noun","bờ sông"),"river bank");assert.equal(photoSense("bank","noun","ngân hàng"),"bank vault");');
 R('const sampleSense=fromWiktionary({entries:[{language:{code:"en"},partOfSpeech:"noun",senses:[{definition:"A long-necked mammal",translations:[{language:{code:"vi"},word:"hươu cao cổ"}]},{definition:"Rhyming slang for a laugh",examples:["Are you having a giraffe?"],synonyms:["bubble bath"]}]}]},"giraffe");assert.equal(sampleSense.meaning,"hươu cao cổ");assert.equal(sampleSense.synonyms,"");assert.equal(sampleSense.example,"");');
 R('navigator.onLine=true;options.images=false;let count=0,running=0,peak=0;const normalLookup=smartLookup;smartLookup=async term=>{count++;running++;peak=Math.max(peak,running);await Promise.resolve();running--;return normalLookup(term);};');
 const list=R('[...localBank.keys()].filter(k=>!state.words.some(w=>headword(w.word)===k)).slice(0,50).join("\\n")');
 await R('createSmart('+JSON.stringify(list)+')');
 R('assert.equal(count,50);assert.equal(peak,4);assert.equal(state.words.length,80);assert.equal(state.custom.length,new Set(state.custom).size);assert(state.words.every(ready));assert.equal(lastBatch.filter(j=>j.saved).length,50);');
 console.log('OK polysemous photo cues, single-sense examples, batch of 50 words, max 4 parallel lookups');
 const B=device();
 for(const run of [A,B])run('auth={id:"user-a",origin:PROJECT.url,token:"test",expires:Date.now()+9999999};navigator.onLine=true;options.remote=false;options.images=false;');
 await A('syncCloud(true)');await B('syncCloud(true)');
 assert.equal(writes,1);assert.equal(B('state.words.length'),32);
 await A('createSmart("apple")');await B('createSmart("inflation")');await A('syncCloud(true)');
 forceRace=true;await B('syncCloud(true)');await A('syncCloud(true)');
 for(const run of [A,B])run('assert.equal(state.words.length,34);assert(state.words.some(w=>w.meaning==="Update during sync"));assert(state.words.some(w=>w.word==="inflation"));assert(state.words.some(w=>w.word==="apple"));');
 A('const removed=state.words.find(w=>w.word==="apple");persist({...state,removed:{...state.removed,[removed.id]:Date.now()+2},words:state.words.filter(w=>w.id!==removed.id)});');
 B('const reviewed=state.words.find(w=>w.word==="galaxy");persist(quizTest(reviewed,new Date(2026,11,29,10).getTime()).next);');
 await A('syncCloud()');await B('syncCloud()');await A('syncCloud()');
 for(const run of [A,B])run('assert.equal(state.words.length,33);assert(!state.words.some(w=>w.word==="apple"));assert(learned(state.words.find(w=>w.word==="galaxy")));');
 console.log('OK two simulated clients, stale write retry, delete and review merge');
 A('persist({...state,plan:Journey.updatePlan(state.plan,"2027-06-01",1000),studyDays:["2026-12-29"]})');
 B('persist({...state,plan:Journey.updatePlan(state.plan,"",2000),studyDays:["2026-12-30"]})');
 await A('syncCloud()');await B('syncCloud()');await A('syncCloud()');
 for(const run of [A,B]) run('assert.equal(state.plan.exam,"2027-06-01");assert.equal(state.plan.target,2000);assert.equal(state.studyDays.join(),"2026-12-29,2026-12-30");');
 const syncedWrites=writes;
 await B('syncCloud(true)');await A('syncCloud(true)');
 assert.equal(writes,syncedWrites);
 A('persist({...state,plan:Journey.updatePlan(state.plan,"",state.plan.target)})');
 await A('syncCloud()');await B('syncCloud()');
 B('assert.equal(state.plan.exam,"");assert.equal(state.plan.target,2000);');
 console.log('OK simultaneous exam and word goal edits, day union, idempotent sync and date removal');
 A('const syncWord=state.words.find(w=>w.word==="galaxy");assert.equal(state.progress[syncWord.id].level,1);const dueAt=state.progress[syncWord.id].due;persist(quizTest(syncWord,dueAt).next);');
 B('persist({...state,reviewMode:{method:"fsrs",edited:Date.now()}})');
 await A('syncCloud()');await B('syncCloud()');await A('syncCloud()');
 for(const run of [A,B])run('assert.equal(MemoryLevels.method(state),"fsrs");const finalId=state.words.find(w=>w.word==="galaxy").id;const finalCard=state.progress[finalId];assert.equal(state.examLog[finalId].attempt,2);assert.equal(state.examLog[finalId].score,5);assert.equal(finalCard.level,2);assert.equal(finalCard.due,MemoryLevels.dueAt(finalCard.lastReview,2));');
 console.log('OK level, exact review date and schedule setting merge across two simulated devices');
 A(`
   const speedCard={...Exercises.entry(syncWord,state),revealed:true};
   const speedTime=state.progress[finalId].lastReview+1000;
   const expected=FSRS.choices(finalCard,speedTime,options.retention/100)[3];
   assert.equal(persist(FastReview.grade(speedCard,state,2,speedTime).next),'');
   assert.equal(state.progress[finalId].due,expected.due);
 `);
 await A('syncCloud()');await B('syncCloud()');
 B('assert.equal(state.progress[finalId].level,4);assert.equal(state.examLog[finalId].attempt,2);');
 assert.equal(A('state.progress[finalId].due'),B('state.progress[finalId].due'));
 B('persist(FastReview.grade(Exercises.entry(state.words.find(w=>w.id===finalId),state),state,"GALAXY",state.progress[finalId].lastReview+2000).next);');
 await B('syncCloud()');await A('syncCloud()');
 A('assert.equal(state.progress[finalId].level,5);assert.equal(state.examLog[finalId].score,5);');
 console.log('OK two-way quick review sync, FSRS and existing five-part scores');
 await edgeTest();
 await reviewTest();
}

async function edgeTest(){
 let handler,modelCalls=0;
 const env={SUPABASE_URL:'https://test.invalid',SUPABASE_ANON_KEY:'public-test'};
 const fetch=async(url,opts)=>{
   if(url.includes('/auth/v1/user'))return Response.json({id:'auth-id'});
   if(url.includes('api.openai.com')){modelCalls++;const body=JSON.parse(opts.body);assert.equal(body.store,false);assert.equal(body.text.format.strict,true);
     return Response.json({status:'completed',output:[{content:[{type:'output_text',text:JSON.stringify({valid:true,type:'noun',meaning:'Tàu hỏa',ipa:'/treɪn/',synonyms:['railway train'],topic:'Travel & Transport',picture:'train',example:'Hundreds of commuters take this train to work every weekday morning.'})}]}]});}
   if(url.includes('freedictionaryapi.com'))return Response.json({word:'train',entries:[{language:{code:'en'},partOfSpeech:'noun',senses:[{translations:[{language:{code:'vi'},word:'tàu hỏa'}],definition:'A passenger train',examples:[],synonyms:['railway train']}]}]});
   if(url.includes('tatoeba.org'))return Response.json({data:[{id:50,lang:'eng',text:'The train is leaving now.',license:'CC0 1.0'}]});
   if(url.includes('api.dictionaryapi.dev'))return Response.json([{word:'train',phonetic:'/treɪn/',meanings:[{partOfSpeech:'noun',definitions:[{definition:'passenger train'}]}]}]);
   if(url.includes('mymemory'))return Response.json({responseStatus:200,responseData:{translatedText:'Đào tạo'}});
   if(url.includes('commons.wikimedia'))return Response.json({query:{pages:[{title:'File:Train.jpg',imageinfo:[{thumburl:'https://thumb.wikimedia.org/test.jpg',descriptionurl:'https://commons.wikimedia.org/wiki/File:Train.jpg',mime:'image/jpeg',extmetadata:{LicenseShortName:{value:'Public domain'}}}]}]}});
   throw Error('Unknown test endpoint');
 };
 const ctx=vm.createContext({Deno:{env:{get:k=>env[k]},serve:fn=>handler=fn},Supabase:{ai:{Session:class{async run(s){return s.toLowerCase().includes('train')?[1,0]:[0,1];}}}},
  URL,URLSearchParams,AbortController,fetch,Response,console,assert,...mockClock});
 vm.runInContext(edge,ctx);
 const call=async(term,auth=true)=>handler(new Request('https://test.invalid',{method:'POST',headers:auth?{Authorization:'Bearer test'}:{},body:JSON.stringify({word:term,images:true,topics:['Academic words']})}));
 assert.equal((await call('train',false)).status,401);assert.equal((await call('<x>')).status,400);
 const c=await (await call('train')).json();
 assert.equal(c.source,'gte');assert.equal(c.topic,'Travel & Transport');assert.equal(c.meaning,'tàu hỏa');assert.equal(c.ipa,'/treɪn/');assert.equal(c.example,'The train is leaving now.');assert.equal(c.verified,true);assert.equal(c.photo,undefined);
 const results=await (await handler(new Request('https://test.invalid',{method:'POST',headers:{Authorization:'Bearer test'},body:JSON.stringify({word:'train',action:'images',query:'train'})}))).json();
 assert.equal(results.candidates[0].license,'Public domain');
 env.OPENAI_API_KEY='test';env.IELTS_AI_USER_ID='another-id';await call('train');assert.equal(modelCalls,0);
 env.IELTS_AI_USER_ID='auth-id';const a=await (await call('train')).json();
 assert.equal(a.source,'openai');assert.equal(modelCalls,1);assert.equal(a.meaning,'Tàu hỏa');
 const unknown=await (await call('traiinn')).json();
 assert.equal(unknown.verified,false);assert.equal(unknown.invalid,true);assert.equal(modelCalls,1);
 console.log('OK simulated Edge: auth, validation, Vietnamese sense, Tatoeba, photo, AI topic and account restriction');
}
async function reviewTest(){
 let handler,calls=0;
 const env={SUPABASE_URL:'https://test.invalid',SUPABASE_ANON_KEY:'test'};
 const card={word:'train',meaning:'Tàu hỏa',type:'noun',level:1,band:'B1',topic:'a trip abroad',previous:''};
 const answer={word:'train',definition:'A set of vehicles on railway tracks.',sentence:'We waited on the platform for the last ____ home.',distractors:['book','laptop','banana']};
 const fetch=async(url,opts)=>{
   if(url.endsWith('/auth/v1/user'))return Response.json({id:'learner'});
   assert.equal(url,'https://api.openai.com/v1/responses');calls++;
   const body=JSON.parse(opts.body);
   assert.equal(body.store,false);assert.equal(body.text.format.strict,true);
   assert.deepEqual(JSON.parse(body.input),[card]);
   return Response.json({status:'completed',output:[{content:[{type:'output_text',text:JSON.stringify({cards:[answer]})}]}]});
 };
 const ctx=vm.createContext({Deno:{env:{get:k=>env[k]},serve:fn=>handler=fn},AbortSignal,fetch,Response});
 vm.runInContext(fs.readFileSync(path.join(dir,'supabase/functions/ielts-review/index.js'),'utf8'),ctx);
 const call=(cards,auth=true)=>handler(new Request('https://test.invalid',{method:'POST',headers:auth?{Authorization:'Bearer test'}:{},body:JSON.stringify({cards})}));
 assert.equal((await call([card],false)).status,401);
 assert.equal((await call([{...card,band:'A1'}])).status,400);
 assert.equal((await call(Array(5).fill(card))).status,400);
 assert.deepEqual(await (await call([card])).json(),{cards:[]});
 env.OPENAI_API_KEY='test';env.IELTS_AI_USER_ID='different';
 assert.deepEqual(await (await call([card])).json(),{cards:[]});
 assert.equal(calls,0);
 env.IELTS_AI_USER_ID='learner';
 assert.deepEqual(await (await call([{...card,unrelated:'not for provider'}])).json(),{cards:[answer]});
 assert.equal(calls,1);
 console.log('OK simulated review endpoint: auth, input constraints, allowed user only, provider request and response');
}
main().catch(e=>{console.error(e);process.exitCode=1;});
