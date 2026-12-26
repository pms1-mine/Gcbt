(() => {
 const host=$('#exam'), key='gcbt.mock.v1', subjects=['정보','컴일'];
 let test=null, timer;
 const save=()=>{try{sessionStorage.setItem(key,JSON.stringify(test))}catch{}};
 function sample(pool){
  const a=pool.slice();
  for(let n=0;n<20;n++){
   const k=n+Math.floor(Math.random()*(a.length-n));
   [a[k],a[n]]=[a[n],a[k]];
  }
  return a.slice(0,20)
 }
 function start(){
  const minutes=Number($('#duration').value);
  const ids=subjects.flatMap(s=>sample(base.filter(q=>q.subj===s)).map(q=>q.id));
  test={ids,pos:0,marks:{},answers:{},start:Date.now(),minutes,end:0};
  enter()
 }
 const questions=()=>test.ids.map(id=>base.find(q=>q.id===id));
 const answered=()=>test.ids.filter(id=>test.answers[id]).length;
 const deadline=()=>test.start+test.minutes*60000;
 const expired=()=>test.minutes>0&&Date.now()>=deadline();
 const format=ms=>[Math.floor(ms/60000),Math.floor(ms/1000)%60].map(n=>String(n).padStart(2,'0')).join(':');
 function enter(){
  $('#practice').hidden=true;host.hidden=false;
  clearInterval(timer);
  draw();scrollTo(0,0);
  if(!test.end)timer=setInterval(tick,500)
 }
 function tick(){
  if(!test||test.end)return;
  if(expired()){finish(true);return}
  const ms=test.minutes?deadline()-Date.now():Date.now()-test.start;
  $('#clock').textContent=(test.minutes?'남은 시간 ':'경과 ')+format(Math.max(0,ms));
  $('#clock').style.color=test.minutes&&ms<300000?'var(--no)':''
 }
 function finish(auto){
  if(test.end)return;
  if(!auto&&!confirm('40문항 중 '+(40-answered())+'문항 미응답입니다. 미응답은 0점으로 처리됩니다. 제출할까요?')){tick();return}
  clearInterval(timer);test.auto=auto||expired();test.end=test.auto?deadline():Date.now();
  save();
  for(const q of questions()){
   const a=test.answers[q.id]||0;
   if(correct(q,a)){if(!wrong[q.id])continue;delete wrong[q.id]}
   else wrong[q.id]=a||9;
   recordWrong(q.id,wrong[q.id]||0)
  }
  test.pos=0;draw();scrollTo(0,0)
 }
 function leave(){
  if(!test.end&&!confirm('시험을 종료하고 답안을 버릴까요? 오답 기록에는 반영되지 않습니다.')){tick();return}
  clearInterval(timer);test=null;save();host.innerHTML='';host.hidden=true;
  $('#practice').hidden=false;$('#an').hidden=true;
  if(mode==='all')render();else build();
  scrollTo(0,0)
 }
 function summary(qs){
  const hits=subjects.map(s=>qs.filter(q=>q.subj===s&&correct(q,test.answers[q.id])).length);
  const total=hits[0]+hits[1];
  return `<section class="card"><strong>${test.auto?'시간 종료 · 자동 제출':'제출 완료'}</strong> · ${format(test.end-test.start)} 소요
   <div class="results">${hits.map((n,j)=>`<div>${SN[subjects[j]]}<b>${n*5}점</b>${n} / 20</div>`).join('')}<div>평균<b>${total*2.5}점</b>${total} / 40</div></div>
   정답 ${total} · 오답 ${answered()-total} · 미응답 ${40-answered()}
   <div class="row"><button class="btn" data-act="miss" ${total===40?'disabled':''}>다음 오답·미응답</button><button class="btn pri" data-act="new">새 모의고사</button></div></section>`
 }
 function draw(){
  save();
  const qs=questions(),pos=test.pos,q=qs[pos],a=test.answers[q.id],done=!!test.end;
  const sheet=subjects.map((s,j)=>`<b>${SN[s]}</b><div class="sheet">${qs.slice(20*j,20*j+20).map((p,n)=>{
   const num=20*j+n,answer=test.answers[p.id],flag=test.marks[p.id];
   const color=done?(correct(p,answer)?'ok':'no'):(answer?'filled':'');
   return `<button data-num="${num}" class="${color} ${num===pos?'current':''} ${flag?'flagged':''}" aria-label="${num+1}번 ${answer?CH[answer-1]:'미응답'} ${flag?'검토':''}">${num+1}${done&&!answer?'–':''}</button>`
  }).join('')}</div>`).join('');
  const choices=q.c.map((c,n)=>{
   const selected=a===n+1,style=done?(correct(q,n+1)?'ok':selected?'no':''):selected?'picked':'';
   return `<button class="ch ${style}" data-choice="${n+1}" aria-pressed="${selected}" ${done?'disabled':''}><b>${CH[n]}</b>${q.img?'':'<span>'+esc(c)+'</span>'}</button>`
  }).join('');
  host.innerHTML=`<div class="card examTop"><strong>${done?'성적 및 해설':answered()+' / 40 응답'}</strong><strong id="clock"></strong><button class="btn" data-act="exit">${done?'학습으로':'종료'}</button>${done?'':'<progress max="40" value="'+answered()+'"></progress>'}</div>
   ${done?summary(qs):''}
   <section class="card"><div class="meta"><b>${SN[q.subj]} · ${pos+1} / 40</b>${done?esc(q.year+'년 '+q.type+' '+q.n+'번'):`<button class="btn" data-act="flag">${test.marks[q.id]?'★ 검토 해제':'☆ 검토 표시'}</button>`}</div>
   ${q.img?`<img class="q-img" src="${q.img}" alt="${pos+1}번 문제">`:`<p class="q">${esc(q.q)}</p>`}
   <div class="${q.img?'nums':''}">${choices}</div>
   ${done?`<div class="sol"><div class="banner ${correct(q,a)?'ok':'no'}">내 답 ${a?CH[a-1]:'미응답'} · 정답 ${symbols(q)}</div><h3>해설</h3><p>${esc(q.e)}</p></div>`:''}
   <div class="nav" style="margin-top:12px"><button class="btn" data-act="prev" ${pos?'':'disabled'}>이전</button>
   ${done?'':'<button class="btn" data-act="blank">미응답 찾기</button>'}
   <button class="btn pri" data-act="${pos===39&&!done?'submit':'next'}" ${pos===39&&done?'disabled':''}>${pos===39&&!done?'제출':'다음'}</button></div></section>
   <section class="card"><div class="meta">${done?'초록은 정답 · 빨강은 오답 및 미응답':'파랑은 응답 · 주황 밑줄은 검토 표시'}</div>${sheet}
   ${done?'':`<div class="row"><span>미응답 ${40-answered()}문항</span><button class="btn pri" data-act="submit">답안 제출</button></div>`}</section>`;
  tick()
 }
 function act(action,value){
  if(!test)return;
  if(!test.end&&expired())return finish(true);
  const id=test.ids[test.pos];
  if(action==='exit')return leave();
  if(action==='submit')return finish(false);
  if(action==='new'&&test.end)return start();
  if(action==='choose'&&!test.end){test.answers[id]=value;draw();return}
  if(action==='flag'&&!test.end){test.marks[id]=!test.marks[id];draw();return}
  if(action==='jump')test.pos=value;
  if(action==='prev'||action==='next')test.pos=Math.max(0,Math.min(39,test.pos+(action==='prev'?-1:1)));
  if(action==='blank'||action==='miss'){
   const qs=questions();
   for(let offset=1;offset<=40;offset++){
    const n=(test.pos+offset)%40,a=test.answers[qs[n].id];
    if(action==='blank'?!a:!correct(qs[n],a)){test.pos=n;break}
   }
   if(action==='blank'&&answered()===40){alert('모든 문항에 응답했습니다.');return}
  }
  draw();scrollTo(0,0)
 }
 $('#startExam').onclick=start;
 host.onclick=e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;
  const d=b.dataset;
  if(d.choice)act('choose',+d.choice);
  else if(d.num!==undefined)act('jump',+d.num);
  else act(d.act)
 };
 document.addEventListener('keydown',e=>{
  if(!test||e.altKey||e.ctrlKey||e.metaKey)return;
  if(/^[1-4]$/.test(e.key))act('choose',+e.key);
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();act(e.key==='ArrowRight'?'next':'prev')}
 });
 document.addEventListener('visibilitychange',tick);
 try{const t=JSON.parse(sessionStorage.getItem(key));if(t?.ids?.length===40&&t.ids.every(id=>base.some(q=>q.id===id))&&t.pos>=0&&t.pos<40){test=t;enter()}}catch{}
})();
