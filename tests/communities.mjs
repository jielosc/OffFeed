// node tests/communities.mjs > communities.html
// Run the shipped script with a local address fixture and native browser CSS.
import { readFileSync } from 'node:fs';
const source = readFileSync(new URL('../OffFeed.user.js', import.meta.url), 'utf8');
console.log(`<!doctype html><meta charset="utf-8"><title>OffFeed · Linux.do &amp; Zhihu</title>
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
<div id="TopstoryContent">
  <div class="Topstory-recommend"><div class="Card TopstoryItem TopstoryItem-isRecommend" id="card">Feed</div></div>
  <div class="Topstory-hot HotList"><div class="HotList-list"><section class="HotItem" id="hot">Hot</section></div></div>
  <div class="Topstory-follow"><div id="follow" class="TopstoryItem TopstoryItem-isFollow">Following</div></div>
</div>
<article id="answer">Answer</article><div id="comments">Comments</div>
<aside class="Question-sideColumn"><div aria-label="相关问题" id="related">Another question</div></aside>
<div class="Recommendations-Main" id="suggested">More reading</div>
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
  for (const path of ['/','/latest','/new','/hot','/top?period=monthly']) {
    forum(path);
    check(rows, false);
  }
  for (const path of ['/search?q=example','/c/tech/42/l/latest','/unseen','/read','/posted','/bookmarks','/my/notifications']) {
    forum(path);
    check(rows, true);
  }
  forum('/t/topic/123/3');
  check(['suggested-topics','related-topics'], false);
  forum('/latest');
  check(rows, false);
  forum('/bookmarks');
  check(rows, true);

  const zh = mount('www.zhihu.com');
  zh('/');
  check(['card'], false);
  const next = get('card').cloneNode(true);
  next.id = 'next';
  get('card').after(next);
  check(['next'], false);
  zh('/hot');
  check(['hot'], false);
  for (const path of ['/follow','/search?q=example','/people/reader/answers']) {
    zh(path);
    check(['card','next','hot'], true);
  }
  zh('/question/123/answer/456');
  check(['related','suggested'], false);
  zh('/follow');
  const column = mount('zhuanlan.zhihu.com');
  column('/p/123');
  check(['suggested'], false);
  column('/author');
  check(['suggested'], true);
  get('result').textContent = 'PASS: Linux.do + Zhihu, routing, lazy loading, search, posts, bookmarks, follow';
} catch (error) { get('result').textContent = 'FAIL: ' + error.message; }
</script>`);
