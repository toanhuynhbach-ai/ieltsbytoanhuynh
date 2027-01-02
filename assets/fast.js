'use strict';

// Each quick-review prompt is tied to the word and level visible when it was drawn.
const FastReview=(()=>{
  const {norm,shuffle}=Exercises;
  const ranges={cards:[1,2,3],write:[4,5,6,7]};
  const clues={4:'Nghĩa Việt, định nghĩa Anh, ảnh và âm thanh.',5:'Nghĩa Việt, định nghĩa Anh và ảnh.',
    6:'Định nghĩa tiếng Anh và ảnh.',7:'Chỉ có định nghĩa tiếng Anh.'};
  let run=null,mode='cards',filter=0,source='all';
  const levelOf=(w,data=state)=>MemoryLevels.of(data.progress[w.id]);
  const active=()=>!!run&&!run.finished;
  const currentId=()=>active()?run.item?.w.id:null;
  const current=item=>active()&&run.owner===KEY&&run.item===item&&view==='fastReview';
  function reset() {
    if(!run)return;
    run.cancel?.abort();run=null;
    stopVoice();
    $('fastRound').replaceChildren();
  }
  function button(text,click,cls,id) {
    const b=el('button',cls,text);b.type='button';b.onclick=click;
    if(id)b.id=id;
    return b;
  }
  function candidates(data,kind,level=0,deck='all') {
    return data.words.filter(w=>{
      const n=levelOf(w,data);
      return ready(w)&&ranges[kind].includes(n)&&(!level||level===n)&&
        (deck==='all'||(deck==='due'?data.progress[w.id].due<=Date.now():deck===w.deck));
    });
  }
  function changes(n) {
    return ranges.cards.includes(n)?[-1,0,1,2,3].filter(d=>n+d>=1&&n+d<=4):[];
  }
  function grade(item,data,response,now) {
    const {w,level:before}=item,old=data.progress[w.id];
    const saved=data.words.find(x=>x.id===w.id);
    if(!old||!saved||saved.word!==w.word||saved.meaning!==w.meaning||before!==MemoryLevels.of(old))
      throw Error('Thẻ đã thay đổi. Hãy mở lại lượt ôn.');
    const flash=ranges.cards.includes(before);
    if(flash&&(!item.revealed||!changes(before).includes(response)))throw Error('Hãy lật thẻ và chọn mức phù hợp.');
    if(!flash&&(!ranges.write.includes(before)||typeof response!=='string'||!norm(response)))
      throw Error('Hãy nhập một từ tiếng Anh.');
    const correct=flash?null:norm(response)===norm(w.word);
    const level=flash?before+response:correct?Math.min(7,before+1):before;
    const next={...data,studyDays:Journey.record(data,{lastReview:now})};
    // Keeping a card or getting a spelling wrong must not move its old deadline.
    if(level!==before||correct) {
      const rating=level<before?0:level>before+1?3:2;
      const plan=FSRS.choices(old,now,options.retention/100)[rating];
      const due=MemoryLevels.method(data)==='fsrs'?plan.due:MemoryLevels.dueAt(now,level);
      next.progress={...data.progress,[w.id]:{...plan,level,due,delay:due-now,interval:(due-now)/DAY}};
    }
    return {next,level,before,correct};
  }
  function refresh() {
    if(view!=='fastReview')return;
    if(run){if(active())photoReady(currentId());return;}
    const select=$('fastSource');
    select.replaceChildren();
    const groups=[['all','Tất cả từ đã học'],['due','Chỉ từ đến hạn']];
    const available=new Set(state.words.filter(w=>ready(w)&&learned(w)).map(w=>w.deck));
    for(const d of decks)if(available.has(d.id))groups.push([d.id,d.name]);
    for(const [id,name] of groups)select.add(new Option(name,id));
    select.value=source=groups.some(([id])=>source===id)?source:'all';
    update();
  }
  function sizeOf(n) {
    const value=$('fastSize').value;
    return value==='all'?n:Math.min(n,Number(value));
  }
  function update() {
    source=$('fastSource').value;
    const counts=Array(8).fill(0);
    for(const type of ['cards','write']) {
      const list=candidates(state,type,0,source);
      for(const w of list)counts[levelOf(w)]++;
      const low=type==='cards';
      $(low?'fastLow':'fastHigh').textContent=(low?'LV1–3':'LV4–7')+' · '+list.length+' từ';
    }
    const levels=$('fastLevels'),group=ranges[mode],sum=group.reduce((s,i)=>s+counts[i],0);
    levels.replaceChildren();
    for(const n of [0,...group]) {
      const count=n?counts[n]:sum;
      const b=button('',()=>{filter=n;update();$('quickLv'+n).focus({preventScroll:true});},
        'fast-level'+(n?' lv-'+n:''),'quickLv'+n);
      b.setAttribute('aria-pressed',String(filter===n));
      if(n)b.append(el('i',''));
      b.append(el('span','',n?'LV'+n:'Tất cả'),el('small','',count+' từ'));
      levels.append(b);
    }
    $('fastHint').textContent=mode==='cards'?'Lật thẻ rồi tự chọn tăng tối đa 3 cấp, giữ nguyên hoặc giảm 1 cấp. Cao nhất LV4.':
      filter?clues[filter]:'Cấp càng cao, gợi ý càng ít. Điền đúng để lên một cấp, tối đa LV7.';
    const size=sizeOf(filter?counts[filter]:sum);
    const hasLearned=state.words.some(w=>ready(w)&&learned(w));
    $('fastInfo').textContent=size?(mode==='cards'?'LV1 là cấp thấp nhất.':'Điền sai giữ nguyên cấp và lịch ôn.'):
      !hasLearned?'Từ mới cần đạt 5/5 ở bài ôn đầy đủ để vào LV1.':'Chưa có từ phù hợp. Hãy chọn cấp hoặc bộ từ khác.';
    $('fastStart').disabled=!size&&hasLearned;
    $('fastButtonText').textContent=size?'Bắt đầu · '+size+' từ':hasLearned?'Bắt đầu':state.words.some(ready)?'Ôn 5 phần':'Thêm từ mới';
  }
  function open() {
    reset();show('fastReview');stopVoice();window.scrollTo(0,0);
    const setup=$('fastSetup');
    setup.hidden=false;$('fastStep').textContent='';
    $('fastRound').hidden=true;$('fastRound').replaceChildren();
    $('fastBack').onclick=home;
    if(!candidates(state,mode).length)mode=candidates(state,'cards').length?'cards':candidates(state,'write').length?'write':'cards';
    filter=0;source='all';setup.elements.mode.value=mode;
    setup.onchange=()=>{
      if(mode!==setup.elements.mode.value){mode=setup.elements.mode.value;filter=0;}
      update();
    };
    setup.onsubmit=e=>{
      e.preventDefault();
      if(!state.words.some(w=>ready(w)&&learned(w))){
        if(state.words.some(ready))begin();
        else {home();$('newTerm').focus();}
        return;
      }
      start();
    };
    refresh();
  }
  function start(again=null) {
    const pool=again||candidates(state,mode,filter,source);
    const cards=shuffle(pool).slice(0,again?pool.length:sizeOf(pool.length)).map(w=>w.id);
    if(!cards.length){open();return;}
    reset();
    run={cards,mode,results:[],owner:KEY};
    $('fastSetup').hidden=true;$('fastRound').hidden=false;
    $('fastBack').onclick=open;
    draw();
  }
  function draw() {
    const r=run;
    stopVoice();r.cancel?.abort();window.scrollTo(0,0);
    const root=$('fastRound'),n=r.cards.length,i=r.results.length;
    root.replaceChildren();
    if(i===n){finish(r,root);return;}
    const w=state.words.find(w=>w.id===r.cards[i]);
    if(!w||!ranges[r.mode].includes(levelOf(w))){open();toast('Bộ từ đã thay đổi. Hãy bắt đầu lượt mới.');return;}
    r.cancel=new AbortController();
    const item=Exercises.entry(w,state);r.item=item;
    const flash=item.level<4;
    $('fastStep').textContent=(i+1)+' / '+n;
    const meter=el('div','fast-meter'),fill=el('span','');
    meter.setAttribute('aria-hidden','true');
    fill.style.width=(100*i/n)+'%';meter.append(fill);root.append(meter);item.fill=fill;
    const pane=el('div',flash?'fast-flash':'pr-panel fast-write'),head=el('div','fast-question-title');
    const title=el('h2','',flash?'Flashcard':'Điền từ tiếng Anh');
    const level=el('span','memory-badge lv-'+item.level,MemoryLevels.label(item.level));
    head.append(title,level);pane.append(head);root.append(pane);
    item.error=el('p','error');item.error.setAttribute('role','alert');
    if(flash)flashcard(item,pane);else writing(item,pane);
    pane.append(item.error);
  }
  function save(item,value,skip=false) {
    if(!current(item)||item.locked)return false;
    let result={level:item.level,before:item.level,correct:false};
    if(!skip){
      try {
        result=grade(item,state,value,Date.now());
        const error=persist(result.next);
        if(error){item.error.textContent=error;return false;}
      }catch(e){item.error.textContent=e.message;return false;}
    }
    item.locked=true;item.error.textContent='';stopVoice();
    const {before,level,correct}=result;
    run.results.push({w:item.w,before,level,correct,skip});
    item.fill.style.width=(100*run.results.length/run.cards.length)+'%';
    summary();return result;
  }
  function flashcard(item,pane) {
    const {w,level}=item;
    const frame=el('div','flash-wrap'),inner=el('span','flash-inner');
    const front=el('span','face front'),back=el('span','face back');
    const term=el('span','front-text'),meaning=el('span','back-text');
    const name=el('strong','word'+(w.word.length>18?' long':''),w.word);
    name.lang='en';term.append(name);
    if(w.ipa)term.append(el('span','ipa',w.ipa));
    front.append(term);
    meaning.append(el('strong','fast-meaning',w.meaning));
    if(item.definition)meaning.append(el('span','fast-def',item.definition));
    if(w.example)meaning.append(el('span','fast-example',w.example));
    back.append(meaning);back.setAttribute('aria-hidden','true');
    const hint=el('span','hint','Chạm để xem nghĩa');
    const rates=el('div','fast-rates');
    const flip=button('',()=>{
      if(item.locked||!current(item))return;
      const on=inner.classList.toggle('flipped');
      front.setAttribute('aria-hidden',String(on));back.setAttribute('aria-hidden',String(!on));
      if(on)item.revealed=true;
      flip.setAttribute('aria-label',on?'Lật về mặt từ':'Lật thẻ xem nghĩa');
      hint.textContent=on?'Chạm để xem lại từ':'Chạm để xem nghĩa';
      for(const b of rates.children)b.disabled=!item.revealed||!changes(level).includes(Number(b.dataset.delta));
      $('fastGuide').textContent='Chọn mức ghi nhớ để lưu và sang thẻ tiếp theo.';
    },'fast-flip','fastFlip');
    flip.setAttribute('aria-label','Lật thẻ xem nghĩa');
    inner.append(front,back);flip.append(inner);
    const controls=el('div','card-tools');
    controls.append(iconButton('sound','Nghe phát âm',()=>pronounce(w.word)));
    frame.append(flip,controls,hint);
    const guide=el('p','pr-note','Lật thẻ để chọn cấp độ mới.');guide.id='fastGuide';
    for(const d of [-1,0,1,2,3]){
      const allowed=changes(level).includes(d);
      const b=button('',()=>{if(save(item,d))draw();},'fast-rate '+(d===0?'hold':d<0?'down':'up'));
      b.disabled=true;b.dataset.delta=String(d);
      const label=d===0?'Giữ':d<0?'−1':'+'+d;
      b.append(el('strong','',label),el('span','',allowed?'LV'+(level+d):'—'));
      b.setAttribute('aria-label',allowed?(d===0?'Giữ nguyên':(d>0?'Tăng ':'Giảm ')+Math.abs(d)+' cấp')+' · LV'+(level+d):'Ngoài phạm vi LV1 đến LV4');
      rates.append(b);
    }
    pane.append(frame,guide,rates);flip.focus({preventScroll:true});
    if(options.auto)pronounce(w.word,true);
  }
  // Mnemonics for the built-in senses while a screened picture is loading or unavailable.
  const symbols={
    significant:'📈',indicate:'👉',consequence:'🎳',enhance:'✨',establish:'🏗️',mitigate:'🛡️',depletion:'🪫',
    biodiversity:'🌿🦋',sustainable:'♻️',conservation:'🛡️🌳',acquire:'🧠',curriculum:'📚',compulsory:'📋',
    assessment:'📝',proficiency:'🏅',innovative:'💡',automation:'🤖',accessible:'♿',efficient:'⚙️⚡',obsolete:'📠',
    prevalence:'👥',substantial:'🐘',preventive:'🛡️',inequality:'⚖️', 'well-being':'🧘',venue:'🏟️',appointment:'🤝🕒',
    accommodation:'🏨',availability:'🪑',registration:'📝',environment:'🌍',education:'🎓',technology:'💻',beautiful:'🌺',
    necessary:'🔑',receive:'📥',restaurant:'🍽️',water:'💧',book:'📖',school:'🏫',climate:'🌦️',bicycle:'🚲',car:'🚗',
    hello:'👋',world:'🌏',accommodate:'🛏️',vocabulary:'📚',persevere:'🧗',success:'🏆',drought:'🏜️',
    rural:'🌾',opportunity:'🚪',benefit:'🎁',happy:'😊',run:'🏃',train:'🚆',giraffe:'🦒',penguin:'🐧',
    resilient:'🌱',resilience:'🌱',sustainability:'♻️',ubiquitous:'🌎📱',perseverance:'🧗',innovation:'💡',
    entrepreneur:'💼',inflation:'💰📈',unemployment:'🔍💼',economy:'🏦',urbanisation:'🏙️',urbanization:'🏙️',
    infrastructure:'🌉',congestion:'🚗🚕',commute:'🚃',destination:'📍',breathtaking:'🏞️',deforestation:'🪵',
    ecosystem:'🐸🌿',pollution:'🏭',renewable:'☀️⚡','climate change':'🌍🌡️','carbon footprint':'👣🏭',
    habitat:'🪺',photosynthesis:'☀️🌱',galaxy:'🌌',astronaut:'🧑‍🚀',volcano:'🌋','artificial intelligence':'🤖',
    algorithm:'⚙️',apple:'🍎',banana:'🍌',agriculture:'🌾',cat:'🐈',dog:'🐕',elephant:'🐘',serendipity:'🍀',
    meticulous:'🔎',ambiguous:'🤔',inevitable:'⌛',alleviate:'🩹',exacerbate:'🔥📈',abundant:'🧺🍇',tackle:'🧩',
    profound:'🌊','cut down on':'✂️📉','look forward to':'🤞',astonishing:'😮',breakthrough:'💡'
  };
  function photoReady(id){
    if(!id||id!==currentId()||!run.item.figure)return;
    const item=run.item,w=state.words.find(t=>t.id===id),box=item.figure;
    const allowed=options.images&&w&&!w.hiddenPhoto;
    box.replaceChildren();box.hidden=!allowed;
    if(!allowed)return;
    const key=norm(w.word),sense=Exercises.localSense(w);
    const fixed=sense&&Object.hasOwn(corePictures,key)&&corePictures[key].file?corePictures[key]:null;
    const photo=validPhoto(w.photo)?w.photo:fixed;
    const mnemonic=sense&&Object.hasOwn(symbols,key)?symbols[key]:'';
    if(mnemonic) {
      const sign=el('span','fast-picture',mnemonic);sign.setAttribute('role','img');sign.setAttribute('aria-label','Hình gợi nhớ');
      box.append(sign);
    }else{
      const looking=canQuery()&&!missedImages.has(w.id);
      box.append(el('small','',looking?'Đang tìm ảnh…':'Chưa có ảnh phù hợp.'));
    }
    if(!photo)return;
    const img=el('img','');img.alt='Hình minh họa';img.referrerPolicy='no-referrer';
    img.onload=()=>{
      if(!current(item)||!options.images||box.hidden)return;
      const credit=photoAnchor(photo);
      // Commons filenames can contain the answer. Never use them as alt text or tooltips.
      credit.removeAttribute('title');
      credit.textContent='Nguồn ảnh';
      credit.setAttribute('aria-label','Nguồn ảnh trên Wikimedia Commons');
      const caption=el('figcaption','');
      caption.append(credit);
      if(photo.creator)caption.append(document.createTextNode(' · '+photo.creator));
      if(photo.license)caption.append(document.createTextNode(' · '+photo.license));
      box.replaceChildren(img,caption);
    };
    img.onerror=()=>{if(current(item)&&!mnemonic)box.replaceChildren(el('small','','Ảnh chưa tải được.'));};
    img.src=imagePath(photo);
  }
  function writing(item,pane) {
    const {w,level}=item;
    const cluesBox=el('div','fast-clues'),copy=el('div','fast-copy');
    if(level<=5)copy.append(el('strong','fast-vi',w.meaning));
    const definition=el('p','fast-def',item.definition||'Đang tìm định nghĩa…');
    definition.lang='en';copy.append(definition);
    if(level===4) {
      const audio=button('',()=>pronounce(w.word),'btn fast-play','fastListen');
      audio.append(icon('sound'),document.createTextNode('Nghe từ'));
      const slow=button('Nghe chậm',()=>pronounce(w.word,false,.65),'quiet','fastSlow');
      const tools=el('div','fast-audio');tools.append(audio,slow);copy.append(tools);
    }
    if(level<=6) {
      item.figure=el('figure','fast-photo');cluesBox.append(item.figure);photoReady(w.id);
      if(!w.hiddenPhoto&&options.images)fetchPicture(w);
    }
    cluesBox.append(copy);
    const f=el('form','pr-type fast-typing'),input=el('input','');
    input.id='fastAnswer';input.lang='en';input.required=true;input.maxLength=120;input.spellcheck=false;
    input.autocomplete='off';input.setAttribute('autocorrect','off');input.setAttribute('autocapitalize','none');
    input.setAttribute('aria-label','Từ tiếng Anh');input.placeholder='Gõ từ hoặc cụm từ tiếng Anh';
    const feedback=el('div','pr-feedback');feedback.hidden=true;feedback.id='fastFeedback';feedback.setAttribute('role','status');
    const foot=el('div','pr-foot');
    const submit=el('button','btn primary','Kiểm tra');submit.type='submit';submit.id='fastCheck';
    const skip=button('Chưa nhớ',()=>check(true),'quiet','fastSkip');
    foot.append(skip,submit);
    f.append(input,feedback,foot);pane.append(cluesBox,f);
    const enable=()=>{
      const missing=!item.definition;
      if(missing) {
        definition.textContent='Thẻ này chưa có định nghĩa tiếng Anh. Bạn có thể bổ sung trong mục Sửa từ.';
        definition.lang='vi';skip.textContent='Bỏ qua thẻ này';
      }else definition.textContent=item.definition;
      input.disabled=submit.disabled=missing;
      if(!missing&&window.innerWidth>820)input.focus({preventScroll:true});
    };
    if(item.definition)enable();
    else input.disabled=submit.disabled=true;
    if(item.needsDefinition){
      const signal=run.cancel.signal;
      const fallback=item.definition;
      (async()=>{
        await Exercises.dictionary(item);
        if(!signal.aborted&&!item.definition)await Exercises.enrich([item],signal);
      })().catch(()=>{}).finally(()=>{
        if(!current(item)||item.locked)return;
        if(!fallback)enable();
        else if(!input.value&&!item.needsDefinition)definition.textContent=item.definition;
      });
    }
    function check(skipped) {
      if(!skipped&&(!norm(input.value)||input.disabled)){input.focus();return;}
      const result=save(item,input.value,skipped);
      if(!result)return;
      const {correct,level:after}=result;
      input.readOnly=true;input.blur();input.classList.add(correct?'correct':'incorrect');
      feedback.hidden=false;feedback.classList.add(correct?'right':'wrong');
      const text=el('div',''),mark=el('span','pr-icon');mark.append(icon(correct?'tick':'x'));
      text.append(el('strong','',correct?'Chính xác!':skipped?'Đã bỏ qua':'Chưa đúng'),
        el('p','',w.word+' · '+(level===after?'Giữ '+MemoryLevels.label(level):'LV'+level+' → '+MemoryLevels.label(after))));
      feedback.append(mark,text);
      const proceed=button(run.results.length===run.cards.length?'Xem kết quả':'Tiếp theo',()=>{
        if(current(item))draw();
      },'btn primary','fastNext');
      proceed.append(icon('next'));foot.replaceChildren(proceed);proceed.focus({preventScroll:true});
      if(proceed.getBoundingClientRect().bottom>window.innerHeight-84)proceed.scrollIntoView({block:'center'});
    }
    f.onsubmit=e=>{e.preventDefault();check(false);};
    if(level===4&&options.auto)pronounce(w.word,true);
  }
  function finish(r,root) {
    r.finished=true;r.item=null;
    $('fastStep').textContent='';
    const cards=r.mode==='cards',rows=r.results,up=rows.filter(x=>x.level>x.before).length;
    const down=rows.filter(x=>x.level<x.before).length,wrong=cards?[]:rows.filter(x=>!x.correct);
    const pane=el('div','pr-panel pr-result');
    const title=el('h2','',cards?'Đã ôn '+rows.length+' thẻ':(rows.length-wrong.length)+' / '+rows.length+' từ chính xác');
    title.tabIndex=-1;
    pane.append(title,el('p','pr-note',up+' từ tăng cấp · '+(rows.length-up-down)+' từ giữ nguyên'+(down?' · '+down+' từ giảm cấp':'')));
    const foot=el('div','pr-actions');
    foot.append(button('Chọn nhóm khác',open,'btn secondary','fastChange'));
    if(wrong.length)foot.append(button('Làm lại từ sai',()=>start(wrong.map(x=>x.w)),'btn primary','fastRetry'));
    else foot.append(button('Trang chủ',home,'btn primary','fastHome'));
    pane.append(foot);
    for(const result of rows){
      const {w,before,level,correct,skip}=result;
      const row=el('div','fast-result-row');
      const label=level===before?'Giữ LV'+before:'LV'+before+' → LV'+level;
      const chip=el('b',correct===false||level<before?'miss':level>before||correct?'pass':'',label);
      const text=el('div','');
      text.append(el('strong','',w.word),el('span','',(skip?'Đã bỏ qua · ':'')+w.meaning));
      row.append(iconButton('sound','Nghe '+w.word,()=>pronounce(w.word)),text,chip);
      pane.append(row);
    }
    root.append(pane);title.focus({preventScroll:true});
  }
  document.addEventListener('keydown',e=>{
    if(!active()||view!=='fastReview'||e.repeat||e.isComposing||e.ctrlKey||e.metaKey||e.altKey||document.querySelector('dialog[open]'))return;
    if(run.mode==='cards'&&e.code==='Space'&&(e.target.id==='fastFlip'||!e.target.closest('button'))){e.preventDefault();$('fastFlip').click();}
  });
  return {open,reset,refresh,active,currentId,photoReady,candidates,changes,grade};
})();
