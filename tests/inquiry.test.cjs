/* Synthetic DOM and timers. No browser, network requests or persisted form data. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');

const source = readFileSync(join(__dirname, '../assets/inquiry.js'), 'utf8');
const element = props => Object.assign(new EventTarget(), props);
const emit = (node, type, props) => node.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), props));

function page(lang, kind, { search = '', selected = '아키텍처 자문', text = '' } = {}) {
  const service = kind === 'diagnosis' && element({
    value: selected,
    options: ['아키텍처 자문', '진단 세션', '설계·구현'].map(value => ({ value }))
  });
  const links = ['진단 세션', '설계·구현', 'unknown'].map(inquiryType => element({ dataset: { inquiryType } }));
  const heading = { textContent: 'General inquiry', dataset: { appCopy: 'Build an app' } };
  const stage = kind === 'brand' && { value: '필요한 범위를 정리하는 중' };
  const message = { name: 'entry.1400718553', value: text, placeholder: 'Original hint' };
  const honeypot = { value: '' };
  const label = { textContent: lang === 'en' ? 'Request a fit check' : '적합성 확인 신청' };
  const button = { disabled: false, querySelector: () => label };
  const status = { textContent: '', dataset: {} };
  const fields = {
    '[data-service-select]': service,
    'textarea[name]': message,
    '[data-consultation-stage]': stage,
    '[data-form-honeypot]': honeypot,
    '[type="submit"]': button
  };
  const form = element({
    target: kind + '-response',
    querySelector: selector => fields[selector] || null,
    reportValidity: () => true,
    setAttribute(name, value) { this[name] = value; },
    removeAttribute(name) { delete this[name]; }
  });
  function makeFrame() {
    return element({
      name: form.target,
      cloneNode: makeFrame,
      replaceWith(next) { frame = next; }
    });
  }
  let frame = makeFrame();
  const timers = new Set();
  const window = {
    location: { search },
    setTimeout(callback, delay) {
      assert.equal(delay, 15000);
      timers.add(callback);
      return callback;
    },
    clearTimeout: callback => timers.delete(callback)
  };
  const document = {
    documentElement: { lang },
    querySelector: selector => ({ '[data-inquiry-form]': form, '[data-google-form-target]': frame, '[data-form-status]': status })[selector],
    querySelectorAll: selector => ({ '[data-inquiry-type]': links, '[data-app-copy]': [heading] })[selector] || []
  };
  vm.runInNewContext(source, { window, document, URLSearchParams });
  return {
    form, service, links, heading, message, stage, status, label, button, honeypot, timers,
    get frame() { return frame; },
    submit: () => emit(form, 'submit'),
    payload() {
      const formData = new FormData();
      formData.set(message.name, message.value);
      emit(form, 'formdata', { formData });
      return formData;
    }
  };
}

for (const lang of ['ko', 'en']) {
  const english = lang === 'en';
  function checkResult(p, state, label, wording) {
    assert.equal(p.form['aria-busy'], undefined);
    assert.equal(p.button.disabled, false);
    assert.equal(p.label.textContent, label);
    assert.equal(p.timers.size, 0);
    assert.equal(p.status.dataset.state, state);
    assert.match(p.status.textContent, wording);
    assert.match(p.status.textContent, english ? /\+82-10-6548-0292/ : /010-6548-0292/);
    assert.match(p.status.textContent, /contact@alexsoft\.co\.kr/);
    assert.doesNotMatch(p.status.textContent, /접수되었습니다|접수가 완료|has been received|sent successfully/i);
  }

  for (const kind of ['diagnosis', 'healthcare', 'brand']) {
    test(lang + ' ' + kind + ': native POST, busy guard and unconfirmed response', () => {
      const p = page(lang, kind, { text: 'Original message' });
      const label = p.label.textContent;
      emit(p.frame, 'load');
      assert.equal(p.status.textContent, '');
      assert.equal(p.submit(), true);
      assert.equal(p.button.disabled, true);
      assert.equal(p.form['aria-busy'], 'true');
      assert.equal(p.status.dataset.state, 'sending');
      assert.match(p.label.textContent, english ? /Sending/ : /전송 중/);
      assert.equal(p.submit(), false);
      assert.equal(p.timers.size, 1);
      if (kind !== 'brand') assert.equal(p.payload().get(p.message.name), 'Original message');
      p.message.value = 'Updated while waiting';
      emit(p.frame, 'load');
      emit(p.frame, 'error');
      checkResult(p, 'unconfirmed', label, english ? /cannot confirm delivery/ : /이 페이지에서는 접수 여부를 확인할 수 없습니다/);
      assert.equal(p.message.value, 'Updated while waiting');
    });
  }

  test(lang + ': timeout, error and stale events across retries', () => {
    const p = page(lang, 'diagnosis', { text: 'Keep me' });
    const label = p.label.textContent;
    const oldFrame = p.frame;
    p.submit();
    const [expire] = p.timers;
    expire();
    checkResult(p, 'timeout', label, english ? /timed out/ : /시간이 초과/);
    assert.equal(p.submit(), true);
    assert.notEqual(p.frame, oldFrame);
    assert.equal(p.frame.name, p.form.target);
    emit(oldFrame, 'load');
    emit(oldFrame, 'error');
    expire();
    assert.equal(p.status.dataset.state, 'sending');
    assert.equal(p.button.disabled, true);
    emit(p.frame, 'error');
    emit(p.frame, 'load');
    checkResult(p, 'error', label, english ? /error/ : /오류/);
    assert.equal(p.message.value, 'Keep me');
  });

  test(lang + ': brand metadata is added once per payload and never to the input', () => {
    const p = page(lang, 'brand', { text: '  My brief  ' });
    for (const stage of ['필요한 범위를 정리하는 중', '바로 상담하고 싶음']) {
      p.stage.value = stage;
      assert.equal(p.submit(), true);
      const formData = p.payload();
      emit(p.form, 'formdata', { formData });
      assert.deepEqual(formData.getAll(p.message.name), ['My brief\n\n[문의 서비스] 브랜드 웹사이트\n[상담 단계] ' + stage]);
      assert.equal(p.message.value, '  My brief  ');
      emit(p.frame, 'load');
      assert.equal(p.message.value, '  My brief  ');
    }
  });

  test(lang + ': care-app hint, service links and manual selection', () => {
    const search = '?project=care-app';
    const p = page(lang, 'diagnosis', { search, text: 'Existing draft' });
    assert.equal(p.service.value, '설계·구현');
    assert.equal(p.heading.textContent, 'Build an app');
    assert.match(p.message.placeholder, english ? /app/ : /앱/);
    assert.equal(emit(p.links[0], 'click'), true);
    assert.equal(p.service.value, '진단 세션');
    assert.equal(p.heading.textContent, 'General inquiry');
    assert.equal(p.message.placeholder, 'Original hint');
    emit(p.links[2], 'click');
    assert.equal(p.service.value, '진단 세션');
    emit(p.links[1], 'click');
    assert.match(p.message.placeholder, english ? /app/ : /앱/);
    p.service.value = '아키텍처 자문';
    emit(p.service, 'change');
    assert.equal(p.message.placeholder, 'Original hint');
    assert.equal(p.message.value, 'Existing draft');
    const restored = page(lang, 'diagnosis', { search, selected: '진단 세션' });
    assert.equal(restored.service.value, '진단 세션');
    assert.equal(restored.message.placeholder, 'Original hint');
    assert.equal(restored.heading.textContent, 'General inquiry');
    assert.equal(page(lang, 'diagnosis', { search, selected: '설계·구현' }).heading.textContent, 'Build an app');
    const other = page(lang, 'diagnosis', { search: '?project=other' });
    assert.equal(other.service.value, '아키텍처 자문');
    assert.equal(other.message.placeholder, 'Original hint');
  });
}

test('invalid, bot and previously cancelled submissions keep the form intact', () => {
  const p = page('ko', 'healthcare', { text: 'Draft' });
  p.form.reportValidity = () => false;
  assert.equal(p.submit(), false);
  p.form.reportValidity = () => true;
  p.honeypot.value = 'filled';
  assert.equal(p.submit(), false);
  p.honeypot.value = '';
  const cancelled = new Event('submit', { cancelable: true });
  cancelled.preventDefault();
  p.form.dispatchEvent(cancelled);
  assert.equal(p.timers.size, 0);
  assert.equal(p.status.textContent, '');
  assert.equal(p.message.value, 'Draft');
  assert.equal(p.button.disabled, false);
  p.form.target = 'missing-frame';
  assert.equal(p.submit(), false);
  assert.equal(p.status.dataset.state, 'error');
});

test('pages without an inquiry form are left untouched', () => {
  vm.runInNewContext(source, { document: { querySelector: () => null } });
});
