# WO-2026-1216-02 F — rc36 법령 API 도입 결정자료 (결정은 누리온)

기준일: 2026-12-16 (KST) · 비교 대상: `archive/rc36-preview-law-ai-20261216`(fde8e2c) vs `origin/feature/nomusa-prd-v80`(eb0a46f)
본 문서는 비교·권고만 제시하며, 코드 반영이나 환경변수 설정을 실행하지 않았다.

## 1. 실제 비교 결과

`git diff --stat`으로 전체를 보면 2,220개 파일·약 17.7만 삽입이 차이 난다 — rc36은 현재 `feature/nomusa-prd-v80`과 디렉터리 구조 자체가 크게 갈라진 훨씬 오래된 분기점(RC27~RC35 계열)이어서, **"법령 API만 뽑아 합치는" 단순 작업이 아니라 전체 브랜치 수준의 재구성**이 필요하다. 이번 F는 그중 핵심인 `api/` 폴더·서버 함수·배포 설정만 집중 확인했다.

### `api/` 폴더 (rc36에만 존재)
| 파일 | 역할 |
|---|---|
| `api/law.js` | GET 서버 함수. `action=search`/`detail`로 국가법령정보센터 Open API(DRF)를 호출해 **현재 시행 법령**을 조회 |
| `api/explain.js` | POST 서버 함수. 문항 key를 받아 법령 조문 발췌를 맥락으로 **OpenAI API에 해설 초안 생성을 요청** |
| `api/health.js` | GET 서버 함수. 환경변수 설정 여부만 보고(`configured`), 실제 인증·정확성은 검증하지 않음 |
| `api/_lib/core.cjs` | 공통 로직: Q-Net 질문 조회, 법령 API 호출, 9초 타임아웃(`AbortController`), 오류→HOLD 상태 매핑 |

### 서버 함수·배포 설정
- `package.json`: `"name": "nomusa-quiz-rc36-preview"`, 별도 테스트 스크립트(`test:rc36`, `audit:1020`) — **독립된 프로젝트 정체성**으로 설계됨.
- `vercel.json`: `"git":{"deploymentEnabled":false}` — **Git 자동배포가 이미 꺼져 있던 실험 분기**였다.
- 클라이언트(`study-hub/study-tools/index.html`) 어디에도 `/api/law`·`/api/explain` 호출 코드가 없다 — **백엔드만 있고 화면 연동은 아직 안 된 미완성 상태**.

### 환경변수 사용 (이름만, 값은 저장소에 없음)
| 변수명 | 용도 | 비고 |
|---|---|---|
| `LAW_API_OC` | 법제처 국가법령정보센터 Open API 사용자 식별자(OC) | 이번 WO-02 D 작업에서 직접 확인: 등록된 OC·화이트리스트 IP가 없으면 `"사용자 정보 검증에 실패하였습니다."` 응답만 돌아옴 |
| `OPENAI_API_KEY` | OpenAI Responses API 인증키 | 유료, 분당·요청당 비용 |
| `EXPLANATION_MODEL` | 사용할 OpenAI 모델명 | — |
| `EXPLANATION_ENABLED` | `'true'`가 아니면 `/api/explain`이 즉시 403(`HOLD_EXPLANATION_DISABLED`) | 기본값이 꺼짐으로 설계된 점은 안전장치 |

## 2. 도입 vs 보류 비교표

