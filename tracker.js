// Each paper advances independently. A question earns at most one credit per pass.
// Merge credits by maximum across devices, but sum the confidence tallies.
function createTracker(){
 const papers=new Map(),paperById=new Map();
 for(const q of base){
  const id=[q.year,q.subj,q.type].join('|');
  if(!papers.has(id))papers.set(id,[]);
  const paper=papers.get(id);paper.push(q);paperById.set(q.id,paper)
 }
 const labels=['','확신','헷갈림','찍음'];
 let credits=new Map(),confidence=[],last=new Map();
 function reset(){credits=new Map();confidence=Array(6).fill(0);last=new Map()}
 reset();
 function read(id,record){
  const [, ,round,...rest]=record;
  if(Number.isSafeInteger(round)&&round>0)credits.set(id,Math.max(credits.get(id)||0,round));
  for(let j=0;j<6;j++)if(Number.isSafeInteger(rest[j])&&rest[j]>0)confidence[j]+=rest[j];
  const [time,c,hit]=rest.slice(6);
  if(time>(last.get(id)?.time||0))last.set(id,{time,c,hit})
 }
 function round(qs){
  const done=Math.min(...qs.map(q=>credits.get(q.id)||0));
  const left=qs.filter(q=>(credits.get(q.id)||0)===done);
  return {done,left,n:qs.length-left.length}
 }
 function score(q,a,c,old){
  const [n,h]=old,hit=Number(correct(q,a));
  const next=[n+1,h+hit,...Array.from({length:10},(_,i)=>old[i+2]||0)];
  if(a){
   const paper=paperById.get(q.id);
   if(paper)next[2]=round(paper).done+1;
   if(c>=1&&c<=3){next[3+2*(c-1)]++;next[4+2*(c-1)]+=hit}
   next[9]=Date.now();next[10]=c||0;next[11]=hit
  }
  return next
 }
 function picker(value,locked=false){
  if(locked)return value?'<div class="score">내 확신도 · '+labels[value]+'</div>':'';
  return '<div class="certainty" role="group" aria-label="확신도"><span>확신도 <small>선택</small></span>'+labels.slice(1).map((v,j)=>'<button class="btn" data-cert="'+(j+1)+'" aria-pressed="'+(value===j+1)+'">'+v+'</button>').join('')+'</div>'
 }
 function priority(id){const x=last.get(id);return x?.c===1&&!x.hit}
 function summary(){
  const rows=labels.slice(1).map((v,j)=>{
   const n=confidence[j*2],h=confidence[j*2+1];
   return {v,n,h,miss:n-h,pct:n?Math.floor(1000*h/n)/10+'%':'—'}
  });
  return rows
 }
 function report(){
  const rows=summary();
  const risky=D.filter(q=>priority(q.id)&&wrong[q.id]);
  return '<section class="rates"><h3>확신도별 결과</h3><table><thead><tr><th>확신도</th><th>풀이</th><th>정답</th><th>오답</th><th>정답률</th></tr></thead><tbody>'+rows.map(r=>'<tr><td>'+r.v+'</td><td>'+r.n+'</td><td>'+r.h+'</td><td>'+r.miss+'</td><td>'+r.pct+'</td></tr>').join('')+'</tbody></table>'+
   '<p class="score">확신도를 선택하고 답한 기록만 집계해요. 헷갈리거나 찍어서 맞힌 문제도 복습해요.</p>'+
   (risky.length?'<details class="weak"><summary>🔴 확신하고 틀린 문제 '+risky.length+'개 · 먼저 복습</summary>'+risky.map(q=>'<p>'+esc(q.year+' '+q.type+' '+SN[q.subj]+' '+q.n+'번 · '+q.k)+'</p>').join('')+'</details>':'')+'</section>'
 }
 function draw(){
  const all=round(base);
  $('#roundInfo').textContent=all.done+'회독 완료 · '+all.n+' / '+base.length;
  if($('#roundView').hidden)return;
  const subject=$('#roundSub').value,type=$('#roundType').value;
  const qs=base.filter(q=>(subject==='all'||q.subj===subject)&&(type==='all'||q.type===type));
  if(!qs.length)return;
  const {done,n}=round(qs);
  $('#roundStats').innerHTML='<div class="row"><strong>'+done+'회독 완료</strong><b>'+(done+1)+'회독 진행 · '+n+' / '+qs.length+' ('+Math.floor(100*n/qs.length)+'%)</b></div><progress max="'+qs.length+'" value="'+n+'"></progress>';
  const groups=[...papers.values()].filter(p=>qs.includes(p[0])).sort((a,b)=>b[0].year-a[0].year||a[0].subj.localeCompare(b[0].subj));
  $('#roundList').innerHTML=groups.map(p=>{
   const q=p[0],r=round(p);
   return '<button class="roundPaper" data-complete="'+(r.done>0)+'" data-paper="'+esc(q.id)+'"><strong>'+esc(q.year+' '+q.type+' · '+SN[q.subj])+'</strong><span>'+r.done+'회독 완료</span><progress max="'+p.length+'" value="'+r.n+'"></progress><small>'+(r.done+1)+'회독 · '+r.n+' / '+p.length+'</small><b>'+(r.n?'남은 '+r.left.length+'문제 풀기':(r.done+1)+'회독 시작')+' →</b></button>'
  }).join('')
 }
 $('#roundSub').onchange=$('#roundType').onchange=draw;
 $('#roundList').onclick=e=>{
  const b=e.target.closest('[data-paper]');if(!b)return;
  const paper=paperById.get(b.dataset.paper),q=paper[0],r=round(paper);
  $('#fs').value=q.subj;$('#fy').value=$('#fyEnd').value=q.year;$('#ft').value=q.type;
  $('#an').hidden=true;mode='all';list=r.left.slice();i=0;
  for(const x of list){delete ans[x.id];delete certainty[x.id]}
  $('#studyTab').click();render();
  $('#passHint').hidden=false;
  $('#passHint').textContent=(r.done+1)+'회독 · 남은 '+list.length+'문항만 풀고 있어요. 전체 풀기를 누르면 이 시험 전체를 볼 수 있어요.'
 };
 return {read,reset,score,draw,picker,report,summary,priority,round}
}
