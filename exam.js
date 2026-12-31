(() => {
 const host=$('#exam'),key='gcbt.mock.v2',all=['정보','컴일'];
 let test=null;
 const size=()=>test.ids.length;
 const years=[...new Set(base.map(q=>q.year))].sort();
 const opts=years.map(y=>`<option value="${y}">${y}년</option>`).join('');
 const from=$('#fromYear'),to=$('#toYear'),count=$('#count'),subject=$('#subject');
 from.innerHTML=to.innerHTML=opts;from.value=years[0];to.value=years.at(-1);
 function settings(){
  return {subjects:subject.value==='all'?all:[subject.value],from:from.value,to:to.value,count:Number(count.value)}
 }
 function preview(e){
  if(from.value>to.value){if(e?.target===from)to.value=from.value;else from.value=to.value}
  const c=settings();
  $('#plan').textContent=(c.from===c.to?c.from:c.from+'~'+c.to)+'년 · 총 '+c.subjects.length*c.count+'문항'
 }
 for(const el of [from,to,count,subject])el.onchange=preview;
 preview();
 const save=()=>{try{sessionStorage.setItem(key,JSON.stringify(test))}catch{}};
 function sample(pool,nq){
  const a=pool.slice();
  for(let n=0;n<nq;n++){
   const k=n+Math.floor(Math.random()*(a.length-n));
   [a[k],a[n]]=[a[n],a[k]];
  }
  return a.slice(0,nq)
 }
 function start(c=settings()){
  const ids=c.subjects.flatMap(s=>sample(base.filter(q=>q.subj===s&&q.year>=c.from&&q.year<=c.to),c.count).map(q=>q.id));
  test={...c,ids,pos:0,marks:{},answers:{},conf:{},doubts:{},end:false};
  enter()
 }
 const questions=()=>test.ids.map(id=>base.find(q=>q.id===id));
 const answered=()=>test.ids.filter(id=>test.answers[id]).length;
 function enter(){
  $('#mockInfo').textContent=test.end?'성적 및 해설 보기':'풀던 시험 이어가기';$('#examSetup').hidden=true;host.hidden=false;
  draw();scrollTo(0,0);
 }
 function finish(){
  if(test.end||!confirm(size()+'문항 중 '+(size()-answered())+'문항 미응답입니다. 미응답은 0점으로 처리됩니다. 제출할까요?'))return;
  test.end=true;
  save();
  learning.count(questions().map(q=>[q,test.answers[q.id]||0,test.conf?.[q.id]]),test);
  for(const q of questions()){
   const a=test.answers[q.id]||0;
   if(test.doubts?.[q.id]&&!learning.marked(q))learning.toggle(q,a);
   const c=test.conf?.[q.id]||0;
   if(correct(q,a)){if(c>=2||wrong[q.id]||reviews.due(q.id))recordWrong(q.id,0,c)}
   else recordWrong(q.id,a||9)
  }
  refresh();test.pos=0;draw();scrollTo(0,0)
 }
 function leave(){
  if(!test.end&&!confirm('시험을 종료하고 답안을 버릴까요? 오답 기록에는 반영되지 않습니다.')){return}
  test=null;save();host.innerHTML='';host.hidden=true;
  $('#mockInfo').textContent='무작위 출제 · 제출 후 채점';$('#examSetup').hidden=false;$('#an').hidden=true;
  if(mode==='all')render();else build();
  scrollTo(0,0)
 }
 function summary(qs){
  const {subjects,count}=test;
  const hits=subjects.map(s=>qs.filter(q=>q.subj===s&&correct(q,test.answers[q.id])).length);
  const total=hits.reduce((a,b)=>a+b,0);
  return `<section class="card"><strong>제출 완료</strong> · ${test.from===test.to?test.from:test.from+'~'+test.to}년 기출
   <div class="results" style="grid-template-columns:repeat(${subjects.length===1?1:3},1fr)">${hits.map((n,j)=>`<div>${SN[subjects[j]]}<b>${n*100/count}점</b>${n} / ${count}</div>`).join('')}${subjects.length===2?`<div>평균<b>${total*100/size()}점</b>${total} / ${size()}</div>`:''}</div>
   정답 ${total} · 오답 ${answered()-total} · 미응답 ${size()-answered()}
   <div class="row"><button class="btn" data-act="miss" ${total===size()?'disabled':''}>다음 오답·미응답</button><button class="btn" data-act="analysis">누적 오답 분석</button><button class="btn pri" data-act="new">같은 조건으로 재출제</button></div></section>`

 }
 function draw(){
  save();
  const qs=questions(),pos=test.pos,q=qs[pos],a=test.answers[q.id],done=!!test.end;
  const {subjects,count}=test;
  const sheet=subjects.map((s,j)=>`<b>${SN[s]}</b><div class="sheet">${qs.slice(count*j,count*j+count).map((p,n)=>{
   const num=count*j+n,answer=test.answers[p.id],flag=test.marks[p.id];
   const color=done?(correct(p,answer)?'ok':'no'):(answer?'filled':'');
   return `<button data-num="${num}" class="${color} ${num===pos?'current':''} ${flag?'flagged':''}" aria-label="${num+1}번 ${answer?CH[answer-1]:'미응답'} ${flag?'검토':''}">${num+1}${done&&!answer?'–':''}</button>`
  }).join('')}</div>`).join('');
  const choices=q.c.map((c,n)=>{
   const selected=a===n+1,style=done?(correct(q,n+1)?'ok':selected?'no':''):selected?'picked':'';
   return `<button class="ch ${style}" data-choice="${n+1}" aria-pressed="${selected}" ${done?'disabled':''}><b>${CH[n]}</b>${q.img?'':'<span>'+esc(c)+'</span>'}</button>`
  }).join('');
  host.innerHTML=`<div class="card examTop"><strong>${done?'성적 및 해설':answered()+' / '+size()+' 응답'}</strong><button class="btn" data-act="exit">${done?'시험 설정':'종료'}</button>${done?'':'<progress max="'+size()+'" value="'+answered()+'"></progress>'}</div>
   ${done?summary(qs):''}
   <section class="card"><div class="meta"><b>${SN[q.subj]} · ${pos+1} / ${size()}</b>${done?esc(q.year+'년 '+q.type+' '+q.n+'번'):`<button class="btn" data-act="flag">${test.marks[q.id]?'★ 검토 해제':'☆ 검토 표시'}</button>`}</div>
   ${done?learning.button(q,a):`<button class="btn doubt" data-act="doubt" aria-pressed="${!!test.doubts?.[q.id]}">${test.doubts?.[q.id]?'★ 헷갈림 · 제출 시 저장':'☆ 헷갈림'}</button>`}
   ${q.img?`<img class="q-img" src="${q.img}" alt="${pos+1}번 문제">`:`<p class="q">${esc(q.q)}</p>`}
   ${tracker.picker(test.conf?.[q.id],done&&(!a||!learning.editable(test,q)))}
   <div class="${q.img?'nums':''}">${choices}</div>
   ${done?`<div class="sol"><div class="banner ${correct(q,a)?'ok':'no'}">내 답 ${a?CH[a-1]:'미응답'} · 정답 ${symbols(q)}</div><h3>해설</h3><p>${esc(q.e)}</p></div>`:''}
   <div class="nav" style="margin-top:12px"><button class="btn" data-act="prev" ${pos?'':'disabled'}>이전</button>
   ${done?'':'<button class="btn" data-act="blank">미응답 찾기</button>'}
   <button class="btn pri" data-act="${pos===size()-1&&!done?'submit':'next'}" ${pos===size()-1&&done?'disabled':''}>${pos===size()-1&&!done?'제출':'다음'}</button></div></section>
   <section class="card"><div class="meta">${done?'초록은 정답 · 빨강은 오답 및 미응답':'파랑은 응답 · 주황 밑줄은 검토 표시'}</div>${sheet}
   ${done?'':`<div class="row"><span>미응답 ${size()-answered()}문항</span><button class="btn pri" data-act="submit">답안 제출</button></div>`}</section>`;
 }
 function act(action,value){
  if(!test)return;
  const id=test.ids[test.pos];
  if(action==='analysis'&&test.end){leave();$('#studyTab').click();analyze();return}
  if(action==='exit')return leave();
  if(action==='submit')return finish();
  if(action==='new'&&test.end)return start(test);
  if(action==='choose'&&!test.end){test.answers[id]=value;draw();return}
  if(action==='doubt'&&!test.end){test.doubts??={};test.doubts[id]=!test.doubts[id];draw();return}
  if(action==='certainty'){
   test.conf??={};const next=test.conf[id]===value?0:value;
   if(test.end&&!learning.revise(test,questions()[test.pos],next))return;
   test.conf[id]=next;if(test.end)refresh();draw();return
  }
  if(action==='flag'&&!test.end){test.marks[id]=!test.marks[id];draw();return}
  if(action==='jump')test.pos=value;
  if(action==='prev'||action==='next')test.pos=Math.max(0,Math.min(size()-1,test.pos+(action==='prev'?-1:1)));
  if(action==='blank'||action==='miss'){
   const qs=questions();
   for(let offset=1;offset<=size();offset++){
    const n=(test.pos+offset)%size(),a=test.answers[qs[n].id];
    if(action==='blank'?!a:!correct(qs[n],a)){test.pos=n;break}
   }
   if(action==='blank'&&answered()===size()){alert('모든 문항에 응답했습니다.');return}
  }
  draw();scrollTo(0,0)
 }
 $('#startExam').onclick=()=>start();
 $('#home').onclick=()=>{
  $('#homeHint').textContent=test&&!test.end?'진행 중인 모의고사 답안은 저장되지 않습니다.':$('#nt')?.value.trim()?'저장하지 않은 메모는 사라집니다.':'오답과 저장한 메모, 출석 기록은 유지됩니다.';
  $('#goHome').showModal()
 };
 $('#stay').onclick=()=>$('#goHome').close();
 $('#returnHome').onclick=()=>{
  $('#goHome').close();
  test=null;save();host.hidden=true;host.innerHTML='';
  $('#mockInfo').textContent='무작위 출제 · 제출 후 채점';$('#examSetup').hidden=false;$('#an').hidden=true;
  from.value=years[0];to.value=years.at(-1);subject.value='all';count.value='20';preview();
  mode='all';ans={};certainty={};$('#rand').checked=false;
  for(const sel of ['#fs','#fy','#fyEnd','#ft'])$(sel).value='all';
  build();showDashboard()
 };
 host.onclick=e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;
  const d=b.dataset;if(d.doubt)return;
  if(d.cert)act('certainty',+d.cert);
  else if(d.choice)act('choose',+d.choice);
  else if(d.num!==undefined)act('jump',+d.num);
  else act(d.act)
 };
 document.addEventListener('keydown',e=>{
  if(host.hidden||$('#mockView').hidden||$('#goHome').open||!test||e.altKey||e.ctrlKey||e.metaKey)return;
  if(/^[1-4]$/.test(e.key))act('choose',+e.key);
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();act(e.key==='ArrowRight'?'next':'prev')}
 });
 try{
  const t=JSON.parse(sessionStorage.getItem(key));
  if(t&&[10,20].includes(t.count)&&t.ids.length===t.subjects.length*t.count&&t.ids.every(id=>base.some(q=>q.id===id))&&t.pos>=0&&t.pos<t.ids.length){
   test=t;from.value=t.from;to.value=t.to;count.value=t.count;subject.value=t.subjects.length===2?'all':t.subjects[0];preview();enter()
  }
 }catch{}
})();
