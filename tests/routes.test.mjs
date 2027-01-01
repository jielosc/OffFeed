import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runInNewContext } from 'node:vm';

const source = readFileSync(new URL('../OffFeed.user.js', import.meta.url), 'utf8');

// Run the actual userscript against a minimal document. Only the page marker
// and CSS may be changed. There is deliberately no container for a custom UI.
function load(host, path, tabs = [], cells = null, storage = new Map()) {
  let css, marker, refresh, mutate, markerChanged;
  const listeners = new Map();
  const location = new URL(path, 'https://' + host);
  const redirects = [];
  location.replace = url => redirects.push(new URL(url));
  const sessionStorage = {
    getItem: k => storage.has(k) ? storage.get(k) : null,
    setItem: (k, v) => storage.set(k, String(v)),
    removeItem: k => storage.delete(k)
  };
  const root = {
    getAttribute(key) { assert.equal(key, 'data-offfeed'); return marker ?? null; },
    setAttribute(key, value) { assert.equal(key, 'data-offfeed'); marker = value; },
    removeAttribute(key) { assert.equal(key, 'data-offfeed'); marker = undefined; }
  };
  const window = { addEventListener(type, cb) { listeners.set(type, cb); } };
  window.top = window;
  class MutationObserver {
    constructor(cb) { this.cb = cb; }
    observe(target, options) {
      if (options.attributeFilter?.includes('data-offfeed')) {
        assert.equal(target, root);
        assert.ok(!options.subtree);
        markerChanged = this.cb;
      } else {
        mutate = this.cb;
        refresh = () => this.cb([{ type: 'childList' }]);
      }
    }
  }
  const document = {
    documentElement: root,
    addEventListener(type, cb) { listeners.set(type, cb); },
    querySelector(sel) {
      if (sel.includes('tablist') && tabs.length) return { querySelectorAll: () => tabs };
      if (sel === '[data-testid="primaryColumn"]' && cells) return { querySelectorAll: () => cells };
      return null;
    },
    querySelectorAll(sel) {
      return sel.includes('channel-container') ? [{ querySelectorAll: () => tabs.filter(t => t.selected) }] : [];
    }
  };
  runInNewContext(source, {
    window, document, location, URL, sessionStorage, MutationObserver, setInterval() {},
    requestAnimationFrame: fn => fn(), GM_addStyle: text => { css = text; }
  });
  // Match the body element, not the "body" suffix in .topic-list-body.
  assert.doesNotMatch(css, /(?<![\w.-])body(?![\w-])|overflow\s*:\s*hidden|pointer-events\s*:\s*none/i);
  for (const line of css.split('\n')) {
    if (/visibility\s*:\s*hidden/i.test(line)) {
      assert.ok(line.startsWith('html[data-offfeed="douyin-home"] .jingxuan-scroll-element :is('));
    }
  }
  for (const name of ['keydown','keyup','keypress','wheel','touchmove','ended']) assert.ok(!listeners.has(name));
  return {
    mode: () => marker || 'native',
    dropMarker() { marker = undefined; markerChanged?.([{type:'attributes',attributeName:'data-offfeed'}]); },
    navigate(path, event = 'popstate') { location.href = new URL(path, location).href; listeners.get(event)(); },
    emit(event, payload) { listeners.get(event)?.(payload); },
    refresh, mutate, css, redirects
  };
}

