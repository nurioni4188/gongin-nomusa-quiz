/* 저작권·면책 고지 (2026-12-16, 소유자 요청). 전역 변수를 만들지 않고 각 화면 맨 아래에 고지를 붙입니다. */
(function () {
  'use strict';
  if (document.getElementById('nomusa-notice')) return;
  var year = new Date().getFullYear();
  var footer = document.createElement('footer');
  footer.id = 'nomusa-notice';
  footer.setAttribute('role', 'contentinfo');
  footer.setAttribute('aria-label', '저작권 및 면책 고지');
  footer.innerHTML =
    '<p class="nn-copy"><strong>© 2026' + (year > 2026 ? '–' + year : '') + ' 누리온. All rights reserved.</strong> ' +
    '이 학습앱의 화면 구성, 정리·해설·답안 자료와 소스코드의 저작권은 누리온에 있습니다. 허락 없이 복제·재배포할 수 없습니다. ' +
    '기출문제 원문의 저작권은 시험 시행기관(한국산업인력공단)에 있으며, 수험 학습 목적으로만 수록합니다.</p>' +
    '<details class="nn-more"><summary>면책 고지</summary><ul>' +
    '<li>이 앱은 개인이 만든 비공식 학습 자료이며, 한국산업인력공단·고용노동부 등 공공기관의 공식 자료가 아닙니다.</li>' +
    '<li>정답은 Q-Net 공식 최종정답 또는 학원 정답표와 대조해 표시하지만 오류가 있을 수 있습니다. 정답 근거는 문항마다 표시합니다.</li>' +
    '<li>해설과 2차 답안은 학습용 초안이며 전문가의 승인을 받지 않았습니다. 공식 모범답안이 아닙니다.</li>' +
    '<li>법령·판례는 시험 당시와 현재가 다를 수 있습니다. 국가법령정보센터(law.go.kr) 원문을 확인하세요.</li>' +
    '<li>이 자료는 노무·법률 자문이 아니며, 이용 결과와 시험 결과에 대해 책임지지 않습니다.</li>' +
    '<li>학습 기록은 이용자의 브라우저에만 저장되며 외부로 전송하지 않습니다.</li>' +
    '</ul></details>';
  var css = document.createElement('style');
  css.textContent =
    '#nomusa-notice{box-sizing:border-box;max-width:1100px;margin:32px auto 0;padding:16px 18px 20px;border-top:1px solid rgba(127,127,127,.35);' +
    'font:14px/1.7 Pretendard,"Noto Sans KR","Malgun Gothic",system-ui,sans-serif;color:inherit;text-align:left;word-break:keep-all;overflow-wrap:anywhere}' +
    '#nomusa-notice p{margin:0 0 8px}#nomusa-notice summary{cursor:pointer;font-weight:700;min-height:44px;display:flex;align-items:center}' +
    '#nomusa-notice ul{margin:4px 0 0;padding-left:1.2em}#nomusa-notice li{margin:2px 0}' +
    '@media print{#nomusa-notice details{display:none}}';
  document.head.appendChild(css);
  document.body.appendChild(footer);
  // 하단에 고정된 탭바가 있으면 고지가 가려지지 않게 그 높이만큼 여백을 둡니다.
  function pad() {
    var h = 0, left = 0;
    document.querySelectorAll('body *').forEach(function (el) {
      if (el === footer || footer.contains(el)) return;
      var s = getComputedStyle(el);
      if (s.position !== 'fixed' || s.display === 'none' || s.visibility === 'hidden') return;
      var r = el.getBoundingClientRect();
      if (r.height > 0 && r.height < 200 && r.bottom >= window.innerHeight - 2 && r.width > window.innerWidth * 0.6) h = Math.max(h, r.height);
      // 왼쪽에 고정된 사이드바가 있으면 그 폭만큼 비켜 둡니다.
      if (r.left <= 1 && r.width > 0 && r.width < window.innerWidth * 0.4 && r.height >= window.innerHeight * 0.6) left = Math.max(left, r.right);
    });
    footer.style.marginBottom = h ? (h + 12) + 'px' : '';
    footer.style.paddingLeft = left ? (left + 18) + 'px' : '';
    footer.style.maxWidth = left ? 'none' : '';
  }
  pad();
  window.addEventListener('resize', pad);
  setTimeout(pad, 1500);
})();
