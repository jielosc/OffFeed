import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runInNewContext } from 'node:vm';

const source = readFileSync(new URL('../OffFeed.user.js', import.meta.url), 'utf8');

// Run the actual userscript against a minimal document. Only the page marker
// and CSS may be changed. There is deliberately no container for a custom UI.
function load(host, path, tabs = []) {
  let css, marker, refresh;
  const listeners = new Map();
  const location = new URL(path, 'https://' + host);
  const root = {
    setAttribute(key, value) { assert.equal(key, 'data-offfeed'); marker = value; },
    removeAttribute(key) { assert.equal(key, 'data-offfeed'); marker = undefined; }
  };
  const window = { addEventListener(type, cb) { listeners.set(type, cb); } };
  window.top = window;
  class MutationObserver {
    constructor(cb) { refresh = () => cb([{ type: 'childList' }]); }
    observe() {}
  }
  const document = {
    documentElement: root,
    addEventListener(type, cb) { listeners.set(type, cb); },
    querySelector(sel) { return sel.includes('tablist') && tabs.length ? { querySelectorAll: () => tabs } : null; },
    querySelectorAll(sel) {
      return sel.includes('channel-container') ? [{ querySelectorAll: () => tabs.filter(t => t.selected) }] : [];
    }
  };
  runInNewContext(source, {
    window, document, location, URL, MutationObserver, setInterval() {},
    requestAnimationFrame: fn => fn(), GM_addStyle: text => { css = text; }
  });
  assert.doesNotMatch(css, /\bbody\b|overflow\s*:\s*hidden|pointer-events\s*:\s*none|visibility\s*:\s*hidden/i);
  for (const name of ['keydown','keyup','keypress','wheel','touchmove','ended']) assert.ok(!listeners.has(name));
  return {
    mode: () => marker || 'native',
    navigate(path) { location.href = new URL(path, location).href; listeners.get('popstate')(); },
    refresh, css
  };
}

const cases = {
  'x.com': {
    'x-home': ['/', '/home', '/home#offfeed-follow'],
    'x-explore': ['/explore', '/explore/tabs/trending'],
    native: ['/search', '/search?q=cats', '/sample', '/sample/media', '/i/bookmarks', '/messages'],
    'x-post': ['/sample/status/42']
  },
  'www.bilibili.com': {
    'bili-home': ['/', '/?spm_id_from=abc', '/index.html'],
    'bili-hot': ['/v/popular/all', '/ranking'],
    native: ['/v/douga', '/v/channel/2', '/v/topic/detail/?topic_id=42', '/list/watchlater', '/account/history'],
    'bili-video': ['/video/BV1example', '/bangumi/play/ep42']
  },
  'search.bilibili.com': { native: ['/', '/all?keyword=cat', '/video?keyword=cat&page=3'] },
  'space.bilibili.com': { native: ['/42', '/42/upload/video'] },
  't.bilibili.com': { native: ['/', '/42'] },
  'www.xiaohongshu.com': {
    'red-home': ['/', '/explore', '/explore?channel_id=homefeed_recommend'],
    native: ['/user/profile/42', '/follow', '/search_result?keyword=cat'],
    'red-note': ['/explore/42', '/search_result/42']
  },
  'www.douyin.com': {
    'douyin-home': ['/', '/?recommend=1', '/jingxuan', '/jingxuan/1', '/recommend', '/hot'],
    native: ['/search/cat', '/user/self', '/follow', '/user/abc'],
    'douyin-detail': ['/video/42', '/note/42', '/?modal_id=42', '/user/abc?modal_id=42']
  }
};
for (const [host, modes] of Object.entries(cases)) {
  for (const [expected, paths] of Object.entries(modes)) {
    for (const path of paths) test(host + path, () => {
      const api = load(host, path);
      assert.equal(api.mode(), expected);
      if (expected !== 'native') assert.ok(api.css.includes('[data-offfeed="' + expected + '"]'));
      api.navigate('/search?q=example');
      assert.equal(api.mode(), 'native');
      api.navigate(path);
      assert.equal(api.mode(), expected);
    });
  }
}

for (const [host, route, labels] of [
  ['x.com', '/home', ['For you', 'Following', 'List']],
  ['x.com', '/home', ['为你推荐', '正在关注', '自建列表']],
  ['x.com', '/home', ['推薦', '正在關注']],
  ['www.xiaohongshu.com', '/explore', ['推荐', '关注']]
]) {
  test('tab changes without URL changes: ' + labels.join('/'), () => {
    const tabs = labels.map((textContent, i) => ({ textContent, selected:i === 0, matches() { return this.selected; } }));
    const api = load(host, route, tabs);
    const initial = api.mode();
    assert.notEqual(initial, 'native');
    for (const tab of tabs.slice(1)) {
      tabs.forEach(t => { t.selected = t === tab; });
      api.refresh();
      assert.equal(api.mode(), 'native');
    }
    tabs.forEach(t => { t.selected = t === tabs[0]; });
    api.refresh();
    assert.equal(api.mode(), initial);
  });
}
