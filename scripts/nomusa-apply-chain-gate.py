#!/usr/bin/env python3
"""NOMUSA 2차 답안 적용 체인(V2~V15) 재발 방지 게이트.

2026-12-16 장애(6dc7994: 상태 플래그 변경 → v1110 181→175 → V2~V15 연쇄 중단,
운영판 콘솔 오류 14건)를 다시 놓치지 않기 위한 실제 Chromium 검사.

필수(실패 시 exit 1):
  - /study-hub/, /second/ 를 PC 1440 · 모바일 390 · 360 에서 열었을 때 pageerror 0건
  - V2~V15 적용 결과 전역값 13개가 모두 존재
  - canonical 표시 가능 답안 328/328, 표시 불가 0건
  - v1110 사이드카 181건
참고(실패 아님, 요약에 표시):
  - review/NOMUSA_APPLY_CHAIN_BASELINE.json 대비 NOMUSA_* 전역값 지문 차이
    (의도한 답안 변경이면 --update-baseline 으로 갱신해 같은 PR에 커밋)

사용: python scripts/nomusa-apply-chain-gate.py . [--update-baseline] [--strict-baseline]
"""
from __future__ import annotations
import hashlib, json, os, sys, threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith('--') else Path(__file__).resolve().parents[1]).resolve()
UPDATE = '--update-baseline' in sys.argv
STRICT = '--strict-baseline' in sys.argv
BASELINE = ROOT / 'review' / 'NOMUSA_APPLY_CHAIN_BASELINE.json'
PAGES = ['/study-hub/index.html', '/second/index.html']
VIEWPORTS = [(1440, 900), (390, 844), (360, 780)]
REQUIRED = ['NOMUSA_THIN_ENRICHMENT_V2', 'NOMUSA_20YEAR_V3_GATE', 'NOMUSA_V4_DEEPENING',
            'NOMUSA_V5_MANUSCRIPT_GATE', 'NOMUSA_V6_MANUSCRIPT_GATE', 'NOMUSA_V7_MANUSCRIPT_GATE',
            'NOMUSA_V8_QUALITY_GATE', 'NOMUSA_V9_QUALITY_GATE', 'NOMUSA_V10_QUALITY_GATE',
            'NOMUSA_V11_QUALITY_GATE', 'NOMUSA_V12_QUALITY_GATE', 'NOMUSA_V13_QUALITY_GATE',
            'NOMUSA_V15_QUALITY_GATE', 'NOMUSA_V31_ACADEMIC8_GATE']
# 체인 끝 단계 중 실패 시 예외 대신 HOLD 상태만 남기는 단계는 상태값까지 확인한다.
STATUS_PASS = {'NOMUSA_V31_ACADEMIC8_GATE': 'PASS_'}
EXPECT_RENDERABLE, EXPECT_LEGACY = 328, 181

PROBE = """() => {
  const seen = new WeakSet();
  const ser = v => JSON.stringify(v, (k, x) => {
    if (typeof x === 'function') return 'fn';
    if (x && typeof x === 'object') { if (seen.has(x)) return '[c]'; seen.add(x); }
    return x; });
  const globals = {};
  for (const k of Object.keys(window).filter(k => /^NOMUSA|^N27_CATALOG$/.test(k))) {
    try { globals[k] = ser(window[k]); } catch (e) { globals[k] = 'ERR:' + e; }
  }
  const g = window.NOMUSA_CANONICAL_SELECTION_V1?.gate || {};
  return { globals,
    renderable: g.renderable ?? null, notRenderable: g.notRenderable ?? null,
    legacy: Object.keys(window.NOMUSA_LEGACY_181_DRAFTS?.items || {}).length,
    hscroll: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    statuses: Object.fromEntries(['NOMUSA_V31_ACADEMIC8_GATE'].map(k => [k, String(window[k]?.status || '')])) };
}"""


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def sha(s: str) -> str:
    return hashlib.sha256(s.encode('utf-8')).hexdigest()


