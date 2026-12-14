/*
 * 외국인관광 도시민박업 기본 요건 자가 점검 (참고용).
 * 답을 받아 "확인해 볼 것"과 "준비할 것" 목록을 만든다. 브라우저 안에서만 계산하고 어디로도 보내지 않는다.
 * 근거: 관광진흥법 제3조제1항제3호라목, 같은 법 시행령 제2조, 강동구청 외도민 등록 안내(2026-09-30 게시).
 */
(function (root) {
  'use strict';

  var QUESTIONS = [
    { id: 'zone', text: '숙소가 도시지역(주거·상업·공업·녹지지역)에 있나요?',
      help: '토지이음(eum.go.kr)에서 주소를 넣으면 용도지역이 나옵니다. 농어촌정비법상 농어촌·준농어촌지역은 빠집니다.' },
    { id: 'live', text: '그 집에 본인이 실제로 살고 있나요?',
      help: '외도민은 주민이 자신이 거주하는 주택으로 하는 업입니다.' },
    { id: 'type', text: '건물이 단독주택·다가구주택·아파트·연립주택·다세대주택 중 하나인가요?',
      help: '건축물대장의 용도를 확인하세요. 오피스텔이나 근린생활시설은 주택이 아닙니다.' },
    { id: 'area', text: '건물 연면적이 230㎡ 미만인가요?',
      help: '세대 면적이 아니라 건물 전체 연면적 기준인 경우가 많아 구청에 확인이 필요합니다.' },
    { id: 'old', text: '건물 사용승인일이 30년 넘었나요? (2026년 기준 1996년 이전)',
      help: '구청에 따라 노후건축물 안전점검 서류를 추가로 요구합니다.' },
    { id: 'multi', text: '아파트·연립·다세대처럼 여러 세대가 사는 건물인가요?',
      help: '공동주택은 입주민 동의서가 필요하고, 동의 범위는 구청마다 다릅니다.' },
    { id: 'rent', text: '집을 임차해서 살고 있나요?',
      help: '구청에 따라 임대차계약서와 소유자 동의서를 요구합니다.' }
  ];

  // answers: { zone: 'yes'|'no'|'unknown', ... }
  function evaluate(answers) {
    var blockers = [];
    var checks = [];
    var prepare = ['관광사업 등록신청서', '사업계획서(외국어 안내 가능 여부 포함)', '건물 평면도와 피난안내도', '소화기·화재감지기·일산화탄소 경보기 등 안전시설 준비'];

    function a(id) { return answers[id] || 'unknown'; }

    if (a('zone') === 'no') blockers.push('도시지역이 아니면 외도민 대상이 아닙니다. 농어촌민박 쪽을 알아보셔야 합니다.');
    if (a('live') === 'no') blockers.push('본인이 거주하지 않는 집은 외도민으로 등록할 수 없습니다.');
    if (a('type') === 'no') blockers.push('주택 용도가 아니면(오피스텔·근린생활시설 등) 외도민 대상이 아닙니다.');
    if (a('area') === 'no') blockers.push('연면적 230㎡ 이상이면 외도민 대상이 아닙니다.');

    if (a('zone') === 'unknown') checks.push('토지이음에서 용도지역 확인');
    if (a('type') === 'unknown') checks.push('건축물대장에서 건물 용도 확인 (정부24 무료 열람)');
    if (a('area') === 'unknown') checks.push('건축물대장에서 연면적 확인');
    if (a('old') === 'unknown') checks.push('건축물대장에서 사용승인일 확인');

    if (a('old') === 'yes') prepare.push('노후건축물 안전점검표 (구청 양식)');
    if (a('multi') === 'yes') prepare.push('입주민 동의서 (동의 범위는 관할 구청 기준 확인)');
    if (a('rent') === 'yes') prepare.push('임대차계약서와 소유자(임대인) 동의서');

    return {
      status: blockers.length ? 'blocked' : (checks.length ? 'unclear' : 'possible'),
      blockers: blockers,
      checks: checks,
      prepare: blockers.length ? [] : prepare
    };
  }

  var api = { QUESTIONS: QUESTIONS, evaluate: evaluate };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.HomestayCheck = api;
})(this);
