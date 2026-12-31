// Each tally sheet keeps the most recent correct and incorrect answer separately.
// Legacy sheets only stored time and correctness of the latest answered attempt.
const daily=(()=>{
 const data=new Map();
 const day=t=>new Date(t+32400000).toISOString().slice(0,10);
 const ref=q=>q.year+'년 '+q.type+' · '+(SN[q.subj]||q.subj)+' '+q.n+'번';
 let filter='all';
 function pair(row){
  const p=Array.isArray(row[12])?row[12].slice(0,4):[0,0,0,0];
  const j=row[11]?0:2;
  if(row[9]>p[j]){p[j]=row[9];p[j+1]=0}
  return p
 }
 function record(old,next,a){
  const p=pair(old),j=next[11]?0:2;
  if(a){p[j]=next[9];p[j+1]=a}
  next[12]=p
 }
 function read(id,row){
  const p=pair(row),v=data.get(id)||[0,0,0,0];
  for(const j of [0,2])if(Number.isSafeInteger(p[j])&&p[j]>v[j]&&p[j]<8640000000000000-32400000){
   v[j]=p[j];v[j+1]=p[j+1]
  }
  data.set(id,v)
 }
 function items(date=day(Date.now())){
  const out=[];
  for(const q of D){
   const v=data.get(q.id);if(!v)continue;
   const hit=v[0]&&day(v[0])===date?v[0]:0,miss=v[2]&&day(v[2])===date?v[2]:0;
   if(hit||miss)out.push({q,hit,miss,a:v[3],time:Math.max(hit,miss)})
  }
  return out.sort((a,b)=>b.time-a.time)
 }
 function card(x){
  const {q,hit,miss,time,a}=x;
  const label=hit&&miss?(hit>=miss?'오답 → 정답':'정답 → 오답'):hit?'정답':'오답';
  const clock=new Date(time+32400000).toISOString().slice(11,16);
  return `<details class="card dayItem" data-id="${esc(q.id)}"><summary>
   <span class="dayBadge ${hit>=miss?'good':'bad'}">${label}</span> <small>${clock} · ${esc(ref(q))}</small>
   <strong>${esc(q.k||q.q||'이미지 문제')}</strong></summary><div class="dayBody"></div></details>`
 }
 function reveal(el){
  const q=D.find(q=>q.id===el.dataset.id),box=el.querySelector('.dayBody');
  if(!q||box.firstChild)return;
  const v=data.get(q.id),bad=day(v[2])===day(Date.now())&&CH[v[3]-1];
  box.innerHTML=(q.img?'<img class="q-img" alt="기출문제와 선택지" src="'+esc(q.img)+'">':'<p class="q">'+esc(q.q)+'</p>'+q.c.map((c,i)=>'<p>'+CH[i]+' '+esc(c)+'</p>').join(''))+
   '<b>'+(bad?'오늘 고른 오답 '+bad+' · ':'')+'정답 '+symbols(q)+'</b><p>'+esc(q.e||'')+'</p>'
 }
 function draw(){
  const date=day(Date.now()),rows=items(date),hits=rows.filter(x=>x.hit),misses=rows.filter(x=>x.miss);
  $('#dailyInfo').textContent=rows.length+'문항 · 정답 '+hits.length+' · 오답 '+misses.length;
  if($('#dailyView').hidden)return;
  $('#dailyDate').textContent=date+' · 한국 시간';
  const list=$('#dailyList'),shown=rows.filter(x=>filter==='all'||x[filter]);
  const opened=new Set(Array.from(document.querySelectorAll('#dailyList details[open]'),el=>el.dataset.id));
  $('#dailyFilters').innerHTML=[['all','전체',rows],['hit','정답',hits],['miss','오답',misses]].map(([key,label,l])=>`<button class="btn" data-filter="${key}" aria-pressed="${filter===key}">${label} ${l.length}</button>`).join('');
  list.innerHTML=shown.map(card).join('')||'<div class="card empty">'+(rows.length?'해당하는 문항이 없어요.':'오늘 답을 선택한 문제가 여기에 표시돼요.')+'</div>';
  for(const el of document.querySelectorAll('#dailyList details'))if(opened.has(el.dataset.id)){reveal(el);el.open=true}
  $('#todayPdf').disabled=!misses.length||busy;
  $('#wrongPdf').disabled=!D.some(q=>wrong[q.id])||busy
 }
 let busy=false;
 async function save(all){
  if(busy)return;
  const date=day(Date.now()),qs=all?D.filter(q=>wrong[q.id]):items(date).filter(x=>x.miss).map(x=>x.q);
  if(!qs.length)return;
  const status=$('#dailyStatus');
  const dark=$('#pdfDark').checked;
  busy=true;draw();
  try{
   const title=all?'오답노트 전체':'오늘의 오답';
   const pdf=await worksheet(qs,title,date,n=>status.textContent='PDF 만드는 중 · '+n+' / '+qs.length,dark);
   const a=document.createElement('a');a.href=URL.createObjectURL(pdf);a.download='today result-'+date.slice(2)+(dark?'_b':'_w')+'.pdf';
   document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
   status.textContent=(dark?'검은 바탕 · ':'흰 바탕 · ')+title+' '+qs.length+'문항 · PDF 생성 완료'
  }catch(e){status.textContent='PDF 저장 실패 · '+e.message}
  finally{busy=false;draw()}
 }
 function init(){
  $('#dailyFilters').onclick=e=>{const b=e.target.closest('[data-filter]');if(b){filter=b.dataset.filter;draw()}};
  $('#dailyList').addEventListener('toggle',e=>{if(e.target.open)reveal(e.target)},true);
  $('#todayPdf').onclick=()=>save(false);$('#wrongPdf').onclick=()=>save(true)
 }
 return {record,read,clear:()=>data.clear(),items,draw,init,ref}
})();

