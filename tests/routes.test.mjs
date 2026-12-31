import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runInNewContext } from 'node:vm';

const source = readFileSync(new URL('../OffFeed.user.js', import.meta.url), 'utf8');

// Exercise the shipped single-file script up to its first DOM operation.
// The test hook stays in this file and never runs in the user's browser.
function load(href) {
  const boundary = '  const panel = el(\'div\');';
  const index = source.indexOf(boundary);
  assert.ok(index > 0, 'Update the test boundary when moving the UI bootstrap');
  const window = {};
  window.top = window;
  return runInNewContext(source.slice(0, index) + 'return { route, local, home, following, search }; })();',
    { window, URL, location: new URL(href) });
}

const cases = {
  'x.com': {
    home: ['/', '/home', '/explore', '/explore/tabs/trending', '/search?q=%20'],
    xtab: ['/home#offfeed-follow'],
    native: ['/search?q=cats', '/sample', '/sample/media', '/i/bookmarks', '/messages'],
    detail: ['/sample/status/42']
  },
  'www.bilibili.com': {
    home: ['/', '/?spm_id_from=abc', '/v/popular/all', '/v/douga', '/v/channel/2'],
    native: ['/v/topic/detail/?topic_id=42', '/list/watchlater', '/account/history'],
    detail: ['/video/BV1example', '/bangumi/play/ep42']
  },
  'search.bilibili.com': { home: ['/'], native: ['/all?keyword=cat', '/video?keyword=cat&page=3'] },
  'space.bilibili.com': { native: ['/42', '/42/upload/video'] },
  't.bilibili.com': { native: ['/', '/42'] },
  'www.xiaohongshu.com': {
    home: ['/', '/explore', '/explore?channel_id=homefeed_recommend'],
    rtab: ['/explore#offfeed-follow'],
    native: ['/user/profile/42', '/follow', '/search_result?keyword=cat'],
    detail: ['/explore/42', '/search_result/42', '/user/profile/42/123']
  },
  'www.douyin.com': {
    home: ['/', '/?recommend=1', '/jingxuan', '/jingxuan/1', '/recommend', '/hot'],
    native: ['/search/cat', '/user/self', '/follow', '/user/abc'],
    detail: ['/video/42', '/note/42', '/?modal_id=42', '/user/abc?modal_id=42']
  }
};
for (const [host, modes] of Object.entries(cases)) {
  const base = 'https://' + host;
  const api = load(base);
  for (const [expected, paths] of Object.entries(modes)) {
    for (const path of paths) {
      test(host + path, () => assert.equal(api.route(new URL(path, base)), expected));
    }
  }
  test(host + ' rejects off-site and credential-bearing links', () => {
    for (const input of ['https://example.org/', 'https://' + host + '.example.org/',
      'https://user@' + host, 'https://' + host + ':8080/', 'javascript:void(0)']) {
      assert.equal(api.local(input), null);
    }
    assert.equal(api.local('http://' + host + '/').protocol, 'https:');
  });
  test(host + ' keeps searches and following accessible', () => {
    const q = encodeURIComponent('文章 & 电影 #1');
    assert.equal(api.route(new URL(api.search + q)), 'native');
    if (api.following) {
      assert.notEqual(api.route(new URL(api.following)), 'home');
      assert.ok(api.local(api.following));
    }
  });
}
