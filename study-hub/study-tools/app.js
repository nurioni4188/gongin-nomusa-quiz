(async()=>{
'use strict';
const E=id=>document.getElementById(id);
const plain=v=>String(v==null?'':v);
const esc=v=>plain(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const STORAGE='nomusa_study_tools_v1';
const allowed=['schema','updatedAt','items','lastId'];
// Reuse legacy source-only questions without enabling their unapproved candidate keys.
const legacy=[];
for(const key of ['NOMUSA_FIRST_2008','NOMUSA_FIRST_2009','NOMUSA_FIRST_2010']){
 const value=window[key];
 legacy.push(...(Array.isArray(value)?value:Array.isArray(value?.items)?value.items:[]));
}
if(window.NOMUSA_FIRST_BATCH_PACK && 'DecompressionStream' in window){
 try{
  const bytes=Uint8Array.from(atob(window.NOMUSA_FIRST_BATCH_PACK),c=>c.charCodeAt(0));
  const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  const parsed=JSON.parse(await new Response(stream).text());
  const rows=Array.isArray(parsed)?parsed:(parsed.items||parsed.rows||[]);
  legacy.push(...rows);
 }catch(err){console.warn('Legacy source-only bank could not be read:',err?.message||err)}
}
// P5-B (2026-12-16, 소유자 승인): 2011~2019 묶음 문항의 Q-Net 공식 최종정답 대조 근거를 붙인다.
// 공식 정답 1개·정답표 SHA·원본 문제지 SHA·정답 일치·지문 대조(textMatch≥0.6)를 모두 갖춘 문항만 근거를 받는다.
try{
 const p5b=await fetch('/review/NOMUSA_FIRST_P5B_PACK_OFFICIAL_KEY_CROSSCHECK_20261216.json',{cache:'no-store'}).then(r=>r.ok?r.json():null);
 const ok=new Map((p5b?.rows||[]).filter(r=>Number.isInteger(r.officialAnswer)&&r.match===true
  &&String(r.answerKeySha256||'').length===64&&String(r.sourcePdfSha256||'').length===64
  &&typeof r.textMatch==='number'&&r.textMatch>=0.6).map(r=>[r.id,r]));
 for(const q of legacy){const r=ok.get(q.k);
  if(!r||!Array.isArray(q.a)||q.a.length!==1||Number(q.a[0])!==r.officialAnswer)continue;
  q.sourceReviewStatus='P5_QNET_OFFICIAL_FINAL_KEY_CROSSCHECKED';q.finalAnswerPDFSHA256=r.answerKeySha256;q.sourcePDFSHA256=r.sourcePdfSha256;
  q.officialKeyP5={answer:r.officialAnswer,candidate:Number(q.a[0]),match:true,file:r.answerKeyFile||'',page:r.answerKeyPage||null,batch:'P5-B'};}
}catch(err){console.warn('P5-B official key ledger could not be read:',err?.message||err)}
const complete=await window.NOMUSA_COMPLETE_LOAD();
const questions=[...new Map([...(window.QDATA||[]),...legacy,...(window.NOMUSA_FIRST_V42_TWO_THEORY||[]),...complete.first].filter(q=>q&&q.k).map(q=>[q.k,q])).values()];
const questionById=new Map(questions.map(q=>[q.k,q]));
// NOMUSA_HIDE_20261216 (소유자 요청): 1차 2008~2011년·경제학원론, 2차 민사소송법은 목록에서 숨김(데이터·저장기록·ID는 그대로).
const hiddenFirst=q=>Number(q.y)<=2011||/경제/.test(q.s||'');
const hiddenEssay=r=>/민사소송법/.test(r.subject||'');
const visibleQuestions=questions.filter(q=>!hiddenFirst(q));
const essaySources=new Map([
 ...(window.N27_CATALOG?.items||[]),
 ...(window.NOMUSA_2013_2014_SPLIT_V1?.items||[])
].map(row=>[row.id,row]));
// Fixed to the 328 ledger IDs; source-only archive records do not inflate the count.
const essay=complete.essay.map(base=>{
 const original=essaySources.get(base.id);
 if(original)return {...base,...original,sourceFile:base.sourceFile,sourceUrl:base.sourceUrl};
 const recovered=window.NOMUSA_ESSAY_12_RECOVERY?.[base.id];
 if(recovered)return {...base,...recovered,topic:'학습용 출제요지 · '+base.id,
   sourceFile:base.sourceFile,sourceUrl:base.sourceUrl};
 // Where subquestions are still unsplit, show the whole original paper with an
 // explicit warning, never pretend it is the exact isolated question.
 let parentId='';
 if(/^2018_p[35]_q[1-3]$/.test(base.id))parentId=base.id.split('_q')[0];
 if(/^2021-경영조직론-q[1-3]$/.test(base.id))parentId='2021_p5';
 if(/^2021-인사노무관리론-q[1-3]$/.test(base.id))parentId='2021_p3';
 const parent=essaySources.get(parentId);
 if(parent?.sourceText)return {...base,sourceText:'[해당 과목 전체 문제지 — 선택한 소문항의 개별 전사·배점은 추가 검토 필요]\n\n'+parent.sourceText,
   topic:'원문 묶음 확인 · '+base.id,sourceBundleOnly:true};
 return base;
});
const ESSAY_NOTE_KEY='nomusa_study_tools_essay_writing_v1';
let essayNotes={schema:'nomusa_study_essay_notes/1',items:{}},essayStorageBlocked=false;
try{
 const raw=localStorage.getItem(ESSAY_NOTE_KEY);
 if(raw){
  const value=JSON.parse(raw),ids=new Set(essay.map(x=>x.id));
  if(!value||value.schema!==essayNotes.schema||!value.items||Array.isArray(value.items)||typeof value.items!=='object'
     ||Object.keys(value.items).some(id=>!ids.has(id)||typeof value.items[id]!=='string'))throw Error('writing schema');
  essayNotes=value;
 }
}catch{essayStorageBlocked=true}
function persistEssay(){
 if(essayStorageBlocked)return false;
 try{localStorage.setItem(ESSAY_NOTE_KEY,JSON.stringify(essayNotes));return true}
 catch{return false}
}
const hub=window.HubState;
const savedWrong=new Set();
Object.entries(hub?.hub?.wrong||{}).forEach(([id,value])=>{if(value===true)savedWrong.add(id)});
Object.entries(hub?.first?.att||{}).forEach(([id,value])=>{if(value?.ok===false)savedWrong.add(id)});
let store={schema:'nomusa_study_tools/1',updatedAt:null,items:{},lastId:null};
let storageBlocked=false;
try{
 const raw=localStorage.getItem(STORAGE);
 if(raw){
  const obj=JSON.parse(raw);
  if(!obj||obj.schema!==store.schema||!obj.items||Array.isArray(obj.items)||typeof obj.items!=='object')throw Error('형식 오류');
  if(Object.keys(obj).some(k=>!allowed.includes(k))||Object.keys(obj.items).some(k=>!questionById.has(k)))throw Error('알 수 없는 기록');
  store={...store,...obj};
 }
}catch(e){storageBlocked=true;setTimeout(()=>notice('이전 학습도구 기록 형식이 달라 자동저장을 중지했습니다. 기존 저장기록은 보호됩니다.'),0)}
const item=id=>{
 if(!store.items[id])store.items[id]={choice:0,card:false,dueAt:null,intervalDays:0,reviews:0};
 return store.items[id];
};
const save=()=>{
 if(storageBlocked)return false;
 try{store.updatedAt=new Date().toISOString();localStorage.setItem(STORAGE,JSON.stringify(store));return true}
 catch{notice('브라우저 저장 실패: 저장 공간을 확인해 주세요.');return false}
};
let pool=[],cursor=0,revealed=false,start=Date.now(),currentSection='focus';
function notice(s){
 E('toast').textContent=plain(s);clearTimeout(notice.timer);notice.timer=setTimeout(()=>E('toast').textContent='',4400);
}
// Explicit official-answer-evidence gate. No substring matching: a status value
// that merely *contains* "CHECKED" (e.g. a hypothetical "UNCHECKED"/"NOT_CHECKED")
// must never pass. Each accepted path requires the verification flag AND the
// real evidence pointers that back it, not the flag alone.
const hasLegacyQdataEvidence=q=>q.chk==='MATCH'&&typeof q.img==='string'&&q.img.length>0&&typeof q.src==='string'&&q.src.length>0;
const hasV42CrosscheckedEvidence=q=>q.sourceReviewStatus==='V42_FULL_IMAGE_FIVE_OPTIONS_OFFICIAL_KEY_AND_THEORY_CROSSCHECKED'
 &&typeof q.finalAnswerPDFSHA256==='string'&&q.finalAnswerPDFSHA256.length>0
 &&typeof q.sourcePDFSHA256==='string'&&q.sourcePDFSHA256.length>0;
// P5 (2026-12-16, 소유자 승인): Q-Net 공식 A형 원본 PDF(SHA)와 공식 최종정답표(SHA)로 대조된 Lane A 전사 문항.
const hasP5OfficialKeyEvidence=q=>q.sourceReviewStatus==='P5_QNET_OFFICIAL_FINAL_KEY_CROSSCHECKED'
 &&typeof q.finalAnswerPDFSHA256==='string'&&q.finalAnswerPDFSHA256.length===64
 &&typeof q.sourcePDFSHA256==='string'&&q.sourcePDFSHA256.length===64
 &&q.officialKeyP5&&Number(q.a?.[0])===Number(q.officialKeyP5.answer);
// P5-D (2026-12-16, 소유자 승인): 2013년 제3자 제공 정답표가 저장소의 독립 정답후보와 일치하고 지문 원본(HWP) SHA가 있는 문항.
const hasP5DThirdPartyKeyEvidence=q=>q.sourceReviewStatus==='P5D_THIRD_PARTY_KEY_INDEPENDENT_CANDIDATE_MATCH'
 &&String(q.finalAnswerPDFSHA256||'').length===64&&String(q.sourcePDFSHA256||'').length===64
 &&q.thirdPartyKeyP5D&&Number(q.a?.[0])===Number(q.thirdPartyKeyP5D.answer)&&Number(q.thirdPartyKeyP5D.answer)===Number(q.thirdPartyKeyP5D.independentCandidate);
// 2023 스캔본 91문항 등: 공식 문항 이미지(img)·원본 대조(chk MATCH)·출처(src)는 있으나 OCR 텍스트에서 선택지가 분리되지 않은 문항.
// 원본 이미지를 그대로 보여 주고 ①~⑤로 풀게 한다(선택지 텍스트를 추정해 만들지 않음).
const isImageOnlyOfficial=q=>!!q&&hasLegacyQdataEvidence(q)&&/^[0-9]{4}-[A-Za-z0-9]+-[0-9]{3}\.png$/.test(q.img)&&(!Array.isArray(q.o)||q.o.length===0);
const confirmKey=q=>q&&((Array.isArray(q.o)&&q.o.length===5)||isImageOnlyOfficial(q))&&Array.isArray(q.a)&&q.a.length===1
 &&Number.isInteger(Number(q.a[0]))&&Number(q.a[0])>=1&&Number(q.a[0])<=5
 &&(hasLegacyQdataEvidence(q)||hasV42CrosscheckedEvidence(q)||hasP5OfficialKeyEvidence(q)||hasP5DThirdPartyKeyEvidence(q));
const sel=(id,values,label,valueFn)=>{
 const select=E(id),keep=select.value;
 select.innerHTML='<option value="">'+esc(label)+'</option>'+values.map(v=>'<option value="'+esc(v)+'">'+esc(valueFn?valueFn(v):v)+'</option>').join('');
 if([...select.options].some(o=>o.value===keep))select.value=keep;
};
const uniq=list=>[...new Set(list)].filter(x=>x!=null&&x!=='').sort((a,b)=>String(a).localeCompare(String(b),'ko'));
sel('fYear',uniq(visibleQuestions.map(q=>q.y)).sort((a,b)=>b-a),'전체 연도',x=>x+'년');
sel('fSubject',uniq(visibleQuestions.map(q=>q.s)),'전체 과목');
sel('pYear',uniq(essay.filter(q=>!hiddenEssay(q)).map(q=>q.year)).sort((a,b)=>b-a),'전체 연도',x=>x+'년');
sel('pSubject',uniq(essay.filter(q=>!hiddenEssay(q)).map(q=>q.subject)),'전체 과목');
function isWrong(q){const d=store.items[q.k];return savedWrong.has(q.k)||Boolean(d&&Number(d.reviews)>0&&d.lastRating==='again')}
function due(q){const d=store.items[q.k];return Boolean(d?.dueAt && new Date(d.dueAt).getTime()<=Date.now())}
function updatePool(preferredId){
 const year=E('fYear').value,subject=E('fSubject').value,query=E('fQuery').value.trim().toLowerCase();
 pool=visibleQuestions.filter(q=>(!year||String(q.y)===year)&&(!subject||q.s===subject)
  &&(!query||[q.k,q.q,q.s,String(q.n)].some(x=>plain(x).toLowerCase().includes(query)))
  &&(!E('fWrong').checked||isWrong(q))&&(!E('fDue').checked||due(q)))
  .sort((a,b)=>Number(b.y)-Number(a.y));/* V1.1 UX: 전체 연도는 최신 연도(2026)부터 · 같은 연도 안 순서는 그대로 */
 updateFilterSummary();
 const i=pool.findIndex(q=>q.k===(preferredId||store.lastId));
 cursor=i>=0?i:0;revealed=false;start=Date.now();renderQuestion();
}
function current(){return pool[cursor]||null}
// V1.1 UX: 정답을 보면 정답 선택지는 초록, 내가 고른 오답은 빨강으로 표시하고 맞음/틀림을 한 줄로 알려 줍니다(정답표 대조 승인 문항만).
function markCls(q,rec,n){if(!revealed||!confirmKey(q))return '';const a=Number(q.a[0]);return n===a?' correct':(rec.choice===n?' wrong':'');}
function resultLine(q,rec){const a=Number(q.a[0]);if(!rec.choice)return '<span class="result none">선택하지 않았습니다.</span> ';return rec.choice===a?'<span class="result ok">✓ 맞았습니다.</span> ':'<span class="result ng">✗ 틀렸습니다. 내 선택 '+rec.choice+'번 · 정답 '+a+'번</span> ';}
// V1.1 UX: 선택하면 바로 정답 확인(기본 켜짐). 화면 설정이라 학습기록과 분리된 키에 저장합니다.
const instantKey='nomusa_first_instant_check_v1';let instantCheck=true;try{instantCheck=localStorage.getItem(instantKey)!=='off';}catch(e){}
function updateFilterSummary(){const sm=document.getElementById('filterSummary');if(!sm)return;const y=E('fYear').value,s=E('fSubject').value,q=E('fQuery').value.trim();const parts=[y?y+'년':'전체 연도',s||'전체 과목'];if(q)parts.push('검색: '+q);if(E('fWrong').checked)parts.push('오답만');if(E('fDue').checked)parts.push('복습 예정만');sm.textContent=parts.join(' · ');}
// 2026-12-18: 홈(2022~2026) 기록과 이 화면 기록을 합친 푼 문항 수(읽기 전용 합산).
function solvedCount(){const ids=new Set();Object.entries(store.items||{}).forEach(([k,v])=>{if(v&&Number(v.choice)>0)ids.add(k)});[...Object.entries(hub?.first?.att||{}),...Object.entries(hub?.first?.ungraded||{})].forEach(([k,v])=>{if(v&&v.n>0&&questionById.has(k))ids.add(k)});return ids.size}
function renderQuestion(){
 const q=current();
 E('focusCount').textContent=visibleQuestions.length.toLocaleString('ko-KR')+'문항 · 푼 문항 '+solvedCount().toLocaleString('ko-KR')+' · 내 오답 '+savedWrong.size+'개';
 E('sourceCoverage').textContent=complete.failures.length?
   '원장 로드 오류 '+complete.failures.length+'건 · 전체 수록 상태 HOLD':
   '1차 '+questions.length.toLocaleString('ko-KR')+'개 ID 조회 · 103 집중검토 '+complete.report.first103+' · 원문대조 '+complete.report.first686+' · 원문 미확인 문항은 선택지·정답 공개 HOLD';
 E('focusPosition').textContent=pool.length?((cursor+1)+' / '+pool.length+'문항'):'조건에 맞는 문항 없음';
 const disabled=!q;
 for(const id of ['prev','next','reveal','again','remembered','selectCard'])E(id).disabled=disabled;
 E('prev').disabled=disabled||cursor===0;E('next').disabled=disabled||cursor>=pool.length-1;
 if(!q){E('question').innerHTML='<p class="empty">필터에 맞는 문항이 없습니다. 다른 연도·과목 또는 복습 조건을 선택해 주세요.</p>';E('selectCard').checked=false;return}
 const rec=item(q.k);
 store.lastId=q.k;save();
 const imageOnly=isImageOnlyOfficial(q);
 const optionHTML=imageOnly?
  '<figure class="source-crop"><figcaption>공식 문제지 원본 문항 이미지 · 선택지는 이미지에서 확인하세요 (누르면 크게 보기)</figcaption><a href="../../img/'+encodeURIComponent(q.img)+'" target="_blank" rel="noopener"><img loading="lazy" alt="'+esc(q.k)+' 원본 문항 이미지" src="../../img/'+encodeURIComponent(q.img)+'"></a></figure>'+
  '<div class="options">'+[1,2,3,4,5].map(n=>'<button type="button" class="choice'+(rec.choice===n?' chosen':'')+markCls(q,rec,n)+'" data-choice="'+n+'"><span class="num">'+n+'</span><span>'+'①②③④⑤'[n-1]+' (이미지의 '+n+'번 선택지)</span></button>').join('')+'</div>':
 Array.isArray(q.o)&&q.o.length===5?
  '<div class="options">'+q.o.map((value,i)=>'<button type="button" class="choice'+(rec.choice===i+1?' chosen':'')+markCls(q,rec,i+1)+'" data-choice="'+(i+1)+'"><span class="num">'+(i+1)+'</span><span>'+esc(value)+'</span></button>').join('')+'</div>':
  '<div class="hold">이 문항의 선택지 전사·구조화는 확인되지 않았습니다. 원본 문제지를 열어 직접 확인해야 합니다.</div>'+
  '<div class="manual-choice" role="group" aria-label="원전 확인 후 예상 답안 선택"><p>원문을 확인했다면 본인의 예상 답안을 선택하세요. <strong>자동채점·정답 확정이 아닙니다.</strong></p><div class="manual-choice-buttons">'+[1,2,3,4,5].map(n=>'<button type="button" class="choice'+(rec.choice===n?' chosen':'')+'" data-choice="'+n+'" aria-label="내 예상 선택지 '+n+'번">'+n+'번</button>').join('')+'</div></div>';
 const approved=confirmKey(q);
 E('reveal').disabled=!approved;
 const evidenceLinks=[];
 const toRepo=path=>'https://github.com/nurioni4188/gongin-nomusa-quiz/blob/review/nomusa-auto-v1-20year-gate-20261115/'+path.split('/').map(encodeURIComponent).join('/');
 if(/^review\/[A-Za-z0-9_./-]+$/.test(q.sourceOriginal||''))evidenceLinks.push('<a target="_blank" rel="noopener" href="'+esc(toRepo(q.sourceOriginal))+'">문항 근거 원장 열기</a>');
 if(/^https:\/\/[a-z0-9.-]+\//i.test(q.sourceEvidence||''))evidenceLinks.push('<a target="_blank" rel="noopener" href="'+esc(q.sourceEvidence)+'">공식 원문 게시물</a>');
 const verifiedBook=window.NOMUSA_QNET_SOURCE_AUDIT?.[q.sourceOfficialSHA]||null;
 if(/^https:\/\/www\.q-net\.or\.kr\//i.test(q.sourceOfficialURL||''))evidenceLinks.push('<a target="_blank" rel="noopener" href="'+esc(q.sourceOfficialURL)+'">'+(verifiedBook?.downloadContainerType==='ZIP_A_AND_B'?'Q-Net 공식 ZIP 받기 · A형 PDF 선택':'Q-Net 공식 PDF 원본 열기')+'</a>');
 const candidatePage=Number.isInteger(q.sourcePageCandidate)&&q.sourcePageCandidate>0&&
  verifiedBook?.integrity==='SHA256_MATCH'&&q.sourcePageCandidate<=Number(verifiedBook.pdfPageCount)?q.sourcePageCandidate:null;
 const sourcePageHelp=verifiedBook?.integrity==='SHA256_MATCH'?
  '<div class="source-page-hint">'+(candidatePage?
   '<strong>원본 PDF '+esc(candidatePage)+'쪽 잠정 참고</strong><span>원장 기록상 검색 후보 페이지입니다. 문항 전체가 해당 페이지에 포함되는지, 지문·선택지가 일치하는지는 독립 확인 전입니다.</span>':
   '<strong>문항별 PDF 쪽수 미확정</strong><span>확인된 공식 PDF 책자를 열어 문항 번호를 직접 찾으세요. 임의의 쪽수를 표시하지 않습니다.</span>')+
   '</div>':'';
 const sourceIntegrity=verifiedBook?.integrity==='SHA256_MATCH'?
  '<div class="source-proof"><strong>공식 Q-Net A형 PDF 파일 SHA-256 일치 확인</strong> · '+esc(verifiedBook.pdfPageCount)+'쪽 책자 · '+esc(verifiedBook.downloadContainerType==='ZIP_A_AND_B'?'ZIP 내부 A형 PDF 일치':'직접 내려받은 PDF 일치')+
  '<p>검증 범위: 공식 파일의 바이트 무결성만 확인. 이 문항의 원문 위치·지문·5개 선택지·정답·법령·해설의 개별 검증은 HOLD입니다. 자료 출처: 한국산업인력공단 Q-Net.</p></div>':'';
 if(/^https:\/\/renew\.primeedunet\.com\//i.test(q.sourceCandidateURL||''))evidenceLinks.push('<a target="_blank" rel="noopener" href="'+esc(q.sourceCandidateURL)+'">외부 재게시 후보 · 공식 원전 대조 HOLD</a>');
 if(!evidenceLinks.length&&q.fullStage)evidenceLinks.push('<a target="_blank" rel="noopener" href="'+esc(toRepo('review/NOMUSA_FIRST_V54_686_UNIFIED_PRIMARY_SOURCE_LEDGER_20261118.json'))+'">원문 수집·검토 장부</a>');
 const cropPath=typeof q.sourceCrop==='string' && /^review\/first-v(?:41-native-crops|48-provisional-crops|42-four-corrected-crops)\/legacy1-[A-Za-z0-9-]+\.jpg$/.test(q.sourceCrop)?q.sourceCrop:'';
 const cropHTML=cropPath?'<figure class="source-crop"><figcaption>원본문항 이미지 후보 · 지문/선택지 위치 독립 대조 HOLD</figcaption><img loading="lazy" alt="문제지의 잠정 발췌 이미지 — 배점·지문 및 5지 대조 전" src="../../'+cropPath.split('/').map(encodeURIComponent).join('/')+'"></figure>':'';
 const sourceNote=imageOnly?'':!q.q||!Array.isArray(q.o)||q.o.length!==5?
  '<div class="hold">원문·선택지 전사 미확인: 아래 근거를 확인하며 학습 메모를 작성할 수 있지만, 공식 문제풀이와 채점은 HOLD입니다.</div>':
  (q.fullStage?'<div class="hold">원문 전사 초안 · 독립 교열 대기 · 정답·해설 최종승인 HOLD</div>':'');
 const answer=revealed?
  '<div class="'+(approved?'answer':'hold')+'">'+(approved?resultLine(q,rec)+'기존 정답표 번호 <strong>'+Number(q.a[0])+'번</strong> · 최종 내용 승인과 별개입니다.':'원본 선택지·정답표 일대일 대조 미확인 · 정답 공개 HOLD')+'</div>':'';
 const explEntry=revealed?window.NOMUSA_V108_EXPLANATIONS?.entries?.[q.k]:null;
 const officialExplanation=!revealed?'':
  explEntry?
   '<details class="learning-rationale" open><summary>기존 해설 검토 중 · 공식 전문가 승인 0</summary>'+
   (explEntry.summary?'<p class="rationale-text">'+esc(plain(explEntry.summary).slice(0,4000))+'</p>':'')+
   (Array.isArray(explEntry.options)&&explEntry.options.length===5?
     '<h4>선택지별 해설</h4><ol>'+explEntry.options.map(v=>'<li>'+esc(plain(v).slice(0,1600))+'</li>').join('')+'</ol>':'')+
   '<p class="rationale-notice">학습용 초안입니다. 법령·판례 원문 독립 교열 및 전문가 최종승인은 별도이며, 정답 확인과는 다른 축입니다.</p>'+
   '</details>':
  (approved?'<div class="hold">해설 미작성</div>':'');
 const draftRationale=(q.fullStage==='source103'||q.fullStage==='source686')&&q.learningExplanationDraft?
   '<details class="learning-rationale"><summary>기존 학습 해설 초안 확인 · 독립검증 HOLD</summary>'+
   '<p class="rationale-notice">이 해설은 학습 초안입니다. 선택지별 법령·판례·계산과 공식 답안의 독립 교열은 완료되지 않았고, 자동채점 근거가 아닙니다.</p>'+
   '<div class="rationale-text">'+esc(plain(q.learningExplanationDraft).slice(0,15000))+'</div>'+
   (Array.isArray(q.learningOptionNotes)&&q.learningOptionNotes.length===5?
     '<h4>선택지별 학습 메모 초안</h4><ol>'+q.learningOptionNotes.map(v=>'<li>'+esc(plain(v).slice(0,1600))+'</li>').join('')+'</ol>':
     '<p class="rationale-notice">선택지별 독립 논증·교열 대기</p>')+
   '</details>':'';
 const reviewStatus=rec.dueAt?'다음 복습: '+new Date(rec.dueAt).toLocaleDateString('ko-KR'):'복습 간격 미설정';
 E('question').innerHTML='<div class="question-head"><span class="eyebrow">'+esc(q.y+'년 · '+q.s+' · '+q.n+'번')+'</span><span class="tag hold">'+(approved?(q.thirdPartyKeyP5D?'학원 정답표 기준':'정답표 기준')+' · 해설 검수 중':'정답 확인 중')+'</span></div>'
  +'<div class="question-id">'+esc(q.k)+'</div>'+(imageOnly?'':'<div class="stem">'+esc(q.q||'텍스트 원문 대조 필요 · 기존 1차 문제지에서 확인하세요.')+'</div>')
  +sourceIntegrity+sourcePageHelp+sourceNote+cropHTML+optionHTML+answer+officialExplanation+draftRationale
  +(q.fullStage?'<div class="evidence-links">'+evidenceLinks.join(' ')+'</div>':'')
  +(!imageOnly&&(!q.q||!Array.isArray(q.o)||q.o.length!==5)?
     '<label class="first-note-label">원전 대조·학습 메모 (개인 기록)<textarea id="firstNote" maxlength="15000" placeholder="원본을 확인하면서 개인 메모를 남기세요. 공식 문제로 자동 확정되지 않습니다.">'+esc(rec.note||'')+'</textarea></label>':'')
  +'<div class="question-foot"><span>'+esc(reviewStatus)+'</span><a href="../../" target="_blank" rel="noopener">기존 1차 화면 열기</a></div>';
 E('selectCard').checked=!!rec.card;
 E('reveal').textContent=revealed?'정답표 번호 가리기':'정답표 번호 보기';
 updateCardCount();
}
function go(next){cursor=Math.max(0,Math.min(pool.length-1,next));revealed=false;start=Date.now();renderQuestion()}
E('question').addEventListener('input',ev=>{
  if(ev.target.id==='firstNote'&&current()){item(current().k).note=ev.target.value.slice(0,15000);save();}
});
E('question').addEventListener('click',ev=>{
 const btn=ev.target.closest('[data-choice]'),q=current();
 if(!btn||!q)return;
 item(q.k).choice=Number(btn.dataset.choice);save();if(instantCheck&&confirmKey(q))revealed=true;renderQuestion();
});
E('prev').onclick=()=>go(cursor-1);E('next').onclick=()=>go(cursor+1);
E('reveal').onclick=()=>{revealed=!revealed;renderQuestion()};
function rate(kind){
 const q=current();if(!q)return;
 const data=item(q.k);const last=Number(data.intervalDays)||0;
 const days=kind==='again'?1:(last?Math.min(last*2,60):3);
 data.intervalDays=days;data.reviews=(Number(data.reviews)||0)+1;
 data.lastRating=kind;data.dueAt=new Date(Date.now()+days*86400000).toISOString();
 data.reviewedAt=new Date().toISOString();save();notice(kind==='again'?'1일 후 다시 보기':'복습 간격을 '+days+'일로 설정');
 const id=q.k;updatePool(id);
 if(!E('fDue').checked&&!E('fWrong').checked&&cursor<pool.length-1)go(cursor+1);
}
E('again').onclick=()=>rate('again');E('remembered').onclick=()=>rate('remembered');
E('selectCard').onchange=e=>{const q=current();if(!q)return;item(q.k).card=e.target.checked;save();updateCardCount()};
for(const id of ['fYear','fSubject','fWrong','fDue'])E(id).addEventListener('change',()=>updatePool());
E('fQuery').addEventListener('input',()=>updatePool());
setInterval(()=>{if(currentSection!=='focus'||!pool.length)return;const sec=Math.floor((Date.now()-start)/1000);E('focusTimer').textContent='경과 '+String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0')},1000);
function cardItems(){return questions.filter(q=>store.items[q.k]?.card&&confirmKey(q)&&!isImageOnlyOfficial(q))}  // 이미지 전용 문항은 텍스트 암기카드에서 제외
function updateCardCount(){const size=cardItems().length;E('ankiCount').textContent='Anki 내보내기 대상 '+size+'개 · 선택한 문항 중 정답표 번호와 5지 구조가 확인된 것만 포함됩니다.'}
E('addWrongCards').onclick=()=>{
 let count=0,skipped=0;
 for(const q of questions)if(savedWrong.has(q.k)){
  if(confirmKey(q)&&!isImageOnlyOfficial(q)){item(q.k).card=true;count++}else skipped++;
 }
 save();renderQuestion();notice('오답 '+count+'개 선택 · 근거 미확인 '+skipped+'개 제외');
};
const flatten=v=>plain(v).replace(/[\t\r\n]+/g,' ').replace(/\s+/g,' ').trim();
function download(content,name,mime){
 const url=URL.createObjectURL(new Blob(['\ufeff',content],{type:mime}));
 const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),3000);
}
E('exportAnki').onclick=()=>{
 const rows=cardItems();
 if(!rows.length){notice('내보낼 카드가 없습니다. 정답표 구조 확인 문항을 선택해 주세요.');return}
 const header=['#separator:Tab','#html:false','#tags column:3','#columns:Front\tBack\tTags'].join('\n');
 const data=rows.map(q=>{
  const front=flatten(q.k+' | '+q.q+' / '+q.o.map((v,i)=>(i+1)+') '+v).join(' '));
  const back=flatten('기존 정답표 '+q.a[0]+'번. 공식 법령·학술 내용 승인 HOLD. 원본 문항 ID: '+q.k);
  return [front,back,'nomusa_first year_'+q.y+' source_check_hold'].join('\t');
 }).join('\n');
 download(header+'\n'+data+'\n','nomusa-anki-review-'+new Date().toISOString().slice(0,10)+'.txt','text/plain;charset=utf-8');
 notice(rows.length+'개 Anki 가져오기 파일 생성 · 자동 동기화 아님');
};
// This page's own two storage keys only (STORAGE=1차 선택/복습, ESSAY_NOTE_KEY=2차
// 직접작성). Does not touch nomusa_preview_hub_v1 / nomu1-progress-v2 /
// nomusa_rc27_v103_essay_records_v1, which are backed up by study-hub/app.js instead.
const STUDY_BACKUP_SCHEMA='nomusa_study_tools_backup/1';
E('exportStudyBackup').onclick=()=>{
 const payload={schema:STUDY_BACKUP_SCHEMA,exportedAt:new Date().toISOString(),
   keys:{[STORAGE]:store,[ESSAY_NOTE_KEY]:essayNotes}};
 download(JSON.stringify(payload,null,1),'nomusa-study-tools-backup-'+new Date().toISOString().slice(0,10)+'.json','application/json;charset=utf-8');
 E('studyBackupStatus').textContent='백업 파일을 내려받았습니다 · '+STORAGE+' · '+ESSAY_NOTE_KEY;
};
E('importStudyBackup').addEventListener('change',async ev=>{
 const file=ev.target.files?.[0];ev.target.value='';
 if(!file)return;
 let parsed;
 try{parsed=JSON.parse(await file.text())}catch{E('studyBackupStatus').textContent='백업 파일 형식 오류 · JSON 파싱 실패 · 가져오기 취소';return}
 if(!parsed||parsed.schema!==STUDY_BACKUP_SCHEMA||!parsed.keys||typeof parsed.keys!=='object'){
  E('studyBackupStatus').textContent='이 학습도구 백업 파일이 아닙니다 · 가져오기 취소';return;
 }
 const incomingStore=parsed.keys[STORAGE],incomingNotes=parsed.keys[ESSAY_NOTE_KEY];
 const storeOk=incomingStore&&incomingStore.schema===store.schema&&incomingStore.items&&typeof incomingStore.items==='object'&&!Array.isArray(incomingStore.items)
   &&Object.keys(incomingStore.items).every(k=>questionById.has(k));
 const notesOk=incomingNotes&&incomingNotes.schema===essayNotes.schema&&incomingNotes.items&&typeof incomingNotes.items==='object'&&!Array.isArray(incomingNotes.items)
   &&Object.keys(incomingNotes.items).every(k=>essay.some(x=>x.id===k)&&typeof incomingNotes.items[k]==='string');
 if(!storeOk&&!notesOk){E('studyBackupStatus').textContent='백업 내용이 현재 문항 ID와 맞지 않습니다 · 가져오기 취소 · 기존 기록 보존';return}
 if(!confirm('현재 이 학습도구의 저장 기록을 백업 파일 내용으로 덮어씁니다. 계속할까요?'))return;
 if(storeOk){store=incomingStore;storageBlocked=false;save();}
 if(notesOk){essayNotes=incomingNotes;essayStorageBlocked=false;persistEssay();}
 E('studyBackupStatus').textContent='가져오기 완료 · '+(storeOk?'1차 복원 ':'')+(notesOk?'2차 복원':'')+(storeOk&&!notesOk?' · 2차 백업 없음(미변경)':'')+(!storeOk&&notesOk?' · 1차 백업 없음(미변경)':'');
 renderQuestion();
 if(typeof updateEssayWorkspace==='function')updateEssayWorkspace();
});
function selectPItems(){
 const y=E('pYear').value,s=E('pSubject').value,prev=E('pItem').value;
 const rows=essay.filter(e=>!hiddenEssay(e)&&(!y||String(e.year)===y)&&(!s||e.subject===s));
 E('pItem').innerHTML='<option value="">문항 선택</option>'+rows.map(r=>'<option value="'+esc(r.id)+'">'+esc(r.year+' · '+r.subject+' · '+r.topic+' ('+(r.points||'?')+'점)')+'</option>').join('');
 if(rows.some(r=>r.id===prev))E('pItem').value=prev;
 else if(rows.length)E('pItem').value=rows[0].id;
 E('essayCount').textContent=essay.length+'개 원장 ID 중 '+rows.length+'개 조회 · 내용 승인 HOLD';
 updateEssayWorkspace();
}
function updateEssayWorkspace(){
 const r=essay.find(x=>x.id===E('pItem').value);
 if(!r){E('essaySourceStatus').textContent='문항을 선택하세요.';E('essayContent').innerHTML='';E('essayOwnWriting').value='';return}
 const links=[];
 const url=r.sourceOfficialUrl||r.sourceUrl||r.source?.qnetPostUrl||'';
 if(/^https:\/\/[a-z0-9.-]+\//i.test(url))links.push('<a href="'+esc(url)+'" target="_blank" rel="noopener">공식 기출 게시물</a>');
 const path=r.sourcePdfPath||r.pdfPath||r.sourceFile||'';
 if(/^(source_pdf|review)\/[A-Za-z0-9_./-]+$/.test(path)){
  const link='https://github.com/nurioni4188/gongin-nomusa-quiz/blob/review/nomusa-auto-v1-20year-gate-20261115/'+path.split('/').map(encodeURIComponent).join('/');
  links.push('<a href="'+esc(link)+'" target="_blank" rel="noopener">원본문서 저장소</a>');
 }
 E('essaySourceStatus').innerHTML='<strong>'+(r.sourceSummaryOnly?'학습용 출제요지 · 공식 원문 전문 대조 HOLD':r.sourceBundleOnly?'과목 전체 원본문서 연결 · 개별 소문항 분리 HOLD':r.sourceText?'학습용 원문 텍스트 연결 · 검증/승인 별도 HOLD':'원문 텍스트 미연결 · 원본문서 확인 필요 HOLD')+'</strong> · '+esc(r.id)+' · '+links.join(' · ');
 const contentParts=['<p class="essay-meta">'+esc((r.points||'배점 미확인')+'점')+' · 목표 분량 '+esc(sheets(Number(r.points)))+'</p>'];
 contentParts.push('<details class="essay-source" open><summary>기출 원문'+(r.sourceSummaryOnly?' (출제요지 요약)':r.sourceBundleOnly?' (과목 전체 묶음)':'')+'</summary><div class="rationale-text">'+esc(plain(r.sourceText||'원문 텍스트 미확인 · 공식 문제지 대조 필요').slice(0,8000))+'</div></details>');
 if(Array.isArray(r.sections)&&r.sections.length>0){
  for(const section of r.sections){
   contentParts.push('<details class="essay-section" open><summary>'+esc(section.title||'소문항')+' · 상세·압축·암기 키워드</summary>'
    +'<h4>상세 학습답안</h4><p class="rationale-text">'+esc(plain(section.detailed||'상세답안 미확인').slice(0,8000))+'</p>'
    +'<h4>시험장 압축답안 · 암기 키워드</h4><p class="rationale-text">'+esc(plain(section.compressed||'압축답안 미확인').slice(0,4000))+'</p>'
    +'<p class="rationale-notice">학습 초안입니다. 법령·판례·학술 독립 교열 및 전문가 최종승인은 별도(HOLD)입니다.</p></details>');
  }
 }else{
  contentParts.push('<div class="hold">상세·압축·암기 키워드 HOLD · 아직 작성되지 않았습니다. 원문을 직접 확인하며 아래에 답안을 작성해 주세요.</div>');
 }
 E('essayContent').innerHTML=contentParts.join('');
 E('essayOwnWriting').value=essayNotes.items[r.id]||'';
 E('essayOwnSaveStatus').textContent=essayStorageBlocked?'저장기록 오류 · 자동저장 HOLD':'이 페이지에서만 별도 자동저장';
}
E('essayOwnWriting').addEventListener('input',ev=>{
 const id=E('pItem').value;
 if(!essay.some(x=>x.id===id)||essayStorageBlocked)return;
 essayNotes.items[id]=ev.target.value.slice(0,150000);
 E('essayOwnSaveStatus').textContent=persistEssay()?'별도 자동저장 완료':'저장 실패 · 본문 복사 권장';
});
for(const id of ['pYear','pSubject'])E(id).addEventListener('change',selectPItems);
for(const id of ['pItem','pFormat','pMyDraft'])E(id).addEventListener('change',()=>{
 E('printArea').hidden=true;
 E('previewInfo').textContent='구성이 변경되었습니다. 인쇄물 미리보기를 다시 확인해 주세요.';
 if(id==='pItem')updateEssayWorkspace();
});
function sheets(points){if(points===50)return '8~10장';if(points===25)return '4장';if(points===15)return '3장';if(points&&points<=10)return '2장';return '소문항 배점에 비례'}
function printPreview(){
 const r=essay.find(e=>e.id===E('pItem').value);
 if(!r){notice('먼저 2차 문항을 선택해 주세요.');return false}
 const format=E('pFormat').value;
 const own=E('pMyDraft').checked&&plain(essayNotes.items[r.id]||hub?.essay?.drafts?.[r.id]).trim();
 const parts=[
  '<article class="paper">',
  '<div class="paper-label">NOMUSA · 2차 학습용 출력 / 전문가 내용 승인 HOLD</div>',
  '<h1>'+esc(r.year+'년 · '+r.subject+' · '+r.topic)+'</h1>',
  '<p class="paper-meta">원본 ID '+esc(r.id)+' · '+esc((r.points||'배점 미확인')+'점')+' · 목표 답안 '+esc(sheets(Number(r.points)))+'</p>',
  '<h2>'+(r.sourceSummaryOnly?'학습용 출제요지 — 원문 전문은 별도 확인':'기출 원문')+'</h2><div class="paper-source">'+esc(r.sourceText||'원문 텍스트 미확인 · 공식 문제지 대조 필요')+'</div>'
 ];
 if(format!=='practice'&&Array.isArray(r.sections)){
  for(const section of r.sections){
   parts.push('<section class="paper-section"><h2>'+esc(section.title||'소문항')+'</h2>');
   if(format==='full')parts.push('<h3>상세 학습답안 초안</h3><p>'+esc(section.detailed||'상세답안 미확인')+'</p>');
   parts.push('<h3>시험장 압축답안 초안</h3><p>'+esc(section.compressed||'압축답안 미확인')+'</p>');
   parts.push('</section>');
  }
 }
 if(own)parts.push('<section class="paper-section"><h2>내 작성 답안 (기존 학습기록)</h2><p>'+esc(own)+'</p></section>');
 if(format!=='full')parts.push('<h2>필기 공간</h2><div class="handwriting"></div><div class="handwriting"></div>');
 parts.push('<p class="paper-warning">검증 구분: 원문/답안 초안 · 시험 당시 법령·판례 및 학술원전 독립 승인 미완료(HOLD). 공식 모범답안이나 채점자료가 아닙니다.</p></article>');
 E('printArea').innerHTML=parts.join('');E('printArea').hidden=false;
 E('previewInfo').textContent='인쇄 미리보기 생성 · '+r.year+' '+r.subject+' · '+r.id;
 return true;
}
E('previewPdf').onclick=()=>{if(printPreview())E('printArea').scrollIntoView({behavior:'smooth'})};
E('printPdf').onclick=()=>{if(printPreview())window.print()};
function switchTo(next){
 const focus=next==='focus';currentSection=next;
 E('focusPanel').hidden=!focus;E('pdfPanel').hidden=focus;
 E('showFocus').classList.toggle('active',focus);E('showPdf').classList.toggle('active',!focus);
 if(focus)E('printArea').hidden=true;
 window.location.hash=focus?'focus':'pdf';
}
E('showFocus').onclick=()=>switchTo('focus');E('showPdf').onclick=()=>switchTo('pdf');
selectPItems();
// V1.1 UX: 휴대폰에서는 필터를 접어 문제가 첫 화면에 보이게 합니다(펼치면 그대로 사용).
(()=>{const tb=document.querySelector('#focusPanel .toolbar');if(!tb||tb.closest('details'))return;const d=document.createElement('details');d.className='filter-fold';d.open=!window.matchMedia('(max-width:700px)').matches;d.innerHTML='<summary><span class="filter-label">문제 범위</span><span id="filterSummary">전체 연도 · 전체 과목</span><span class="filter-edit">변경</span></summary>';tb.parentNode.insertBefore(d,tb);d.appendChild(tb);
 const lab=document.createElement('label');lab.className='tick instant-tick';lab.innerHTML='<input type="checkbox" id="fInstant"> 선택하면 바로 정답 확인';tb.appendChild(lab);const cb=lab.querySelector('input');cb.checked=instantCheck;cb.onchange=()=>{instantCheck=cb.checked;try{localStorage.setItem(instantKey,instantCheck?'on':'off')}catch(e){}};})();
updatePool();
updateCardCount();
if(location.hash==='#pdf')switchTo('pdf');
window.NOMUSA_STUDY_TOOLS_READONLY=Object.freeze({
 totalFirst:questions.length,totalEssayCatalog:essay.length,fullCoverageReport:complete.report,sourceLoadFailures:complete.failures,
 sourceCoverage:Object.freeze({firstWithStem:questions.filter(q=>!!q.q).length,firstWithFiveOptions:questions.filter(q=>Array.isArray(q.o)&&q.o.length===5).length,
  first103FullyRead:complete.first.filter(q=>q.fullStage==='source103'&&!!q.q&&q.o.length===5).length,
  first686AwaitingSource:complete.first.filter(q=>q.fullStage==='source686'&&!q.q).length,
  secondExactOrDraftText:essay.filter(r=>r.sourceText&&!r.sourceBundleOnly).length,
  secondOriginalBundleOnly:essay.filter(r=>r.sourceBundleOnly).length,
  secondLearningSummaries:essay.filter(r=>r.sourceSummaryOnly).length,
  secondExtractedOriginal2018:essay.filter(r=>r.sourceStatus?.startsWith('OFFICIAL_PDF_TEXT_EXTRACTED')).length,
  secondNoSourceText:essay.filter(r=>!r.sourceText).length}),
 getState:()=>({selectedAnki:cardItems().length,lastId:store.lastId,reviewItems:Object.keys(store.items).length}),
 hasScoringMutation:false,storageKey:STORAGE
});
})();

// 2026-12-17 편의: 모바일 좌우 밀기(이전·다음), PC 키보드(1~5 선택 · Enter 정답 · ←/→ 이동). 데이터·저장키 변경 없음.
(()=>{const q=document.getElementById('question');if(!q)return;let sx=0,sy=0,t=0;
 q.addEventListener('touchstart',e=>{const p=e.changedTouches[0];sx=p.clientX;sy=p.clientY;t=Date.now();},{passive:true});
 q.addEventListener('touchend',e=>{const p=e.changedTouches[0],dx=p.clientX-sx,dy=p.clientY-sy;if(Date.now()-t>700||Math.abs(dx)<70||Math.abs(dy)>45)return;const b=document.getElementById(dx<0?'next':'prev');if(b&&!b.disabled)b.click();},{passive:true});
 document.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const tag=(e.target&&e.target.tagName)||'';if(/INPUT|TEXTAREA|SELECT/.test(tag)||e.target.isContentEditable)return;const panel=document.getElementById('focusPanel');if(!panel||panel.hidden)return;
  if(/^[1-5]$/.test(e.key)){const b=q.querySelector('button[data-choice="'+e.key+'"]');if(b){b.click();e.preventDefault();}}
  else if(e.key==='Enter'&&e.target===document.body){const b=document.getElementById('reveal');if(b&&!b.disabled){b.click();e.preventDefault();}}
  else if(e.key==='ArrowRight'||e.key==='ArrowLeft'){const b=document.getElementById(e.key==='ArrowRight'?'next':'prev');if(b&&!b.disabled){b.click();e.preventDefault();}}});
})();
