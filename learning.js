// Question bookmarks and per-browser tally sheets use the existing owner-only
// note schema. Separate document prefixes keep these out of free-text notes.
function createLearning(){
 const localKey='gcbt.learning.v1', deviceKey='gcbt.writer.v1';
 let writer=LS.get(deviceKey,'');
 if(!writer){writer=crypto.randomUUID();LS.set(deviceKey,writer)}
 const isSheet=id=>id.startsWith('n_rate_'),isFlag=id=>id.startsWith('n_doubt_');
 const isRound=id=>id.startsWith('n_finish_');
 const owns=id=>isSheet(id)||isFlag(id)||isRound(id);
 function saveRound(q,complete,floor){
  persist([['n_finish_'+encodeURIComponent(q.id),{q:q.id,d:complete?'회독완료':'회독복귀',t:String(floor),deleted:false}]])
 }
 let earlyWriter;
 const flagId=q=>'n_doubt_'+encodeURIComponent(q.id);
 const readLocal=()=>new Map(Object.entries(LS.get(localKey,{})));
 let rows=readLocal(),flags=new Map(),totals=new Map(),openId='',hidden=false;
 function parse(s){try{return JSON.parse(s)||{}}catch{return {}}}
 function syncButtons(){
  for(const b of document.querySelectorAll('[data-finish]')){
   const on=tracker.skipped(b.dataset.finish);
   b.setAttribute('aria-pressed',String(on));b.textContent=on?'✓ 회독완료 · 취소':'회독완료';
   b.nextElementSibling.hidden=!on
  }
  for(const b of document.querySelectorAll('[data-doubt]')){
   const on=flags.has(b.dataset.doubt);
   b.setAttribute('aria-pressed',String(on));b.textContent=on?'★ 헷갈림 저장됨':'☆ 헷갈림'
  }
 }
 function load(all){
  tracker.reset();
  rows=new Map();flags=new Map();totals=new Map();
  for(const [id,r] of all){
   if(!owns(id))continue;
   rows.set(id,r);if(r.deleted)continue;
   if(isRound(id)){tracker.restoreState(r);continue}
   if(isFlag(id)){flags.set(r.q,Number(r.t)||0);continue}
   for(const [qid,pair] of Object.entries(parse(r.t))){
    if(!Array.isArray(pair))continue;
    const [n,h]=pair;
    if(!Number.isSafeInteger(n)||!Number.isSafeInteger(h)||n<1||h<0||h>n)continue;
    tracker.read(qid,pair);
    const t=totals.get(qid)||[0,0];totals.set(qid,[t[0]+n,t[1]+h])
   }
  }
  syncButtons();renderBook();tracker.draw()
 }
 function persist(changes){
  for(const [id,r] of changes)rows.set(id,r);
  if(session){
   for(const [id,r] of changes)session.pending[id]=r;
   if(!keep(session.key,session.pending))session.error='임시 저장 실패 · 연결 확인 필요';
   flush(session);notice(session)
  }else keep(localKey,Object.fromEntries(rows));
  load(rows)
 }
 // A separate sheet per browser, account mode and paper prevents one device
 // from replacing another device's counts. A mock submission writes each sheet once.
 // Only the displayed attempt can be edited. Keep the sheet and original
 // schedule so revisions never submit another answer or advance a pass.
 const attempts=new WeakMap(),recent=new Map();
 function count(pairs,scope){
  const updates=new Map();
  for(const [q,a,c=0] of pairs){
   const flag=flagId(q);
   if(a&&(c>=2||flags.has(q.id)&&!flags.get(q.id)))updates.set(flag,{q:q.id,t:String(a),d:'헷갈림',deleted:false});
   const paper=encodeURIComponent([q.year,q.type,q.subj].join('_'));
   const source=session&&!session.ready?(earlyWriter??=crypto.randomUUID()):writer;
   const id='n_rate_'+(session?'cloud':'guest')+'_'+source+'_'+paper;
   const data=parse((updates.get(id)||rows.get(id))?.t);
   data[q.id]=tracker.score(q,a,c,data[q.id]||[0,0]);
   if(scope&&a){
    if(!attempts.has(scope))attempts.set(scope,new Map());
    attempts.get(scope).set(q.id,{id,time:data[q.id][9],sessionKey:session?.key||'guest',a,c,plans:reviews.options(q.id),
     auto:c>=2&&!flags.has(q.id)&&!scope.doubts?.[q.id]})
    recent.set(q.id,attempts.get(scope).get(q.id))
   }
   updates.set(id,{q:'풀이 통계',t:JSON.stringify(data),d:'v1',deleted:false})
  }
  persist(updates)
 }
 function editable(scope,q){
  const x=attempts.get(scope)?.get(q.id);
  return !!x&&x.sessionKey===(session?.key||'guest')&&tracker.latest(q.id,x.time)
 }
 function revise(scope,q,c){
  if(!editable(scope,q)){alert('이 문항의 최신 풀이에서 확신도를 변경해 주세요.');return false}
  const x=attempts.get(scope).get(q.id),row=rows.get(x.id),data=parse(row?.t),pair=data[q.id];
  if(!pair||pair[9]!==x.time||pair[10]!==x.c)return false;
  tracker.reclassify(pair,c);
  const updates=new Map([[x.id,{...row,t:JSON.stringify(data)}]]);
  if((c>=2)!==(x.c>=2)){
   if(c>=2&&!flags.has(q.id)){
    updates.set(flagId(q),{q:q.id,t:String(x.a),d:'헷갈림',deleted:false});x.auto=true
   }else if(c<2&&x.auto&&flags.get(q.id)===x.a){
    updates.set(flagId(q),{q:q.id,deleted:true});x.auto=false
   }
   if(pair[11]){
    const {normal,repeat}=x.plans;
    reviews.revise(q.id,c>=2?normal:repeat,c>=2?repeat:normal)
   }
  }
  x.c=c;persist(updates);return true
 }
 function toggle(q,a){
  const attempt=recent.get(q.id);if(attempt)attempt.auto=false
  const r=flags.has(q.id)?{q:q.id,deleted:true}:{q:q.id,t:String(a||wrong[q.id]||0),d:'헷갈림',deleted:false};
  persist([[flagId(q),r]])
 }
 function button(q,a){
  const on=flags.has(q.id);
  return '<button class="btn doubt" data-doubt="'+esc(q.id)+'" data-picked="'+Number(a||0)+'" aria-pressed="'+on+'">'+(on?'★ 헷갈림 저장됨':'☆ 헷갈림')+'</button>'
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest?.('[data-doubt]');if(!b)return;
  const q=D.find(x=>x.id===b.dataset.doubt);if(q)toggle(q,+b.dataset.picked)
 });
 const expanded=new Set();
 function ranked(map){
  return [...map.values()].map(g=>{
   const rate=g.h*100/g.n;
   return {...g,rate,percent:Math.floor(g.h*1000/g.n)/10+'%',status:rate>=80?'안정':rate>=60?'보완':'취약'}
  }).sort((a,b)=>a.rate-b.rate||b.n-a.n)
 }
 function rates(){
  const groups=new Map();
  for(const q of D){
   const t=totals.get(q.id);if(!t||!t[0])continue;
   const subject=SN[q.subj]||q.subj,topic=topicFor(q)[1],id=subject+' · '+topic;
   const g=groups.get(id)||{subject,topic,id,n:0,h:0,children:new Map()};
   const name=subtopicFor(q,topic);
   const child=g.children.get(name)||{id:name,n:0,h:0,items:[]};
   child.items.push({label:ref(q)+' · '+(q.k||name),n:t[0],h:t[1]});
   child.n+=t[0];child.h+=t[1];g.children.set(name,child);
   g.n+=t[0];g.h+=t[1];groups.set(id,g)
  }
  return ranked(groups).map(g=>({...g,children:ranked(g.children)}))
 }
 document.addEventListener('click',e=>{
  const row=e.target.closest?.('.rates tr[data-topic]');if(!row)return;
  const id=row.dataset.topic,open=!expanded.has(id);
  if(open)expanded.add(id);else expanded.delete(id);
  row.querySelector('button').setAttribute('aria-expanded',String(open));
  row.parentElement.querySelectorAll('.subrate').forEach(r=>r.hidden=!open)
 });
 function groupRows(g){
  const cells=x=>`<td>${x.n}</td><td>${x.h}</td><td>${x.percent}</td><td><b class="level" data-level="${x.status}">${x.status}</b></td>`;
  const open=expanded.has(g.id);
  return `<tbody><tr data-topic="${esc(g.id)}"><td><button type="button" aria-expanded="${open}"><small>${esc(g.subject)} · 세부 ${g.children.length}개</small>${esc(g.topic)}</button></td>${cells(g)}</tr>
   ${g.children.map(c=>`<tr class="subrate" ${open?'':'hidden'}><td><details><summary>${esc(c.id)}</summary>${c.items.map(x=>`<small>${esc(x.label)}<br>${x.n}회 중 ${x.h}회 정답</small>`).join('')}</details></td>${cells(c)}</tr>`).join('')}</tbody>`
 }
 function table(groups){
  const n=groups.reduce((s,g)=>s+g.n,0),h=groups.reduce((s,g)=>s+g.h,0);
  const lights='<div class="lights">'+['취약','보완','안정'].map(v=>'<b class="level" data-level="'+v+'">'+v+' '+groups.filter(g=>g.status===v).length+'개</b>').join('')+'</div>';
  return '<section class="rates"><div class="row"><strong>개념별 정답률</strong><b>'+(n?h+' / '+n+' 정답 · '+Math.floor(h*1000/n)/10+'%':'집계 전')+'</b></div>'+lights+
   (n?'<p class="score">개념을 누르면 세부 정답률이, 세부 개념을 누르면 출제 문항이 보여요. 펼친 개념의 세부 정답률은 PDF에도 포함돼요.</p><table><thead><tr><th>개념</th><th>풀이</th><th>정답</th><th>정답률</th><th>상태</th></tr></thead>'+groups.map(groupRows).join('')+'</table>':'<p>문제를 풀면 정답률이 낮은 개념부터 표시돼요.</p>')+
   '<p class="score">80% 이상 안정 · 60% 이상 80% 미만 보완 · 60% 미만 취약<br>기능 추가 이후의 풀이 횟수 기준입니다. 재풀이·복습·제출한 모의고사를 포함해요. 미응답은 모의고사에서만 오답으로 집계해요. 풀이가 적은 개념은 참고용으로 봐 주세요.</p></section>'
 }
 function core(q){
  return (q.e||'').split('[선지별 해설]')[0].replace(/^[\s\S]*?\[핵심 개념[^\]]*\]/,'').trim()
 }
 const ref=q=>q.year+'년 '+q.type+' '+q.n+'번';
 function card(q){
  const lines=((q.e||'').split('[선지별 해설]')[1]||'').split(/\n\s*\[/)[0].trim().split(/\n(?=[①②③④⑤])/);
  const picked=flags.get(q.id)||wrong[q.id];
  const options=q.c.map((c,i)=>({c,k:i+1,hit:correct(q,i+1),why:(lines.find(l=>l.startsWith(CH[i]))||'').slice(1).trim().replace('(정답 선택지) ','')}));
  if(!hidden)options.sort((a,b)=>Number(b.hit)-Number(a.hit)||Number(b.k===picked)-Number(a.k===picked));
  return '<article class="card memo"><div class="meta"><span>'+esc(ref(q))+'</span><button class="btn" data-forget="'+esc(q.id)+'">암기장 해제</button></div><strong>'+esc(q.k||topicFor(q)[1])+'</strong>'+
   (q.img?'<img loading="lazy" class="q-img" src="'+esc(q.img)+'" alt="기출문제">':'<p>'+esc(q.q)+'</p>')+
   '<div class="pair">'+options.map(o=>'<div '+(!hidden&&o.hit?'class="answer"':'')+'><b>'+CH[o.k-1]+' '+esc(o.c)+'</b>'+(hidden?'':'<p>'+(o.hit?'정답 선지 · ':'')+(o.k===picked?'내 선택 · ':'')+esc(o.why)+'</p>')+'</div>').join('')+'</div>'+
   (hidden?'':'<p class="keyIdea">'+esc(core(q))+'</p><details><summary>해설 전체 보기</summary><p>'+esc(q.e)+'</p></details>')+'</article>'
 }
 function compareConcepts(group){
  const unique=new Map(group.items.map(q=>[q.k,q]));
  const list=[...unique.values()];
  if(list.length===1){
   const q=list[0],topic=topicFor(q)[1];
   const tokens=x=>new Set((x.k||'').toLowerCase().match(/[a-z0-9]+|[가-힣]{2,}/g)||[]);
   const main=tokens(q);
   const candidates=D.filter(x=>x.subj===q.subj&&x.k&&x.k!==q.k&&topicFor(x)[1]===topic&&core(x));
   const rank=x=>[...tokens(x)].filter(t=>main.has(t)).length+(core(x).includes(q.k)?2:0);
   candidates.sort((a,b)=>rank(b)-rank(a)||core(a).length-core(b).length);
   if(candidates.length)list.push(candidates[0])
  }
  if(list.length<2)return '';
  return '<div class="pair">'+list.map(q=>'<div><small>'+ (unique.has(q.k)?'내가 표시한 개념':'관련 기출 개념')+' · '+esc(ref(q))+'</small><br><b>'+esc(q.k)+'</b>'+(hidden?'':'<p>'+esc(core(q))+'</p>')+'</div>').join('')+'</div>'
 }
 function renderBook(){
  const all=D.filter(q=>flags.has(q.id));
  $('#bookInfo').textContent='저장한 문제 '+all.length+'문항';
  if($('#bookView').hidden)return;
  const term=$('#bookSearch').value.trim().toLowerCase(),sub=$('#bookSubject').value;
  const groups=new Map();
  for(const q of all){
   const [,topic,tip]=topicFor(q),id=(SN[q.subj]||q.subj)+' · '+topic;
   if(sub!=='all'&&sub!==q.subj||![id,q.k,q.q,...q.c,q.e].join(' ').toLowerCase().includes(term))continue;
   if(!groups.has(id))groups.set(id,{tip,items:[]});
   groups.get(id).items.push(q)
  }
  const sorted=[...groups].sort((a,b)=>b[1].items.length-a[1].items.length);
  if(!groups.has(openId))openId=sorted[0]?.[0]||'';
  $('#bookList').innerHTML=sorted.map(([id,g])=>'<button class="btn" aria-pressed="'+(id===openId)+'" data-group="'+esc(id)+'">'+esc(id)+' · '+g.items.length+'</button>').join('');
  const group=groups.get(openId);
  $('#bookCards').innerHTML=group?'<div class="card"><b>'+esc(openId)+'</b><p>'+esc(group.tip)+'</p>'+
   compareConcepts(group)+'</div>'+group.items.map(card).join(''):'<div class="card empty">'+(all.length?'검색 조건에 맞는 문제가 없어요.':'맞힌 문제도 저장할 수 있어요. 문제 옆의 ☆ 헷갈림을 누르면 여기에 모여요.')+'</div>'
 }
 $('#bookSearch').oninput=renderBook;$('#bookSubject').onchange=renderBook;
 $('#bookHide').onclick=()=>{hidden=!hidden;$('#bookHide').textContent=hidden?'정답·해설 보기':'정답·해설 가리기';renderBook()};
 $('#bookList').onclick=e=>{const b=e.target.closest('[data-group]');if(b){openId=b.dataset.group;renderBook()}};
 $('#bookCards').onclick=e=>{const b=e.target.closest('[data-forget]');if(b){const q=D.find(p=>p.id===b.dataset.forget);if(q&&flags.has(q.id))toggle(q)}};
 load(rows);
 return {editable,revise,saveRound,marked:q=>flags.has(q.id),button,count,toggle,rates,table,isExpanded:id=>expanded.has(id),renderBook,load,owns,local(){load(readLocal())},
  merge(add,s){
   for(const [id,r] of readLocal()){
    if(!isSheet(id)){if(!r.deleted)add(id,r);continue}
    // Guest sheets have stable IDs, so re-importing does not double-count.
    if(!s.rows.has(id)&&!s.pending[id])add(id,r);
    else if(session===s&&(s.pending[id]||s.rows.get(id)).t!==r.t)enqueue(id,r)
   }
  }}
}
