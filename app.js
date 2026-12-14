/* 화면 동작: 자가 점검, 상품 버튼(수요 측정), 출시 알림 신청 링크. */
(function () {
  'use strict';

  var CONFIG = {
    // 출시 알림 신청 Google 설문지 주소. 비어 있으면 '준비 중' 안내를 보여 준다.
    NOTIFY_FORM_URL: 'https://docs.google.com/forms/d/e/1FAIpQLSeBPJR-PF_1mEz9j4l1T6rEw6a6T0A8Jp067Fu4l3FPpb6X8w/viewform'
  };

  var PLANS = {
    intent_kit_49000: '구별 셀프 등록 키트 · 49,000원',
    intent_alert_4900: '등록 후 의무 일정 알림 · 월 4,900원'
  };

  function trackEvent(name) {
    if (typeof window.gtag === 'function') window.gtag('event', name);
  }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }

  function renderQuestions() {
    var box = document.getElementById('questions');
    window.HomestayCheck.QUESTIONS.forEach(function (q, i) {
      var fs = el('fieldset', 'q');
      fs.appendChild(el('legend', null, (i + 1) + '. ' + q.text));
      var opts = el('div', 'seg small-seg');
      [['yes', '예'], ['no', '아니오'], ['unknown', '모름']].forEach(function (o) {
        var label = document.createElement('label');
        var input = document.createElement('input');
        input.type = 'radio';
        input.name = q.id;
        input.value = o[0];
        label.appendChild(input);
        label.appendChild(el('span', null, o[1]));
        opts.appendChild(label);
      });
      fs.appendChild(opts);
      fs.appendChild(el('p', 'muted small', q.help));
      box.appendChild(fs);
    });
  }

  function fillList(id, items) {
    var ul = document.getElementById(id);
    ul.textContent = '';
    items.forEach(function (t) { ul.appendChild(el('li', null, t)); });
    document.getElementById(id + 'Box').hidden = items.length === 0;
  }

  function runCheck() {
    var answers = {};
    var answered = 0;
    window.HomestayCheck.QUESTIONS.forEach(function (q) {
      var c = document.querySelector('input[name="' + q.id + '"]:checked');
      if (c) { answers[q.id] = c.value; answered++; }
    });
    var msg = document.getElementById('checkMsg');
    if (answered < 4) {
      msg.textContent = '앞의 네 질문(도시지역, 거주, 건물 용도, 연면적)은 꼭 골라 주세요. 모르면 "모름"을 누르세요.';
      msg.hidden = false;
      return;
    }
    msg.hidden = true;
    var r = window.HomestayCheck.evaluate(answers);
    var summary = {
      blocked: '답하신 내용으로는 외도민 기본 요건에 맞지 않을 수 있습니다.',
      unclear: '기본 요건에 맞을 수도 있습니다. 아래 항목을 먼저 확인해 보세요.',
      possible: '답하신 내용으로는 기본 요건에 맞을 수 있습니다. 아래 준비 목록을 참고하세요.'
    };
    document.getElementById('resultSummary').textContent = summary[r.status];
    fillList('blockers', r.blockers);
    fillList('checks', r.checks);
    fillList('prepare', r.prepare);
    var res = document.getElementById('result');
    res.hidden = false;
    res.scrollIntoView({ behavior: 'smooth', block: 'start' });
    trackEvent('selfcheck_' + r.status);
  }

  function openFakeDoor(intent) {
    trackEvent(intent);
    document.getElementById('fdPlan').textContent = PLANS[intent] || '';
    var link = document.getElementById('notifyLink');
    var pending = document.getElementById('notifyPending');
    if (CONFIG.NOTIFY_FORM_URL) {
      link.href = CONFIG.NOTIFY_FORM_URL;
      link.hidden = false;
      pending.hidden = true;
    } else {
      link.hidden = true;
      pending.hidden = false;
    }
    var d = document.getElementById('fakeDoor');
    if (typeof d.showModal === 'function') d.showModal();
    else d.setAttribute('open', '');
  }

  function init() {
    renderQuestions();
    document.getElementById('runBtn').addEventListener('click', runCheck);
    Array.prototype.forEach.call(document.querySelectorAll('.offer'), function (b) {
      b.addEventListener('click', function () { openFakeDoor(b.getAttribute('data-intent')); });
    });
    document.getElementById('notifyLink').addEventListener('click', function () { trackEvent('notify_click'); });
    document.getElementById('fdClose').addEventListener('click', function () {
      var d = document.getElementById('fakeDoor');
      if (typeof d.close === 'function') d.close(); else d.removeAttribute('open');
    });
    trackEvent('page_view_homestay');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
