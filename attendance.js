(() => {
 const key='gcbt.attendance.v1';
 const dateFormat=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'});
 function today(){
  const parts=Object.fromEntries(dateFormat.formatToParts(new Date()).map(p=>[p.type,p.value]));
  return parts.year+'-'+parts.month+'-'+parts.day
 }
 const pad=n=>String(n).padStart(2,'0');
 let day=today(), year=Number(day.slice(0,4)), studyScroll=0;
 const pane=$('#attendance'), study=$('#studyView');
 function draw(){
  const days=new Set(LS.get(key,[])),marked=days.has(day);
  const [y,m,d]=day.split('-').map(Number);
  $('#todayTitle').textContent=m+'월 '+d+'일';
  $('#todayState').textContent=marked?'오늘 출석 완료':'아직 출석하지 않았어요';
  $('#markDay').textContent=marked?'오늘 출석 취소':'오늘 공부했어요';
  $('#markDay').setAttribute('aria-pressed',String(marked));
  $('#attYear').textContent=year+'년';
  $('#nextYear').disabled=year>=y;
  $('#prevYear').disabled=year<=Math.min(y,...Array.from(days,k=>Number(k.slice(0,4))));
  let total=0,html='';
  for(let month=1;month<=12;month++){
   const first=new Date(Date.UTC(year,month-1,1)).getUTCDay();
   const length=new Date(Date.UTC(year,month,0)).getUTCDate();
   let n=0,cells=Array.from('일월화수목금토',w=>'<span>'+w+'</span>').join('')+'<span></span>'.repeat(first);
   for(let i=1;i<=length;i++){
    const id=year+'-'+pad(month)+'-'+pad(i),done=days.has(id);
    if(done)n++;
    const label=id+' '+(done?'출석':id>day?'예정':'미기록');
    cells+='<i role="img" title="'+label+'" aria-label="'+label+'" class="'+(done?'studied ':'')+(id===day?'todayCell':id>day?'future':'')+'"></i>'
   }
   total+=n;
   html+='<section class="monthBox '+(y===year&&m===month?'activeMonth':'')+'"><div class="monthTitle"><b>'+month+'월</b><span>'+n+'일</span></div><div class="monthGrid">'+cells+'</div></section>'
  }
  $('#months').innerHTML=html;$('#dayCount').textContent='총 '+total+'일 공부'
 }
 function rollover(){
  const now=today();if(day===now)return false;
  day=now;year=Number(now.slice(0,4));draw();return true
 }
 $('#markDay').onclick=()=>{
  if(rollover())return;
  try{
   const days=new Set(JSON.parse(localStorage.getItem(key)||'[]'));
   if(days.has(day))days.delete(day);else days.add(day);
   localStorage.setItem(key,JSON.stringify([...days].sort()));
  }catch{$('#todayState').textContent='저장 실패 · 브라우저 저장 설정을 확인하세요.';return}
  year=Number(day.slice(0,4));draw()
 };
 $('#prevYear').onclick=()=>{year--;draw()};
 $('#nextYear').onclick=()=>{year++;draw()};
 function switchView(show){
  if(study.hidden===show)return;
  if(show){studyScroll=window.scrollY;rollover();draw()}
  study.hidden=show;pane.hidden=!show;
  $('#studyTab').setAttribute('aria-pressed',String(!show));
  $('#attendanceTab').setAttribute('aria-pressed',String(show));
  scrollTo(0,show?0:studyScroll)
 }
 $('#attendanceTab').onclick=()=>switchView(true);
 $('#studyTab').onclick=()=>switchView(false);
 window.addEventListener('storage',e=>{if(!pane.hidden&&(!e.key||e.key===key))draw()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)rollover()});
 function watchDate(){
  const now=Date.now(),midnight=Date.parse(today()+'T00:00:00+09:00')+86400000;
  setTimeout(()=>{rollover();watchDate()},Math.max(1000,midnight-now+100))
 }
 watchDate()
})();
