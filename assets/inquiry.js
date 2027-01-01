/* Native Google Forms POST. A cross-origin iframe cannot confirm receipt. */
(function () {
  'use strict';

  const form = document.querySelector('[data-inquiry-form]');
  if (!form) return;

  const english = /^en(?:-|$)/i.test(document.documentElement.lang);
  const copy = english ? {
    busy: 'Sending…',
    sending: 'Sending your inquiry. Please wait.',
    unconfirmed: 'We tried to send your inquiry. This page cannot confirm delivery.',
    timeout: 'The response timed out. We cannot confirm delivery.',
    error: 'There was an error sending your inquiry. We cannot confirm delivery.',
    contact: 'To check, call +82-10-6548-0292 or email contact@alexsoft.co.kr.',
    hint: 'Who will use the app, what should they be able to do, and which systems should it connect to?'
  } : {
    busy: '전송 중…',
    sending: '문의 내용을 전송하고 있습니다. 잠시만 기다려 주세요.',
    unconfirmed: '전송을 시도했습니다. 이 페이지에서는 접수 여부를 확인할 수 없습니다.',
    timeout: '응답 시간이 초과되어 접수 여부를 확인할 수 없습니다.',
    error: '전송 중 오류가 발생해 접수 여부를 확인할 수 없습니다.',
    contact: '접수 확인은 010-6548-0292 또는 contact@alexsoft.co.kr로 문의해 주세요.',
    hint: '앱을 사용할 사람, 필요한 기능, 연동할 기존 시스템을 알려 주세요.'
  };

  const service = form.querySelector('[data-service-select]');
  const message = form.querySelector('textarea[name]');
  const stage = form.querySelector('[data-consultation-stage]');
  const honeypot = form.querySelector('[data-form-honeypot]');
  const button = form.querySelector('[type="submit"]');
  const label = button.querySelector('span') || button;
  const defaultLabel = label.textContent;
  // The live region sits outside aria-busy so it can announce the pending state.
  const status = document.querySelector('[data-form-status]');
  let frame = document.querySelector('[data-google-form-target]');
  let pending = false;
  let attempted = false;

  if (service) {
    const options = Array.from(service.options);
    const initial = options.find(option => option.defaultSelected) || options[0];
    const project = new URLSearchParams(window.location.search).get('project');
    const app = project === 'care-app';
    const defaultHint = message.placeholder;
    const labels = Array.from(document.querySelectorAll('[data-app-copy]'), node => [node, node.textContent]);

    function updateHint() {
      if (!app) return;
      const building = service.value === '설계·구현';
      message.placeholder = building ? copy.hint : defaultHint;
      labels.forEach(([node, text]) => { node.textContent = building ? node.dataset.appCopy : text; });
    }

    function select(value) {
      if (options.some(option => option.value === value)) {
        service.value = value;
        updateHint();
      }
    }

    if (app && initial && service.value === initial.value) select('설계·구현');
    else updateHint();
    service.addEventListener('change', updateHint);
    document.querySelectorAll('[data-inquiry-type]').forEach(link => {
      link.addEventListener('click', () => select(link.dataset.inquiryType));
    });
  }

  // The unnamed brand stage belongs in the outgoing payload only, including on retries.
  if (stage && message) {
    form.addEventListener('formdata', event => {
      const metadata = '\n\n[문의 서비스] 브랜드 웹사이트\n[상담 단계] ' + (stage.value || '아이디어를 검토하는 중');
      event.formData.set(message.name, message.value.trim() + metadata);
    });
  }

  function show(state) {
    status.dataset.state = state;
    status.textContent = copy[state] + (state === 'sending' ? '' : ' ' + copy.contact);
  }

  form.addEventListener('submit', event => {
    if (event.defaultPrevented || pending || (honeypot && honeypot.value) || !form.reportValidity()) {
      event.preventDefault();
      return;
    }
    if (!frame || !frame.name || frame.name !== form.target) {
      event.preventDefault();
      show('error');
      return;
    }

    // Give each retry its own target so a late response cannot finish a later attempt.
    if (attempted) {
      const next = frame.cloneNode(false);
      frame.replaceWith(next);
      frame = next;
    }
    attempted = pending = true;
    form.setAttribute('aria-busy', 'true');
    button.disabled = true;
    label.textContent = copy.busy;
    show('sending');

    const target = frame;
    const timer = window.setTimeout(() => finish('timeout'), 15000);
    function finish(state) {
      if (!pending || target !== frame) return;
      pending = false;
      window.clearTimeout(timer);
      form.removeAttribute('aria-busy');
      button.disabled = false;
      label.textContent = defaultLabel;
      show(state);
    }

    target.addEventListener('load', () => finish('unconfirmed'));
    target.addEventListener('error', () => finish('error'));
  });
})();
