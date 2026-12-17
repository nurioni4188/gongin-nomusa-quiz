# AGENTS.md — 공인노무사 기출 퀴즈 저장소 AI 작업 규칙

Codex, ChatGPT, Claude 등 이 저장소를 여는 모든 AI 에이전트는 작업 전에 이 파일을 따른다.

## 0. 최신 운영 구조 (2026-12-16 갱신 — 아래 1·3장보다 우선)
- **운영판:** `https://nomu-go.vercel.app` (학습 허브 `/study-hub/`, 2차 `/second/`).
  별도 프로젝트가 아니라 Vercel 프로젝트 `gongin-nomusa-rc27-preview`의 특정 배포를 가리키는 **별칭(alias)** 이다.
- **운영 소스 브랜치:** `feature/nomusa-prd-v80`. `main`은 운영 소스가 아니다(단일 `index.html`만 있음).
- **작업 방식:** `feature/nomusa-prd-v80`에서 `review/<주제>-<YYYYMMDD>` 브랜치를 만들고 Draft PR(대상 `feature/nomusa-prd-v80`) → 보호 Preview까지 진행.
  PR 병합과 운영 반영(별칭 재지정)은 **PR별 소유자 승인 후에만** 한다.
- **필수 게이트:** `second/`·`study-hub/`·카탈로그·`data.js`를 바꾸는 PR은
  `python scripts/nomusa-apply-chain-gate.py .` (CI: `.github/workflows/nomusa-apply-chain-gate.yml`) 통과 필수.
  특히 `answerStatus`·`sourceOnly`·`approved` 같은 **상태 필드 변경**은 V2~V15 적용 체인을 끊을 수 있다(2026-12-16 장애, 7장).
- 운영 배포 절차는 7장을 따른다.
- **스크립트 묶음(2026-12-18~):** `study-hub/`·`second/` index.html은 `BUNDLE-SOURCES` 주석 목록 순서로 만든 `hub-bundle.js`·`second-bundle.js`만 불러온다. 원본 .js나 목록을 고치면 `python scripts/nomusa-build-bundle.py`로 묶음을 다시 만들어 같은 커밋에 넣는다(안 하면 CI FAIL).

