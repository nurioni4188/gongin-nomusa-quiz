/* Full 2008-2026 first-stage and 2007-2026 second-stage catalog expansion.
 * This is an index, not a claim that source documents, answer keys or academic
 * content are independently approved. Never turn legacy answer candidates into keys. */
window.NOMUSA_COMPLETE_LOAD = async function(){
  'use strict';
  const paths={
    first103:'/review/NOMUSA_FIRST_V43_103_SECOND_PASS_515_CHOICES_AND_LAW_QA_20261118.json',
    first686:'/review/NOMUSA_FIRST_V54_686_UNIFIED_PRIMARY_SOURCE_LEDGER_20261118.json',
    essay328:'/review/NOMUSA_V23_VALIDATION_LEDGER.json',
    laneA1:'/review/NOMUSA_FIRST_V80_LANE_A_BATCH1_25Q_LABOR_LAW_20261119.json',
    laneA2:'/review/NOMUSA_FIRST_V80_LANE_A_BATCH2_10Q_20261119.json',
    laneA3:'/review/NOMUSA_FIRST_V80_LANE_A_BATCH3_25Q_20261216.json',
    laneA4:'/review/NOMUSA_FIRST_V80_LANE_A_BATCH4_7Q_20261216.json',
    laneA5:'/review/NOMUSA_FIRST_V80_LANE_A_BATCH5_14Q_20261216.json',
    laneA6:'/review/NOMUSA_FIRST_V80_LANE_A_BATCH6_18Q_20261216.json',
    laneA7:'/review/NOMUSA_FIRST_V80_LANE_A_BATCH7_14Q_20261216.json',
    laneA8:'/review/NOMUSA_FIRST_V80_LANE_A_BATCH8_17Q_20261216.json',
    laneA9:'/review/NOMUSA_FIRST_V80_LANE_A_BATCH9_16Q_20261216.json',
    laneA10:'/review/NOMUSA_FIRST_V80_LANE_A_BATCH10_11Q_20261216.json',
    laneA11:'/review/NOMUSA_FIRST_V80_LANE_A_BATCH11_15Q_20261216.json',
    laneA12:'/review/NOMUSA_FIRST_V80_LANE_A_BATCH12_12Q_20261216.json',
    laneA13:'/review/NOMUSA_FIRST_V80_LANE_A_BATCH13_11Q_20261216.json',
    laneA14:'/review/NOMUSA_FIRST_V80_LANE_A_BATCH14_8Q_20261216.json',
    laneA15:'/review/NOMUSA_FIRST_V80_LANE_A_BATCH15_6Q_20261216.json',
    laneA16:'/review/NOMUSA_FIRST_V80_LANE_A_BATCH16_25Q_20261216.json',
    laneA17:'/review/NOMUSA_FIRST_V80_LANE_A_BATCH17_25Q_20261216.json',
    laneA18:'/review/NOMUSA_FIRST_V80_LANE_A_BATCH18_25Q_20261216.json',
    laneA19:'/review/NOMUSA_FIRST_V80_LANE_A_BATCH19_25Q_20261216.json',
    laneA20:'/review/NOMUSA_FIRST_V80_LANE_A_BATCH20_25Q_20261216.json',
    laneA21:'/review/NOMUSA_FIRST_V80_LANE_A_BATCH21_25Q_20261216.json',
    laneA22:'/review/NOMUSA_FIRST_V80_LANE_A_BATCH22_25Q_20261216.json',
    laneA23:'/review/NOMUSA_FIRST_V80_LANE_A_BATCH23_25Q_20261216.json',
    laneA24:'/review/NOMUSA_FIRST_V80_LANE_A_BATCH24_25Q_20261216.json',
    laneA25:'/review/NOMUSA_FIRST_V80_LANE_A_BATCH25_25Q_20261216.json',
    laneA26:'/review/NOMUSA_FIRST_V80_LANE_A_BATCH26_25Q_20261216.json',
    laneA27:'/review/NOMUSA_FIRST_V80_LANE_A_BATCH27_25Q_20261216.json',
    p5Key:'/review/NOMUSA_FIRST_P5_OFFICIAL_KEY_CROSSCHECK_20261216.json',
    p5cKey:'/review/NOMUSA_FIRST_P5C_103_OFFICIAL_KEY_CROSSCHECK_20261216.json',
    p5dKey:'/review/NOMUSA_FIRST_P5D_2013_THIRD_PARTY_KEY_TEXT_20261216.json'
  };
  const failures=[];
  const fetchJSON=async path=>{
    try{
      const r=await fetch(path,{cache:'no-store'});
      if(!r.ok)throw Error('HTTP '+r.status);
      return await r.json();
    }catch(err){failures.push(path+': '+err.message);return null}
  };
  const [a,b,c,laneA1,laneA2,laneA3,laneA4,laneA5,laneA6,laneA7,laneA8,laneA9,laneA10,laneA11,laneA12,laneA13,laneA14,laneA15,laneA16,laneA17,laneA18,laneA19,laneA20,laneA21,laneA22,laneA23,laneA24,laneA25,laneA26,laneA27]=await Promise.all([fetchJSON(paths.first103),fetchJSON(paths.first686),fetchJSON(paths.essay328),fetchJSON(paths.laneA1),fetchJSON(paths.laneA2),fetchJSON(paths.laneA3),fetchJSON(paths.laneA4),fetchJSON(paths.laneA5),fetchJSON(paths.laneA6),fetchJSON(paths.laneA7),fetchJSON(paths.laneA8),fetchJSON(paths.laneA9),fetchJSON(paths.laneA10),fetchJSON(paths.laneA11),fetchJSON(paths.laneA12),fetchJSON(paths.laneA13),fetchJSON(paths.laneA14),fetchJSON(paths.laneA15),fetchJSON(paths.laneA16),fetchJSON(paths.laneA17),fetchJSON(paths.laneA18),fetchJSON(paths.laneA19),fetchJSON(paths.laneA20),fetchJSON(paths.laneA21),fetchJSON(paths.laneA22),fetchJSON(paths.laneA23),fetchJSON(paths.laneA24),fetchJSON(paths.laneA25),fetchJSON(paths.laneA26),fetchJSON(paths.laneA27)]);
  // P5 (2026-12-16): Q-Net 공식 최종정답 대조 결과. 공식 정답·정답표 SHA·원본 PDF SHA가 모두 있을 때만 채점 근거로 쓴다.
  const p5=await fetchJSON(paths.p5Key);
  const p5ById=new Map((p5?.rows||[]).filter(r=>typeof r?.id==='string'&&Number.isInteger(r.officialAnswer)&&r.officialAnswer>=1&&r.officialAnswer<=5&&typeof r.answerKeySha256==='string'&&r.answerKeySha256.length===64).map(r=>[r.id,r]));
  if(!Array.isArray(p5?.rows)||p5.rows.length!==495)failures.push('P5 공식 최종정답 대조 원장 행수 불일치(495 기대)');
  // P5-C (2026-12-16, 소유자 승인): 2020·2021 교열대기 103문항 공식 최종정답 대조(크롭 OCR 통과 또는 검토자 이미지 대조).
  const p5c=await fetchJSON(paths.p5cKey);
  const p5cById=new Map((p5c?.rows||[]).filter(r=>typeof r?.id==='string'&&Number.isInteger(r.officialAnswer)&&r.officialAnswer>=1&&r.officialAnswer<=5
    &&String(r.answerKeySha256||'').length===64&&((r.stemRecall>=0.6&&r.optRecall>=0.5)||typeof r.reviewerVisualCheck==='string')).map(r=>[r.id,r]));
  if(!Array.isArray(p5c?.rows)||p5c.rows.length!==103)failures.push('P5-C 103 공식 최종정답 대조 원장 행수 불일치(103 기대)');
  // P5-D (2026-12-16, 소유자 승인): 2013년 제3자 제공 정답표 + 학원 HWP 지문. 정답표가 저장소의 독립 정답후보와 일치하고
  // 지문·5개 선택지·SHA가 모두 있을 때만 채점 근거로 쓴다. Q-Net 공식 정답으로 표시하지 않는다.
  const p5d=await fetchJSON(paths.p5dKey);
  const p5dById=new Map((p5d?.rows||[]).filter(r=>typeof r?.id==='string'&&r.match===true&&Number.isInteger(r.keyAnswer)&&r.keyAnswer>=1&&r.keyAnswer<=5
    &&r.keyAnswer===r.independentHistoricCandidate&&String(r.answerKeySha256||'').length===64&&String(r.textSourceSha256||'').length===64
    &&typeof r.stem==='string'&&r.stem.trim()&&Array.isArray(r.options)&&r.options.length===5&&r.options.every(o=>typeof o==='string'&&o.trim())).map(r=>[r.id,r]));
  if(!Array.isArray(p5d?.rows)||p5d.rows.length!==150)failures.push('P5-D 2013 정답표 원장 행수 불일치(150 기대)');
  if(!Array.isArray(a?.rows)||a.rows.length!==103)failures.push('103 원장 행수 불일치');
  if(!Array.isArray(b?.rows)||b.rows.length!==686)failures.push('686 원장 행수 불일치');
  if(!Array.isArray(c?.rows)||c.rows.length!==328)failures.push('328 원장 행수 불일치');
  if(!Array.isArray(laneA1?.rows)||laneA1.rows.length!==25)failures.push('V80 Lane A 1차 배치(25문항) 원장 행수 불일치');
  if(!Array.isArray(laneA2?.rows)||laneA2.rows.length!==10)failures.push('V80 Lane A 2차 배치(10문항) 원장 행수 불일치');
  if(!Array.isArray(laneA3?.rows)||laneA3.rows.length!==25)failures.push('V80 Lane A 3차 배치(25문항) 원장 행수 불일치');
  if(!Array.isArray(laneA4?.rows)||laneA4.rows.length!==7)failures.push('V80 Lane A 4차 배치(7문항) 원장 행수 불일치');
  if(!Array.isArray(laneA5?.rows)||laneA5.rows.length!==14)failures.push('V80 Lane A 5차 배치(14문항) 원장 행수 불일치');
  if(!Array.isArray(laneA6?.rows)||laneA6.rows.length!==18)failures.push('V80 Lane A 6차 배치(18문항) 원장 행수 불일치');
  if(!Array.isArray(laneA7?.rows)||laneA7.rows.length!==14)failures.push('V80 Lane A 7차 배치(14문항) 원장 행수 불일치');
  if(!Array.isArray(laneA8?.rows)||laneA8.rows.length!==17)failures.push('V80 Lane A 8차 배치(17문항) 원장 행수 불일치');
  if(!Array.isArray(laneA9?.rows)||laneA9.rows.length!==16)failures.push('V80 Lane A 9차 배치(16문항) 원장 행수 불일치');
  if(!Array.isArray(laneA10?.rows)||laneA10.rows.length!==11)failures.push('V80 Lane A 10차 배치(11문항) 원장 행수 불일치');
  if(!Array.isArray(laneA11?.rows)||laneA11.rows.length!==15)failures.push('V80 Lane A 11차 배치(15문항) 원장 행수 불일치');
  if(!Array.isArray(laneA12?.rows)||laneA12.rows.length!==12)failures.push('V80 Lane A 12차 배치(12문항) 원장 행수 불일치');
  if(!Array.isArray(laneA13?.rows)||laneA13.rows.length!==11)failures.push('V80 Lane A 13차 배치(11문항) 원장 행수 불일치');
  if(!Array.isArray(laneA14?.rows)||laneA14.rows.length!==8)failures.push('V80 Lane A 14차 배치(8문항) 원장 행수 불일치');
  if(!Array.isArray(laneA15?.rows)||laneA15.rows.length!==6)failures.push('V80 Lane A 15차 배치(6문항) 원장 행수 불일치');
  if(!Array.isArray(laneA16?.rows)||laneA16.rows.length!==25)failures.push('V80 Lane A 16차 배치(25문항) 원장 행수 불일치');
  if(!Array.isArray(laneA17?.rows)||laneA17.rows.length!==25)failures.push('V80 Lane A 17차 배치(25문항) 원장 행수 불일치');
  if(!Array.isArray(laneA18?.rows)||laneA18.rows.length!==25)failures.push('V80 Lane A 18차 배치(25문항) 원장 행수 불일치');
  if(!Array.isArray(laneA19?.rows)||laneA19.rows.length!==25)failures.push('V80 Lane A 19차 배치(25문항) 원장 행수 불일치');
  if(!Array.isArray(laneA20?.rows)||laneA20.rows.length!==25)failures.push('V80 Lane A 20차 배치(25문항) 원장 행수 불일치');
  if(!Array.isArray(laneA21?.rows)||laneA21.rows.length!==25)failures.push('V80 Lane A 21차 배치(25문항) 원장 행수 불일치');
  if(!Array.isArray(laneA22?.rows)||laneA22.rows.length!==25)failures.push('V80 Lane A 22차 배치(25문항) 원장 행수 불일치');
  if(!Array.isArray(laneA23?.rows)||laneA23.rows.length!==25)failures.push('V80 Lane A 23차 배치(25문항) 원장 행수 불일치');
  if(!Array.isArray(laneA24?.rows)||laneA24.rows.length!==25)failures.push('V80 Lane A 24차 배치(25문항) 원장 행수 불일치');
  if(!Array.isArray(laneA25?.rows)||laneA25.rows.length!==25)failures.push('V80 Lane A 25차 배치(25문항) 원장 행수 불일치');
  if(!Array.isArray(laneA26?.rows)||laneA26.rows.length!==25)failures.push('V80 Lane A 26차 배치(25문항) 원장 행수 불일치');
  if(!Array.isArray(laneA27?.rows)||laneA27.rows.length!==25)failures.push('V80 Lane A 27차 배치(25문항) 원장 행수 불일치');
  // Overlay only: never mutates the 686 ledger itself, only supplies transcribed
  // stem/options/reasoned-candidate content for rows whose id matches. Later
  // batches take priority over earlier ones on id collision (none expected).
  const laneA1ById=new Map([
    ...(laneA1?.rows||[]).filter(row=>typeof row?.id==='string').map(row=>[row.id,row]),
    ...(laneA2?.rows||[]).filter(row=>typeof row?.id==='string').map(row=>[row.id,row]),
    ...(laneA3?.rows||[]).filter(row=>typeof row?.id==='string').map(row=>[row.id,row]),
    ...(laneA4?.rows||[]).filter(row=>typeof row?.id==='string').map(row=>[row.id,row]),
    ...(laneA5?.rows||[]).filter(row=>typeof row?.id==='string').map(row=>[row.id,row]),
    ...(laneA6?.rows||[]).filter(row=>typeof row?.id==='string').map(row=>[row.id,row]),
    ...(laneA7?.rows||[]).filter(row=>typeof row?.id==='string').map(row=>[row.id,row]),
    ...(laneA8?.rows||[]).filter(row=>typeof row?.id==='string').map(row=>[row.id,row]),
    ...(laneA9?.rows||[]).filter(row=>typeof row?.id==='string').map(row=>[row.id,row]),
    ...(laneA10?.rows||[]).filter(row=>typeof row?.id==='string').map(row=>[row.id,row]),
    ...(laneA11?.rows||[]).filter(row=>typeof row?.id==='string').map(row=>[row.id,row]),
    ...(laneA12?.rows||[]).filter(row=>typeof row?.id==='string').map(row=>[row.id,row]),
    ...(laneA13?.rows||[]).filter(row=>typeof row?.id==='string').map(row=>[row.id,row]),
    ...(laneA14?.rows||[]).filter(row=>typeof row?.id==='string').map(row=>[row.id,row]),
    ...(laneA15?.rows||[]).filter(row=>typeof row?.id==='string').map(row=>[row.id,row]),
    ...(laneA16?.rows||[]).filter(row=>typeof row?.id==='string').map(row=>[row.id,row]),
    ...(laneA17?.rows||[]).filter(row=>typeof row?.id==='string').map(row=>[row.id,row]),
    ...(laneA18?.rows||[]).filter(row=>typeof row?.id==='string').map(row=>[row.id,row]),
    ...(laneA19?.rows||[]).filter(row=>typeof row?.id==='string').map(row=>[row.id,row]),
    ...(laneA20?.rows||[]).filter(row=>typeof row?.id==='string').map(row=>[row.id,row]),
    ...(laneA21?.rows||[]).filter(row=>typeof row?.id==='string').map(row=>[row.id,row]),
    ...(laneA22?.rows||[]).filter(row=>typeof row?.id==='string').map(row=>[row.id,row]),
    ...(laneA23?.rows||[]).filter(row=>typeof row?.id==='string').map(row=>[row.id,row]),
    ...(laneA24?.rows||[]).filter(row=>typeof row?.id==='string').map(row=>[row.id,row]),
    ...(laneA25?.rows||[]).filter(row=>typeof row?.id==='string').map(row=>[row.id,row]),
    ...(laneA26?.rows||[]).filter(row=>typeof row?.id==='string').map(row=>[row.id,row]),
    ...(laneA27?.rows||[]).filter(row=>typeof row?.id==='string').map(row=>[row.id,row])
  ]);
  const sourcePaths=[...new Set((a?.rows||[]).map(row=>row.originalRecord).filter(path=>/^review\/[A-Za-z0-9_./-]+\.json$/.test(path)))];
  const sources=await Promise.all(sourcePaths.map(async path=>[path,await fetchJSON('/'+path)]));
  const sourceById=new Map();
  const findRows=x=>{
    if(Array.isArray(x))return x;
    if(!x||typeof x!=='object')return [];
    for(const key of ['rows','records','items','questions','drafts']){
      if(Array.isArray(x[key]))return x[key];
    }
    return [];
  };
  for(const [path,data] of sources){
    for(const row of findRows(data)){
      const id=row.id||row.questionId||row.k;
      if(typeof id==='string')sourceById.set(id,{...row,_sourcePath:path});
    }
  }
  const take=(o,names)=>names.find(k=>typeof o?.[k]==='string'&&o[k].trim())||'';
  const val=(o,names)=>{
    for(const key of names)if(o?.[key]!=null&&typeof o[key]==='string')return o[key];
    return '';
  };
  const five=o=>{
    for(const key of ['options','optionTexts','allFiveOptionsFromImageDraft','originalFiveOptionsDraft','sourceFiveOptionsDraft','choices','o','allFiveChoices']){
      if(Array.isArray(o?.[key])&&o[key].length===5)return o[key].map(v=>typeof v==='string'?v:String(v?.text||v?.option||''));
    }
    return [];
  };
  const first=[];
  for(const row of (a?.rows||[])){
    const src=sourceById.get(row.id)||{};
    const stem=val(src,['question','exactStemFromImageDraft','exactOriginalStemDraft','sourceStemDraft','stem','sourceText','questionText','q','questionStem']);
    const opts=five(src);
    first.push({
      k:row.id,y:row.year,s:row.subject||src.subject||'',n:Number(src.questionNumber||String(row.id).split('-').pop())||null,
      q:stem,o:opts,
      ...(()=>{const r=p5cById.get(row.id);const srcSha=String(row.originalPDFSHA256||'');
        if(!r||!stem||opts.length!==5||srcSha.length!==64)return {a:[]};
        return {a:[r.officialAnswer],finalAnswerPDFSHA256:r.answerKeySha256,sourcePDFSHA256:srcSha,
          officialKeyP5:{answer:r.officialAnswer,candidate:r.ledgerAnswer??null,match:true,file:r.answerKeyFile||'',page:r.answerKeyPage||null,batch:'P5-C'},
          p5cStatus:'P5_QNET_OFFICIAL_FINAL_KEY_CROSSCHECKED'};})(),
      form:'A',
      fullStage:'source103',provisional:!stem||opts.length!==5,
      sourceOriginal:row.originalRecord||'',sourceCrop:val(src,['sourceImage','sourceCropImage','originalCropImage']),
      sourceEvidence:row.explanationEvidence||'',originalPage:src.sourcePdfPage||src.officialPDFPage||src.originalPage||null,
      learningExplanationDraft:val(src,['explanationDraft','detailedExplanationDraft','substantiveLawExplanationDraft','lawExplanationDraft','legalExplanationDraft']),
      learningOptionNotes:(Array.isArray(src.optionExplanations)?src.optionExplanations:Array.isArray(src.eachOptionExplanation)?src.eachOptionExplanation:[]).slice(0,5),
      sourceReviewStatus:'103 원문·선택지 교열 대기 · 정답/해설 승인 HOLD'
    });
    {const last=first[first.length-1];if(last.p5cStatus){last.sourceReviewStatus=last.p5cStatus;delete last.p5cStatus}}
  }
  for(const row of (b?.rows||[])){
    const laneA=laneA1ById.get(row.id)||null;
    const laneAOpts=laneA&&Array.isArray(laneA.originalFiveOptionsDraft)&&laneA.originalFiveOptionsDraft.length===5?laneA.originalFiveOptionsDraft:[];
    first.push({
      k:row.id,y:row.year,s:row.subject,n:row.questionNumber,
      q:laneA?.exactStemFromImageDraft||'',o:laneAOpts,
      // Reasoned candidate from independent statute-text analysis, NOT an official
      // key. chk/sourceReviewStatus below deliberately do NOT say MATCH/CHECKED,
      // so confirmKey() in app.js keeps this hidden behind the HOLD gate.
      // P5 공식 최종정답이 있으면 그 정답을 쓰고(AI 후보와 다르면 공식 정답 우선), 없으면 AI 후보(채점 잠금).
      a:(laneA&&p5ById.has(row.id))?[p5ById.get(row.id).officialAnswer]:(laneA&&Number.isInteger(laneA.reasonedCandidateAnswer)?[laneA.reasonedCandidateAnswer]:[]),
      officialKeyP5:(laneA&&p5ById.has(row.id))?{answer:p5ById.get(row.id).officialAnswer,candidate:laneA.reasonedCandidateAnswer,match:p5ById.get(row.id).match===true,file:p5ById.get(row.id).answerKeyFile||'',page:p5ById.get(row.id).answerKeyPage||null}:null,
      finalAnswerPDFSHA256:(laneA&&p5ById.has(row.id))?p5ById.get(row.id).answerKeySha256:'',
      sourcePDFSHA256:(laneA&&p5ById.has(row.id)&&row.sourceGrade==='OFFICIAL_QNET_A_PDF_AT_BOOKLET_LEVEL')?(row.officialAFormOriginalBooklet?.officialSourcePdfSha256||''):'',
      form:'A',
      fullStage:'source686',provisional:!laneA,
      visuallyTranscribedFromCrop:!!laneA,
      reasonedConfidence:laneA?.reasonedConfidence||null,
      learningExplanationDraft:laneA?.explanationDraft||'',
      learningOptionNotes:Array.isArray(laneA?.optionExplanations)&&laneA.optionExplanations.length===5?laneA.optionExplanations:[],
      sourceOriginal:paths.first686.slice(1),
      sourceCrop:row.originalCropProvisional?.path||'',
      sourceCropSHA:row.originalCropProvisional?.sha256||'',
      sourceOfficialURL:row.officialAFormOriginalBooklet?.officialQNetSourceURL||row.knownQNetNoticeOrOriginalURL||'',
      sourceOfficialSHA:row.officialAFormOriginalBooklet?.officialSourcePdfSha256||'',
      sourceOfficialGroup:row.officialAFormOriginalBooklet?.sourceGroup||'',
      sourcePageCandidate:Number.isInteger(row.officialAFormOriginalBooklet?.candidateOriginalPDFPage)&&
        row.officialAFormOriginalBooklet.candidateOriginalPDFPage>0?row.officialAFormOriginalBooklet.candidateOriginalPDFPage:null,
      sourcePageIndependentlyVerified:row.independentQuestionNumberAndOriginalPDFPageProof===true,
      sourceCandidateURL:row.thirdPartyMirrorOnly?.candidateURL||'',
      sourceEvidence:row.knownQNetNoticeOrOriginalURL||'',
      sourceReviewStatus:(laneA&&p5ById.has(row.id)&&row.sourceGrade==='OFFICIAL_QNET_A_PDF_AT_BOOKLET_LEVEL')?'P5_QNET_OFFICIAL_FINAL_KEY_CROSSCHECKED':(laneA?'VISUALLY_TRANSCRIBED_REASONED_CANDIDATE_OFFICIAL_KEY_CROSSCHECK_PENDING':(row.sourceGrade||'원문·5개 선택지·정답 검증 필요'))
    });
    {const d=!laneA&&p5dById.get(row.id);
      if(d){Object.assign(first[first.length-1],{q:d.stem,o:d.options.slice(),a:[d.keyAnswer],provisional:false,
        finalAnswerPDFSHA256:d.answerKeySha256,sourcePDFSHA256:d.textSourceSha256,
        thirdPartyKeyP5D:{answer:d.keyAnswer,independentCandidate:d.independentHistoricCandidate,file:d.answerKeyFile||'',textFile:d.textSourceFile||'',batch:'P5-D'},
        sourceReviewStatus:'P5D_THIRD_PARTY_KEY_INDEPENDENT_CANDIDATE_MATCH'});}}
  }
  // Original authored records take priority in the caller; 328 ledger provides
  // stable ID, source provenance and writing entry points, not fabricated text.
  const essay=(c?.rows||[]).map(row=>({
    id:row.id,year:row.year,subject:row.subject,points:row.points,
    topic:'원문 연결 점검 · '+row.id,
    sourceText:'',sections:[],
    origin:'V23_LEDGER_SOURCE_ONLY',sourceOnly:true,
    sourceFile:row.source?.repoFile||'',sourceUrl:row.source?.qnetPostUrl||'',
    answerStatus:'HOLD_INDEPENDENT_EXPERT_APPROVAL',
    fullStage:'ledger328'
  }));
  return Object.freeze({
    first,essay,failures,
    report:{expectedFirstMissing:789,first103:(a?.rows||[]).length,first686:(b?.rows||[]).length,
      essay328:(c?.rows||[]).length,sourceFileCount:sourcePaths.length,
      first686VisuallyTranscribedBatchV80LaneA1: first.filter(x=>x.fullStage==='source686' && x.visuallyTranscribedFromCrop).length,
      first686ProvisionalCrop: first.filter(x=>x.fullStage==='source686' && !!x.sourceCrop).length,
      first686WithOfficialBooklet: (b?.rows||[]).filter(x=>x.sourceGrade==='OFFICIAL_QNET_A_PDF_AT_BOOKLET_LEVEL').length,
      first686ThirdPartyOnly: (b?.rows||[]).filter(x=>x.sourceGrade==='THIRD_PARTY_2013_MIRROR_ONLY_HOLD').length,
      first686NoVerifiedOfficialA: (b?.rows||[]).filter(x=>x.sourceGrade==='NO_VERIFIED_OFFICIAL_A_PDF_HOLD').length,
      firstOfficialOriginalFileIntegrityProved: first.filter(x=>x.fullStage==='source686'&&window.NOMUSA_QNET_SOURCE_AUDIT?.[x.sourceOfficialSHA]?.integrity==='SHA256_MATCH').length,
      originalPDFsSHAConfirmed: Object.values(window.NOMUSA_QNET_SOURCE_AUDIT||{}).filter(x=>x.integrity==='SHA256_MATCH').length,
      originalPDFPageCandidate169:first.filter(x=>x.fullStage==='source686'&&
        Number.isInteger(x.sourcePageCandidate)&&
        x.sourcePageCandidate<=Number(window.NOMUSA_QNET_SOURCE_AUDIT?.[x.sourceOfficialSHA]?.pdfPageCount||0)).length,
      sourcePageCandidateOutOfRange:first.filter(x=>x.fullStage==='source686'&&
        Number.isInteger(x.sourcePageCandidate)&&
        x.sourcePageCandidate>Number(window.NOMUSA_QNET_SOURCE_AUDIT?.[x.sourceOfficialSHA]?.pdfPageCount||0)).length,
      originalStems103:first.filter(x=>x.fullStage==='source103'&&!!x.q).length,
      fiveOptions103:first.filter(x=>x.fullStage==='source103'&&x.o.length===5).length,
      textExplanationDraft103:first.filter(x=>x.fullStage==='source103'&&x.learningExplanationDraft).length,
      fiveOptionLearningReasonDraft103:first.filter(x=>x.fullStage==='source103'&&x.learningOptionNotes?.length===5).length}
  });
};