// 순서가 중요한 분류 규칙. 세부 개념을 먼저 검사한다.
const topics=[
 [/해시 충돌 해결|폴딩 해시|해시 탐색|해시 선형/,'해시 탐색과 충돌 처리','각 키의 해시 주소를 구하고 충돌이 날 때 다음 위치를 직접 표시하세요.'],
 [/블록체인|화폐|비트코인|Hyperledger/,'블록체인과 디지털 화폐','거래 기록·검증·합의 절차를 나눠 각 기술의 목적을 확인하세요.'],
 [/블록 암호|ECB|CBC|CTR |OFB/,'블록 암호 운용 모드','각 모드의 입력과 이전 블록 참조 여부를 비교하고 오류가 전파되는 범위를 구분하세요.'],
 [/대칭키|비대칭키|키 교환|RSA|ECC|공개키 암호/,'대칭키·공개키 암호','키를 공유하는 방식과 암호화·복호화·서명에 사용하는 키의 차이를 비교하세요.'],
 [/유비쿼터스|SCM|컴퓨팅 사고|증강현실|IoT|RFID|메타버스|ICT 기술/,'컴퓨팅 기술과 응용','기술별 목적과 적용 사례를 연결하고 비슷한 용어의 차이를 확인하세요.'],
 [/정형·반정형|빅데이터|NoSQL/,'데이터 유형과 빅데이터','데이터 구조와 저장 방식, 처리 규모를 기준으로 사례를 구분하세요.'],
 [/색상 모델|음원|PCM|이미지 압축/,'멀티미디어 표현','정보 표현 단위와 부호화 방법을 구분하고 압축 전후 데이터 크기를 계산하세요.'],
 [/프로세스 스택|프로세스 메모리/,'프로세스 메모리 구조','코드·데이터·힙·스택 영역에 어떤 값이 저장되는지 나눠 적으세요.'],
 [/Python|^C |파이썬/,'프로그래밍과 실행 추적','한 줄씩 실행하며 변수값과 배열 인덱스, 함수 호출과 반환 순서를 기록하세요.'],
 [/구간 스케줄링|위상 정렬/,'알고리즘 설계','각 단계에서 선택할 수 있는 후보와 선택 기준을 적어 순서를 검증하세요.'],
 [/개인정보|가명|GDPR|정보주체|영상정보|OECD|영업양도|익명처리/,'개인정보 보호','수집·제공·위탁·파기 단계별로 동의가 필요한 경우와 예외를 구분하세요.'],
 [/정보통신망법|법률|전자서명법|본인확인|기반시설|종합계획|관제 전문|인증업무|보호법/,'정보보호 법령','조치별 의무 주체와 담당 기관, 적용 대상을 표로 정리하세요.'],
 [/위험|BCP|BIA|DRP|재해/,'위험 관리와 재해 복구','위험 평가 방법과 처리 전략을 구분하고, 손실액 계산에 쓰는 단위를 확인하세요.'],
 [/TCSEC|ITSEC|CC 평가|CC의|CC 기능|CC 보안|평가 기준|평가기준|보안 평가|KCMVP|보증요구|EAL/,'보안 평가와 인증','평가 대상과 평가 기준을 짝짓고 기능 요구사항과 보증 요구사항을 구분하세요.'],
 [/ISMS|ISO|관리 표준|인증 기준|관리 용어/,'정보보호 관리체계','각 통제 항목이 속한 인증 영역과 관리 절차의 순서를 확인하세요.'],
 [/포렌식|슬랙|증거|침해사고|CERT/,'디지털 포렌식과 사고 대응','증거 수집부터 보관·분석까지 단계별로 무결성과 증거 이력을 확인하세요.'],
 [/무선.*보안|무선 인증|WPA|WEP|802\.11i|블루투스/,'무선 보안','인증 방식과 암호화 방식을 분리해 무선 보안 규격별 차이를 비교하세요.'],
 [/TLS|SSL|IPsec|SSH|VPN|터널링|DNSSEC/i,'보안 프로토콜','동작 계층과 보호 범위, 연결 수립 단계에서 수행하는 기능을 구분하세요.'],
 [/PGP|PEM|S\/MIME|이메일 보안|전자우편|SET의|SET 이중/,'메일·전자거래 보안','송신자와 수신자 각각의 서명·검증·암호화 역할을 구분하세요.'],
 [/생체|SSO|Kerberos|OTP|CAPTCHA|인증 요소|세션 관리/,'사용자 인증','인증 요소와 인증 절차를 구분하고 오류율과 인증 실패 사례를 연결하세요.'],
 [/접근통제|Bell-|Clark-|DAC|권한 제어|GRANT|인증·인가/,'접근통제와 권한','주체·객체·허용 연산을 표시하고 권한을 결정하는 기준을 비교하세요.'],
 [/X\.509|인증서|PKI|전자서명|부인방지/,'전자서명과 인증서','서명과 검증에 쓰이는 키, 인증서 발급·폐기 주체를 구분하세요.'],
 [/해시|SHA|HMAC|메시지 인증|의사난수/,'해시와 메시지 인증','키 사용 여부, 출력 길이, 무결성과 인증의 차이를 확인하세요.'],
 [/암호|AES|DES|RSA|Diffie|ECC|ARIA|모듈러|공개키|부채널|TPM|DRM|워터마킹|스테가노|Base64/,'암호 기술과 정보 보호','알고리즘별 사용 목적과 키의 종류를 나누고 블록 암호 운용 모드의 특징을 비교하세요.'],
 [/DoS|서비스 거부|Smurf|Teardrop|Slowloris|SYN 쿠키/i,'서비스 거부 공격','각 사례에서 고갈되는 자원과 이용되는 프로토콜을 짝지어 보세요.'],
 [/악성|바이러스|백도어|키로깅|랜섬|봇과|피싱|파밍|사회공학|트로이|역공학|리버싱/,'악성코드와 사회공학','감염 경로와 전파 방식, 사용자 개입 여부를 비교하세요.'],
 [/인젝션|삽입 공격|XSS|CSRF|HTTP|웹 서버|입력 검증|시큐어|오버플로|ASLR|Heartbleed|함수 복귀/,'웹·소프트웨어 보안','입력값이 처리되는 위치, 피해 대상, 적합한 검증 방법을 연결하세요.'],
 [/방화벽|IDS|허니|DLP|이상 탐지|NAC|스캔|스푸핑|Spoof|스니핑|하이재킹|중간자|공격 유형/,'네트워크 공격과 탐지','공격 대상 계층과 관찰되는 패킷의 특징을 탐지·차단 장비와 연결하세요.'],
 [/권한|리눅스|유닉스|로그|syslog|chmod|umask|Windows|Android|Bash/,'시스템 보안','계정·파일 권한과 시스템 로그의 용도를 운영체제별로 구분하세요.'],
 [/정보보호|공격|기밀성|인증성|책임추적/,'보안 기본 원칙','사례에서 유출·변조·중단 중 어떤 피해가 발생하는지 먼저 판단하세요.'],
 [/SQL|JOIN|뷰|관계대수|DDL|GROUP BY/,'SQL과 관계 연산','조회 전후의 행을 직접 적고 조인·그룹화·정렬 적용 순서를 확인하세요.'],
 [/트랜잭션|동시성|병행 제어|갱신 회복/,'트랜잭션과 병행 제어','ACID 속성과 장애 복구, 동시 실행 시 발생하는 문제를 사례로 정리하세요.'],
 [/정규|함수 종속|함수종속|관계형|릴레이션|스키마|DBMS|E-R|파일 조직/,'데이터베이스 구조와 정규화','후보키와 함수 종속을 먼저 찾고 정규형별 위반 조건을 검토하세요.'],
 [/디스크|SSTF|RAID|SSD/,'디스크와 보조기억장치','헤드 이동 경로와 총 이동 거리를 계산하고 RAID 구성별 용량·복구 특성을 비교하세요.'],
 [/스케줄|SJF|FCFS|로빈|SRT/,'CPU 스케줄링','도착 시점과 실행 시간을 표시해 간트 차트를 그리고 반환시간과 대기시간을 나눠 계산하세요.'],
 [/교착|세마포어|임계구역/,'동기화와 교착상태','교착상태 필요조건과 예방·회피·탐지 전략을 자원 할당 사례에 적용하세요.'],
 [/페이지|스레싱|스래싱|가상 주소|분할 메모리|메모리 할당|TLB/,'메모리 관리와 페이징','참조 순서별 프레임 상태를 그려 페이지 부재를 세고 주소의 오프셋을 구분하세요.'],
 [/프로세스|스레드|스레딩|fork|문맥|운영체제|시스템 호출|UNIX|일괄 처리|실시간 시스템/,'운영체제와 프로세스','상태 전이 시점과 프로세스·스레드가 공유하는 자원을 비교하세요.'],
 [/캐시|기억장치|RAM|메모리 계층|반도체 메모리/,'기억장치와 캐시','태그·인덱스·오프셋의 비트 수를 구분하고 적중률에 따른 평균 접근 시간을 계산하세요.'],
 [/CPU|병렬|클록|CISC|RISC|프로세서|레지스터|명령어|Flynn|주소 지정|파이프라인|인터럽트|시스템 버스|프로그램 내장|Amdahl|암달|컴퓨터 구성/,'CPU 구조와 성능','명령어 실행 순서와 레지스터 역할을 정리하고 성능 계산의 단위를 맞추세요.'],
 [/논리회로|논리 회로|부울|플립플롭|카르노|진리표/,'디지털 논리회로','입력별 진리표를 만든 뒤 논리식과 회로의 출력이 일치하는지 확인하세요.'],
 [/정렬|탐색|알고리즘|복잡도|해시 탐색/,'정렬·탐색과 복잡도','각 단계의 비교·교환 결과를 기록한 뒤 최선·평균·최악의 연산량을 비교하세요.'],
 [/트리|히프|힙|DAG/,'트리와 그래프','삽입·삭제 후의 구조를 직접 그리고 순회 순서와 높이를 확인하세요.'],
 [/자료구조|스택|큐|리스트|표기식|표기에서/,'스택·큐와 리스트','삽입·삭제마다 자료 순서와 포인터 위치를 표시하세요.'],
 [/IPv|IP의|CIDR|NAT|ICMP|MAC 주소/,'IP 주소와 네트워크 계층','주소와 마스크를 이진수로 표시하고 네트워크·호스트 범위를 나누세요.'],
 [/TCP|UDP|전송 계층|SNMP|응용계층|메일 프로토콜|이메일 관련|SMTP|프록시|소켓|응용 프로그램/,'TCP/IP와 응용 프로토콜','프로토콜별 계층·연결 방식·서비스 역할을 표로 비교하세요.'],
 [/OSI|네트워크|토폴로지|통신|LAN|ARQ|CSMA|오류 검출|해밍|패킷 교환|LTE|계층별/,'데이터 통신과 OSI','계층별 전송 단위와 장비를 정리하고 오류 검출과 재전송을 구분하세요.'],
 [/학습|신경망|CNN|AI·/,'인공지능과 기계학습','훈련 데이터의 정답 유무와 보상 구조를 기준으로 학습 유형을 구별하세요.'],
 [/UML|소프트웨어|테스트|설계|응집도|결합도|애자일|GoF|프로토타이핑|모델|분석 도구|CMMI|SOLID|패턴|기능점수/,'소프트웨어 공학','개발 단계별 산출물과 설계 원칙, 테스트 기법의 적용 사례를 비교하세요.'],
 [/Java|자바|객체지향|C\+\+|클래스/,'객체지향 프로그래밍','생성자 호출 순서와 변수의 소속, 오버로딩·오버라이딩의 차이를 확인하세요.'],
 [/^C |Python|파이썬|재귀|반복문|if 문|단락 평가|컴파일|언어|링커/,'프로그래밍과 실행 추적','한 줄씩 실행하며 변수값과 배열 인덱스, 함수 호출과 반환 순서를 기록하세요.'],
 [/보수|이진|진수|진법|비트|부동|754|시프트|문자 코드|단위|엔디안|워드|소수|실수/,'수의 표현과 데이터 단위','비트 폭과 부호를 먼저 정하고 진법 변환과 보수 연산을 단계별로 계산하세요.'],
 [/PCM|이미지|색상|오디오|음원/,'멀티미디어 표현','표본화율·비트 수·채널 수를 구분하고 압축 전후 데이터 크기를 계산하세요.'],
 [/클라우드|가상 머신|가상 기계|하이퍼바이저/,'클라우드와 가상화','서비스별 제공 범위와 사용자 관리 책임을 비교하세요.'],
 [/블록체인|화폐|비트코인|Hyperledger/,'블록체인과 디지털 화폐','거래 기록·검증·합의 절차를 나눠 각 기술의 목적을 확인하세요.']
];
function topicFor(q){
 const k=q.k||'';
 return topics.find(([re])=>re.test(k))||[null,k||'개념 미분류','해설에서 핵심 용어의 정의와 적용 사례를 한 쌍으로 정리하세요.']
}
function buildReport(rows){
 const groups=new Map(),pending=[],stats=new Map();
 for(const p of rows){
  const sub=SN[p.subj]||p.subj;
  const ref=p.year+'년 '+p.type+' '+p.n+'번';
  if(wrong[p.id]===9){pending.push(sub+' · '+ref+' · '+p.k);continue}
  const [,topic,tip]=topicFor(p),id=sub+' · '+topic;
  stats.set(sub,(stats.get(sub)||0)+1);
  if(!groups.has(id))groups.set(id,{id,tip,items:[],years:new Set(),concepts:new Set()});
  const g=groups.get(id);
  g.items.push(ref+' · '+p.k+'  (선택 '+CH[wrong[p.id]-1]+' / 정답 '+symbols(p)+')');
  g.years.add(p.year);g.concepts.add(p.k)
 }
 const sorted=[...groups.values()].sort((a,b)=>b.items.length-a.items.length||b.years.size-a.years.size||a.id.localeCompare(b.id,'ko'));
 const count=rows.length-pending.length;
 const n=sorted.filter(g=>g.items.length>=2).length;
 const lead=n?'두 문항 이상 틀린 유형은 '+n+'개입니다. 먼저 '+sorted[0].id+'의 오답 '+sorted[0].items.length+'개를 복습하세요.':count?'반복 오답은 아직 없습니다. 한 번 틀린 개념은 다시 풀어 이해도를 확인하세요.':'선택한 답이 있는 오답이 없어 취약 유형을 판단하지 않았습니다.';
 const summary=['선택 오답 '+count+'문항',...[...stats].map(([s,c])=>s+' '+c+'문항'),'미응답·답안 미상 '+pending.length+'문항'].join('  /  ');
 const basis='현재 오답 목록의 문항 수 기준입니다. 맞힌 뒤 목록에서 빠진 문항과 미응답은 순위에서 제외합니다.';
 return {confidence:tracker.summary(),rates:learning.rates(),sorted,pending,summary,lead,basis,date:new Date().toLocaleDateString('ko-KR')}
}
function reportView(r){
 const list=items=>'<ol>'+items.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ol>';
 return `<div class="row"><strong>현재 오답 및 복습 순위</strong><button class="btn pri" id="pdf">PDF 저장</button></div>
 ${learning.table(r.rates)}${tracker.report()}
 <p>${esc(r.summary)}</p><p class="banner sk">${esc(r.lead)}</p><p class="score">${r.basis}</p>
 ${r.sorted.map((g,i)=>`<article class="weak"><strong>${i+1}. ${esc(g.id)}</strong> <span class="tag">${g.items.length}문항</span>
 <p>${esc([...g.concepts].join(' · '))}</p><small>복습 방법</small><p>${esc(g.tip)}</p>
 <details><summary>출제 연도와 선택 답안 보기</summary>${list(g.items)}</details></article>`).join('')}
 ${r.pending.length?`<details class="weak"><summary>미응답·답안 미상 ${r.pending.length}문항</summary>${list(r.pending)}</details>`:''}`
}
// Korean text is rendered with the device font. Each PDF page is a self-contained JPEG.
function makePdf(images){
 const enc=new TextEncoder(), parts=[],offsets=[0];let bytes=0;
 function add(x){const d=typeof x==='string'?enc.encode(x):x;parts.push(d);bytes+=d.length}
 function obj(n,body){offsets[n]=bytes;add(n+' 0 obj\n'+body)}
 add('%PDF-1.4\n');
 obj(1,'<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
 obj(2,'<< /Type /Pages /Count '+images.length+' /Kids ['+images.map((_,i)=>(3+i*3)+' 0 R').join(' ')+'] >>\nendobj\n');
 images.forEach((img,i)=>{
  const k=3+i*3,op='q 595 0 0 842 0 0 cm /I Do Q\n';
  obj(k,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /I ${k+1} 0 R >> >> /Contents ${k+2} 0 R >>\nendobj\n`);
  obj(k+1,`<< /Type /XObject /Subtype /Image /Width 1190 /Height 1684 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${img.length} >>\nstream\n`);
  add(img);add('\nendstream\nendobj\n');
  obj(k+2,`<< /Length ${op.length} >>\nstream\n${op}endstream\nendobj\n`)
 });
 const xref=bytes;
 add('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');
 offsets.slice(1).forEach(n=>add(String(n).padStart(10,'0')+' 00000 n \n'));
 add('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');
 return new Blob(parts,{type:'application/pdf'})
}
async function downloadReport(r){
 const canvas=document.createElement('canvas');canvas.width=1190;canvas.height=1684;
 const ctx=canvas.getContext('2d'),pages=[];let y;
 function font(size,bold){ctx.font=(bold?'bold ':'')+size+'px "Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR","Noto Sans CJK KR","Noto Sans CJK JP",sans-serif'}
 function page(){
  ctx.fillStyle='#fff';ctx.fillRect(0,0,1190,1684);ctx.fillStyle='#2449b4';ctx.fillRect(72,60,1046,6);
  font(25,true);ctx.fillText('전산 CBT    /    오답 분석',72,116);
  ctx.fillStyle='#475569';font(22);ctx.fillText(r.date,920,116);ctx.fillText('전산 CBT    ·    '+(pages.length+1),72,1622);y=175
 }
 function flush(){
  const raw=atob(canvas.toDataURL('image/jpeg',0.92).split(',')[1]);
  pages.push(Uint8Array.from(raw,c=>c.charCodeAt(0)))
 }
 function line(t,size=24,bold=false,color='#1e293b'){
  font(size,bold);let str='';
  function write(){
   if(y>1540){flush();page();font(size,bold)}
   ctx.fillStyle=color;ctx.fillText(str,72,y);y+=Math.ceil(size*1.55);str=''
  }
  for(const word of String(t).split(/(\s+)/)){
   if(ctx.measureText(str+word).width>1040&&str)write();
   if(ctx.measureText(word).width>1040){
    for(const c of word){if(ctx.measureText(str+c).width>1040)write();str+=c}
   }else str+=word
  }
  if(str)write()
 }
 page();
 if(r.rates.length){
  line('개념별 누적 정답률',36,true);
  line('업데이트 이후 재풀이·복습과 모의고사 미응답 포함  /  안정 80% 이상 · 보완 60% 이상 · 취약 60% 미만',21);
  function header(){
   font(22,true);ctx.fillStyle='#2449b4';
   ['과목 · 개념','풀이','정답','정답률','상태'].forEach((v,i)=>ctx.fillText(v,[72,650,760,870,1030][i],y));y+=40
  }
  header();
  for(const parent of r.rates){
   const show=learning.isExpanded(parent.id);
   if(show&&y>1478){flush();page();header()}
   for(const g of show?[parent,...parent.children]:[parent]){
   const child=g!==parent;
   if(y>1520){flush();page();header()}
   font(child?20:22,!child);ctx.fillStyle=child?'#475569':'#1e293b';
   [(child?'    ↳ ':'')+g.id,g.n,g.h,g.percent,g.status].forEach((v,i)=>{
    if(i===4){
     ctx.fillStyle=g.rate>=80?'#079455':g.rate>=60?'#d58a00':'#dc2626';
     ctx.beginPath();ctx.arc(1014,y-8,7,0,Math.PI*2);ctx.fill();
     ctx.fillStyle=g.rate>=80?'#11643d':g.rate>=60?'#885111':'#b42318'
    }
    ctx.fillText(String(v),[72,650,760,870,1030][i],y,i===0?560:100)
   });y+=42
   }
  }
  y+=32
 }
 if(r.confidence.some(c=>c.n)){
  if(y>1300){flush();page()}
  line('확신도별 결과',30,true);
  for(const c of r.confidence)line(c.v+'   ·   풀이 '+c.n+'   정답 '+c.h+'   오답 '+c.miss+'   정답률 '+c.pct);
  y+=24
 }
 line('현재 오답 및 복습 순위',39,true);line(r.summary);line(r.lead,26,true,'#2449b4');line(r.basis,21,false,'#475569');
 for(const [i,g] of r.sorted.entries()){
  y+=30;if(y>1390){flush();page()}
  line((i+1)+'. '+g.id+'   /   '+g.items.length+'문항',29,true,'#2449b4');line(g.tip);
  for(const item of g.items)line('• '+item,22,false,'#334155');
  if(i%8===7)await new Promise(resolve=>setTimeout(resolve,0))
 }
 if(r.pending.length){y+=24;if(y>1460){flush();page()}line('미응답·답안 미상',28,true);for(const t of r.pending)line('• '+t,22)}
 flush();canvas.width=0;
 const link=document.createElement('a');link.href=URL.createObjectURL(makePdf(pages));
 link.download='전산CBT_오답분석_'+r.date.replace(/\s/g,'').replace(/\.$/,'')+'.pdf';
 document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),60000)
}

// 한 문항은 한 세부 개념에만 집계한다. 비교 문제는 원래 개념명을 보존한다.
const subtopicRules={
 '개인정보 보호':[[/개인정보 영향평가/,'개인정보 영향평가'],[/^가명정보/,'가명정보'],[/^개인정보 유출/,'개인정보 유출 대응'],[/^영상정보처리기기/,'영상정보처리기기'],[/^GDPR/,'GDPR']],
 '악성코드와 사회공학':[[/^악성코드 (분류|유형)$/,'악성코드 분류']],
 '소프트웨어 공학':[[/^UML.*다이어그램/,'UML 다이어그램'],[/^애자일/,'애자일 개발'],[/^CMMI/,'CMMI 성숙도']],
 '데이터베이스 구조와 정규화':[[/^정규화와 BCNF/,'BCNF']],
 '프로세스 메모리 구조':[[/^프로세스 메모리/,'프로세스 메모리 구조']],
 '메모리 관리와 페이징':[
  [/^FIFO 페이지 교체$/,'FIFO'],[/^페이지 교체 알고리즘 LRU$/,'LRU'],
  [/^가상 주소의 페이지 번호와 오프셋$/,'가상 주소 변환'],[/스레싱|스래싱/,'스래싱'],[/^TLB/,'TLB']
 ],
 'CPU 스케줄링':[
  [/SRT/,'선점형 SJF (SRT)'],[/SJF/,'비선점 SJF'],[/라운드 로빈/,'라운드 로빈'],[/^FCFS/,'FCFS'],[/^비선점 (CPU )?스케줄링$/,'비선점 스케줄링']
 ],
 '접근통제와 권한':[[/^DAC·MAC·RBAC/,'DAC·MAC·RBAC 비교'],[/^DCL GRANT·REVOKE|^SQL 권한 제어$/,'SQL 권한 제어']],
 'CPU 구조와 성능':[[/^CPU 실행\s*시간/,'CPU 실행 시간']],
 '정렬·탐색과 복잡도':[[/^이진 탐색 트리/,'이진 탐색 트리'],[/^삽입 정렬/,'삽입 정렬'],[/^버블 정렬/,'버블 정렬'],[/^퀵 정렬/,'퀵 정렬']]
};
function subtopicFor(q,topic){
 const name=String(q.k||'').trim().replace(/\s+/g,' ')||'미분류';
 return subtopicRules[topic]?.find(([re])=>re.test(name))?.[1]||name
}
