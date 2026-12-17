#!/usr/bin/env python3
"""학습 허브·2차 논술 스크립트 묶음 생성기 (2026-12-18).

각 화면 index.html의 <!-- BUNDLE-SOURCES:BEGIN ... BUNDLE-SOURCES:END --> 주석 안에 적힌
<script src> 순서 그대로 파일을 이어 붙여 묶음 파일 하나를 만든다. 원본 .js 파일이 계속 원본이다.

  python scripts/nomusa-build-bundle.py          # 묶음 다시 만들기
  python scripts/nomusa-build-bundle.py --check  # 묶음이 원본과 같은지 검사(다르면 종료코드 1)

처음 한 번 --init 으로 실행하면 기존 <script src> 태그들을 주석 블록으로 옮기고 묶음 태그를 넣는다.
"""
import hashlib, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
TARGETS = [("study-hub/index.html", "hub-bundle.js"), ("second/index.html", "second-bundle.js")]
BEGIN, END = "<!-- BUNDLE-SOURCES:BEGIN", "BUNDLE-SOURCES:END -->"
TAG = re.compile(r'<script src="([^"]+)"></script>')
KEEP_OUTSIDE = {"/nomusa-notice.js"}


def sources(html):
    a, b = html.index(BEGIN), html.index(END)
    return TAG.findall(html[a:b])


def build(page, bundle_name):
    page_path = ROOT / page
    html = page_path.read_text(encoding="utf-8")
    parts, h = [], hashlib.sha256()
    srcs = sources(html)
    for src in srcs:
        f = (page_path.parent / src).resolve()
        body = f.read_text(encoding="utf-8")
        h.update(src.encode() + b"\0" + body.encode("utf-8"))
        parts.append(f"\n/* ==== {src} ==== */\n{body}\n;\n")
    head = (f"/* 자동 생성 파일 — 직접 고치지 말 것. 원본: {page} 의 BUNDLE-SOURCES 목록 {len(srcs)}개\n"
            f"   다시 만들기: python scripts/nomusa-build-bundle.py\n   sources-sha256: {h.hexdigest()} */\n")
    return head + "".join(parts), len(srcs)


def init(page, bundle_name):
    page_path = ROOT / page
    html = page_path.read_text(encoding="utf-8")
    if BEGIN in html:
        return
    tags = [m for m in TAG.finditer(html) if m.group(1) not in KEEP_OUTSIDE]
    first, last = tags[0].start(), tags[-1].end()
    block = html[first:last]
    assert "--" not in block, "주석 안에 -- 가 있으면 안 됨"
    new_block = (f"{BEGIN} (아래 원본 순서를 고친 뒤 python scripts/nomusa-build-bundle.py 실행)\n  {block}\n  {END}\n"
                 f'  <script src="{bundle_name}"></script>')
    page_path.write_text(html[:first] + new_block + html[last:], encoding="utf-8")


def main():
    check = "--check" in sys.argv
    bad = 0
    for page, name in TARGETS:
        if "--init" in sys.argv:
            init(page, name)
        text, n = build(page, name)
        out = ROOT / page.rsplit("/", 1)[0] / name
        if check:
            same = out.exists() and out.read_text(encoding="utf-8") == text
            print(f"{'PASS' if same else 'FAIL'} {out.relative_to(ROOT)} ({n}개 원본)")
            bad += not same
        else:
            out.write_text(text, encoding="utf-8")
            print(f"생성 {out.relative_to(ROOT)} ({n}개 원본, {len(text.encode())//1024} KB)")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
