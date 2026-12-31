// node tests/youtube.mjs > youtube.html
// Open the generated offline page in a desktop browser.
import { readFileSync } from 'node:fs';
const source = readFileSync(new URL('../OffFeed.user.js', import.meta.url), 'utf8');
console.log(`<!doctype html><meta charset="utf-8"><title>OffFeed · YouTube</title>
<style>body{font:16px system-ui} [id]{display:block}</style>
<pre id="result">Running…</pre>
<ytd-masthead id="masthead"><yt-searchbox><textarea id="search">query</textarea></yt-searchbox></ytd-masthead>
<ytd-guide-renderer id="guide"><a href="/feed/subscriptions">Subscriptions</a></ytd-guide-renderer>
<ytd-browse page-subtype="home"><ytd-rich-grid-renderer>
  <div id="header"><ytd-feed-filter-chip-bar-renderer id="chips">Topics</ytd-feed-filter-chip-bar-renderer></div>
  <div id="contents">
    <ytd-rich-item-renderer id="card"><nav>Video controls</nav><video id="preview"></video></ytd-rich-item-renderer>
    <ytd-rich-section-renderer id="shelf"><ytd-rich-shelf-renderer>Shorts</ytd-rich-shelf-renderer></ytd-rich-section-renderer>
  </div>
</ytd-rich-grid-renderer></ytd-browse>
<ytd-watch-flexy>
  <div id="movie_player"><video id="player"></video><button class="ytp-videowall-still" id="wall">Suggested</button></div>
  <ytd-comments id="comments">Comments</ytd-comments>
  <div id="secondary">
    <ytd-playlist-panel-renderer id="playlist">Playlist</ytd-playlist-panel-renderer>
    <ytd-live-chat-frame id="chat">Live chat</ytd-live-chat-frame>
    <div id="related"><ytd-watch-next-secondary-results-renderer id="recommendations">Up next</ytd-watch-next-secondary-results-renderer></div>
  </div>
</ytd-watch-flexy>
<ytd-shorts id="shorts"><ytd-comments>Shorts comments</ytd-comments>Shorts feed</ytd-shorts>
<script>
const fixture = new URL('https://www.youtube.com/');
const replaced = [];
fixture.replace = url => replaced.push(new URL(url));
((location) => {
${source}
})(fixture);
</script>
<script>
const get = id => document.getElementById(id);
const report = get('result');
const assert = (ok, message) => { if (!ok) throw new Error(message); };
const visible = (id, expected) => assert(!!get(id).getBoundingClientRect().height === expected, 'visibility of ' + id);
function checkControls() {
  for (const id of ['search','masthead','guide','chips','player','comments','playlist','chat']) visible(id,true);
  assert(get('search').value === 'query', 'search lost');
}
function go(path) {
  fixture.href = new URL(path, fixture).href;
  document.dispatchEvent(new Event('yt-navigate-finish'));
  checkControls();
}
function expectPause(id, expected) {
  const video = get(id);
  let paused = false;
  Object.defineProperty(video, 'paused', {value:false, configurable:true});
  video.pause = () => { paused = true; };
  video.dispatchEvent(new Event('play'));
  assert(paused === expected, 'playback of ' + id);
}
try {
  checkControls();
  for (const id of ['card','shelf','contents']) visible(id,false);
  expectPause('preview',true);
  expectPause('player',false);
  const later = document.createElement('ytd-rich-item-renderer');
  later.id = 'late';
  later.textContent = 'More';
  get('contents').append(later);
  visible('late',false);
  for (const path of ['/feed/subscriptions','/results?search_query=query','/@creator/videos','/@creator/shorts','/feed/history']) {
    go(path);
    for (const id of ['card','shelf','late']) visible(id,true);
    expectPause('preview',false);
  }
  go('/watch?v=abcdefghijk&list=PL123');
  for (const id of ['related','recommendations','wall']) visible(id,false);
  expectPause('player',false);
  go('/shorts');
  visible('shorts',false);
  go('/shorts/random12345');
  visible('shorts',false);
  assert(replaced.length === 0, 'sidebar shorts feed should not redirect');
  go('/@creator/shorts');
  go('/shorts/picked12345');
  assert(replaced.length === 1 && replaced[0].href === 'https://www.youtube.com/watch?v=picked12345', 'single short should redirect');
  go('/');
  visible('card',false);
  report.textContent = 'PASS: homepage, media, subscription, channel, search, playlist, chat, Shorts, back';
} catch (error) { report.textContent = 'FAIL: ' + error.message; }
</script>`);
