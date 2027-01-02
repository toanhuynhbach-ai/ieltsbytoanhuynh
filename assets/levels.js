'use strict';

const MemoryLevels = (() => {
  const DAY_MS=86400000;
  const levels=[
    {name:'LV1',    period:'2 giờ',   hours:2},
    {name:'LV2',    period:'1 ngày',  days:1},
    {name:'LV3',    period:'2 ngày',  days:2},
    {name:'LV4',    period:'3 ngày',  days:3},
    {name:'LV5',    period:'5 ngày',  days:5},
    {name:'Nhớ sâu',period:'8 ngày',  days:8},
    {name:'Master', period:'1 tháng', months:1}
  ];
  const label=n=>n>5 ? 'LV'+n+' · '+levels[n-1].name : 'LV'+n;
  const validLevel=n=>Number.isInteger(n)&&n>=1&&n<=levels.length;

  function dueAt(now,n) {
    const rule=levels[n-1];
    if(rule.hours) return now+rule.hours*3600000;
    const date=new Date(now);
    if(rule.days) date.setDate(date.getDate()+rule.days);
    else {
      // Move to the first of the destination month first, then clamp e.g. Jan 31 to Feb 28/29.
      const day=date.getDate();
      date.setMonth(date.getMonth()+rule.months,1);
      const lastDay=new Date(date.getFullYear(),date.getMonth()+1,0).getDate();
      date.setDate(Math.min(day,lastDay));
    }
    return date.getTime();
  }

  function of(p) {
    if(!p) return 0;
    if(validLevel(p.level)) return p.level;
    // Existing FSRS cards keep their absolute deadline. Classify by the assigned
    // interval, never by time remaining (which would reduce the level every day).
    const delay=Number.isFinite(p.delay) ? p.delay : Number.isFinite(p.interval) ?
      p.interval*DAY_MS : Number.isFinite(p.lastReview) ? p.due-p.lastReview : 0;
    const days=delay/DAY_MS;
    if(days>=30) return 7;
    for(let n=6;n>=2;n--) if(days>=levels[n-1].days) return n;
    return 1;
  }

  function method(data) {
    return data.reviewMode?.method==='fsrs' ? 'fsrs' : 'levels';
  }
  function mergeSetting(...states) {
    let best=null;
    for(const {reviewMode:m} of states) {
      if(!['levels','fsrs'].includes(m?.method)||!Number.isSafeInteger(m.edited)||m.edited<=0) continue;
      if(!best||m.edited>best.edited||(m.edited===best.edited&&m.method>best.method)) best=m;
    }
    return best ? {reviewMode:{method:best.method,edited:best.edited}} : {};
  }

  function schedule(old,plan) {
    const current=of(old), now=plan.lastReview;
    const early=!!current&&old.due>now;
    // A first rating always starts at LV1. Only a successful, due review promotes.
    const level=!current||plan.last===0 ? 1 :
      early||plan.last===1 ? current : Math.min(levels.length,current+1);
    const due=early&&plan.last!==0 ? old.due : dueAt(now,level);
    // Keep FSRS difficulty, stability and review history available for adaptive mode.
    return {...plan,level,due,delay:due-now,interval:(due-now)/DAY_MS};
  }

  function counts(data) {
    const bins=Array(levels.length+1).fill(0);
    for(const word of data.words) bins[of(data.progress[word.id])]++;
    return bins;
  }

  function mount() {
    const chart=$('levelBars'),rows=$('levelRows'),chartTab=$('chartTab'),tableTab=$('tableTab');
    const columns=[],table=[];
    for(const [i,item] of levels.entries()) {
      const n=i+1,show=()=>openList('',String(n));
      const col=el('button','level-column lv-'+n);
      col.type='button';col.onclick=show;
      const plot=el('span','level-plot'),bar=el('span','level-fill'),value=el('span','level-value');
      plot.append(value,bar);
      const name=el('span','level-name');
      if(n>=6) name.append(el('span','level-prefix','LV'+n+' · '));
      name.append(document.createTextNode(item.name));
      col.append(plot,name,el('span','level-period',item.period));
      chart.append(col);
      columns.push({col,bar,value});

      const tr=el('tr','lv-'+n), th=el('th'),count=el('td'),link=el('button','level-link');
      th.scope='row';link.type='button';link.onclick=show;
      const ring=el('span','level-ring',String(n));
      ring.setAttribute('aria-hidden','true');
      ring.style.setProperty('--arc',n*100/levels.length+'%');
      link.append(ring,el('span','',n<6?'Cấp độ '+n:label(n)));
      th.append(link);
      tr.append(th,count,el('td','',item.period));rows.append(tr);
      table.push({count,link});
      $('filterLevel').add(new Option(label(n),String(n)));
    }
    function choose(tableOpen) {
      $('levelChart').hidden=tableOpen;
      $('levelSchedule').hidden=!tableOpen;
      chartTab.setAttribute('aria-pressed',String(!tableOpen));
      tableTab.setAttribute('aria-pressed',String(tableOpen));
    }
    chartTab.onclick=()=>choose(false);
    tableTab.onclick=()=>choose(true);
    let last='';
    function render(data) {
      const bins=counts(data), adaptive=method(data)==='fsrs';
      const key=bins.join('/')+adaptive;
      if(key===last) return;
      last=key;
      const max=Math.max(...bins.slice(1));
      $('levelHint').hidden=!!max;
      $('levelsPanel').classList.toggle('levels-empty',!max);
      $('adaptiveNote').hidden=!adaptive;
      $('levelRules').hidden=adaptive;
      levels.forEach((item,i)=>{
        const n=i+1, count=bins[n],formatted=count.toLocaleString('vi-VN');
        const {col,bar,value}=columns[i];
        const {link,count:cell}=table[i];
        cell.textContent=value.textContent=formatted;
        bar.style.height=(count ? 100*count/max : 0)+'%';
        bar.classList.toggle('has-words',count>0);
        const description=label(n)+' · '+formatted+' từ · '+(adaptive?'Mốc tham khảo ':'Ôn sau ')+item.period;
        for(const button of [col,link]) {
          button.title=description;
          button.setAttribute('aria-label',description+(count?' · Xem các từ':''));
          button.disabled=!count;
        }
      });
    }
    return {render};
  }
  return {levels,label,dueAt,of,counts,schedule,method,mergeSetting,mount};
})();
