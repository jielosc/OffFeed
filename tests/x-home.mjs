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
  // Virtualized thread page: Discover more heading unmounts while scrolling down.
  stream.innerHTML = '';
  const cell = (y, html) => {
    const el = document.createElement('div');
    el.setAttribute('data-testid', 'cellInnerDiv');
    el.style.transform = 'translateY(' + y + 'px)';
    el.innerHTML = html;
    stream.append(el);
    return el;
  };
  const reply = cell(400, '<article data-testid="tweet">Reply</article>');
  const heading = cell(1200, '<h2>Discover more</h2>');
  const rec1 = cell(1600, '<article data-testid="tweet">Suggested 1</article>');
  let pauses = 0;
  for (const item of [reply, rec1]) {
    const media = document.createElement('video');
    Object.defineProperty(media, 'paused', { value:false });
    media.pause = () => { assert(item === rec1, 'normal reply paused'); pauses++; };
    item.append(media);
  }
  const outOfOrder = cell(800, '<article data-testid="tweet">Earlier reply</article>');
  locationFixture.pathname = '/sample/status/42';
  window.dispatchEvent(new Event('popstate'));
  assert(visible(reply) && visible(outOfOrder), 'replies above Discover more should stay visible');
  assert(!visible(heading) && !visible(rec1), 'Discover more and related cards should hide');
  assert(pauses === 1, 'playing recommendation must pause as soon as it is hidden');
  heading.remove();
  const rec2 = cell(2000, '<article data-testid="tweet">Suggested 2</article>');
  await redraw();
  assert(!visible(rec2), 'late related card after unmounted heading should hide');
  // Scrolling back up unmounts related cards; expanding replies past old cutY keeps them visible.
  rec1.remove();
  rec2.remove();
  const expanded = cell(1400, '<article data-testid="tweet">Expanded reply</article>');
  await redraw();
  assert(visible(expanded), 'expanded reply after scrolling above Discover more should stay visible');
  rec1.textContent = 'Recycled reply';
  rec1.style.transform = 'translateY(300px)';
  stream.append(rec1);
  await redraw();
  assert(visible(rec1) && !rec1.hasAttribute('data-offfeed-related'), 'recycled reply stayed hidden');
  // Re-mounting heading and shifting its transform via style attribute updates cutY.
  const heading2 = cell(1600, '<h2>もっと見つける</h2>');
  const rec3 = cell(1900, '<article data-testid="tweet">Suggested 3</article>');
  await redraw();
  assert(!visible(heading2) && !visible(rec3) && visible(expanded), 'Japanese heading should hide cards below it');
  heading2.style.transform = 'translateY(2100px)';
  await redraw();
  assert(visible(rec3), 'transform style mutation should unhide cells above shifted heading');
  report.textContent = 'PASS: X alerts, tabs, live cards, scroll height, controls, Following, lists, search, thread';
}
run().catch(err => { report.textContent = 'FAIL: ' + err.message; });
</script>`);