def main() -> int:
    from playwright.sync_api import sync_playwright
    srv = ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory=str(ROOT)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f'http://127.0.0.1:{srv.server_port}'
    cases, fails, fingerprint = [], [], None
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch(headless=True, args=['--no-sandbox'])
            for page_path in PAGES:
                for w, h in VIEWPORTS:
                    ctx = browser.new_context(viewport={'width': w, 'height': h})
                    pg = ctx.new_page()
                    errors = []
                    pg.on('pageerror', lambda e: errors.append(str(e)))
                    pg.goto(base + page_path, wait_until='networkidle', timeout=60000)
                    pg.wait_for_timeout(800)
                    d = pg.evaluate(PROBE)
                    missing = [k for k in REQUIRED if k not in d['globals']]
                    problems = []
                    if errors: problems.append(f'페이지 오류 {len(errors)}건: ' + ' | '.join(e[:120] for e in errors[:5]))
                    if missing: problems.append('적용 결과 누락: ' + ', '.join(missing))
                    for k, pre in STATUS_PASS.items():
                        if k in d['globals'] and not d['statuses'].get(k, '').startswith(pre):
                            problems.append(f"{k} 상태 {d['statuses'].get(k) or '없음'}")
                    if d['renderable'] != EXPECT_RENDERABLE: problems.append(f"표시 가능 답안 {d['renderable']}/{EXPECT_RENDERABLE}")
                    if d['notRenderable']: problems.append('표시 불가: ' + ', '.join(d['notRenderable']))
                    if d['legacy'] != EXPECT_LEGACY: problems.append(f"v1110 사이드카 {d['legacy']}건(기대 {EXPECT_LEGACY})")
                    if w < 700 and d['hscroll'] > 1: problems.append(f"모바일 가로 넘침 {d['hscroll']}px")
                    cases.append({'page': page_path, 'viewport': w, 'status': 'FAIL' if problems else 'PASS', 'problems': problems})
                    fails += [f'{page_path} {w}px: {p}' for p in problems]
                    fp = {k: sha(v) for k, v in sorted(d['globals'].items())}
                    if fingerprint is None and page_path == '/second/index.html':
                        fingerprint = fp
                    ctx.close()
            browser.close()
    finally:
        srv.shutdown()

    # 기준 지문 비교 (참고)
    changed, added, removed = [], [], []
    if UPDATE and fingerprint:
        BASELINE.write_text(json.dumps({'schema': 'NOMUSA_APPLY_CHAIN_BASELINE/1', 'page': '/second/index.html',
                                        'note': '의도한 답안 변경 시 --update-baseline 으로 갱신', 'globals': fingerprint},
                                       ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    elif BASELINE.exists() and fingerprint:
        old = json.loads(BASELINE.read_text(encoding='utf-8'))['globals']
        changed = sorted(k for k in old.keys() & fingerprint.keys() if old[k] != fingerprint[k])
        added = sorted(fingerprint.keys() - old.keys())
        removed = sorted(old.keys() - fingerprint.keys())
    baseline_note = '기준 갱신함' if UPDATE else ('기준 파일 없음' if not BASELINE.exists() else
                    ('차이 없음' if not (changed or added or removed) else f'변경 {len(changed)} · 추가 {len(added)} · 사라짐 {len(removed)}'))
    if STRICT and (changed or added or removed):
        fails.append('기준 지문 차이(--strict-baseline): ' + baseline_note)

    ok = not fails
    report = {'schema': 'NOMUSA_APPLY_CHAIN_GATE/1', 'status': 'PASS' if ok else 'FAIL',
              'cases': cases, 'baseline': baseline_note, 'changedGlobals': changed,
              'addedGlobals': added, 'removedGlobals': removed}
    print(json.dumps(report, ensure_ascii=False, indent=1))

    summary = os.environ.get('GITHUB_STEP_SUMMARY')
    if summary:
        with open(summary, 'a', encoding='utf-8') as f:
            f.write('## NOMUSA 적용 체인 게이트: ' + ('통과' if ok else '실패') + '\n\n| 페이지 | 화면 | 결과 | 내용 |\n|---|---|---|---|\n')
            for c in cases:
                f.write(f"| {c['page']} | {c['viewport']}px | {'통과' if c['status']=='PASS' else '실패'} | {'; '.join(c['problems']) or '-'} |\n")
            f.write(f'\n**기준 지문 비교:** {baseline_note}\n')
            for label, arr in (('변경', changed), ('추가', added), ('사라짐', removed)):
                if arr: f.write(f'- {label}: ' + ', '.join(arr) + '\n')
    return 0 if ok else 1


if __name__ == '__main__':
    sys.exit(main())
