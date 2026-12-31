// node tests/x-home.mjs > x-home.html
// Open the generated file in a browser. All inputs are local fixtures.
import { readFileSync } from 'node:fs';
const source = readFileSync(new URL('../OffFeed.user.js', import.meta.url), 'utf8');
console.log(`<!doctype html><meta charset="utf-8"><title>OffFeed · X regression</title>
<pre id="result">Running…</pre>
<main><div data-testid="primaryColumn">
  <nav><div id="tabs" role="tablist">
    <button role="tab" aria-selected="true">For you</button>
    <button role="tab" aria-selected="false">Following</button>
    <button role="tab" aria-selected="false">Pinned list</button>
  </div></nav>
  <div id="notices">
    <div role="status" id="unrelated"><button aria-label="Retry">Retry</button></div>
  </div>
  <div data-testid="tweetTextarea_0" contenteditable="true">Composer</div>
  <section role="region"><h1>Timeline</h1>
    <div aria-label="Timeline" style="min-height:1600px" id="stream">
      <div data-testid="cellInnerDiv"><article data-testid="tweet">Plain post</article></div>
      <div data-testid="cellInnerDiv"><article data-testid="tweet">
        Embedded controls
        <nav role="navigation"><div role="tablist" data-testid="ScrollSnap-List">
          <button role="tab">Item 1</button>
          <button role="tab" aria-selected="true">Item 2</button>
        </div></nav>
      </article></div>
    </div>
  </section>
</div></main>
<aside><input type="search" placeholder="Search"></aside>
<script>
const locationFixture = new URL('https://x.com/home');
((location) => {
${source}
})(locationFixture);
</script>
<script>
const $ = selector => document.querySelector(selector);
const stream = $('#stream');
const report = $('#result');
const assert = (ok, message) => { if (!ok) throw new Error(message); };
const visible = node => node.getBoundingClientRect().height > 0;
const redraw = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
async function selectTab(index) {
  [...$('#tabs').children].forEach((el,i) => el.setAttribute('aria-selected', String(i === index)));
  await redraw();
}
function check(hidden) {
  for (const post of stream.querySelectorAll('article')) {
    assert(visible(post) !== hidden, 'wrong post visibility: ' + post.textContent.trim().slice(0,20));
  }
  assert(visible(stream) !== hidden, 'empty scrolling timeline');
  for (const notice of document.querySelectorAll('.newPosts')) {
    assert(visible(notice) !== hidden, 'new posts notification: ' + notice.firstChild.ariaLabel);
  }
  for (const control of document.querySelectorAll('#tabs, input, [contenteditable], #unrelated, #unrelated button')) {
    assert(visible(control), 'hidden native control');
  }
}
async function run() {
  check(true);
  // Notifications arrive after the timeline mounts, outside the post list.
  for (const label of ['New posts are available. Push the period key to go to the them.',
                       '有新帖子可用', '有新的貼文', 'New Tweets are available.']) {
    const notice = document.createElement('div');
    notice.setAttribute('role', 'status');
    notice.className = 'newPosts';
    const button = document.createElement('button');
    button.setAttribute('aria-label', label);
    button.textContent = 'posted';
    notice.append(button);
    $('#notices').append(notice);
  }
  stream.append(stream.lastElementChild.cloneNode(true));
  await redraw();
  check(true);
  await selectTab(1);
  check(false);
  await selectTab(2);
  check(false);
  await selectTab(0);
  check(true);
  // During a re-render a card's tab bar may be the only one on screen.
  const bar = $('#tabs');
  bar.remove();
  await redraw();
  check(true);
  locationFixture.pathname = '/search';
  window.dispatchEvent(new Event('popstate'));
  check(false);
  report.textContent = 'PASS: X alerts, tabs, live cards, scroll height, controls, Following, lists, search';
}
run().catch(err => { report.textContent = 'FAIL: ' + err.message; });
</script>`);
