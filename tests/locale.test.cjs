const test = require('node:test');
const assert = require('node:assert/strict');
const {preferredLanguage, homeRedirect, suggestEnglish, switchURL} = require('../assets/ink.js');
const root = 'https://alexsoft.co.kr/';

test('uses the first supported language in browser priority order', () => {
  for (const [languages, expected] of [
    [['ko-KR'], 'ko'], [['en-US'], 'en'], [['en-GB'], 'en'],
    [['fr-FR','ko-KR','en-US'], 'ko'], [['en-GB','ko-KR'], 'en'],
    [['ko','en'], 'ko'], [['ja-JP','de-DE'], 'en'], [['KO-kr'], 'ko']
  ]) assert.equal(preferredLanguage(languages, 'en'), expected);
  assert.equal(preferredLanguage([], 'ko-KR'), 'ko');
  assert.equal(preferredLanguage(undefined, undefined), 'en');
});
test('explicit URLs precede preference and autodetection', () => {
  for (const url of [root+'?lang=ko', root+'work/', root+'en/', root+'en/work/', root+'insights/ai-result-quality/'])
    assert.equal(homeRedirect(url, 'en', ''), null);
  assert.equal(homeRedirect(root+'?lang=en#about', 'ko', ''), root+'en/#about');
});
test('only a saved manual English choice redirects the general home', () => {
  assert.equal(homeRedirect(root, 'ko', ''), null);
  assert.equal(homeRedirect(root, 'en', ''), root+'en/');
  assert.equal(homeRedirect(root, 'en', 'https://www.google.com/'), root+'en/');
  assert.equal(homeRedirect(root, 'invalid', ''), null);
  // First visits and crawlers have no saved choice and must receive the canonical Korean home.
  assert.equal(homeRedirect(root, null, ''), null);
});
test('home links inside the site open the Korean home despite a saved English choice', () => {
  assert.equal(homeRedirect(root+'#about', 'en', root+'work/'), null);
  assert.equal(homeRedirect(root+'?lang=en', null, root+'work/'), root+'en/');
});
test('English is suggested only on a first general-home visit from a non-Korean browser', () => {
  assert.equal(suggestEnglish(root, null, ['en-US']), true);
  assert.equal(suggestEnglish(root, null, ['ja-JP']), true);
  assert.equal(suggestEnglish(root, null, ['ko-KR', 'en-US']), false);
  assert.equal(suggestEnglish(root, 'ko', ['en-US']), false);
  assert.equal(suggestEnglish(root+'?lang=ko', null, ['en-US']), false);
  assert.equal(suggestEnglish(root+'work/', null, ['en-US']), false);
});
test('automatic replacement preserves query and section; back navigation never re-routes', () => {
  assert.equal(homeRedirect(root+'?utm_source=linkedin#about', 'en', ''), root+'en/?utm_source=linkedin#about');
  assert.equal(homeRedirect(root, 'en', '', 'back_forward'), null);
  assert.equal(homeRedirect(root, 'en', '', 'reload'), root+'en/');
});
test('switch keeps counterpart path, query and section without leaking language query', () => {
  assert.equal(switchURL(root+'en/work/', root+'work/?utm_source=linkedin#emr'), root+'en/work/?utm_source=linkedin#emr');
  assert.equal(switchURL(root, root+'en/?a=1&lang=en#about'), root+'?a=1#about');
  assert.equal(switchURL(root+'en/', root+'?lang=ko#about'), root+'en/#about');
  assert.equal(switchURL(root+'work/', root+'en/work/', '#eis'), root+'work/#eis');
});