const cases = {
  'linux.do': {
    'linuxdo-feed': ['/', '/?page=1', '/latest', '/latest?order=views', '/new', '/unseen', '/unseen/', '/unseen?page=2', '/hot/', '/top?period=monthly', '/top/weekly'],
    'linuxdo-topic': ['/t/topic/123', '/t/topic/123/8', '/t/123', '/t/example/123?u=example'],
    native: ['/search?q=latest', '/categories', '/c/develop/4', '/c/dev/4/l/latest', '/tag/ai',
      '/tags/c/dev/4/ai/l/top', '/bookmarks', '/my/bookmarks', '/u/example/bookmarks',
      '/u/example/notifications', '/my/messages', '/unread', '/c/tech/42/l/unseen', '/posted', '/read', '/u/example/activity', '/filter?q=tag%3Aai']
  },
  'www.zhihu.com': {
    'zhihu-home': ['/', '/?utm_source=example', '/recommend'],
    'zhihu-hot': ['/hot', '/hot?list=all', '/hot/weekly'],
    'zhihu-reading': ['/question/123', '/question/123/answer/456', '/answer/456'],
    'zhihu-follow': ['/follow', '/follow?type=all'],
    native: ['/search?q=example', '/people/example/answers', '/topic/42',
      '/collection/123', '/messages', '/notifications', '/settings/account', '/signin']
  },
  'zhihu.com': { 'zhihu-home': ['/'], 'zhihu-follow': ['/follow'] },
  'zhuanlan.zhihu.com': { 'zhihu-reading': ['/p/123', '/p/123?source=share'], native: ['/', '/example', '/write'] },
  'www.youtube.com': {
    'yt-home': ['/', '/?app=desktop', '/feed/home'],
    'yt-watch': ['/watch?v=abcdefghijk', '/watch?v=abcdefghijk&list=PL123', '/live/abcdefghijk'],
    'yt-shorts': ['/shorts', '/shorts/'],
    native: ['/results?search_query=music', '/feed/subscriptions', '/feed/history', '/feed/playlists',
      '/feed/you', '/playlist?list=WL', '/playlist?list=PL123', '/@creator', '/@creator/videos',
      '/@creator/shorts', '/channel/UC123/shorts', '/embed/abcdefghijk', '/shorts/invalid']
  },
  'youtube.com': { 'yt-home': ['/'], native: ['/feed/subscriptions'] },
  'x.com': {
    'x-home': ['/', '/home', '/home#offfeed-follow'],
    'x-explore': ['/explore', '/explore/tabs/trending'],
    native: ['/search', '/search?q=cats', '/sample', '/sample/media', '/i/bookmarks', '/messages'],
    'x-post': ['/sample/status/42']
  },
  'www.bilibili.com': {
    'bili-home': ['/', '/?spm_id_from=abc', '/index.html'],
    'bili-hot': ['/v/popular/all', '/ranking'],
    native: ['/v/douga', '/v/channel/2', '/v/topic/detail/?topic_id=42', '/list', '/account/history'],
    'bili-video': ['/video/BV1example', '/bangumi/play/ep42', '/list/42', '/list/42/?bvid=BV1example&oid=123',
      '/list/watchlater', '/list/watchlater?oid=123&bvid=BV1example']
  },
  'search.bilibili.com': { native: ['/', '/all?keyword=cat', '/video?keyword=cat&page=3'] },
  'space.bilibili.com': { native: ['/42', '/42/upload/video'] },
  't.bilibili.com': { native: ['/', '/42'] },
  'www.xiaohongshu.com': {
    'red-home': ['/', '/explore', '/explore?channel_id=homefeed_recommend', '/red_video'],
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
      assert.equal(api.redirects.length, 0);
    });
  }
}

test('YouTube desktop matches only, no Music or Studio wildcard', () => {
  const matches = [...source.matchAll(/^\/\/ @match\s+(\S*youtube\.com\S*)/gm)].map(m => m[1]);
  assert.deepEqual(matches.sort(), ['https://www.youtube.com/*','https://youtube.com/*']);
});

test('Bilibili and Douyin match only main hosts without idle subdomains', () => {
  const bili = [...source.matchAll(/^\/\/ @match\s+(\S*bilibili\.com\S*)/gm)].map(m => m[1]);
  const douyin = [...source.matchAll(/^\/\/ @match\s+(\S*douyin\.com\S*)/gm)].map(m => m[1]);
  assert.deepEqual(bili.sort(), ['https://bilibili.com/*', 'https://www.bilibili.com/*']);
  assert.deepEqual(douyin.sort(), ['https://douyin.com/*', 'https://www.douyin.com/*']);
});