## 1. 작업 범위
- 작업 브랜치·PR·배포 방식은 0장을 따른다. (옛 `review/nomusa-auto-v1-20year-gate-20261115`·Draft PR #3은 2026-12-16 정리 완료)
- **변경 금지:** `main`(Vercel `gongin-nomusa-quiz` 공개 주소와 Git 연결 — 운영 소스로 쓰지 말 것), 기존 운영 배포, RC27/RC35, 문제 ID, 수험생 저장키, `source_pdf/`의 공식 원본 파일.
- **소유자 승인 없이 금지:** PR 병합, 운영 반영(별칭 재지정), 브랜치·태그 삭제, 저장소 설정 변경, 신규 Vercel 프로젝트·DB·서버, AI 자동채점, 이메일 자동 발송.
- 승인 없이 가능: 검토 브랜치 생성·커밋, Draft PR, 보호 Preview 배포(0장·7장 절차).
- 변경 허용: 검토 브랜치의 검증 스크립트, 근거 자료, CI, 심사 패킷, 보고서, 스킬.

## 2. 먼저 읽을 파일 (순서대로)
1. `.claude/skills/nomusa-v23-opus55-validation/SKILL.md` — 현재 검증 절차·판정 규칙·재현 명령 (일반 마크다운이라 어떤 에이전트도 읽을 수 있음)
2. `review/NOMUSA_V23_OPEN_ISSUES.md` — 남은 오류와 HOLD 목록
3. `review/NOMUSA_V23_CLAUDE_RUN_LOG.md` — 실행 명령·커밋·GitHub Actions 결과
4. `review/NOMUSA_V23_VALIDATION_LEDGER.json` — 328개 문항별 검증원장
5. 이전 단계 스킬: `.agents/skills/` (V19~V22)

## 3. 현재 상태 (2026-11-17, V23)
- 2007~2026년 답안 328개. Q-Net 공식 첨부파일과 SHA-256 동일성 **328/328**.
- 문항·배점 대조 328 통과. 단 2015~2018·2021 인사노무관리론/경영조직론 **30개는 요지이므로 공식 원문으로 교체 필요**.
- 판례 HOLD 3건: 2012다81609, 2011두7526, 2024구합76393.
- 시험 당시 법령, 판결문 전문, 학술 원서, 손글씨 분량은 HOLD.
- **독립 전문가 승인 0/328, FINAL_APPROVAL=HOLD.**

## 4. 반드시 지킬 검증 규칙
- 이미 PASS된 검증을 다시 개발하지 말고 기존 스크립트를 재사용한다.
- 확인하지 못한 출처·판례·연도는 HOLD로 둔다. 사건번호·URL·연도·저자를 만들어 내지 않는다.
- AI 검토(어떤 모델이든, 여러 모델이 일치해도)는 전문가 승인이 아니다. 승인 수를 0/328에서 늘리지 않는다.
- 승인은 외부 독립 전문가가 실명·자격·검토일·확인 원전·결론·서명을 같은 `textSHA256` 원고에 서면으로 제출할 때만 가능하다.
- 원고(`sourceText`/`detailed`/`compressed`)를 바꾸면 `textSHA256`이 바뀌므로 V21→V22→V23을 다시 실행한다. 문제 ID·저장키는 유지한다.
- 실제로 실행하지 않은 검증을 완료했다고 보고하지 않는다. 결과는 커밋 SHA, Actions run URL, 실제 소요시간으로 증빙한다.

## 5. 재현 명령
```bash
pip install playwright==1.56.0 pymupdf==1.26.7 olefile==0.47 cryptography==44.0.0 sympy==1.13.3
python -m playwright install chromium
python scripts/nomusa-canonical-shared-browser-gate.py .
python scripts/nomusa-essay-quality-v19.py . --expected-total 328 --baseline 88
python scripts/nomusa-essay-approval-v21.py .
python scripts/nomusa-v22-original-expert-packets.py .
python scripts/nomusa-v23-validation-ledger.py .
```
- CI: `.github/workflows/nomusa-v23-opus55-validation.yml` (runs-on `ubuntu-24.04`; `ubuntu-latest`=26.04에서는 Playwright 1.56 설치 실패).
- 공식 원전 재확인(네트워크 필요): `python scripts/nomusa-v23-qnet-official-fetch.py /tmp/qnet --manifest /tmp/qnet.json`
- 공식 출처: Q-Net 공개문제 게시판(boardId=Q004), 국가법령정보센터 `https://www.law.go.kr/`, KCI `https://www.kci.go.kr/`.

## 6. 작업 기록
- 결과는 `review/NOMUSA_V23_*` 형식(또는 다음 버전 V24)의 원장·오류보고서·실행기록으로 남기고, 스킬 파일의 재현 경로를 갱신한다.
- 같은 브랜치를 여러 에이전트가 동시에 수정하지 않는다. 한쪽 작업이 커밋된 뒤 다음 작업을 시작한다.
- 생성물 `review-artifacts/`는 커밋하지 않는다(CI artifact로 게시).

## 6-1. 1차 전사 규칙 (2026-12-16 PR #16 사고 후)
- 1차 Lane A 배치(`review/NOMUSA_FIRST_V80_LANE_A_BATCH*`)와 크롭을 바꾸는 PR은 `scripts/nomusa-first-transcription-ocr-gate.py`(CI: `nomusa-first-ocr-gate.yml`) FAIL 0건이 필수다. 예외는 `review/NOMUSA_FIRST_OCR_GATE_ALLOWLIST.json`에 사유와 함께, 대조한 주체(사람/AI)를 사실대로 적는다.
- 전사는 반드시 크롭 이미지를 열어 보고 한다. 병렬 서브에이전트가 이미지를 읽지 않고 채운 사례(2026-12-16, 428건 중 약 200건 재작업)가 있다.
- 선택지 `originalFiveOptionsDraft`는 5개 문자열 배열, `sourceCropSha256`은 64자 전체, `sourceCropImage`는 저장소 경로 전체로 적는다.
- Windows에서 게이트를 돌릴 때 `PYTHONUTF8=1`.

## 7. 운영 배포 절차 (2026-12-16)
운영판 nomu-go는 별칭이므로 **"검증된 Preview 배포에 별칭을 옮기는 것"이 곧 운영 반영**이다. 소유자 승인 후에만 실행한다.

1. **Preview 생성** — PR 브랜치 커밋으로 `gongin-nomusa-rc27-preview` 프로젝트에 Preview 배포(보호 상태 유지).
   Vercel MCP `create_deployment`(gitSource: github `nurioni4188/gongin-nomusa-quiz`, ref=브랜치, sha=커밋) 또는 CLI.
   - **Preview는 Git 소스로 만든다.** PC 작업폴더에서 `vercel deploy`로 올리면 `.claude/settings.local.json`·잘못 생긴 빈 파일 등 저장소에 없는 파일이 공개될 수 있다(2026-12-16 `gaydmfpqh` 사례 — 운영 반영에서 제외).
2. **Preview 검증** — 적용 체인 게이트 로컬/CI PASS + 실브라우저에서 `/study-hub/`·`/second/` 콘솔 오류 0건, 표시 가능 답안 328/328, 모바일 가로 넘침 없음.
3. **운영 반영 (소유자 PC, Vercel CLI)** — 별칭 지정은 Claude 연결 권한으로는 403이므로 소유자가 실행한다.
   ```powershell
   vercel alias set <새-preview-주소>.vercel.app nomu-go.vercel.app --scope onnuri4188gmailcoms-projects
   ```
4. **되돌리기** — 직전 운영 배포 주소로 다시 지정한다. 반영 전에 직전 주소를 PR 본문에 기록해 둔다.
   ```powershell
   vercel alias set <직전-운영-배포>.vercel.app nomu-go.vercel.app --scope onnuri4188gmailcoms-projects
   ```
5. **반영 후 확인** — 캐시 우회 주소(`?v=YYYYMMDD`)로 PC 1440·모바일 375 이하에서 콘솔 오류 0건 확인. 반영 전 열어둔 탭의 오류 기록("earlier page load")은 제외.

### 운영 배포 이력
| 일시(KST) | 운영 배포 | 소스 | 비고 |
|---|---|---|---|
| 2026-12-16 10:43 이전 | `gongin-nomusa-rc27-preview-952xkjenb` | ec2090e 상당(CLI) | V2~V15 중단(콘솔 오류 14건) 상태 |
| 2026-12-16 11:08 | `gongin-nomusa-rc27-preview-j1f9a9zyj` | 8f080ea (PR #4) | 체인 복구, 오류 0건 |
| 2026-12-16 11:41 | `gongin-nomusa-rc27-preview-o3u1v26v3` | e1f60a3 (PR #7) | V31 학술형 50점 8건 다듬기, 오류 0건 |
| 2026-12-16 11:51 | `gongin-nomusa-rc27-preview-ce4td01ld` | 4e2085b (PR #8) | 1차 686건 중 25문항 전사(채점 잠금 유지), 오류 0건 |
| 2026-12-16 11:57 | `gongin-nomusa-rc27-preview-gyhvg4j38` | e56be4c (PR #9) | 시험일 법령 확인·민법 67번 후보 정정, 오류 0건 |
| 2026-12-16 13:05 | `gongin-nomusa-rc27-preview-4j3a7z9fr` | 1cf1750 (PR #12, Git 소스) | 1차 사회보험법 7문항 전사(67/686, 채점 잠금 유지)·개정 11건 연혁 대조, 오류 0건 |
| 2026-12-16 17:33 | `gongin-nomusa-rc27-preview-a0ow8rfjc` | 39e5d56 (PR #16, Git 소스) | 1차 전사 509/686(채점 잠금 유지), OCR 전사 대조 게이트 도입, 오류 0건 |
| 2026-12-16 18:14 | `gongin-nomusa-rc27-preview-8xllx3r3n` | 640d725 (PR #21, Git 소스) | 1차 493문항 채점 개방(P5 공식 최종정답 근거, 복수정답 2건 잠금), 오류 0건 |
| 2026-12-18 06:36 이전(반영 확인 시각) | `gongin-nomusa-rc27-preview-dmewz9xzf` | acd4803 (PR #58, Git 소스) | 1차 홈·집중학습 표시 정리(문항 범위·진행률 기준·학습자용 상태 배지·품질관리 링크 숨김), 로컬 360px 오류 0건 |
| 2026-12-18 06:39~06:43 | `gongin-nomusa-rc27-preview-l9nhfgcus` | 7a83667 (PR #59, Git 소스) | 홈·집중학습 푼 문항 수 읽기 전용 합산 표시(저장키 변경 없음), 오류 0건 |
| 2026-12-18 06:58 | `gongin-nomusa-rc27-preview-aslh7o56w` | 2500d30 (PR #60, Git 소스) | 모바일 품질 보정(글자 12px·대비 4.5:1·터치 44px, 운영판 개발용 표시 숨김, SW v68 네트워크 우선), 모바일웹 품질평가 73→89점, 오류 0건 |
| 2026-12-18 07:16 | `gongin-nomusa-rc27-preview-8le4c26sj` | 2e63ef1 (PR #62, Git 소스) | 학습 허브·2차 논술 스크립트 묶음(요청 257→7, 248→8; `scripts/nomusa-build-bundle.py --check` CI 추가), 오류 0건 |

### 브랜치·태그 현황 (2026-12-16 정리 후)
- 원격 브랜치: `feature/nomusa-prd-v80`(기본·운영 소스), `main`(공개 `gongin-nomusa-quiz.vercel.app` 연결, 변경 금지) 두 개만 유지.
- 정리안: `review/NOMUSA_BRANCH_CLEANUP_PROPOSAL_20261216.md`. 병합 완료·내용 포함 브랜치는 삭제, 고유 커밋이 있던 브랜치는 `archive/*-20261216` 태그 6개로 보존 후 삭제(rc36·rc29·rc28·preview/nomusa-auto·preview/nomusa-sites-v4·preview/nomusa-v1107). 필요 시 태그에서 브랜치 재생성.
- 결정(2026-12-16, 소유자): `archive/rc36-preview-law-ai-20261216`의 법령 API(`api/law.js` 등, 서버 함수·AI 해설 포함) 도입은 **보류**. 재검토 시점·조건은 `review/NOMUSA_WO1216_02_F_RC36_LAWAPI_DECISION_20261216.md` 3장("권고안")을 따른다.
- 이 작업 환경(Claude 클라우드)의 GitHub 연결은 브랜치 삭제, 태그 푸시, 저장소 설정 변경이 차단됨(브랜치 생성·커밋 푸시, PR 생성·병합·닫기는 가능) → 소유자 PC(Antigravity 또는 명령 프롬프트)에서 실행.

### 2026-12-16 장애 기록 (재발 방지 근거)
- 원인 커밋 `6dc7994`: 2007~2011 법률 50점 6건을 `EXPLANATION_DRAFT`(`sourceOnly:false`)로 변경 → `second/legacy-181-answer-drafts-v1110.js`가 `sourceOnly` 행만 수집하여 181→175건 → canonical 6건 표시 불가 → `nomusa-thin-answer-apply-v2.js` 예외 → V3~V15 기준값 불일치로 연쇄 중단.
- 수정 PR #4(`8f080ea`): v1110 수집 조건과 V8 출처 판정 보완. 모든 `NOMUSA_*` 전역값이 마지막 정상 커밋(`6dc7994^`)과 동일함을 확인.
- 소유자 결정: 위 6건은 기존 장문 재작성 답안을 표시하고, `6dc7994`의 초안은 카탈로그 데이터에만 보존.
- 기준 지문 `review/NOMUSA_APPLY_CHAIN_BASELINE.json`: 의도한 답안 변경이면 `--update-baseline`으로 갱신해 같은 PR에 커밋하고, PR 본문에 바뀐 전역값을 적는다.