// A4, 144 dpi. Decode one original at a time and keep each question together.
async function worksheet(qs,title,date,progress=()=>{},dark=false){
 const canvas=document.createElement('canvas');canvas.width=1190;canvas.height=1684;
 const ctx=canvas.getContext('2d'),pages=[];
 const font=(size,bold=false)=>ctx.font=(bold?'bold ':'')+size+'px "Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR","Noto Sans CJK KR","Noto Sans CJK JP",sans-serif';
 const accent=dark?'#9acaff':'#12375c';
 let y;
 function rule(at){ctx.fillStyle=dark?'#56616d':'#b8bec6';ctx.fillRect(76,at,1038,2)}
 function page(){
  ctx.fillStyle=dark?'#000':'#fff';ctx.fillRect(0,0,1190,1684);
  ctx.fillStyle=dark?'#fff':'#101418';font(30,true);ctx.fillText(title+'   /   정답과 해설',76,94);
  font(21);ctx.fillText(date+'   ·   '+qs.length+'문항',830,94);
  rule(118);rule(1585);ctx.fillStyle=dark?'#c4cbd5':'#444';ctx.fillText('전산 CBT',76,1625);ctx.fillText(String(pages.length+1),1060,1625);
  y=150
 }
 function flush(){
  const bytes=atob(canvas.toDataURL('image/jpeg',.93).split(',')[1]);
  const buf=new Uint8Array(bytes.length);
  for(let i=0;i<bytes.length;i++)buf[i]=bytes.charCodeAt(i);
  pages.push(buf)
 }
 function wrap(t,width){
  const lines=[];
  for(const raw of String(t).split(/\r?\n/)){
   let line='';
   for(const word of raw.split(/(\s+)/)){
    if(ctx.measureText(line+word).width>width&&line){lines.push(line);line=''}
    if(ctx.measureText(word).width<=width){line+=word;continue}
    for(const c of word){if(ctx.measureText(line+c).width>width){lines.push(line);line=''}line+=c}
   }
   lines.push(line)
  }
  return lines
 }
 page();
 for(const [i,q] of qs.entries()){
  progress(i+1);
  if(i%8===0)await new Promise(resolve=>setTimeout(resolve,0));
  const explanation=String(q.e||'').replace(/^정답\s*[:：]\s*[①②③④·,\s]+(?=\n|$)/,'').trim();
  const solution=[];
  for(const raw of explanation.split(/\r?\n/)){
   const text=raw.trimEnd();
   if(!text)continue;
   const heading=/^\[.+\]$/.test(text),indent=/^[①②③④]/.test(text);
   font(22,heading);
   wrap(text,indent?991:1020).forEach((t,k)=>solution.push({t,heading,x:indent&&k?106:76,gap:!k&&heading?9:0}))
  }
  const solutionHeight=65+solution.reduce((n,l)=>n+33+l.gap,0);
  let img,w,h,lines=[];
  if(q.img){
   img=new Image();
   await new Promise((resolve,reject)=>{
    img.onload=resolve;img.onerror=()=>reject(new Error(daily.ref(q)+' 이미지 로딩 실패'));img.src=q.img
   });
   const ideal=Math.min(940/img.width,1190/img.height);
   const fit=(1560-150-49-solutionHeight)/img.height;
   const scale=fit>=ideal*.82?Math.min(ideal,fit):ideal;
   w=img.width*scale;h=img.height*scale
  }else{
   font(25);
   lines=wrap(q.q,1030).map(t=>({t,x:76}));
   q.c.forEach((choice,j)=>wrap(choice,972).forEach((t,k)=>lines.push({t,x:124,marker:k?'':CH[j]})));
   h=lines.length*38
  }
  if(y>150&&y+49+h+solutionHeight>1560){flush();page()}
  ctx.fillStyle=dark?'#fff':'#111';font(23,true);ctx.fillText((i+1)+'.   '+daily.ref(q),76,y+25,1038);
  y+=49;
  if(img){
   const x=Math.floor((1190-w)/2);
   if(dark){
    // Flatten transparent scans on white before inverting only the image area.
    const top=Math.floor(y),width=Math.ceil(w),height=Math.ceil(y+h)-top;
    ctx.save();ctx.fillStyle='#fff';ctx.fillRect(x,top,width,height);
    ctx.drawImage(img,x,y,w,h);
    ctx.globalCompositeOperation='difference';ctx.fillRect(x,top,width,height);ctx.restore()
   }else ctx.drawImage(img,x,y,w,h);
   y+=h
  }
  else for(const line of lines){
   if(y+38>1560){flush();page();font(22,true);ctx.fillStyle=dark?'#eee':'#333';ctx.fillText((i+1)+'번 계속',76,y+25);y+=48}
   font(25);ctx.fillStyle=dark?'#fff':'#111';
   if(line.marker)ctx.fillText(line.marker,76,y+26);
   ctx.fillText(line.t,line.x,y+26);y+=38
  }
  function answer(continued=false){
   ctx.fillStyle=accent;font(26,true);
   ctx.fillText((continued?(i+1)+'번 해설 계속   ·   ':'')+'정답   '+symbols(q),76,y+36);
   y+=56
  }
  if(y+150>1560){flush();page();answer(true)}else answer();
  for(const line of solution){
   if(y+line.gap+(line.heading?66:33)>1560){flush();page();answer(true)}
   y+=line.gap;ctx.fillStyle=line.heading?accent:dark?'#f1f3f6':'#171717';font(22,line.heading);
   ctx.fillText(line.t,line.x,y+24);y+=33
  }
  y+=24;if(y<1500&&i+1<qs.length)rule(y);y+=24
 }
 flush();canvas.width=0;return makePdf(pages)
}
