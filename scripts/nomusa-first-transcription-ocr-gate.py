#!/usr/bin/env python3
"""1차 Lane A 전사 OCR 대조 게이트 (2026-12-16, PR #16 사고 재발 방지).

각 배치 JSON 행의 원본 크롭 이미지를 Tesseract(kor)로 읽어, 전사한 지문·5지가
이미지 안에 실제로 있는지 2글자 묶음(bigram) 재현율로 확인한다.
OCR은 판정 보조일 뿐 전사의 정답 근거가 아니다. 이 게이트는 '이미지에 없는 글을
전사했거나 크롭이 잘린 행'을 걸러내는 용도다.

기준(검증 완료 배치 1~5, 81건 실측: 지문 재현율 평균 0.91·최솟값 0.70):
  지문 재현율 < 0.60 또는 5지 재현율 < 0.50 → FAIL
  5지가 '1','2'처럼 번호만 있으면 → FAIL
  크롭 파일 없음·SHA 불일치(64자 전체) → FAIL
예외는 review/NOMUSA_FIRST_OCR_GATE_ALLOWLIST.json 에 사람이 원본을 보고 확인한 ID만 기록한다.

Windows: 출력 인코딩을 UTF-8로 고정하므로 PYTHONUTF8 설정 불필요.
사용: python scripts/nomusa-first-transcription-ocr-gate.py . [--min-batch 6] [--report out.json]
필요: tesseract + kor 언어팩
"""
import argparse, collections, glob, hashlib, json, os, re, subprocess, sys

def norm(s): return re.sub(r'[^가-힣ㄱ-ㅎㅏ-ㅣ0-9]', '', s or '')  # 낱자모(ㄱ·ㄴ…) 포함: 보기 조합형 선택지
def bigram_recall(text, ocr):
    a = collections.Counter(text[i:i+2] for i in range(len(text)-1))
    b = collections.Counter(ocr[i:i+2] for i in range(len(ocr)-1))
    return sum(min(a[k], b[k]) for k in a) / max(1, sum(a.values()))

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('root'); ap.add_argument('--min-batch', type=int, default=6)
    ap.add_argument('--report'); ap.add_argument('--stem-min', type=float, default=0.60)
    ap.add_argument('--opt-min', type=float, default=0.50)
    a = ap.parse_args(); os.chdir(a.root)
    allow_path = 'review/NOMUSA_FIRST_OCR_GATE_ALLOWLIST.json'
    allow = set(json.load(open(allow_path, encoding='utf-8')).get('ids', [])) if os.path.exists(allow_path) else set()
    out, fails = [], 0
    for f in sorted(glob.glob('review/NOMUSA_FIRST_V80_LANE_A_BATCH*_*.json')):
        m = re.search(r'BATCH(\d+)_', f)
        if not m or int(m.group(1)) < a.min_batch: continue
        for r in json.load(open(f, encoding='utf-8'))['rows']:
            rid, why = r['id'], []
            p = r.get('sourceCropImage') or ''
            if not os.path.exists(p): why.append('CROP_MISSING')
            else:
                if hashlib.sha256(open(p, 'rb').read()).hexdigest() != r.get('sourceCropSha256'): why.append('CROP_SHA_MISMATCH')
                ocr = norm(subprocess.run(['tesseract', p, 'stdout', '-l', 'kor', '--psm', '6'], capture_output=True, text=True, encoding='utf-8', errors='replace').stdout)
                opts = r.get('originalFiveOptionsDraft') or []
                if len(opts) != 5 or all(re.fullmatch(r'\s*[①-⑤1-5]?\.?\s*', o or '') for o in opts): why.append('OPTIONS_NOT_TRANSCRIBED')
                sr = bigram_recall(norm(r.get('exactStemFromImageDraft')), ocr)
                orr = bigram_recall(norm(''.join(opts)), ocr)
                if sr < a.stem_min: why.append(f'STEM_NOT_IN_IMAGE({sr:.2f})')
                if orr < a.opt_min: why.append(f'OPTIONS_NOT_IN_IMAGE({orr:.2f})')
            status = 'PASS' if not why else ('ALLOWLISTED' if rid in allow else 'FAIL')
            fails += status == 'FAIL'
            out.append({'id': rid, 'batch': f, 'status': status, 'reasons': why})
    summary = collections.Counter(x['status'] for x in out)
    rep = {'schema': 'NOMUSA_FIRST_OCR_GATE/1', 'summary': dict(summary), 'rows': out}
    if a.report: json.dump(rep, open(a.report, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(json.dumps({'summary': dict(summary), 'failIds': [x['id'] for x in out if x['status'] == 'FAIL'][:60]}, ensure_ascii=False, indent=1))
    step = os.environ.get('GITHUB_STEP_SUMMARY')
    if step:
        with open(step, 'a', encoding='utf-8') as s:
            s.write(f"## 1차 전사 OCR 대조 게이트\n\n{dict(summary)}\n\n")
            for x in out:
                if x['status'] == 'FAIL': s.write(f"- {x['id']}: {', '.join(x['reasons'])}\n")
    sys.exit(1 if fails else 0)

if __name__ == '__main__': main()
