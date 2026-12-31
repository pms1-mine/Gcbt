// Each pending review holds the next round (1–5) and its Korean calendar date.
function createReviews(){
 const key='gcbt.review.v1',prefix='w_review_',gaps=[1,2,4,7,16];
 const day=()=>new Date(Date.now()+9*3600000).toISOString().slice(0,10);
 const plus=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*86400000).toISOString().slice(0,10);
 const label=d=>Number(d.slice(5,7))+'월 '+Number(d.slice(8))+'일';
 const doc=id=>prefix+encodeURIComponent(id);
 // Keep the existing per-user wrong-record schema. q identifies the
 // dated question, k the round. Zero is a tombstone for reset/import.
 const encode=(id,r)=>({q:id+'|'+(r?.due||''),k:r?.step||0});
 const local=()=>LS.get(key,{});
 let plan=local(),current=null,result=null,done=0,hits=0;
 const view=$('#reviewView'),body=$('#reviewBody');
 function entry(id,today){
  return plan[id]||(wrong[id]?{step:1,due:today}:null)
 }
 function entries(today){
  const items=[];
  for(const q of D){
   const r=entry(q.id,today);
   if(r)items.push({q,...r})
  }
  return items.sort((a,b)=>{
   if(a.due<=today&&b.due<=today){
    const diff=Number(tracker.priority(b.q.id))-Number(tracker.priority(a.q.id));
    if(diff)return diff
   }
   return a.due.localeCompare(b.due)
  })
 }
 function update(){
  const today=day(),items=entries(today),due=items.filter(x=>x.due<=today),future=items.slice(due.length);
  const next=future.length?'다음 복습 '+label(future[0].due):'예정된 복습 없음';
  $('#reviewInfo').textContent=due.length?'지금 '+due.length+'문항 풀기':next;
  $('#reviewCount').textContent=due.length+'문항';
  $('#reviewSummary').textContent='정보보호론 '+due.filter(x=>x.q.subj==='정보').length+' · 컴퓨터일반 '+due.filter(x=>x.q.subj==='컴일').length+' · 밀린 문제 '+due.filter(x=>x.due<today).length;
  const dates=new Map();
  for(const {due:d} of future)dates.set(d,(dates.get(d)||0)+1);
  $('#reviewDates').innerHTML=Array.from(dates,([d,n])=>'<span>'+label(d)+' <b>'+n+'문항</b></span>').join('')||'예정된 복습 없음';
  if(view.hidden||result)return;
  if(current&&!due.some(x=>x.q.id===current.q.id&&x.step===current.step&&x.due===current.due))current=null;
  if(current)return;
  body.innerHTML='<section class="card reviewReady">'+
   (done?'<p>이번 복습 '+done+'문항 · 정답 '+hits+' · 오답 '+(done-hits)+'</p>':'')+
   (due.length?'<button class="btn pri" data-review="start">'+(done?'이어서 복습하기':'복습 시작')+'</button>':
    '<b>'+(done?'오늘 복습을 마쳤어요!':future.length?'오늘 남은 복습이 없어요.':'복습할 문제가 없어요.')+'</b><div class="score">'+(future.length?next:'오답과 헷갈림·찍음으로 푼 문제는 다음 날부터 복습해요.')+'</div>')+'</section>'
 }
 function draw(){
  const {q,step,due}=current;
  const image=!!q.img;
  const choices=(image?[1,2,3,4]:q.c).map((c,n)=>{
   const k=n+1,style=!result?'':correct(q,k)?'ok':result.k===k?'no':'';
   return '<button class="ch '+style+'" data-choice="'+k+'" '+(result?'disabled':'')+'><b>'+CH[n]+'</b>'+(image?'':'<span>'+esc(c)+'</span>')+'</button>'
  }).join('');
  body.innerHTML='<section class="card"><div class="meta"><b>'+step+'차 복습 / 5'+(due<day()?' · '+label(due)+' 예정분':'')+'</b>'+esc(q.year+'년 '+q.type+' '+(SN[q.subj]||q.subj)+' '+q.n+'번')+'</div>'+
   learning.button(q,result?.k)+
   (image?'<img class="q-img" src="'+esc(q.img)+'" alt="'+q.n+'번 문제">':'<p class="q">'+esc(q.q)+'</p>')+
   tracker.picker(current.c,!!result&&!learning.editable(current,q))+
   '<div class="'+(image?'nums':'')+'">'+choices+'</div>'+
   (result?'<div class="sol"><div role="status" class="banner '+(result.hit?'ok':'no')+'">'+(result.hit?'정답':'오답')+' · 정답 '+symbols(q)+'<br>'+result.message+'</div>'+
    '<div class="row"><b>이번 복습 '+hits+' / '+done+' 정답</b><button class="btn pri" data-review="next">'+(entries(day()).some(x=>x.due<=day())?'다음 문제':'결과 보기')+'</button></div>'+
    '<h3>해설</h3><p>'+esc(q.e||'')+'</p>'+(notes[q.id]||[]).map(n=>'<div class="note">'+esc(n.t)+'</div>').join('')+'</div>':'')+'</section>'
 }
 function start(){
  result=null;
  const today=day();
  current=entries(today).find(x=>x.due<=today);
  if(current)draw();else update();
  scrollTo(0,0)
 }
 function answer(k){
  if(!current||result)return;
  const {q,step}=current;
  if(!entry(q.id,day())||entry(q.id,day()).due>day()){start();return}
  const hit=correct(q,k);
  result={hit,k};done++;if(hit)hits++;
  learning.count([[q,k,current.c]],current);
  recordWrong(q.id,hit?0:k,current.c);
  updateMessage();
  if(mode==='all')refresh();else build();
  draw()
 }
 function updateMessage(){
  const r=plan[current.q.id],hit=result.hit;
  result.message=r?(hit&&!(current.c>=2)?r.step+'차 복습':'1차부터 다시')+' · '+label(r.due):'5차 복습 완료!';
 }
 body.onclick=e=>{
  const b=e.target.closest('button');
  if(!b||b.disabled)return;
  if(b.dataset.cert&&current){
   const c=+b.dataset.cert,next=current.c===c?0:c;
   if(result&&!learning.revise(current,current.q,next))return;
   current.c=next;
   if(result){updateMessage();refresh()}
   draw();return
  }
  if(b.dataset.choice)answer(+b.dataset.choice);
  else if(b.dataset.review)start()
 };
 document.addEventListener('keydown',e=>{
  if(view.hidden||$('#goHome').open||e.ctrlKey||e.metaKey||e.altKey)return;
  if(/^[1-4]$/.test(e.key))answer(+e.key);
  else if(e.key==='ArrowRight'&&result)start()
 });
 function options(id,previouslyWrong){
  const today=day(),old=plan[id]||(previouslyWrong?{step:1,due:today}:null);
  const normal=!old||old.due>today?plan[id]:old.step>=5?undefined:{step:old.step+1,due:plus(today,gaps[old.step])};
  return {normal,repeat:{step:1,due:plus(today,gaps[0])}}
 }
 function setPlan(id,r){
  if(r)plan[id]=r;else delete plan[id];
  if(session)session.pending[doc(id)]=encode(id,r);
  else keep(key,plan);
  update()
 }
 function resetView(){current=result=null;hits=done=0;body.innerHTML='';update()}
 return {
  update,resetView,
  hint(id){
   const r=entry(id,day());
   return r?r.step+'차 복습 · '+(r.due<=day()?'오늘의 복습에서 풀기':label(r.due)+' 예정'):''
  },
  due(id){return !!plan[id]&&plan[id].due<=day()},
  options(id){return options(id,!!wrong[id])},
  revise(id,from,to){
   if(plan[id]?.step===from?.step&&plan[id]?.due===from?.due)setPlan(id,to)
  },
  record(id,k,previouslyWrong){
   const opts=options(id,previouslyWrong);
   if(k||opts.normal!==plan[id])setPlan(id,k?opts.repeat:opts.normal)
  },
  load(rows){
   plan={};
   for(const [id,r] of rows){
    if(!id.startsWith(prefix)||typeof r.q!=='string'||!Number.isInteger(r.k)||r.k<1||r.k>5)continue;
    const pos=r.q.lastIndexOf('|'),q=r.q.slice(0,pos),due=r.q.slice(pos+1);
    if(pos>0&&validDay(due)&&id===doc(q))plan[q]={step:r.k,due}
   }
   update()
  },
  localUser(){plan=local();resetView()},
  clear(){
   if(session){for(const id of Object.keys(plan))session.pending[doc(id)]=encode(id,null)}
   else if(!keep(key,{}))return false;
   plan={};return true
  },
  merge(add,s){
   for(const [id,r] of Object.entries(local())){
    const wid='w_'+encodeURIComponent(id);
    if(!s.rows.has(wid)&&!s.pending[wid])add(doc(id),encode(id,r))
   }
  }
 }
}