test('userscript header declares MIT license and play handler works without global HTMLMediaElement', () => {
  assert.match(source, /^\/\/ @license\s+MIT$/m);
  const api = load('www.youtube.com', '/');
  assert.doesNotThrow(() => {
    api.emit('play', { target: { tagName: 'DIV' } });
    api.emit('play', { target: { tagName: 'VIDEO', paused: true, isConnected: true } });
  });
});

test('a single Short opens in the regular player and keeps timestamp and comment', () => {
  const api = load('www.youtube.com', '/shorts/a-b_cdef123/?t=23&lc=example&v=wrong#note');
  assert.equal(api.redirects.length, 1);
  const [dest] = api.redirects;
  assert.equal(dest.href, 'https://www.youtube.com/watch?t=23&lc=example&v=a-b_cdef123#note');
  api.navigate(dest.href, 'yt-navigate-finish');
  assert.equal(api.mode(), 'yt-watch');
  assert.equal(api.redirects.length, 1);
});

test('Shorts stays playable without redirects if the loop guard cannot be saved or read', () => {
  const denied = () => { throw Error('Storage blocked'); };
  for (const storage of [
    { has: denied, set: denied },
    { has: () => false, set: denied },
    { has: () => false, set() {} },
    { has: denied, set() {} }
  ]) {
    const api = load('www.youtube.com', '/shorts/abcdefghijk', [], null, storage);
    assert.equal(api.redirects.length, 0);
    assert.equal(api.mode(), 'native');
    api.navigate('/shorts/nextRandom1');
    assert.equal(api.mode(), 'yt-shorts');
    api.navigate('/shorts/abcdefghijk');
    assert.equal(api.mode(), 'native');
    assert.equal(api.redirects.length, 0);
  }
});

test('YouTube SPA transitions and repeated events issue only one redirect', () => {
  const api = load('www.youtube.com', '/');
  api.navigate('/feed/subscriptions', 'yt-navigate-finish');
  assert.equal(api.mode(), 'native');
  api.navigate('/shorts/abcdefghijk', 'yt-page-data-updated');
  api.navigate('/shorts/abcdefghijk', 'yt-navigate-finish');
  assert.equal(api.redirects.length, 1);
  assert.equal(api.redirects[0].href, 'https://www.youtube.com/watch?v=abcdefghijk');
  api.navigate('/@creator/shorts', 'yt-navigate-finish');
  assert.equal(api.mode(), 'native');
  api.navigate('/');
  assert.equal(api.mode(), 'yt-home');
});

test('YouTube /shorts feed redirect stays hidden instead of opening a random Short', () => {
  const api = load('www.youtube.com', '/');
  api.navigate('/shorts', 'yt-navigate-finish');
  assert.equal(api.mode(), 'yt-shorts');
  api.navigate('/shorts/random12345', 'yt-page-data-updated');
  assert.equal(api.mode(), 'yt-shorts');
  assert.equal(api.redirects.length, 0);
  // Leaving the Shorts feed restores single-Short conversion.
  api.navigate('/@creator/shorts', 'yt-navigate-finish');
  assert.equal(api.mode(), 'native');
  api.navigate('/shorts/specific123', 'yt-navigate-finish');
  assert.equal(api.redirects.length, 1);
  assert.equal(api.redirects[0].href, 'https://www.youtube.com/watch?v=specific123');
});

