'use strict';

// A day is the local calendar date when a rating was saved. Carry its date
// across devices as data, independent of the zone later used to display it.
const Journey = (() => {
  const pad = n => String(n).padStart(2,'0');
  const dayKey = (date=new Date()) => [date.getFullYear(),pad(date.getMonth()+1),pad(date.getDate())].join('-');
  const number = n => n.toLocaleString('vi-VN');
  const displayDate = key => key.split('-').reverse().join('/');
  const weekdays = ['T2','T3','T4','T5','T6','T7','CN'];
  // UTC is only used for arithmetic on civil dates (including DST boundaries).
  const index = key => Date.parse(key+'T00:00:00Z') / 86400000;
  const keyOf = n => new Date(n*86400000).toISOString().slice(0,10);
  const validDate = s => typeof s==='string' && /^[1-9]\d{3}-\d\d-\d\d$/.test(s)
    && Number.isInteger(index(s)) && keyOf(index(s))===s;
  const validGoal = n => Number.isInteger(n) && n>=1 && n<=999999;
  const daysLeft = (exam,today) => exam ? index(exam)-index(today) : null;
  const monday = n => n - ((n+3)%7+7)%7;

  function history(data) {
    if(Array.isArray(data.studyDays)) return data.studyDays.filter(validDate);
    // v4.1 kept one actual lastReview per word. A scheduled due date is not a review.
    return Object.values(data.progress||{}).flatMap(p=>{
      if(!Number.isFinite(p.lastReview)||p.lastReview<=0||p.lastReview>Date.now()) return [];
      return [dayKey(new Date(p.lastReview))];
    });
  }
  function merge(...sources) {
    const studyDays=[...new Set(sources.flatMap(history))].sort();
    const plan={exam:'',target:1000,examEdited:0,targetEdited:0};
    // Independent timestamps preserve a goal and a date edited on different devices.
    for(const {plan:p} of sources) {
      if(!p) continue;
      for(const field of ['exam','target']) {
        const edited=field+'Edited';
        if(!Number.isSafeInteger(p[edited])||p[edited]<0) continue;
        if(field==='exam' ? p.exam!==''&&!validDate(p.exam) : !validGoal(p.target)) continue;
        if(p[edited]>plan[edited] || (p[edited]===plan[edited] && p[field]>plan[field])) {
          plan[field]=p[field];
          plan[edited]=p[edited];
        }
      }
    }
    return {studyDays,plan};
  }
  function prepare(data) {
    return {...data,...merge(data)};
  }
  function updatePlan(plan,exam,target,now=Date.now()) {
    const next={...plan,exam,target};
    if(exam!==plan.exam) next.examEdited=Math.max(plan.examEdited+1,now);
    if(target!==plan.target) next.targetEdited=Math.max(plan.targetEdited+1,now);
    return next;
  }
  function record(data,rating) {
    const day=dayKey(new Date(rating.lastReview));
    return data.studyDays.includes(day) ? data.studyDays : [...data.studyDays,day].sort();
  }
  function streak(days,today) {
    let n=index(today), count=0;
    if(!days.has(today)) n--;
    while(days.has(keyOf(n--))) count++;
    return count;
  }
  function progress(studied,target,left) {
    const remaining=Math.max(0,target-studied);
    const raw=Math.min(100,studied*100/target);
    const pct=raw>0 && raw<.1 ? '<0,1%' : number(remaining ? Math.min(99.9,Math.round(raw*10)/10) : 100)+'%';
    const pace=!remaining ? 'Đã đạt mục tiêu!' :
      left>0 ? 'Học '+number(Math.ceil(remaining/left))+' từ mới/ngày' :
      left===0 ? 'Chúc bạn thi tốt!' :
      left===null ? 'Còn '+number(remaining)+' từ nữa' : 'Đã qua ngày thi';
    return {raw,pct,pace};
  }
  function countdown(left) {
    if(left===null) return 'Chọn ngày thi IELTS';
    if(left<0) return 'Đã qua ngày thi';
    if(left===0) return 'Hôm nay thi IELTS!';
    return 'Còn '+number(left)+' ngày';
  }
  function monthKey(key,delta) {
    const [year,month]=key.split('-').map(Number);
    return new Date(Date.UTC(year,month-1+delta,1)).toISOString().slice(0,7);
  }
  function monthGrid(month) {
    const first=index(month+'-01');
    const last=new Date(Date.UTC(+month.slice(0,4),+month.slice(5),0)).getUTCDate();
    return {offset:first-monday(first),days:Array.from({length:last},(_,i)=>keyOf(first+i))};
  }

  function mount() {
    const modal=$('planEditor'), date=$('examInput'), goal=$('goalInput');
    const toggle=$('gardenToggle'), calendar=$('calendarDays');
    let month='', lastPaint='', owner='', lastToday='';
    const setText=(id,s)=>{$(id).textContent=s;};

    function drawWeek(today,days) {
      const start=monday(index(today)), row=$('streakWeek');
      row.replaceChildren();
      weekdays.forEach((weekday,i)=>{
        const date=keyOf(start+i), done=days.has(date);
        const item=el('span',(date===today?'today ':'')+(done?'done':''));
        const label=displayDate(date)+(done?' · Đã học':date>today?'':' · Chưa học');
        item.title=label;
        item.setAttribute('aria-label',label);
        const mark=el('span','mark');
        if(done) mark.append(icon('tick'));
        item.append(el('span','',weekday),mark);
        row.append(item);
      });
    }
    function drawCalendar(today,days,exam) {
      const {offset,days:dates}=monthGrid(month);
      const [year,m]=month.split('-');
      setText('calendarMonth','Tháng '+Number(m)+', '+year);
      $('prevMonth').disabled=month==='1000-01';
      $('nextMonth').disabled=month==='9999-12';
      const focusDate=document.activeElement?.dataset?.day;
      calendar.replaceChildren();
      for(const [i,key] of dates.entries()) {
        const pickable=key>=today, isToday=key===today, isExam=key===exam, studied=days.has(key);
        const cls='cal-day'+(isToday?' today':'')+(isExam?' exam':'')+(studied?' studied':'');
        const cell=el(pickable?'button':'span',cls,String(i+1));
        cell.dataset.day=key;
        if(!i) cell.style.gridColumnStart=String(offset+1);
        if(isToday) cell.setAttribute('aria-current','date');
        const label=[displayDate(key),isToday&&'Hôm nay',studied&&'Đã học',isExam&&'Ngày thi IELTS'].filter(Boolean).join(' · ');
        if(pickable) {
          cell.type='button';
          cell.onclick=()=>edit('exam',key);
          cell.tabIndex=(key===(month===today.slice(0,7)?today:dates[0])) ? 0 : -1;
          cell.onkeydown=e=>{
            const delta={ArrowRight:1,ArrowLeft:-1,ArrowDown:7,ArrowUp:-7}[e.key];
            if(!delta||e.ctrlKey||e.altKey||e.metaKey) return;
            e.preventDefault();
            const dest=calendar.children[i+delta];
            if(dest?.tagName==='BUTTON') {
              cell.tabIndex=-1; dest.tabIndex=0; dest.focus();
            }
          };
        }
        cell.title=(pickable?'Chọn ngày thi · ':'')+label;
        cell.setAttribute('aria-label',cell.title);
        calendar.append(cell);
        if(focusDate===key) cell.focus({preventScroll:true});
      }
    }
    function render(studied) {
      const today=dayKey();
      if(owner!==KEY) {
        owner=KEY; month=''; lastPaint='';
        toggle.setAttribute('aria-expanded','false');
      }
      if(!month||month===lastToday.slice(0,7)) month=today.slice(0,7);
      lastToday=today;
      const {exam,target}=state.plan;
      const stamp=[month,today,studied,exam,target,...state.studyDays].join('/');
      if(stamp===lastPaint) return;
      lastPaint=stamp;
      const days=new Set(state.studyDays), count=streak(days,today);
      const left=daysLeft(exam,today), {raw,pct,pace}=progress(studied,target,left);
      const done=days.has(today);
      setText('streakDays',number(count));
      setText('streakTip',done ? (count===1?'Khởi đầu thật tốt!':count%7===0?'Tròn '+number(count/7)+' tuần rồi!':'Hôm nay đã học!') :
        count?'Ôn 1 thẻ để giữ chuỗi!':'Ôn 1 thẻ để bắt đầu!');
      setText('miniStreak',number(count)+' ngày');
      setText('miniExam',!exam?'Chọn ngày':left===0?'Hôm nay':left<0?'Đã qua':countdown(left));
      setText('miniGoal',pct);
      setText('goalStudied',number(studied));
      setText('goalWords',number(target));
      setText('goalPct',pct);
      setText('goalPace',pace);
      $('goalArc').setAttribute('stroke-dashoffset',100-raw);
      $('goalRing').setAttribute('aria-valuenow',raw);
      $('goalRing').setAttribute('aria-valuetext',number(studied)+' trên '+number(target)+' từ, '+pct);
      $('goalRing').classList.toggle('reached',raw===100);
      setText('examCountdown',countdown(left));
      setText('examCaption',exam?'Thi IELTS · '+displayDate(exam):'Bật đếm ngược đến kỳ thi');
      $('editExam').setAttribute('aria-label',exam?'Sửa ngày thi IELTS '+displayDate(exam)+'. '+countdown(left):'Chọn ngày thi IELTS');
      drawWeek(today,days);
      drawCalendar(today,days,exam);
    }
    const rerender=()=>render(state.words.filter(learned).length);
    $('prevMonth').onclick=()=>{month=monthKey(month,-1); rerender();};
    $('nextMonth').onclick=()=>{month=monthKey(month,1); rerender();};
    $('calendarMonth').onclick=()=>{month='';rerender();};
    toggle.onclick=()=>toggle.setAttribute('aria-expanded',String(toggle.getAttribute('aria-expanded')!=='true'));

    function validate() {
      if(date.validity.badInput || (date.value && !validDate(date.value))) return [date,'Hãy nhập ngày thi hợp lệ.'];
      if(date.value && date.value<dayKey() && date.value!==state.plan.exam) return [date,'Chọn ngày hôm nay hoặc một ngày sắp tới.'];
      if(!validGoal(goal.valueAsNumber)) return [goal,'Nhập số từ nguyên từ 1 đến 999.999.'];
      return null;
    }
    function preview() {
      $('planError').hidden=true;
      for(const field of [date,goal]) field.removeAttribute('aria-invalid');
      $('clearExam').hidden=!date.value;
      // Native date pickers may use US month/day ordering even in a Vietnamese UI.
      const [yyyy,mm,dd]=date.value.split('-');
      setText('examNote',validDate(date.value)
        ? 'Ngày '+Number(dd)+' tháng '+Number(mm)+' năm '+yyyy
        : 'Chưa có lịch thi? Bạn có thể để trống ngày.');
      const valid=!validate();
      $('planPreview').hidden=!valid;
      if(valid) {
        const left=daysLeft(date.value,dayKey());
        const {pct,pace}=progress(state.words.filter(learned).length,goal.valueAsNumber,left);
        setText('planPreview',(date.value?countdown(left):'Đã hoàn thành '+pct)+' · '+pace);
      }
    }
    function edit(field,selected) {
      date.min=dayKey();
      date.value=selected||state.plan.exam;
      goal.value=state.plan.target;
      preview();
      modal.showModal();
      (field==='exam'?date:goal).focus();
      if(field==='target') goal.select();
    }
    $('editGoal').onclick=()=>edit('target');
    $('editExam').onclick=()=>edit('exam');
    $('cancelPlan').onclick=$('closePlan').onclick=()=>modal.close();
    $('clearExam').onclick=()=>{date.value='';preview();date.focus();};
    $('planForm').oninput=preview;
    $('planForm').onsubmit=e=>{
      e.preventDefault();
      const invalid=validate();
      const fail=msg=>{setText('planError',msg);$('planError').hidden=false;};
      if(invalid) {
        const [input,message]=invalid;
        input.setAttribute('aria-invalid','true'); input.focus(); fail(message); return;
      }
      const before=state.plan;
      const plan=updatePlan(before,date.value,goal.valueAsNumber);
      const error=persist({...state,plan});
      if(error) {fail(error);return;}
      if(plan.exam!==before.exam) month=plan.exam.slice(0,7);
      modal.close();rerender();
      toast(memoryOnly?'Đã áp dụng cho phiên này.':'Đã lưu kế hoạch IELTS.');
    };
    return {render};
  }
  return {validDate,dayKey,daysLeft,monthKey,monthGrid,streak,progress,countdown,prepare,merge,record,updatePlan,mount};
})();