| 항목 | 도입할 경우 | 보류할 경우(현행 유지) |
|---|---|---|
| **기능 범위** | 1차 문항에서 실시간으로 **현행** 법령 조문 조회(`law.js`) + AI 해설 초안 자동생성(`explain.js`). 단, 두 함수 모두 명시적으로 "출제 당시 시행 여부 미확인"(`effectiveDateVerifiedForExam:false`)을 응답에 포함해 현재 콘텐츠 품질계약(시험일 당시 조문 기준)과 **별도 검증 레이어**가 더 필요함 | 지금처럼 사람이 사전에 대조·작성한 정적 해설(`explanations-v108.js` 등)만 사용. 법령 조회·AI 생성 기능 없음 |
| **외부 API 의존과 장애 시 화면** | law.go.kr Open API·OpenAI API 둘 다 외부 의존. `core.cjs`가 9초 타임아웃과 `failReason()`으로 오류를 HOLD 상태 코드(`HOLD_AI_UPSTREAM`, `HOLD_LAW_MATCH_UNCONFIRMED` 등)로 명확히 분리해 장애 시 빈 화면이나 거짓 성공을 띄우지 않도록 설계됨(설계 자체는 양호). 다만 **두 외부 서비스 중 하나라도 느려지거나 막히면 해당 기능 전체가 HOLD**로 빠지는 단일 장애점(SPOF) 구조 | 외부 API 의존 0 — 정적 파일이라 장애점 자체가 없음 |
| **키 관리** | `LAW_API_OC`(무료지만 IP 화이트리스트 등록 필요)·`OPENAI_API_KEY`(유료)·`EXPLANATION_MODEL`·`EXPLANATION_ENABLED` 4개 환경변수를 Vercel 프로젝트에 **신규 등록**해야 함. 키 값은 이 문서나 저장소 어디에도 없음(이름만 기록) | 신규 키 없음 |
| **비용** | OpenAI 호출당 과금(요청 수·토큰 수 비례). 법령 API 자체는 무료지만 운영 전 OC 등록 절차 필요. **정확한 단가는 이 문서에서 추정하지 않음**(요금은 선택한 모델·호출량에 따라 달라지고, 현재 저장소에는 예상 트래픽 추정 근거가 없음) | 0원 |
| **유지보수** | 서버 함수 3개 + 공통 라이브러리 유지, 법제처·OpenAI API 스펙 변경에 대한 지속 대응 필요. `explanationEnabled` 플래그와 `officialAnswerVerified:false`/`releaseApproved:false` 같은 미승인 표시를 다른 상태 플래그 체계(`answerStatus`/`sourceOnly` 등)와 **일관되게 유지**해야 2026-12-16 장애(7장)류의 재발을 막을 수 있음 | 정적 파일 추가/수정만 하면 되는 현재 방식 유지 |
| **기존 게이트 영향** | `scripts/nomusa-apply-chain-gate.py`는 현재 `/study-hub/`·`/second/`의 클라이언트 정적 전역값만 검사한다. 서버 함수가 추가되면 **게이트가 서버 함수의 성공/실패·타임아웃 경로까지 검증하도록 별도 확장**이 필요하다(현재 게이트는 서버 함수를 전혀 모름). 클라이언트 연동이 아직 없으므로 당장 기존 게이트를 깨뜨리지는 않지만, 연동 시점부터는 게이트 커버리지 공백이 생긴다 | 게이트 영향 없음(이미 328/328·V2~V15 기준 그대로 유효) |

## 3. 권고안

**현재는 보류를 권고한다.** 근거:
1. rc36은 `feature/nomusa-prd-v80`과 디렉터리 구조가 전면적으로 달라 "API만 가져오기"가 아니라 **사실상 재통합 프로젝트** 규모이다.
2. 클라이언트 연동이 없는 **백엔드 전용 미완성 상태**라 바로 쓸 수 있는 기능이 아니다.
3. `OPENAI_API_KEY` 기반 해설 자동생성은 AGENTS.md가 금지하는 "AI 자동채점"은 아니지만(`officialAnswerVerified`/`releaseApproved`를 건드리지 않음), **AI가 생성한 해설을 사람이 작성한 정적 해설과 같은 자리에 노출**하게 되므로 신뢰 표시 체계를 꼼꼼히 분리해야 하고, 지금 프로젝트의 "정적 콘텐츠 우선" 원칙과 결이 다르다.
4. 비용(OpenAI 과금)과 신규 장애점(외부 API 2종)이 추가되는 반면, 현재 619건 미전사 문제를 해결해 주지는 않는다 — 우선순위가 E(원문 확보)보다 낮다.

**조건부 재검토 시점**: 619건 원문 확보(E)가 상당 부분 끝나 "완성된 정적 콘텐츠에 보조 해설을 더하는" 단계가 되면, `explain.js`를 **사람이 미리 승인한 해설이 없는 경우에만 호출되는 보조 기능**으로 좁혀 다시 검토할 수 있다. 그 경우에도 `nomusa-apply-chain-gate.py`에 서버 함수 상태 검사를 추가하는 것을 선행 조건으로 권고한다.

최종 결정은 누리온(소유자)이 한다.