test('YouTube sidebar Shorts click keeps direct /shorts/<id> hidden, specific card still converts', () => {
  const api = load('www.youtube.com', '/');
  // Sidebar entry with prefetched /shorts/<id> href and title on renderer container.
  const sidebarEntry = {
    matches: sel => sel.includes('ytd-guide-entry-renderer'),
    getAttribute: name => name === 'title' ? 'Shorts' : null,
    querySelector: sel => sel === 'a' ? {
      getAttribute: name => name === 'href' ? '/shorts/prefetched1' : null,
      textContent: 'Shorts'
    } : null,
    textContent: 'Shorts'
  };
  api.emit('pointerdown', {
    composedPath: () => [sidebarEntry],
    target: { closest: sel => sel.includes('ytd-guide-entry-renderer') ? sidebarEntry : null }
  });
  api.navigate('/shorts/prefetched1', 'yt-navigate-finish');
  assert.equal(api.mode(), 'yt-shorts');
  assert.equal(api.redirects.length, 0);

  // Clicking a specific Short card (including Shadow DOM / absolute href) clears the sidebar guard.
  api.navigate('/results?search_query=music', 'yt-navigate-finish');
  api.emit('click', {
    composedPath: () => [sidebarEntry],
    target: { closest: sel => sel.includes('ytd-guide-entry-renderer') ? sidebarEntry : null }
  });
  const cardLink = {
    matches: sel => sel === 'a[href]',
    getAttribute: name => name === 'href' ? 'https://www.youtube.com/shorts/picked12345' : null
  };
  api.emit('click', {
    composedPath: () => [cardLink],
    target: { closest: () => null }
  });
  api.navigate('/shorts/picked12345', 'yt-navigate-finish');
  assert.equal(api.redirects.length, 1);
  assert.equal(api.redirects[0].href, 'https://www.youtube.com/watch?v=picked12345');
});

test('Douyin detail hides aweme-relate without hiding author user-info card', () => {
  const api = load('www.douyin.com', '/video/42');
  const detailRule = api.css.split('\n').find(line => line.startsWith('html[data-offfeed="douyin-detail"]'));
  assert.ok(detailRule);
  assert.match(detailRule, /\[data-e2e="aweme-relate"\]/);
  assert.match(detailRule, /\[data-e2e="related-video"\]:not\(:has\(\[data-e2e="user-info"\]\)\)/);
});

test('Xiaohongshu red-home CSS covers RED video feed container', () => {
  const api = load('www.xiaohongshu.com', '/red_video');
  const redRule = api.css.split('\n').find(line => line.startsWith('html[data-offfeed="red-home"]'));
  assert.ok(redRule);
  assert.match(redRule, /\.xhs-red-feeds-page \.feeds-container/);
});

test('host hydration cannot remove the marker even without navigation or child mutations', () => {
  for (const [host, path, mode] of [
    ['x.com', '/home', 'x-home'], ['www.bilibili.com', '/list/watchlater', 'bili-video'],
    ['www.youtube.com', '/', 'yt-home'], ['www.douyin.com', '/', 'douyin-home']
  ]) {
    const api = load(host, path);
    api.dropMarker();
    assert.equal(api.mode(), mode);
    api.navigate('/search');
    api.dropMarker();
    assert.equal(api.mode(), 'native');
  }
});

test('YouTube yt-shorts CSS hides ytd-shorts even when it contains ytd-comments', () => {
  const api = load('www.youtube.com', '/shorts');
  const shortsRule = api.css.split('\n').find(line => line.startsWith('html[data-offfeed="yt-shorts"]'));
  assert.ok(shortsRule);
  assert.doesNotMatch(shortsRule, /ytd-comments/);
});

