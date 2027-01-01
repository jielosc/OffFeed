// node tests/communities.mjs > communities.html
// Run the shipped script with a local address fixture and native browser CSS.
import { readFileSync } from 'node:fs';
const source = readFileSync(new URL('../OffFeed.user.js', import.meta.url), 'utf8');
console.log(`<!doctype html><meta charset="utf-8"><title>OffFeed · Linux.do, Zhihu, Bilibili &amp; Douyin</title>
<pre id="result">Running…</pre>
<header class="AppHeader"><nav>Navigation</nav><form class="SearchBar"><input value="keep"></form></header>
<div id="main-outlet">
  <div class="search-menu"><span id="suggestion" class="topic-list-item">Search suggestion</span></div>
  <nav id="navigation-bar"><button id="create-topic">Create</button></nav>
  <div id="list-area"><div class="contents">
    <div class="show-more has-topics" id="more">New topics</div>
    <table class="topic-list"><tbody class="topic-list-body">
      <tr class="topic-list-item" id="row"><td>Topic</td></tr>
    </tbody></table>
    <div id="sentinel" class="load-more-sentinel">Load</div>
  </div></div>
  <article class="topic-post" id="reply">Post and replies</article>
  <div id="topic-footer-buttons"><button id="bookmark">Bookmark</button></div>
  <div class="more-topics__container">
    <div id="suggested-topics" class="more-topics__list">Suggestions</div>
    <div id="related-topics">Related</div>
  </div>
</div>
<div class="Topstory-container">
<div id="annual">Annual report</div>
<div id="TopstoryContent"><div class="ListShortcut">
  <div id="promo"><div><a id="live" href="https://www.zhihu.com/theater/123">Live</a></div></div>
  <div class="Topstory-recommend"><div class="Card TopstoryItem TopstoryItem-isRecommend" id="card">Feed</div></div>
  <div class="Topstory-hot HotList"><div class="HotList-list"><section class="HotItem" id="hot">Hot</section></div></div>
  <div class="Topstory-follow"><div id="follow" class="TopstoryItem TopstoryItem-isFollow"><a href="/theater/123">Following</a></div></div>
</div></div>
<aside>
  <div class="CreatorEntrance" id="creator">Creator center</div>
  <div class="HotSearchCard" id="trends"><div class="HotSearchCard-title">大家都在搜</div><div role="button" id="shuffle">换一换</div></div>
</aside>
</div>
<article id="answer">Answer</article><div id="comments">Comments</div>
<aside class="Question-sideColumn"><div aria-label="相关问题" id="related">Another question</div></aside>
<div class="Recommendations-Main" id="suggested">More reading</div>
<div class="right-container">
  <div class="video-pod" id="episodes">Episodes</div>
  <div class="recommend-list-v1">
    <div class="rec-list" id="ordinary-recs">Suggestions</div>
    <div class="rec-footer" id="expand-recs">Expand</div>
  </div>
  <div class="rec-footer" id="other-footer">Unrelated footer</div>
</div>
<div class="playlist-container--right">
  <div class="up-panel-container" id="uploader">Uploader</div>
  <div class="danmaku-box" id="danmukuBox">Danmaku</div>
  <div class="action-list-container" id="playlist">Playlist</div>
  <div class="recommend-list-container" id="bili-recs">
    <div class="recommend-video-card video-card" id="bili-card">Recommendation</div>
  </div>
</div>
<div class="discover-tab-container">
  <div id="douyin-header"><input id="search"></div>
  <div id="grid-scroll" style="height:100px;overflow:auto">
    <div class="jingxuanFeedList"><div class="jingxuan-scroll-element">
      <div class="bigCardWaterfallContainer">
        <div class="discover-video-card-item" id="grid-card" style="height:400px">
          <div class="waterfall-videoCardContainer"><video id="preview"></video></div>
        </div>
      </div>
    </div></div>
  </div>
  <div id="outside" style="overflow:auto">Outside the feed</div>
  <video id="opened"></video>
</div>
<script>
const get = id => document.getElementById(id);
function mount(host) {
  const fixture = new URL('https://' + host + '/');
  ((location) => {
${source}
  })(fixture);
  return path => {
    fixture.href = new URL(path, fixture).href;
    window.dispatchEvent(new Event('popstate'));
    for (const node of document.querySelectorAll('header,nav,input,button,#answer,#comments,#reply,#follow,#suggestion')) {
      if (!node.getBoundingClientRect().height) throw Error('Hidden control or post: ' + node.tagName + '#' + node.id);
    }
  };
}
function check(ids, visible) {
  for (const id of ids) {
    if (Boolean(get(id).getBoundingClientRect().height) !== visible) throw Error('Unexpected visibility: ' + id);
  }
}
try {
  const forum = mount('linux.do');
  const late = get('row').cloneNode(true);
  late.id = 'later';
  get('row').after(late);
  const rows = ['row','later','sentinel','more'];
  for (const path of ['/','/latest','/new','/unseen','/unseen?page=2','/hot','/top?period=monthly']) {
    forum(path);
    check(rows, false);
  }
  for (const path of ['/search?q=example','/c/tech/42/l/latest','/c/tech/42/l/unseen','/read','/posted','/bookmarks','/my/notifications']) {
    forum(path);
    check(rows, true);
  }
  forum('/t/topic/123/3');
  check(['suggested-topics','related-topics'], false);
  forum('/latest');
  check(rows, false);
  forum('/bookmarks');
  check(rows, true);
  forum('/unseen');
  const inserted = late.cloneNode(true);
  inserted.id = 'unseen-row';
  late.after(inserted);
  check(['unseen-row','more','sentinel'], false);
  forum('/read');
  check(['unseen-row'], true);

  const zh = mount('www.zhihu.com');
  zh('/');
  check(['card','promo','trends','shuffle'], false);
  check(['creator','annual','follow'], true);
  const next = get('card').cloneNode(true);
  next.id = 'next';
  get('card').after(next);
  check(['next'], false);
  zh('/hot');
  check(['hot','promo','trends','shuffle'], false);
  get('live').href = '/appview/community_construction';
  const reloaded = get('trends').cloneNode(true);
  get('trends').replaceWith(reloaded);
  check(['promo','trends','shuffle'], false);
  check(['creator','annual','follow'], true);
  // Zhihu rotating ticker linking to a Zhuanlan article should also hide on hot/home.
  get('live').href = 'https://zhuanlan.zhihu.com/p/123';
  get('promo').firstElementChild.style.transform = 'rotateX(0deg)';
  check(['promo'], false);
  check(['creator','annual','follow'], true);
  zh('/follow');
  check(['trends','shuffle'], false);
  check(['creator','annual','follow'], true);
  for (const path of ['/follow','/search?q=example','/people/reader/answers']) {
    zh(path);
    check(['card','next','hot'], true);
  }
  zh('/question/123/answer/456');
  check(['related','suggested'], false);
  zh('/follow');
  zh('/search');
  const column = mount('zhuanlan.zhihu.com');
  column('/p/123');
  check(['suggested'], false);
  column('/author');
  check(['suggested'], true);
  const bili = mount('www.bilibili.com');
  bili('/video/BV1example');
  check(['ordinary-recs','expand-recs'], false);
  check(['episodes','other-footer'], true);
  for (const path of ['/list/42?bvid=BV1example&oid=123', '/list/watchlater?oid=123&bvid=BV1example']) {
    bili(path);
    check(['bili-recs'], false);
    get('bili-recs').replaceWith(get('bili-recs').cloneNode(true));
    check(['bili-recs'], false);
    check(['uploader','danmukuBox','playlist'], true);
    bili('/account/history');
    check(['bili-recs','playlist'], true);
  }
  bili('/list/watchlater');
  get('bili-recs').insertAdjacentHTML('beforeend', '<div role="dialog" hidden></div>');
  check(['bili-card'], false);
  bili('/account/history');
  const douyin = mount('www.douyin.com');
  douyin('/jingxuan');
  const grid = get('grid-scroll');
  if (grid.scrollHeight <= grid.clientHeight || getComputedStyle(grid).overflow !== 'clip') {
    throw Error('Douyin must retain card height without allowing empty scrolling');
  }
  if (getComputedStyle(get('grid-card')).visibility !== 'hidden' || getComputedStyle(get('outside')).overflow !== 'auto') {
    throw Error('Douyin grid scoping');
  }
  const paused = [];
  for (const id of ['preview','opened']) {
    const media = get(id);
    Object.defineProperty(media, 'paused', {value:false});
    media.pause = () => paused.push(id);
    media.dispatchEvent(new Event('timeupdate'));
  }
  if (paused.join() !== 'preview') throw Error('Douyin hidden preview playback');
  douyin('/follow');
  if (getComputedStyle(get('grid-card')).visibility !== 'visible' || getComputedStyle(grid).overflow !== 'auto') {
    throw Error('Douyin following must restore grid and scrolling');
  }
  get('result').textContent = 'PASS: Linux.do, Zhihu, Bilibili playlists and Douyin grid';
} catch (error) { get('result').textContent = 'FAIL: ' + error.message; }
</script>`);
