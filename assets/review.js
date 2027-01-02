'use strict';

const Practice=(()=>{
  const {norm,stages,shuffle}=Exercises;
  const icons=['headphones','book','list','layers','pen'];
  const colors=['jade','violet','blue','amber','rose'];
  const directions=['Nghe và viết lại','Tìm từ tiếng Anh','Chọn nghĩa tiếng Việt','Nối từ với nghĩa','Điền từ vào câu'];
  let run=null,source='',one=null,queue=[],go=null;
  const root=()=>$('workout');
  function button(label,handler,cls='btn secondary',id='') {
    const b=el('button',cls,label);b.type='button';b.onclick=handler;if(id)b.id=id;return b;
  }
  function tag(key,cls='') {const n=el('span','pr-icon '+cls);n.append(icon(key));return n;}
  function viewTop() {
    stopVoice();go=null;
    root().replaceChildren();
    window.scrollTo(0,0);
  }
  function reset() {
    run?.abort.abort();run=null;go=null;queue=[];
  }
  function setScreen() {
    session=null;show('study');
    $('classicStudy').hidden=true;root().hidden=false;
  }
  function head(title,extra='',back=home) {
    const h=el('div','pr-head');
    const exit=button('',back,'pr-back','prExit');exit.append(icon('prev'),document.createTextNode('Quay lại'));
    h.append(exit,el('h1','',title),el('span','pr-count',extra));
    root().append(h);
  }
  function pool() {
    const available=state.words.filter(ready);
    if(one)return available.filter(w=>w.id===one);
    if(source==='all')return available;
    if(source)return available.filter(w=>w.deck===source);
    const due=available.filter(w=>learned(w)&&isDue(w)).sort((a,b)=>state.progress[a.id].due-state.progress[b.id].due);
    return [...due,...available.filter(w=>!learned(w))];
  }
  async function offerLocalAI(pane) {
    if(!options.remote||!window.LanguageModel)return;
    const status=await Exercises.localAI();
    if(!pane.isConnected||!['downloadable','downloading'].includes(status))return;
    const hint=el('p','pr-model');
    const enable=button(status==='downloadable'?'Tải AI về máy':'Xem tiến độ tải AI',async()=>{
      enable.disabled=true;
      enable.textContent='Đang chuẩn bị…';
      try {
        await Exercises.installAI(n=>{enable.textContent='Đang tải AI · '+n+'%';});
        hint.textContent='AI trên máy đã sẵn sàng cho lượt ôn tiếp theo.';
      }catch{
        enable.disabled=false;enable.textContent='Thử tải lại AI';
      }
    },'','prEnableModel');
    hint.append(enable,document.createTextNode(' để tạo câu mới ngay trên thiết bị. Dữ liệu tải về có thể lớn, nên dùng Wi-Fi.'));
    pane.append(hint);
  }
  function open(deck='',single=null) {
    reset();dismiss();setScreen();viewTop();
    source=deck||'';one=single;
    if(!single&&!source&&!pool().length)source='all';
    head('Ôn tập');
    const pane=el('div','pr-panel pr-setup');
    const intro=el('div','pr-intro');
    const title=el('div','');
    title.append(el('h2','','5 thử thách cho mỗi từ'),el('p','','Đúng 5/5 để lên một cấp. Từ trả lời sai giữ nguyên cấp và lịch ôn.'));
    const img=el('img','pr-cat');img.src='./assets/study-cat.webp';img.alt='';
    intro.append(title,img);
    pane.append(intro);
    const modes=el('ol','pr-modes');
    stages.forEach((s,i)=>{
      const row=el('li',colors[i]);
      row.append(tag(icons[i]),el('span','',s));modes.append(row);
    });
    pane.append(modes);
    const controls=el('div','pr-selects');
    const group=el('label','field','Bộ từ ôn tập'),type=el('select','');type.id='prSource';
    type.add(new Option('Đến hạn và từ mới',''));
    type.add(new Option('Tất cả từ vựng','all'));
    for(const d of decks)type.add(new Option(d.name,d.id));
    if(single)type.add(new Option('Chỉ từ đang xem','single'));
    type.value=single?'single':source;
    group.append(type);
    const count=el('label','field','Số từ mỗi lượt'),size=el('select','');size.id='prSize';count.append(size);
    controls.append(group,count);
    const info=el('p','pr-available');
    const footer=el('div','pr-actions');
    const cards=button('Xem flashcard',()=>{const ids=pool().map(w=>w.id);reset();openFlashcards(ids,source,one);},'btn secondary','prFlash');
    const start=button('Bắt đầu',()=>{
      queue=pool().map(w=>w.id);
      if(source&&!one)queue=shuffle(queue);
      nextBatch(Number(size.value));
    },'btn primary','prStart');
    start.prepend(icon('play'));
    footer.append(cards,start);
    const change=()=>{
      one=type.value==='single'?single:null;
      source=one?'':type.value;
      const list=pool(),n=list.length;
      size.replaceChildren();
      for(let i=1;i<=Math.min(n,4);i++)size.add(new Option(i+' từ',String(i)));
      if(!n)size.add(new Option('0 từ','0'));
      size.value=String(Math.min(n,4));
      size.disabled=n<=1;start.disabled=cards.disabled=!n;
      info.textContent=!n?'Chưa có từ phù hợp. Hãy chọn bộ khác hoặc thêm từ mới.':
        n+' từ có thể ôn · '+(source||one?'Có thể luyện lại trước hạn.':'Ưu tiên các từ đã đến hạn.');
    };
    type.onchange=change;change();
    pane.append(controls,info,footer);root().append(pane);offerLocalAI(pane);
    summary();
  }
  function nextBatch(size) {
    const available=queue.map(id=>state.words.find(w=>w.id===id)).filter(w=>w&&ready(w));
    const targets=Exercises.distinct(available,size);
    queue=available.filter(w=>!targets.includes(w)).map(w=>w.id);
    if(!targets.length){open(source);return;}
    startBatch(targets,size);
  }
  function startBatch(targets,size) {
    run?.abort.abort();
    const items=targets.map(w=>({...Exercises.entry(w,state),attempted:false}));
    const abort=new AbortController();
    run={items,size,abort,stage:-1,owner:KEY};
    run.preparing=Exercises.enrich(items,abort.signal).catch(()=>{});
    stage();
  }
  function stage() {
    run.stage++;
    if(run.stage>=5){finish();return;}
    run.index=0;
    run.order=run.stage===0?run.items.slice():shuffle(run.items);
    if(run.stage===4&&!run.order[0].line) {
      const current=run;
      viewTop();
      const pane=addHeader();
      pane.append(el('p','pr-note','Đang chuẩn bị câu hỏi…'));
      Promise.race([run.preparing,new Promise(resolve=>setTimeout(resolve,3500))]).then(()=>{
        if(run===current)draw();
      });
    }else draw();
  }
  function next() {
    if(!run)return;
    if(run.stage===3||++run.index===run.order.length)stage();
    else draw();
  }
  function leave(action) {
    if(!run||run.stage>=5||run.items.every(it=>it.result))return action();
    const modal=$('quitPractice');
    $('keepGoing').onclick=()=>modal.close();
    $('leavePractice').onclick=()=>{modal.close();action();};
    modal.showModal();
  }
  function addHeader() {
    const {stage:s,index,items}=run;
    head('Ôn tập','Phần '+(s+1)+'/5',()=>leave(()=>open(source,one)));
    const progress=el('ol','pr-trail');
    progress.setAttribute('aria-label','Tiến độ làm bài');
    stages.forEach((name,i)=>{
      const item=el('li',i===s?'current':i<s?'done':'');
      if(i===s)item.setAttribute('aria-current','step');
      item.append(tag(i<s?'tick':icons[i]),el('span','',name));
      progress.append(item);
    });
    root().append(progress);
    const pane=el('div','pr-panel pr-question');pane.id='prQuestion';
    const header=el('div','pr-question-head');
    const h=el('h2','',directions[s]);
    header.append(h,el('span','pr-count',s===3?items.length+' từ':'Từ '+(index+1)+'/'+items.length));
    pane.append(header);
    root().append(pane);
    return pane;
  }
  function draw() {
    if(!run||run.owner!==KEY)return;
    viewTop();
    const pane=addHeader(),s=run.stage,item=run.order[run.index],w=item.w;
    const body=el('div','pr-body');pane.append(body);
    const feedback=el('div','pr-feedback');feedback.id='prFeedback';feedback.hidden=true;feedback.setAttribute('role','status');
    const foot=el('div','pr-foot');
    pane.append(feedback,foot);
    const last=run.index===run.items.length-1;
    function onward() {
      const label=s===4&&last?'Xem kết quả':last||s===3?'Sang phần tiếp':'Tiếp theo';
      const b=button(label,next,'btn primary','prNext');b.append(icon('next'));go=b;foot.replaceChildren(b);
      b.focus({preventScroll:true});
      if(b.getBoundingClientRect().bottom>window.innerHeight-85)b.scrollIntoView({block:'center'});
    }
    if(s===3){matching(body,foot,feedback,onward);return;}
    let locked=false;
    const answer=s===2?w.meaning:w.word;
    const check=(value,skip=false)=>{
      if(locked||!run||run.owner!==KEY)return;
      const correct=!skip&&norm(value)===norm(answer);
      locked=true;stopVoice();
      item.marks[s]=correct;
      if(!skip)item.attempted=true;
      const input=$('prAnswer');
      if(input){input.readOnly=true;input.classList.add(correct?'correct':'incorrect');input.blur();}
      body.querySelectorAll('.pr-choice').forEach(b=>{
        b.disabled=true;
        if(b.dataset.value===answer)b.classList.add('correct');
        else if(value===b.dataset.value)b.classList.add('incorrect');
      });
      feedback.hidden=false;feedback.className='pr-feedback '+(correct?'right':'wrong');
      const content=el('div','');
      content.append(el('strong','',correct?'Chính xác!':skip?'Đã bỏ qua':'Chưa đúng'),el('p','',w.word+' · '+w.meaning));
      if(s===4)content.append(el('p','pr-sentence-answer',item.line.replace('~',w.word)));
      feedback.replaceChildren(tag(correct?'tick':'x'),content);
      if(s===4) {
        const save=()=>{
          if(item.result)return;
          const result=Exercises.grade(item,state,Date.now());
          const streakGrew=result.next.studyDays.length>state.studyDays.length;
          const error=persist(result.next);
          if(error) {
            feedback.replaceChildren(el('p','',error));
            foot.replaceChildren(button('Lưu lại',save,'btn primary'));return;
          }
          item.result={before:result.before,level:result.level,score:result.score,pass:result.pass};
          const celebrate=text=>content.append(el('p','pr-milestone',text));
          if(result.pass&&result.before===0&&state.words.filter(learned).length===state.plan.target)
            celebrate('Bạn đã đạt mục tiêu '+state.plan.target.toLocaleString('vi-VN')+' từ!');
          else if(result.before===6&&result.level===7)celebrate('“'+w.word+'” đã lên Master!');
          else if(streakGrew){
            const count=Journey.streak(new Set(state.studyDays),Journey.dayKey());
            celebrate(count===1?'Đã học hôm nay! Hẹn bạn ngày mai.':'Bạn đã học '+count+' ngày liên tiếp!');
          }
          summary();onward();
        };
        save();
      } else onward();
    };
    const skip=button('Bỏ qua',()=>check('',true),'quiet','prSkip');
    skip.title='Tính là sai ở phần này';
    if(s<=1){
      if(s===0){
        const player=el('div','pr-player');
        const sound=button('',()=>pronounce(w.word),'pr-listen','prListen');
        sound.setAttribute('aria-label','Nghe lại');sound.append(icon('sound'));
        for(const dir of [0,1]){
          const wave=el('div','pr-wave');wave.setAttribute('aria-hidden','true');
          for(const h of [9,18,27,13,33,48,27,16,40,58,24,36]){const bar=el('i','');bar.style.height=h+'px';wave.append(bar);}
          if(!dir)player.append(wave,sound);else player.append(wave);
        }
        const slow=button('Nghe chậm',()=>pronounce(w.word,false,.65),'pr-slow','prSlow');slow.prepend(icon('sound'));
        body.append(player,slow);
      } else {
        item.clueLocked=true;
        const clue=el('div','pr-clue');
        clue.append(el('strong','',w.meaning));
        const def=el('p','',item.definition||'Chưa có định nghĩa tiếng Anh cho thẻ này. Bạn có thể bổ sung trong mục Sửa từ.');
        def.lang=item.definition?'en':'vi';clue.append(def);body.append(clue);
      }
      const f=el('form','pr-type');
      const input=el('input','');input.id='prAnswer';input.lang='en';input.placeholder='Nhập từ hoặc cụm từ tiếng Anh';
      input.required=true;input.maxLength=120;input.autocomplete='off';input.spellcheck=false;
      input.setAttribute('autocorrect','off');input.setAttribute('autocapitalize','none');input.setAttribute('aria-label','Đáp án tiếng Anh');
      f.append(input);body.append(f);
      const submit=button('Kiểm tra',()=>f.requestSubmit(),'btn primary','prCheck');
      f.onsubmit=e=>{e.preventDefault();if(norm(input.value))check(input.value);else input.focus();};
      foot.append(skip,submit);
      if(window.innerWidth>820)input.focus({preventScroll:true});
      if(s===0&&options.auto)pronounce(w.word,true);
    }else{
      if(s===2) {
        const term=el('div','pr-term');
        const listen=iconButton('sound','Phát âm',()=>pronounce(w.word));
        const title=el('strong','',w.word);title.lang='en';
        term.append(title,listen);body.append(term);
      } else {
        item.gapLocked=true;
        if(!item.line)Exercises.fallback(item);
        const prompt=el('div','pr-gap');
        const [a,b]=item.line.split('~'),sentence=el('p','');
        sentence.lang='en';
        sentence.append(document.createTextNode(a),el('span','pr-blank','____'),document.createTextNode(b));
        const meta=el('div','pr-meta');
        meta.append(el('b','',item.band),el('span','',item.source));
        prompt.append(meta,sentence);body.append(prompt);
      }
      const choices=Exercises.alternatives(w,state.words,s===2?'meaning':'word',item);
      const group=el('div','pr-choices');
      choices.forEach((value,i)=>{
        const b=button('',()=>check(value),'pr-choice');b.dataset.value=value;
        b.append(el('b','',String.fromCharCode(65+i)),el('span','',value));
        group.append(b);
      });
      body.append(group);foot.append(skip);
    }
  }

  function matching(body,foot,feedback,onward) {
    const active=run.items;
    let rows=shuffle(active);
    if(rows.length===1){
      const extra=Exercises.distinct([rows[0].w,...shuffle([...localBank.values()])],4).slice(1);
      rows=shuffle([...rows,...extra.map(w=>({w,marks:[]}))]);
    }
    const rights=shuffle(rows);
    if(rights.every((it,i)=>it===rows[i]))rights.push(rights.shift());
    const board=el('div','pr-board'),left=el('div','pr-stack'),right=el('div','pr-stack');
    const note=el('p','pr-note',active.length===1?'Nối từng cặp. Ba từ bổ sung chỉ dùng để luyện tập.':'Chọn một từ và nghĩa tương ứng. Mỗi cặp tính theo lần nối đầu tiên.');
    const pairs=new Map();
    let first=null,done=0;
    function choose(item,side,b) {
      if(b.disabled)return;
      if(first?.side===side||!first){
        if(first){first.b.classList.remove('chosen');first.b.setAttribute('aria-pressed','false');}
        if(first?.b===b){first=null;return;}
        first={item,side,b};b.classList.add('chosen');b.setAttribute('aria-pressed','true');return;
      }
      const target=side==='en'?item:first.item,ok=item===first.item;
      first.b.classList.remove('chosen');first.b.setAttribute('aria-pressed','false');first=null;
      target.marks[3]=ok;target.attempted=true;done++;
      for(const node of pairs.get(target)) {
        node.disabled=true;node.classList.add(ok?'correct':'incorrect');
        node.prepend(el('b','',String(done)));
      }
      feedback.hidden=false;feedback.className='pr-feedback '+(ok?'right':'wrong');
      feedback.replaceChildren(tag(ok?'tick':'x'),el('p','',(ok?'Đúng! ':'Cặp đúng là ')+target.w.word+' · '+target.w.meaning));
      if(done===rows.length)onward();
    }
    for(const [side,group,list] of [['en',left,rows],['vi',right,rights]]){
      for(const it of list) {
        const b=button('',()=>choose(it,side,b),'pr-pair');
        b.append(el('span','',side==='en'?it.w.word:it.w.meaning));b.lang=side;
        b.setAttribute('aria-pressed','false');
        group.append(b);if(!pairs.has(it))pairs.set(it,[]);pairs.get(it).push(b);
      }
    }
    board.append(left,right);body.append(note,board);
    foot.append(button('Bỏ qua các cặp còn lại',()=>{
      for(const it of active)if(it.marks[3]===null)it.marks[3]=false;
      for(const b of board.querySelectorAll('button'))b.disabled=true;
      onward();
    },'quiet'));
  }
  function finish() {
    run.abort.abort();viewTop();head('Kết quả');
    const {items,size}=run,failed=items.filter(it=>!it.result.pass);
    const pane=el('div','pr-panel pr-result');
    const perfect=items.length-failed.length;
    pane.append(tag('check','jade'),el('h2','',perfect===items.length?'Hoàn thành xuất sắc!':perfect?'Tiếp tục phát huy!':'Thử lại những phần còn khó nhé!'),
      el('p','pr-note',perfect+'/'+items.length+' từ đúng cả 5 phần · '+failed.length+' từ cần luyện lại'));
    const list=el('div','pr-results');
    for(const it of items) {
      const r=it.result;
      const row=el('div','pr-result-item');
      const summary=el('div','pr-result-line');
      const spoken=iconButton('sound','Nghe '+it.w.word,()=>pronounce(it.w.word));
      const label=n=>n?MemoryLevels.label(n):'Mới';
      summary.append(spoken,el('strong','',it.w.word),el('b',r.pass?'pass':'miss',r.score+'/5'));
      const change=r.level!==r.before?label(r.before)+' → '+label(r.level):r.level?'Giữ '+label(r.level):'Chưa đạt LV1';
      const detail=el('p','',change);
      if(r.pass) {
        const due=new Date(state.progress[it.w.id].due);
        detail.append(document.createTextNode(' · Ôn lúc '+due.toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'})+' ngày '+due.toLocaleDateString('vi-VN',{day:'2-digit',month:'2-digit'})));
      }else detail.append(document.createTextNode(' · Luyện lại phần '+stages.filter((_,i)=>!it.marks[i]).join(', ').toLowerCase()));
      row.append(summary,detail);list.append(row);
    }
    pane.append(list);
    const footer=el('div','pr-actions');
    footer.append(button('Trang chủ',home));
    if(failed.length)footer.append(button('Làm lại từ sai',()=>startBatch(failed.map(it=>it.w),size),'btn secondary','prRetry'));
    if(queue.length)footer.append(button('Nhóm tiếp theo',()=>nextBatch(size),'btn primary','prMore'));
    else footer.append(button('Lượt mới',()=>open(source,one),'btn primary','prNew'));
    pane.append(footer);root().append(pane);
  }
  document.addEventListener('keydown',e=>{
    if(view!=='study'||!run||run.stage>4||e.repeat||e.isComposing||e.ctrlKey||e.altKey||e.metaKey||document.querySelector('dialog[open]'))return;
    if(e.key==='Enter'&&go&&e.target.tagName!=='BUTTON'){e.preventDefault();go.click();return;}
    if(e.target.closest('input,textarea,select'))return;
    if(!go&&['1','2','3','4'].includes(e.key))root().querySelectorAll('.pr-choice')[Number(e.key)-1]?.click();
    if(!go&&run.stage===0&&e.key===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();$('prListen').click();}
  });
  return {open,reset,leave,active:()=>run&&run.stage<5};
})();