test('YouTube 303 bounce from /watch back to /shorts stops looping, plays that Short, and hides swipes to another Short', () => {
  const storage = new Map();
  // First visit redirects to /watch and records the attempted ID in sessionStorage.
  const first = load('www.youtube.com', '/shorts/WCcVdI-3H1E', [], null, storage);
  assert.equal(first.redirects.length, 1);
  assert.equal(first.redirects[0].href, 'https://www.youtube.com/watch?v=WCcVdI-3H1E');

  // YouTube responds 303 See Other back to /shorts/WCcVdI-3H1E (fresh document with same sessionStorage).
  const bounced = load('www.youtube.com', '/shorts/WCcVdI-3H1E', [], null, storage);
  assert.equal(bounced.redirects.length, 0);
  assert.equal(bounced.mode(), 'native');

  // Swiping to a different Short enters the hidden Shorts feed instead of looping or playing.
  bounced.navigate('/shorts/nextRandom1', 'yt-navigate-finish');
  assert.equal(bounced.redirects.length, 0);
  assert.equal(bounced.mode(), 'yt-shorts');

  // Swiping immediately back up to the original 303-bounced Short restores playback.
  bounced.navigate('/shorts/WCcVdI-3H1E', 'yt-navigate-finish');
  assert.equal(bounced.redirects.length, 0);
  assert.equal(bounced.mode(), 'native');

  // Clicking sidebar Shorts clears bouncedShort so even the original ID stays hidden in sidebar feed.
  const sidebarEntry = {
    matches: sel => sel.includes('ytd-guide-entry-renderer'),
    getAttribute: name => name === 'title' ? 'Shorts' : null,
    querySelector: () => null,
    textContent: 'Shorts'
  };
  bounced.emit('pointerdown', {
    composedPath: () => [sidebarEntry],
    target: { closest: sel => sel.includes('ytd-guide-entry-renderer') ? sidebarEntry : null }
  });
  bounced.navigate('/shorts/nextRandom2', 'yt-navigate-finish');
  assert.equal(bounced.mode(), 'yt-shorts');
  bounced.navigate('/shorts/WCcVdI-3H1E', 'yt-navigate-finish');
  assert.equal(bounced.mode(), 'yt-shorts');
});

test('X thread virtual scroll tracks Discover more position across unmounts and reflows', () => {
  const makeCell = (y, headingText = null) => {
    const attrs = new Set();
    return {
      isConnected: true,
      style: { transform: y === null ? '' : `translateY(${y}px)` },
      querySelectorAll: () => [],
      querySelector: sel => headingText && sel.includes('heading') ? {
        textContent: headingText,
        getAttribute: () => null,
        closest: () => null
      } : null,
      setAttribute: key => attrs.add(key),
      removeAttribute: key => attrs.delete(key),
      hasRelated: () => attrs.has('data-offfeed-related')
    };
  };
  const replyTop = makeCell(400);
  const heading = makeCell(1200, 'Discover more');
  const related1 = makeCell(1600);
  // Out-of-order reply mounted later in DOM but visually above Discover more.
  const outOfOrderReply = makeCell(800);
  const cells = [replyTop, heading, related1, outOfOrderReply];
  const api = load('x.com', '/sample/status/42', [], cells);
  assert.equal(api.mode(), 'x-post');
  assert.equal(replyTop.hasRelated(), false);
  assert.equal(outOfOrderReply.hasRelated(), false);
  assert.equal(heading.hasRelated(), true);
  assert.equal(related1.hasRelated(), true);

  // Heading scrolls out of view and is unmounted; newly loaded related card stays hidden.
  heading.isConnected = false;
  const related2 = makeCell(2000);
  cells.splice(0, cells.length, related1, related2);
  api.refresh();
  assert.equal(heading.hasRelated(), false);
  assert.equal(related1.hasRelated(), true);
  assert.equal(related2.hasRelated(), true);

  // Heading remounts lower after an expanded reply via style transform update; cells above new cutY un-hide.
  const shiftedHeading = makeCell(1800, 'もっと見つける');
  shiftedHeading.matches = sel => sel === '[data-testid="cellInnerDiv"]';
  cells.splice(0, cells.length, related1, shiftedHeading, related2);
  api.mutate([{ type: 'attributes', attributeName: 'style', target: shiftedHeading }]);
  assert.equal(related1.hasRelated(), false);
  assert.equal(shiftedHeading.hasRelated(), true);
  assert.equal(related2.hasRelated(), true);

  // Scrolling back up unmounts heading and related cards; expanded replies below old cutY stay visible.
  const expandedReply = makeCell(1900);
  cells.splice(0, cells.length, replyTop, outOfOrderReply, expandedReply);
  api.refresh();
  assert.equal(expandedReply.hasRelated(), false);

  // Navigating to another post without Discover more resets cutY and clears previous markers.
  cells.splice(0, cells.length, related1, related2);
  api.navigate('/sample/status/99');
  assert.equal(related1.hasRelated(), false);
  assert.equal(related2.hasRelated(), false);
});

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
