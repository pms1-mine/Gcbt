let firebaseConfig=window.cbtConfig || null;
const D=window.cbtQuestions;
if(!D||D.length!==720||new Set(D.map(p=>p.id)).size!==720){
 document.querySelector('#main').textContent='문항 로딩이 완료되지 않았습니다. 인터넷 연결 후 새로고침하세요.';
 throw Error('Question bank incomplete');
}
const SN={정보:'정보보호론',컴일:'컴퓨터일반'},CH=['①','②','③','④','⑤'];
const $=s=>document.querySelector(s);
const LS={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let certainty={};
let notes=LS.get('cbt-notes',{}),wrong=LS.get('cbt-wrong',{}),mode='all',ans={},list=[],i=0;
const opts=(el,label,vals,f)=>{el.innerHTML=`<option value="all">${label} 전체</option>`+vals.map(v=>`<option value="${esc(v)}">${esc(f?f(v):v)}</option>`).join('')};
const uniq=k=>[...new Set(D.map(p=>p[k]))];
function fill(){const se=[$('#fs'),$('#fy'),$('#ft'),$('#fyEnd')],old=se.map(e=>e.value);opts(se[0],'과목',uniq('subj'),v=>SN[v]||v);opts(se[1],'연도',uniq('year').sort(),v=>/^\d+$/.test(v)?v+'년':v);opts(se[3],'연도',uniq('year').sort(),v=>v+'년');opts(se[2],'시험',uniq('type'));old.forEach((v,n)=>{if(v)se[n].value=v;if(se[n].value!==v)se[n].value='all'})}
fill();
function setTheme(t){document.documentElement.dataset.theme=t;$('#theme').textContent=t==='dark'?'☀️':'🌙';LS.set('cbt-theme',t)}
setTheme(LS.get('cbt-theme',matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'));
$('#theme').onclick=()=>setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark');
function changeRange(e){
 const start=$('#fy'),end=$('#fyEnd');
 if(start.value!=='all'&&end.value!=='all'&&start.value>end.value){
  if(e.target===start)end.value=start.value;else start.value=end.value
 }
 build()
}
$('#allYears').onclick=()=>{$('#fy').value=$('#fyEnd').value='all';build()};
function build(){
  $('#passHint').hidden=true;
  const end=$('#fyEnd').value;
  const s=$('#fs').value,y=$('#fy').value,t=$('#ft').value;
  list=D.filter(p=>(s==='all'||p.subj===s)&&(y==='all'||p.year>=y)&&(end==='all'||p.year<=end)&&(t==='all'||p.type===t));
  if(mode!=='all')list=list.filter(p=>wrong[p.id]);
  if(mode==='retry')list.forEach(p=>{delete ans[p.id];delete certainty[p.id]});
  if(mode==='review')list.forEach(p=>ans[p.id]=wrong[p.id]===9?0:wrong[p.id]);
  if($('#rand').checked){for(let a=list.length-1;a>0;a--){const b=Math.floor(Math.random()*(a+1));[list[a],list[b]]=[list[b],list[a]]}}
  i=0;render();
}
const accepted=q=>q.answers?.length?q.answers:[q.a];
const correct=(q,a)=>accepted(q).includes(a);
const symbols=q=>accepted(q).map(n=>CH[n-1]).join(' · ');
function pick(k){const q=list[i];if(!q||ans[q.id]!==undefined)return;ans[q.id]=k;if(k>0){const c=certainty[q.id]||0;learning.count([[q,k,c]],certainty);recordWrong(q.id,correct(q,k)?0:k,c);if(!$('#an').hidden){$('#an').hidden=true;analyze(false)}}render()}
function render(){
  const q=list[i],m=$('#main');
  $('#wrongTotal').textContent=$('#wc').textContent=D.filter(p=>wrong[p.id]).length;document.querySelectorAll('[data-m]').forEach(b=>b.classList.toggle('on',b.dataset.m===mode));
  $('#rangeCount').textContent=list.length+'문항 선택';
  const done=list.filter(p=>ans[p.id]>0),right=done.filter(p=>correct(p,ans[p.id])).length;
  $('#score').textContent=list.length?`${done.length}/${list.length}문제 풀이 · 정답 ${right}`:'';
  $('#grid').innerHTML=list.map((p,n)=>{const a=ans[p.id];return `<button class="${a===undefined?'':a===0?'sk':correct(p,a)?'ok':'no'} ${n===i?'cur':''}" data-n="${n}">${n+1}</button>`}).join('');
  if(!q){m.innerHTML=`<div class="card empty">${mode==='all'?'조건에 맞는 문제가 없습니다.':'저장된 오답이 없습니다. 🎉'}</div>`;return}
  const a=ans[q.id],has=a!==undefined;
  let h=`<section class="card"><div class="meta"><span>${/^\d+$/.test(q.year)?q.year+'년 ':''}${esc(q.type)}${/직$/.test(q.type)?' 9급':''} · ${esc(SN[q.subj]||q.subj)}</span><span>${esc(q.n)}번 (${i+1}/${list.length})</span></div>`;
  h+=learning.button(q,a)+tracker.button(q);
  if(q.img)h+=`<img class="q-img" src="${q.img}" alt="문제 ${esc(q.n)}번 이미지">`;else h+=`<p class="q">${esc(q.q)}</p>`;
  if(mode!=='review')h+=tracker.picker(certainty[q.id],has&&(!a||!learning.editable(certainty,q)));
  const bt=(k,inner)=>`<button class="ch ${has&&correct(q,k+1)?'ok':''} ${has&&a===k+1&&!correct(q,a)?'no':''}" data-k="${k+1}" ${has?'disabled':''}>${inner}</button>`;
  if(q.img)h+=`<div class="nums">${[0,1,2,3].map(k=>bt(k,`<b>${CH[k]}</b>`)).join('')}</div>`;
  else h+=q.c.map((c,k)=>bt(k,`<b>${CH[k]}</b><span>${esc(c)}</span>`)).join('');
  h+='</section>';
  if(has){
    h+=`<section class="card sol"><div class="banner ${a===0?'sk':correct(q,a)?'ok':'no'}">${a===0?'정답 확인':correct(q,a)?'⭕ 정답입니다!':'❌ 오답입니다.'} 정답: ${symbols(q)}</div>`;
    if(a&&mode!=='review'&&certainty[q.id]>=2)h+='<p class="score">비교 암기장에 저장 · 다음 날부터 복습</p>';
    if(a&&mode!=='review'&&certainty[q.id]===1&&!correct(q,a))h+='<p class="score">🔴 확신한 오답 · 복습일에 우선 출제</p>';
    const schedule=reviews.hint(q.id);
    if(schedule)h+='<div class="score" style="margin:0 0 12px">'+schedule+'</div>';
    if(q.k)h+=`<span class="tag">${esc(q.k)}</span>`;
    h+=`<h3>해설</h3><p>${esc(q.e)}</p><div class="notes"><h3>✏️ 나의 풀이·팁</h3>`;
    h+=(notes[q.id]||[]).map((n,x)=>`<div class="note">${esc(n.t)}<small>${esc(n.d)}</small><button class="x" data-del="${x}" aria-label="삭제">✕</button></div>`).join('');
    h+=`<textarea id="nt" placeholder="풀이 과정이나 암기 팁을 적어 보세요."></textarea><div class="row"><span class="score">${session?'로그인 계정에 동기화됩니다.':'이 브라우저에 저장됩니다.'}</span><button class="btn pri" id="sv">추가 저장</button></div></div></section>`;
  }else h+=`<div style="text-align:right;margin-bottom:12px"><button class="btn" id="peek">정답만 보기</button></div>`;
  h+=`<div class="nav"><button class="btn" id="pv" ${i?'':'disabled'}>◀ 이전</button><button class="btn pri" id="nx" ${i<list.length-1?'':'disabled'}>다음 ▶</button></div><div style="height:12px"></div>`;
  m.innerHTML=h;
}
$('#main').onclick=e=>{
  const t=e.target.closest('button');if(!t)return;const q=list[i];
  if(t.dataset.finish&&t.dataset.finish===q?.id){tracker.changeState(q,!tracker.skipped(q.id));return}
  if(t.dataset.cert&&mode!=='review'){
   const c=+t.dataset.cert,next=certainty[q.id]===c?0:c;
   if(ans[q.id]!==undefined&&!learning.revise(certainty,q,next))return;
   certainty[q.id]=next;refresh();return
  }
  if(t.dataset.k)pick(+t.dataset.k);
  else if(t.id==='peek')pick(0);
  else if(t.id==='pv'&&i>0){i--;render();scrollTo(0,0)}
  else if(t.id==='nx'&&i<list.length-1){i++;render();scrollTo(0,0)}
  else if(t.id==='sv'){const v=$('#nt').value.trim();if(!v)return;const n={id:crypto.randomUUID(),t:v,d:new Date().toLocaleString('ko-KR')};(notes[q.id]=notes[q.id]||[]).push(n);recordNote(q.id,n,false);render()}
  else if(t.dataset.del){const [n]=notes[q.id].splice(+t.dataset.del,1);recordNote(q.id,n,true);render()}
};
$('#grid').onclick=e=>{const t=e.target.closest('button');if(t){i=+t.dataset.n;render();scrollTo(0,0)}};
['#fs','#fy','#fyEnd','#ft','#rand','#shuf'].forEach(s=>$(s).addEventListener(s==='#shuf'?'click':'change',changeRange));
$('#rst').onclick=()=>{ans={};certainty={};render()};
document.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{mode=b.dataset.m;build()});
const BASE=D.length,msg=t=>$('#msg').textContent=t;
let extra=[];
const DB={open:()=>new Promise((r,j)=>{const q=indexedDB.open('cbt',1);q.onupgradeneeded=()=>q.result.createObjectStore('x');q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error)}),
async get(){try{const d=await DB.open();return await new Promise(r=>{const q=d.transaction('x').objectStore('x').get('extra');q.onsuccess=()=>r(q.result||[]);q.onerror=()=>r([])})}catch(e){return[]}},
async set(v){const d=await DB.open();try{await new Promise((r,j)=>{const tx=d.transaction('x','readwrite');tx.oncomplete=r;tx.onabort=()=>j(tx.error);tx.objectStore('x').put(v,'extra')})}finally{d.close()}}};
function merge(a){a.forEach(o=>{const k=D.findIndex(x=>x.id===o.id);k>=0?D[k]=o:D.push(o)})}
async function readZip(file){
  const data=new Uint8Array(await file.arrayBuffer()),v=new DataView(data.buffer);
  const u16=i=>v.getUint16(i,true),u32=i=>v.getUint32(i,true);
  let end=data.length-22;
  while(end>=0 && (u32(end)!==0x06054b50 || end+22+u16(end+20)!==data.length)) end--;
  if(end<0)throw Error('ZIP 형식을 확인하세요.');
  const entries=[],decoder=new TextDecoder();
  let pos=u32(end+16);
  for(let n=0;n<u16(end+10);n++){
    if(u32(pos)!==0x02014b50)throw Error('ZIP 목록이 손상되었습니다.');
    const len=u16(pos+28),name=decoder.decode(data.subarray(pos+46,pos+46+len)).replaceAll('\\','/');
    entries.push({name,method:u16(pos+10),size:u32(pos+20),raw:u32(pos+24),offset:u32(pos+42),crc:u32(pos+16),locked:u16(pos+8)&1});
    pos+=46+len+u16(pos+30)+u16(pos+32);
  }
  const table=Uint32Array.from({length:256},(_,k)=>{for(let i=0;i<8;i++)k=(k>>>1)^((k&1)?0xedb88320:0);return k});
  async function unpack(e){
    if(e.locked||![0,8].includes(e.method))throw Error('암호화되지 않은 일반 ZIP을 사용하세요.');
    const p=e.offset,start=p+30+u16(p+26)+u16(p+28);
    let bytes=data.subarray(start,start+e.size);
    if(e.method===8){
      const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
      bytes=new Uint8Array(await new Response(stream).arrayBuffer());
    }
    let crc=-1;
    for(const b of bytes)crc=(crc>>>8)^table[(crc^b)&255];
    if(bytes.length!==e.raw||(~crc>>>0)!==e.crc)throw Error(e.name+' 손상');
    return bytes;
  }
  const jf=entries.find(e=>/(^|\/)problems\.json$/i.test(e.name))||entries.find(e=>/\.json$/i.test(e.name));
  if(!jf)throw Error('problems.json이 없습니다.');
  const js=JSON.parse(decoder.decode(await unpack(jf)));
  const root=jf.name.slice(0,jf.name.lastIndexOf('/')+1);
  async function getImage(path){
    path=path.replaceAll('\\','/').replace(/^\.\//,'');
    const e=entries.find(x=>x.name===root+path)||entries.find(x=>x.name.split('/').pop()===path.split('/').pop());
    if(!e||! /\.(png|jpe?g|webp|gif)$/i.test(e.name))throw Error('이미지를 찾을 수 없습니다. '+path);
    const bytes=await unpack(e),type='image/'+e.name.split('.').pop().toLowerCase().replace('jpg','jpeg');
    return new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.readAsDataURL(new Blob([bytes],{type}))});
  }
  return {js,getImage};
}
const base=D.slice(),key=p=>JSON.stringify([String(p.year),p.type,p.subj,String(p.n)]);
const ids=new Map(base.map(p=>[key(p),p.id]));
function restore(){
  D.splice(0,D.length,...base);merge(extra);fill();build();reviews.update();$('#an').hidden=true;
}
function busy(b){$('#addz').disabled=$('#clrz').disabled=b}
async function addFile(f){
  busy(true);msg('문제 확인 중…');
  try{
    const {js,getImage}=/\.json$/i.test(f.name)?{js:JSON.parse(await f.text())}:await readZip(f);
    const arr=Array.isArray(js)?js:js.problems;
    if(!Array.isArray(arr)||!arr.length)throw Error('문제 목록이 비어 있습니다.');
    const saved=new Map(extra.map(p=>[p.id,p])),seen=new Set();
    let added=0;
    for(const [n,p] of arr.entries()){
      const m=/(\d{4})\s*년?\s*(국가직|지방직)/.exec(p.exam||'');
      const c=p.choices||p.options||[],a=Number(p.answer);
      const subj=({'정보보호론':'정보','컴퓨터일반':'컴일'})[p.subject]||p.subject||'기타';
      const o={year:m?m[1]:String(p.year||'기타'),type:m?m[2]:p.type||p.exam||'기타',subj,n:p.number||n+1,q:p.question_text||p.question||'',c,a,e:p.explanation||'',k:p.key_concept||'',img:null};
      if(p.use_image||!c.length){
        if(!getImage)throw Error('이미지 문항이 있어 ZIP 파일이 필요합니다.');
        o.img=await getImage(p.image||'');
      }
      if(!Number.isInteger(a)||a<1||a>(c.length||4)||(!o.img&&!o.q))throw Error((n+1)+'번째 문항의 정답 또는 지문을 확인하세요.');
      o.id=ids.get(key(o))||'x2_'+key(o);
      if(seen.has(o.id))throw Error('중복 문항 '+(p.exam||'')+' '+o.n+'번');
      seen.add(o.id);if(ids.has(key(o)))continue;
      o.answers=(p.answer_values||[a]).map(Number);
      if(!saved.has(o.id)&&!ids.has(key(o)))added++;
      saved.set(o.id,o);
    }
    if(!saved.size){msg('이미 내장된 문제입니다. 기본 720문제가 유지됩니다.');return}
    const next=[...saved.values()];await DB.set(next);extra=next;
    mode='all';for(const s of ['#fs','#fy','#fyEnd','#ft'])$(s).value='all';
    const years=new Set(next.filter(p=>seen.has(p.id)).map(p=>p.year));
    restore();if(years.size===1){$('#fy').value=$('#fyEnd').value=[...years][0];build()}
    msg('신규 '+added+'문제 · 기존 '+(arr.length-added)+'문제 유지 · 총 '+D.length+'문제');
  }catch(e){msg('추가 실패: '+e.message)}finally{busy(false)}
}
function analyze(scroll=true){
  const an=$('#an');
  if(!an.hidden){an.hidden=true;return}
  an.hidden=false;
  const W=D.filter(p=>wrong[p.id]);
  const report=buildReport(W);
  const cnt=f=>{const m={};W.forEach(p=>{const k=f(p)||'기타';m[k]=(m[k]||0)+1});return Object.entries(m).sort((a,b)=>b[1]-a[1])};
  const bars=a=>a.slice(0,8).map(([k,v])=>`<div class="bar"><span title="${esc(k)}">${esc(k)}</span><i style="width:${v/a[0][1]*100}%"></i><b>${v}</b></div>`).join('');
  const bs=cnt(p=>SN[p.subj]||p.subj),be=cnt(p=>(/^\d+$/.test(p.year)?p.year+'년 ':'')+p.type);
  const solved=D.filter(p=>ans[p.id]>0),ok=solved.filter(p=>correct(p,ans[p.id])).length;
  const items=W.map(p=>{const n=(notes[p.id]||[]).map(x=>x.t).join(' / ');return `[${p.year} ${p.type} ${SN[p.subj]||p.subj} ${p.n}번] 핵심개념: ${p.k||'-'}\n문제: ${p.img?'(이미지 문항)':p.q}\n${p.c.map((c,k)=>CH[k]+' '+c).join('  ')}\n내 답: ${wrong[p.id]===9?'이전 오답':CH[wrong[p.id]-1]} / 정답: ${symbols(p)}\n해설: ${p.e}${n?'\n내 메모: '+n:''}`}).join('\n\n');
  const pr=`나는 공무원 9급 정보보호론·컴퓨터일반 기출문제를 푸는 수험생이야. 아래는 내가 틀린 문제 ${W.length}개야. 다음을 분석해줘.\n1. 어떤 단원·개념에서 많이 틀렸는지 (취약 영역 순위)\n2. 각 문제를 왜 틀렸는지 추정 (개념 혼동, 암기 부족, 선지 함정, 문제 해석 실수 등)과 공통 패턴\n3. 취약 영역별 공부 방법과 1주일 학습 계획\n4. 오답 복습 방법과 시험 직전 점검 요령\n\n${items}`;
  an.innerHTML=`<h2 style="font-size:1.05rem;margin:0">📊 오답 분석</h2>
${reportView(report)}
<details class="weak" ${W.length?'':'hidden'}><summary>전체 기록의 과목별·시험별 분포</summary>${bars(bs)}${bars(be)}</details>
<div class="online" ${W.length?'':'hidden'}>
<h3>🤖 ChatGPT로 더 자세히 분석하기</h3>
<p class="score">이 페이지는 ChatGPT 계정에 직접 연결할 수 없습니다. 아래 요청문을 복사해 로그인한 ChatGPT에 붙여넣으세요. 틀린 모든 문제가 개수 제한 없이 포함됩니다.</p>
<textarea id="pr" readonly></textarea>
<div class="row"><span id="cpm" class="score"></span><span><button class="btn" id="cp">요청문 복사</button> <a class="btn pri" id="gpt" href="https://chatgpt.com/" target="_blank" rel="noopener" style="text-decoration:none;display:inline-block">복사 후 ChatGPT 열기</a></span></div></div>`;
  $('#pdf').onclick=async e=>{
   const btn=e.currentTarget;btn.disabled=true;btn.textContent='PDF 생성 중…';
   try{await downloadReport(report)}catch{an.querySelectorAll('details').forEach(d=>d.open=true);window.print()}
   finally{btn.disabled=false;btn.textContent='PDF 저장'}
  };
  $('#pr').value=pr;
  const cp=()=>{try{navigator.clipboard.writeText(pr).catch(()=>fb())}catch(e){fb()}function fb(){$('#pr').select();document.execCommand('copy')}$('#cpm').textContent='복사했습니다. ChatGPT 입력창에 붙여넣으세요.'};
  $('#cp').onclick=cp;$('#gpt').onclick=cp;
  if(scroll!==false)an.scrollIntoView({behavior:'smooth'});
}
$('#anb').onclick=analyze;
$('#analysisShortcut').onclick=()=>{$('#studyTab').click();$('#an').hidden=true;analyze()};
$('#addz').onclick=()=>$('#zf').click();
$('#zf').onchange=e=>{if(e.target.files[0])addFile(e.target.files[0]);e.target.value=''};
$('#clrz').onclick=async()=>{
  if(!extra.length){msg('추가한 문제가 없습니다. 2018~2026년은 기본 수록입니다.');return}
  if(!confirm('추가한 문제를 삭제할까요? 기본 720문제와 오답·메모는 유지됩니다.'))return;
  busy(true);try{await DB.set([]);extra=[];restore();msg('기본 720문제로 복원했습니다.')}catch(e){msg('삭제 실패 '+e.message)}finally{busy(false)}
};
busy(true);
DB.get().then(a=>{
  extra=a.map(p=>{
    const id=ids.get(key(p))||'x2_'+key(p);
    if(!session&&p.id!==id){
      for(const obj of [notes,wrong])if(obj[p.id]&&!obj[id])obj[id]=obj[p.id];
    }
    return {...p,id};
  }).filter(p=>!ids.has(key(p)));
  if(a.length){if(!session){LS.set('cbt-notes',notes);LS.set('cbt-wrong',wrong)}restore()}
  else build()
  msg('2018~2026년 기본 720문제 · 총 '+D.length+'문제');
}).finally(()=>busy(false));
document.addEventListener('keydown',e=>{
  if($('#practice').hidden||$('#resetDialog').open||$('#goHome').open)return;
  if(/TEXTAREA|SELECT/.test(e.target.tagName))return;
  if(/^[1-4]$/.test(e.key))pick(+e.key);
  else if(e.key==='ArrowRight'&&i<list.length-1){i++;render()}
  else if(e.key==='ArrowLeft'&&i>0){i--;render()}
});
const tracker=createTracker();
const learning=createLearning();
build();
let session=null,auth,api,db,stopAuth,connection=0;
const attendanceKey='gcbt.attendance.v1';
const validDay=id=>typeof id==='string' && /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(id);
let redrawDays=()=>{};
function statusText(t){
 $('#cloudStatus').textContent=t;
 $('#daySync').textContent=session?t:'이 브라우저에 저장'
}
function keep(key,value){
 try{localStorage.setItem(key,JSON.stringify(value));return true}
 catch{statusText('브라우저 저장 실패 · 저장 공간 또는 설정을 확인하세요');return false}
}
const reviews=createReviews();
const resetDialog=$('#resetDialog');
$('#resetWrong').onclick=()=>resetDialog.showModal();
$('#resetNo').onclick=()=>resetDialog.close();
$('#resetYes').onclick=()=>{
 if(!resetDialog.open)return;
 resetDialog.close();
 if(session){
  if(!session.ready||session.error||!navigator.onLine){
   alert('동기화가 완료된 후 다시 시도해 주세요.');return
  }
  reviews.clear();
  for(const q of Object.keys(wrong))session.pending['w_'+encodeURIComponent(q)]={q,k:0};
  if(!keep(session.key,session.pending))alert('임시 저장 실패 · 전송을 확인하기 전 페이지를 닫지 마세요.');
  flush(session);notice(session)
 }else if(!reviews.clear()||!keep('cbt-wrong',{})){
  alert('오답을 초기화하지 못했습니다. 브라우저 저장 설정을 확인하세요.');return
 }
 for(const q of D)if(wrong[q.id]&&ans[q.id]!==undefined&&!correct(q,ans[q.id]))delete ans[q.id];
 wrong={};reviews.resetView();
 $('#an').hidden=true;$('#an').innerHTML='';
 if(mode==='all')refresh();else build()
};
function recordWrong(q,k,c=0){
 const had=!!wrong[q];
 if(k)wrong[q]=k;else delete wrong[q];
 reviews.record(q,k||c>=2,had);
 if(!session){keep('cbt-wrong',wrong);return}
 enqueue('w_'+encodeURIComponent(q),{q,k});
}
function recordNote(q,n,deleted){
 if(!session){keep('cbt-notes',notes);return}
 enqueue('n_'+n.id,deleted?{q,deleted:true}:{q,t:n.t,d:n.d,deleted:false});
}
function notice(s){
 if(session!==s)return;
 const count=Object.keys(s.pending).length;
 statusText(s.error||(!navigator.onLine?'오프라인 · 재연결 대기':!s.ready?'서버 확인 중':count?'전송 대기 '+count+'건':'동기화 완료'));
 $('#importLocal').hidden=!s.ready;
 $('#reconnect').hidden=!s.error;
}
function enqueue(id,data){
 const s=session;
 s.pending[id]=data;
 if(!keep(s.key,s.pending))s.error='임시 저장 실패 · 전송 확인 전 페이지를 닫지 마세요';
 flush(s);notice(s);
}
function flush(s){
 if(session!==s||!s.ready||s.error||!navigator.onLine)return;
 for(const [id,value] of Object.entries(s.pending)){
  if(s.active.has(id))continue;
  s.active.add(id);
  api.setDoc(api.doc(s.ref,id),value).then(()=>{
   if(session!==s)return;
   s.active.delete(id);
   if(s.pending[id]===value){delete s.pending[id];keep(s.key,s.pending)}
   notice(s);flush(s)
  }).catch(e=>{s.active.delete(id);fail(s,e)});
 }
}
function fail(s,e){
 if(session!==s)return;
 s.error=e.code==='permission-denied'?'접근 거부 · Firestore 규칙을 확인하세요':'동기화 보류 · '+(e.code||'네트워크 확인');
 notice(s)
}
function refresh(){
 const field=$('#nt'),draft=field?.value,pos=field?.selectionStart,focus=field&&document.activeElement===field,cur=list[i]?.id;
 if(mode==='review'){
  const old=i;build();const idx=list.findIndex(x=>x.id===cur);i=idx>=0?idx:Math.max(0,Math.min(old,list.length-1));
 }
 render();
 if(field&&$('#nt')&&list[i]?.id===cur){$('#nt').value=draft;if(focus){$('#nt').focus({preventScroll:true});$('#nt').setSelectionRange(pos,pos)}}
 if(!$('#an').hidden){$('#an').hidden=true;analyze(false)}
}
function applyRecords(s){
 const w=Object.create(null),n=Object.create(null);
 const days=new Set();
 const rows=new Map([...s.rows,...Object.entries(s.pending)]);
 for(const [id,r] of rows){
  if(typeof r.q!=='string'||learning.owns(id))continue;
  if(id==='a_'+r.q && validDay(r.q) && r.marked===true)days.add(r.q);
  if(id.startsWith('w_')&&!id.startsWith('w_review_')&&r.k>0)w[r.q]=r.k;
  if(id.startsWith('n_')&&!r.deleted&&typeof r.t==='string')(n[r.q]??=[]).push({id:id.slice(2),t:r.t,d:r.d});
 }
 const changed=days.size!==s.days.size||[...days].some(d=>!s.days.has(d));
 s.days=days;
 if(changed)redrawDays();
 wrong=w;notes=n;learning.load(rows);reviews.load(rows);refresh()
}
function changeUser(u){
 if(resetDialog.open)resetDialog.close();
 reviews.resetView();
 session?.stop?.();session=null;
 $('#who').textContent=u?.email||'로그인 전 기록은 이 브라우저에만 저장됩니다.';
 $('#login').hidden=!!u;$('#out').hidden=!u;$('#importLocal').hidden=$('#reconnect').hidden=true;
 $('#an').hidden=true;$('#an').innerHTML='';ans={};certainty={};mode='all';
 if(!u){wrong=LS.get('cbt-wrong',{});notes=LS.get('cbt-notes',{});statusText('기기 저장');learning.local();reviews.localUser();redrawDays();build();return}
 const key='cbt-pending:'+firebaseConfig.projectId+':'+u.uid;
 const s=session={key,days:new Set(),ref:api.collection(db,'cbtUsers',u.uid,'records'),active:new Set(),pending:LS.get(key,{}),rows:new Map(),ready:false,error:''};
 notes={};wrong={};redrawDays();build();applyRecords(s);notice(s);
 s.stop=api.onSnapshot(s.ref,{includeMetadataChanges:true},snap=>{
  if(session!==s)return;
  if(!snap.metadata.fromCache)s.ready=true;
  s.rows=new Map(snap.docs.map(d=>[d.id,d.data()]));
  applyRecords(s);flush(s);notice(s)
 },e=>fail(s,e))
}
$('#importLocal').onclick=async()=>{
 const s=session;if(!s?.ready)return;
 const w=LS.get('cbt-wrong',{}),n=LS.get('cbt-notes',{});
 const old=LS.get('infosec_cbt_2026_06_D_v1',null);
 if(old)for(let num=1;num<=20;num++){
  const suffix=String(num).padStart(2,'0'),id='2026-06-local9-D-'+suffix,q='y2026_r03_q'+suffix;
  const tip=old.tips?.[id],k=old.userAnswers?.[id],count=old.wrongCounts?.[id]||0;
  if(count>0&&!w[q])w[q]=Number.isInteger(k)&&k>=0&&k<4&&!correct(D.find(p=>p.id===q),k+1)?k+1:9;
  if(tip?.trim())(n[q]??=[]).push({t:tip,d:'이전 지방직 암기팁'});
 }
 if(!confirm($('#who').textContent+' 계정에 이 브라우저의 로그인 전 오답·메모·출석·암기장·풀이 통계·회독을 합칠까요? 기존 서버 기록과 삭제 내역은 유지됩니다.'))return;
 let added=0;
 function add(id,r){if(session===s&&!s.rows.has(id)&&!s.pending[id]){enqueue(id,r);added++}}
 for(const [q,arr] of Object.entries(n)){
  for(const note of arr){
   if(!note.t)continue;
   const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify([q,note.t,note.d])));
   const id='n_old'+Array.from(new Uint8Array(bytes),v=>v.toString(16).padStart(2,'0')).join('');
   add(id,{q,t:note.t,d:note.d||'',deleted:false})
  }
 }
 for(const q of new Set(LS.get(attendanceKey,[])))if(validDay(q))add('a_'+q,{q,marked:true});
 learning.merge(add,s);
 reviews.merge(add,s);
 for(const [q,k] of Object.entries(w))if(k>0)add('w_'+encodeURIComponent(q),{q,k});
 if(session===s){applyRecords(s);alert(added+'건을 동기화 목록에 추가했습니다.')}
};
function authError(e){
 const errors={'auth/unauthorized-domain':'Firebase 승인 도메인에 '+location.hostname+' 추가 필요','auth/operation-not-allowed':'Firebase에서 Google 로그인 활성화 필요','auth/popup-blocked':'로그인 팝업을 허용하세요','auth/popup-closed-by-user':'로그인 취소'};
 statusText(errors[e.code]||'연결 실패 · '+(e.code||'인터넷 또는 웹 설정 확인'));
 $('#reconnect').hidden=false
}
async function connect(){
 const version=++connection;
 $('#reconnect').hidden=true;statusText('Firebase 연결 중');
 try{
  const load=name=>import('https://www.gstatic.com/firebasejs/12.7.0/firebase-'+name+'.js');
  const [app,login,fire]=await Promise.all(['app','auth','firestore'].map(load));
  if(version!==connection)return;
  const instance=app.getApps().find(a=>a.name==='Gcbt')||app.initializeApp(firebaseConfig,'Gcbt');
  api=fire;auth=login.getAuth(instance);db=fire.getFirestore(instance);
  $('#login').onclick=()=>login.signInWithPopup(auth,new login.GoogleAuthProvider()).catch(authError);
  $('#out').onclick=()=>{
   if(session&&Object.keys(session.pending).length&&!confirm('미전송 기록이 있습니다. 같은 기기에서 같은 계정으로 다시 로그인해야 전송됩니다. 로그아웃할까요?'))return;
   login.signOut(auth).catch(authError)
  };
  stopAuth?.();stopAuth=login.onAuthStateChanged(auth,changeUser,authError)
 }catch(e){authError(e)}
}
function hasConfig(){
 return !!(firebaseConfig?.apiKey && firebaseConfig?.projectId && firebaseConfig?.appId && firebaseConfig?.authDomain)
}
function missingConfig(){
 $('#setup').hidden=false;
 $('#reconnect').hidden=false;
 statusText('로그인 설정 오류 · 기기 저장')
}
$('#reconnect').onclick=()=>{
 if(session)return changeUser(auth.currentUser);
 if(hasConfig())return connect();
 $('#reconnect').hidden=true;
 $('#setup').hidden=true;
 statusText('로그인 설정 확인 중');
 const script=document.createElement('script');
 script.src='firebase-config.js?retry='+Date.now();
 script.onload=()=>{
  script.remove();
  firebaseConfig=window.cbtConfig;
  if(hasConfig())connect();else missingConfig()
 };
 script.onerror=()=>{script.remove();missingConfig()};
 document.head.appendChild(script)
};
window.addEventListener('online',()=>{if(session){flush(session);notice(session)}});
window.addEventListener('offline',()=>{if(session)notice(session)});
if(hasConfig()){
 if(location.protocol==='https:'||location.hostname==='localhost')connect();
 else statusText('GitHub Pages에서 열면 로그인 가능 · 현재 기기 저장')
}else missingConfig();
