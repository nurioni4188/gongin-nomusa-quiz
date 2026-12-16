# NOMUSA 브랜치 정리안 (WO-2026-1216-01 P3-G)
기준: 2026-12-16 12:00 KST · 운영 소스 `feature/nomusa-prd-v80` HEAD `ae8409b` (커밋 1,056개)
**이 문서는 제안이다. 브랜치 삭제·PR 닫기·기본 브랜치 변경은 항목별 소유자 승인 후에만 실행한다.**

## 1. 현황 (원격 브랜치 17개, 열린 PR 3개)
| 브랜치 | 최종 커밋 | 운영 소스에 없는 커밋 | 판정 |
|---|---|---|---|
| `feature/nomusa-prd-v80` | 2026-12-16 | — | **운영 소스(유지)** |
| `main` | 2026-11-03 | 0 (운영 소스의 조상) | 기본 브랜치. Vercel `gongin-nomusa-quiz` 프로젝트와 Git 연결(공개 주소 `gongin-nomusa-quiz.vercel.app`) |
| `review/nomusa-v2-cascade-fix-20261216` 외 오늘 PR #4~#9 브랜치 6개 | 2026-12-16 | 0 (모두 병합) | 삭제 후보 A |
| `review/nomusa-auto-v1-20year-gate-20261115` (PR #3) | 2026-11-19 | 0 | 삭제 후보 B (PR #3 닫은 뒤) |
| `preview/nomusa-v1107-source-gate-20261114` (PR #1 head, #2·#3 base) | 2026-11-14 | 0 | 삭제 후보 B (PR #1~#3 닫은 뒤) |
| `preview/nomusa-v1097-hub-original-preserve` (PR #1 base) | 2026-11-14 | 0 | 삭제 후보 B |
| `https/gongin-nomusa-rc27-preview-5phglsxzv.vercel.app/index.html` | 2026-11-03 | 0 (= `main`과 동일 커밋) | 잘못 만들어진 이름 — 삭제 후보 A |
| `preview/nomusa-auto-v1-20261114` (PR #2) | 2026-11-14 | **6** | 보존 후 검토 C |
| `preview/nomusa-sites-v4-20year-20261115` | 2026-11-15 | **1** | 보존 후 검토 C |
| `rc28/offline-ci-hold` | 2026-11-05 | **2** | 보존 후 검토 C |
| `rc29/question-bank-validation` | 2026-11-05 | **31** | 보존 후 검토 C |
| `rc36/preview-law-ai` | 2026-11-11 | **58** | 보존 후 검토 C |

열린 PR: #1·#2·#3 (2026-11-14~15, 모두 옛 preview 브랜치 대상). 내용은 이후 운영 소스에 포함되었거나(#1·#3) 고유 커밋 6개만 남음(#2).

## 2. 제안
### A. 즉시 정리 가능 (위험 낮음) — 승인 1회
1. 병합 완료된 오늘 브랜치 6개 삭제: `review/nomusa-v2-cascade-fix-20261216`, `review/nomusa-v1110-qa-377-20261216`, `review/nomusa-wo1216-p0-gate`, `review/nomusa-wo1216-d-academic8`, `review/nomusa-wo1216-e-first25`, `review/nomusa-wo1216-f-examdate-law` (GitHub에서 언제든 복원 가능)
2. 잘못된 이름 `https/...index.html` 삭제 (`main`과 같은 커밋이라 잃는 내용 없음)

### B. 옛 PR 정리 — 승인 1회
1. PR #1·#3 닫기(내용이 운영 소스에 모두 포함됨), PR #2는 C 검토 후 결정
2. 그 뒤 `review/nomusa-auto-v1-20year-gate-20261115`, `preview/nomusa-v1107-…`, `preview/nomusa-v1097-…` 삭제
3. AGENTS.md 1~2장의 옛 작업 브랜치·PR #3 안내 문구 정리

### C. 고유 커밋이 남은 브랜치 5개 — 삭제 전 보존 태그
- 삭제 전에 `archive/<브랜치명>-20261216` 태그를 만들어 커밋을 영구 보존한다.
- 고유 커밋 내용(총 98개)을 요약해 운영 소스에 필요한 것이 있는지 별도 검토한다. 특히 `rc36/preview-law-ai`(법령 비교), `rc29/question-bank-validation`(문제은행 검증)은 검토 가치가 있다.

### D. 기본 브랜치 — **권장: 기본 브랜치만 `feature/nomusa-prd-v80`으로 변경, `main`은 그대로 둠**
| 선택지 | 효과 | 위험 |
|---|---|---|
| D1. 기본 브랜치를 `feature/nomusa-prd-v80`으로 변경 (권장) | 새 PR·저장소 첫 화면이 운영 소스 기준 | Vercel·CI 영향 없음. 외부 링크의 기본 브랜치 표시만 바뀜 |
| D2. `main`을 운영 소스로 빨리감기(fast-forward) | 브랜치 이름이 정리됨 | **`gongin-nomusa-quiz` Vercel 프로젝트가 `main`과 연결되어 공개 주소 `gongin-nomusa-quiz.vercel.app`가 자동으로 학습 허브 전체로 바뀔 수 있음** — 공개 범위·검증 없이 노출 위험 |
| D3. 현행 유지 | 변화 없음 | 새 작업자가 `main`을 운영 소스로 오인할 위험(AGENTS.md 0장으로 완화 중) |

## 3. 실행 순서(승인 시)
A → B → C(태그 생성 후 내용 검토 보고) → D1. 각 단계 후 `git ls-remote --heads`로 결과를 보고하고, 운영판(nomu-go)·Vercel 프로젝트 영향이 없음을 확인한다.
