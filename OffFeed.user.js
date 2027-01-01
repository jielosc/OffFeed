// ==UserScript==
// @name         OffFeed · 隐藏推荐流
// @namespace    https://github.com/jielosc/OffFeed
// @version      1.3.5
// @license      MIT
// @author       jielosc
// @homepageURL  https://github.com/jielosc/OffFeed
// @supportURL   https://github.com/jielosc/OffFeed/issues
// @downloadURL  https://raw.githubusercontent.com/jielosc/OffFeed/main/OffFeed.user.js
// @updateURL    https://raw.githubusercontent.com/jielosc/OffFeed/main/OffFeed.user.js
// @icon         data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="%23111827"/><rect x="14" y="20" width="36" height="24" rx="12" fill="%23374151"/><circle cx="26" cy="32" r="8" fill="%23F9FAFB"/></svg>
// @description  隐藏 Linux.do、知乎、YouTube、X、B 站、小红书和抖音的推荐流。保留原生首页、导航、搜索框和关注列表。
// @match        https://linux.do/*
// @match        https://www.zhihu.com/*
// @match        https://zhihu.com/*
// @match        https://zhuanlan.zhihu.com/*
// @match        https://www.youtube.com/*
// @match        https://youtube.com/*
// @match        https://x.com/*
// @match        https://www.x.com/*
// @match        https://twitter.com/*
// @match        https://www.twitter.com/*
// @match        https://bilibili.com/*
// @match        https://www.bilibili.com/*
// @match        https://www.xiaohongshu.com/*
// @match        https://xiaohongshu.com/*
// @match        https://www.douyin.com/*
// @match        https://douyin.com/*
// @run-at       document-start
// @noframes
// @grant        GM_addStyle
// ==/UserScript==

(() => {
  'use strict';
  if (window !== window.top) return;

  const host = location.hostname;
  const site = {
    'linux.do': 'linuxdo', 'zhihu.com': 'zhihu', 'bilibili.com': 'bili',
    'douyin.com': 'douyin', 'xiaohongshu.com': 'red', 'youtube.com': 'yt',
    'x.com': 'x', 'twitter.com': 'x'
  }[host.split('.').slice(-2).join('.')];
  if (!site) return;

  // Only identified recommendation surfaces opt in. The site's own header,
  // navigation, forms, menus, keyboard handlers and scroll containers stay intact.
  function route(url) {
    const path = url.pathname.replace(/\/+$/, '') || '/';
    if (site === 'linuxdo') {
      // Category and tag URLs can also end in /latest or /top. Only match
      // global discovery paths, never a suffix inside an explicit filter.
      if (path === '/' || /^\/(?:latest|new|unseen|hot|top)(?:\/[^/]+)?$/.test(path)) return 'linuxdo-feed';
      if (/^\/t\/(?:[^/]+\/)?\d+(?:\/|$)/.test(path)) return 'linuxdo-topic';
    } else if (site === 'zhihu') {
      if (host === 'zhuanlan.zhihu.com') return /^\/p\/\d+/.test(path) ? 'zhihu-reading' : 'native';
      if (path === '/' || path === '/recommend') return 'zhihu-home';
      if (path === '/hot' || path.startsWith('/hot/')) return 'zhihu-hot';
      if (path === '/follow') return 'zhihu-follow';
      if (/^\/(?:question|answer|p)\/\d+(?:\/|$)/.test(path)) return 'zhihu-reading';
    } else if (site === 'bili') {
      if (host !== 'www.bilibili.com' && host !== 'bilibili.com') return 'native';
      if (/^\/(?:index(?:\.html?)?)?$/i.test(path)) return 'bili-home';
      if (/^\/(?:v\/popular|popular|ranking)(?:\/|$)/.test(path)) return 'bili-hot';
      if (/^\/(?:video|list|bangumi\/play|cheese\/play)\//.test(path)) return 'bili-video';
    } else if (site === 'red') {
      if (/^\/(?:explore|discovery|home|recommend|red_video)?$/.test(path)) return 'red-home';
      if (/^\/(?:explore|discovery\/item|search_result)\/[^/]+$/.test(path)) return 'red-note';
    } else if (site === 'douyin') {
      if (/^\d+$/.test(url.searchParams.get('modal_id') || '') || /^\/(?:video|note)\//.test(path)) return 'douyin-detail';
      if (/^\/(?:home|recommend|discover|jingxuan|jingxuanfeed|hot|hotspot|explore|trending)?$/.test(path) ||
          /^\/(jingxuan|recommend|hot)\//.test(path)) return 'douyin-home';
    } else if (site === 'yt') {
      if (path === '/' || path === '/feed/home') return 'yt-home';
      if (path === '/watch' || path.startsWith('/live/')) return 'yt-watch';
      if (path === '/shorts' || /^\/shorts\/[\w-]{11}$/.test(path)) return 'yt-shorts';
    } else {
      if (path === '/' || path === '/home') return 'x-home';
      if (/^\/(?:explore|i\/(?:explore|trending|videos))(?=\/|$)/.test(path)) return 'x-explore';
      if (/\/status\/\d+/.test(path)) return 'x-post';
    }
    return 'native';
  }

  // Site tabs may change without a URL change. Never click or replace a tab.
  const activeTab = '[aria-selected="true"],[aria-current="page"],[aria-current="true"],.active,.selected,.channel-active,.is-active';
  const label = node => (node?.textContent?.trim() || node?.getAttribute('aria-label') || '').replace(/\s+/g, '').toLowerCase();
  function xForYou() {
    // Posts can contain their own tab bars, even while the home tabs remount.
    const homeTabs = '[role="tablist"]:not(article *,[data-testid="cellInnerDiv"] *,[role="dialog"] *)';
    const bar = document.querySelector('[data-testid="primaryColumn"] ' + homeTabs) ||
      document.querySelector('main ' + homeTabs);
    if (!bar) return true;
    const tabs = [...bar.querySelectorAll('[role="tab"]')];
    const selected = tabs.find(t => t.matches(activeTab));
    if (!selected) return true;
    const text = label(selected);
    if (/^(following|正在关注|正在關注|已关注|已關注|关注中|關注中|跟隨中|跟随中|关注|關注|フォロー中)$/.test(text)) return false;
    if (/^(foryou|为你推荐|為你推薦|推荐|推薦|おすすめ)$/.test(text)) return true;
    // Other languages: X places For You first, then Following and pinned lists.
    return selected === tabs[0];
  }
  function redFollowing() {
    const groups = document.querySelectorAll('.channel-container,#channel-container,.channel-list,[role="tablist"],.side-bar');
    for (const group of groups) {
      for (const item of group.querySelectorAll(activeTab)) {
        if (/^(关注|關注|已关注|已關注|following)$/.test(label(item))) return true;
      }
    }
    return false;
  }

  // These are feed elements, never app roots. Keep any parent that includes a
  // native control and let a more specific rule hide its individual feed cards.
  const preserve = ':not(:has(header,nav,[role="navigation"],[role="search"],[role="tablist"],[role="dialog"],input[type="search"],.bili-header,.bili-channel,.channel-container,#douyin-header,#douyin-navigation,[data-testid="tweetTextarea_0"]))';
  const douyinFeed = '#slidelist,.page-recommend-container,#sliderVideo,[data-e2e="feed-item"],[data-e2e="feed-active-video"],[data-e2e="jingxuan-feed"]';
  const waterfall = '.jingxuan-scroll-element :is(.bigCardWaterfallContainer,.discover-video-card-item,.waterfall-videoCardContainer,[data-e2e="video-card"])';
  // The sticky new-posts prompt sits above the composer, outside the timeline.
  // Collapse its hit area too, without hiding unrelated status messages.
  const newPostsNotice = '[data-testid="primaryColumn"] [role="status"]:has(> :is(button,[role="button"]):is(' +
    '[aria-label^="New posts" i],[aria-label^="New Tweets" i],' +
    '[aria-label*="新帖"],[aria-label*="新貼文"],[aria-label*="新的貼文"],[aria-label*="新推文"]))';
  // The live banner rotates independently of the hot list. Match its link
  // destinations, not the event title or generated class names. Exclude posts
  // so a followed author can still share a link to a live event.
  const zhihuPromos = [
    '.Topstory-container .HotSearchCard',
    '#TopstoryContent .ListShortcut > div:not(.Topstory-hot,.HotList,.Topstory-recommend,.Topstory-follow,.TopstoryItem)' +
      ':has(a[href*="/theater/"],a[href*="/appview/community_construction"],a[href*="zhuanlan.zhihu.com/p/"],[style*="rotateX"])' +
      ':not(:has(.TopstoryItem,.HotItem,.Topstory-follow,.HotList-list))'
  ];
  const rules = {
    'linuxdo-feed': [
      '#list-area .topic-list', '.discovery-list-container .topic-list',
      '#main-outlet .topic-list-body', '#main-outlet .topic-list-item',
      '#main-outlet .latest-topic-list', '#main-outlet .top-topic-list',
      '#list-area .show-more', '.discovery-list-container .show-more',
      '#list-area .load-more-sentinel', '.discovery-list-container .load-more-sentinel'
    ],
    'linuxdo-topic': [
      '#suggested-topics', '#related-topics', '.more-topics__list',
      '.more-topics__container .topic-list', '.suggested-topics-message'
    ],
    // The Follow feed uses .TopstoryItem too. Match the recommendation
    // variant explicitly so changing tabs works even during a partial render.
    'zhihu-home': [...zhihuPromos, '.Topstory-recommend', '.TopstoryItem-isRecommend'],
    'zhihu-hot': [...zhihuPromos, '.Topstory-hot .HotList-list', '.HotList .HotItem'],
    'zhihu-follow': zhihuPromos,
    'zhihu-reading': [
      '.Question-sideColumn .RelatedQuestions', '.Question-sideColumn [aria-label="相关问题"]',
      '.Question-sideColumn [aria-label="相關問題"]', '.Recommendations-Main', '.Recommendations-List'
    ],
    // YouTube reuses the same grid for Home, subscriptions and channel videos.
    // Hide only the contents, leaving the native filter bar and guide intact.
    'yt-home': [
      'ytd-browse[page-subtype="home"] ytd-rich-grid-renderer > #contents',
      'ytd-browse:not([page-subtype]) ytd-rich-grid-renderer > #contents',
      'ytd-browse[page-subtype="home"] ytd-rich-item-renderer',
      'ytd-browse[page-subtype="home"] ytd-rich-section-renderer',
      'ytd-browse[page-subtype="home"] ytd-reel-shelf-renderer',
      'ytd-browse[page-subtype="home"] ytd-rich-grid-row'
    ],
    'yt-watch': [
      'ytd-watch-flexy #related', 'ytd-watch-flexy ytd-watch-next-secondary-results-renderer',
      'ytd-watch-flexy #movie_player .ytp-videowall-still'
    ],
    'yt-shorts': ['ytd-shorts', 'ytd-reel-video-renderer'],
    'bili-home': [
      '.recommended-container_floor-aside', '.recommended-container', '.recommended-swipe',
      '.bili-feed4-layout .feed-card', '.bili-feed4-layout .bili-video-card',
      '.bili-feed4-layout .bili-live-card', '.bili-feed4-layout .floor-single-card',
      '.bili-feed4-layout .feed-roll-btn', '.bili-feed4-layout .feed-roll-btn-wrap',
      '.bili-feed4-layout .bili-feed-card', '.bili-feed4-layout .bili-grid .bili-video-card',
      '.bili-grid#recommend', '.bili-grid .bili-video-card', '#i_cecream .feed2 .feed-card',
      '.bili-feed4-layout .bili-video-card__skeleton', '.bili-feed4-layout .bili-video-card__skeleton--roll'
    ],
    'bili-hot': ['.popular-list .video-card', '.popular-list .popular-video-card', '.rank-list .rank-item', '.video-list .video-card'],
    'bili-video': ['.right-container .rec-list', '#reco_list .video-page-card-small',
      '.recommend-list-v1 .video-page-card-small', '.recommend-list-v1 > .rec-footer',
      '.playlist-container--right .recommend-list-container', '.playlist-container--right .recommend-list-container > .recommend-video-card',
      '.bpx-player-ending-related', '.bpx-player-ending-related-item'],
    'red-home': ['#exploreFeeds', '.feeds-page .feeds-container', '.xhs-red-feeds-page .feeds-container',
      '.feeds-page .note-item', '.feeds-container .note-item', '#exploreFeeds .note-item'],
    'red-note': ['.note-recommend', '.note-bottom-recommend', '.related-notes'],
    'douyin-home': [douyinFeed, '.discover-video-card-item', '.waterfall-videoCardContainer', waterfall,
      '[data-e2e="video-switch-next-arrow"]',
      '[data-e2e="video-switch-prev-arrow"]', '.recommend-guide-mask'],
    'douyin-detail': ['[data-e2e="aweme-relate"]', '[data-e2e="related-video"]:not(:has([data-e2e="user-info"]))',
      '[data-e2e="recommend-list"]', '.recommend-video-list', '.video-detail-recommend', '.xgplayer-recommend'],
    'x-home': [newPostsNotice,
      '[data-testid="primaryColumn"] section[role="region"] > div[aria-label]',
      '[data-testid="primaryColumn"] section[role="region"]:has([data-testid="cellInnerDiv"],article[data-testid="tweet"])',
      '[data-testid="primaryColumn"] [data-testid="cellInnerDiv"]',
      'main section[role="region"] [data-testid="tweet"]',
      '[data-testid="primaryColumn"] [data-testid="tweet"]'],
    'x-explore': ['[data-testid="primaryColumn"] [data-testid="cellInnerDiv"]',
      '[data-testid="primaryColumn"] [data-testid="trend"]'],
    'x-post': ['[data-offfeed-related]']
  };
  // X nests nav and tablist in individual posts. A single such post used to
  // exempt the whole virtual list, leaving both cards and blank scroll space.
  const preserveComposer = ':not(:has([data-testid="tweetTextarea_0"],[data-testid="tweetButtonInline"]))';
  const preserveYouTube = ':not(:has(ytd-masthead,ytd-guide-renderer,yt-searchbox,ytd-playlist-panel-renderer,ytd-live-chat-frame,ytd-comments))';
  const preserveYouTubeShorts = ':not(:has(ytd-masthead,ytd-guide-renderer,yt-searchbox))';
  const guards = {
    x: preserveComposer,
    yt: preserveYouTube,
    'yt-shorts': preserveYouTubeShorts,
    linuxdo: ':not(.d-modal *,[role="dialog"] *,.search-menu *,.user-menu *,.sidebar-wrapper *,.topic-post *)',
    zhihu: ':not(.Topstory-follow *,.AppHeader *,.Modal *):not(:has(.AppHeader,.SearchBar,.Topstory-follow))'
  };
  const feedSelector = key => ':is(' + rules[key].join(',') + ')' + (guards[key] || guards[site] || preserve);
  const css = Object.keys(rules).filter(key => key.startsWith(site + '-')).map(key => {
    const scope = 'html[data-offfeed="' + key + '"] ';
    const selector = scope + feedSelector(key);
    // Douyin keeps requesting more cards until the measured grid fills the viewport.
    if (key === 'douyin-home') {
      return selector + ':not(' + waterfall + ') { display:none !important; }\n' +
        scope + waterfall + preserve + ' { visibility:hidden !important; }\n' +
        scope + '.discover-tab-container div:has(> .jingxuanFeedList:only-child > .jingxuan-scroll-element > .bigCardWaterfallContainer)' +
          preserve + ' { overflow:clip !important; }';
    }
    return selector + ' { display:none !important; }';
  }).join('\n');

  let root, currentURL, page, mode, queued = false;
  let cutY = null, shortsFeed = false, shortsNavAt = 0, allowedShort = null, bouncedShort = null;
  const SHORTS_TRY_KEY = 'offfeed:yt-short-try';
  function getShortTry() {
    try {
      const raw = sessionStorage.getItem(SHORTS_TRY_KEY);
      if (!raw) return null;
      const [id, ts] = raw.split(':');
      if (id && Date.now() - Number(ts) < 60000) return id;
      sessionStorage.removeItem(SHORTS_TRY_KEY);
    } catch {}
    return null;
  }
  function setShortTry(id) {
    try {
      if (!id) return sessionStorage.removeItem(SHORTS_TRY_KEY);
      sessionStorage.setItem(SHORTS_TRY_KEY, id + ':' + Date.now());
      return getShortTry() === id;
    } catch {}
    return false;
  }
  function matchYouTubeSidebarShorts(event) {
    const path = typeof event.composedPath === 'function' ? event.composedPath() : [event.target];
    let entry = path.find(n => n?.matches?.('ytd-guide-entry-renderer, ytd-mini-guide-entry-renderer')) ||
      event.target?.closest?.('ytd-guide-entry-renderer, ytd-mini-guide-entry-renderer') || null;
    if (!entry) {
      const inGuide = path.some(n => n?.matches?.('ytd-guide-renderer, ytd-mini-guide-renderer')) ||
        Boolean(event.target?.closest?.('ytd-guide-renderer, ytd-mini-guide-renderer'));
      if (!inGuide) return null;
      entry = path.find(n => n?.matches?.('a, [role="link"], [role="button"]')) ||
        event.target?.closest?.('a, [role="link"], [role="button"]') || null;
      if (!entry) return null;
    }
    const link = entry.matches?.('a') ? entry : entry.querySelector?.('a');
    const href = link?.getAttribute?.('href') || entry.getAttribute?.('href') || '';
    const title = link?.getAttribute?.('title') || entry.getAttribute?.('title') ||
      link?.getAttribute?.('aria-label') || entry.getAttribute?.('aria-label') || '';
    const text = label(entry.querySelector?.('yt-formatted-string, .title') || link || entry);
    return /^(?:https?:\/\/[^/]+)?\/shorts(?:[/?#]|$)/i.test(href) ||
      /^shorts$/i.test(title.trim()) || text === 'shorts';
  }
  const related = new Set();
  const cellY = cell => {
    const transform = cell.style?.transform || '';
    const match = transform.match(/translateY\(([-\d.]+)px\)/i) ||
      transform.match(/translate(?:3d)?\([^,]+,\s*([-\d.]+)px/i);
    return match ? parseFloat(match[1]) : null;
  };
  function trimThread() {
    const column = document.querySelector('[data-testid="primaryColumn"]');
    const cells = column ? [...column.querySelectorAll('[data-testid="cellInnerDiv"]')] : [];
    // X can reattach an old recommendation node as an ordinary reply.
    const mounted = new Set(cells);
    for (const cell of related) {
      if (!mounted.has(cell)) {
        cell.removeAttribute('data-offfeed-related');
        related.delete(cell);
      }
    }
    let headingIndex = -1;
    for (let i = 0; i < cells.length; i++) {
      const heading = cells[i].querySelector('h2,[role="heading"]');
      if (heading && !heading.closest('article') &&
          /^(discovermore|moreposts|探索更多|发现更多|發現更多|更多推文|更多貼文|相关推荐|相關推薦|もっと見つける|関連ポスト|おすすめ)$/.test(label(heading))) {
        headingIndex = i;
        const y = cellY(cells[i]);
        if (y !== null) cutY = y;
        break;
      }
    }
    if (headingIndex === -1 && cutY !== null) {
      let minY = Infinity, hasConnectedRelated = false;
      for (const cell of cells) {
        const y = cellY(cell);
        if (y !== null && y < minY) minY = y;
        if (related.has(cell)) hasConnectedRelated = true;
      }
      if (minY < cutY && !hasConnectedRelated) cutY = null;
    }
    for (let i = 0; i < cells.length; i++) {
      const cell = cells[i];
      const y = cellY(cell);
      const isRelated = cutY !== null && y !== null
        ? y >= cutY
        : headingIndex !== -1 && i >= headingIndex;
      if (isRelated) {
        if (!related.has(cell)) {
          cell.setAttribute('data-offfeed-related', '');
          related.add(cell);
          cell.querySelectorAll('video,audio').forEach(pauseHidden);
        }
      } else if (related.has(cell)) {
        cell.removeAttribute('data-offfeed-related');
        related.delete(cell);
      }
    }
  }

  // Pause only media inside a hidden recommendation. Do not change site settings
  // or intercept playback, scrolling or keyboard shortcuts on an opened video.
  function pauseHidden(media) {
    if (!rules[mode] || media.paused || !media.isConnected) return;
    const block = media.closest(feedSelector(mode));
    if (!block) return;
    const style = getComputedStyle(block);
    if (style.display === 'none' || (mode === 'douyin-home' && style.visibility === 'hidden')) media.pause();
  }
  function sync() {
    queued = false;
    if (location.href !== currentURL) {
      cutY = null;
      for (const cell of related) cell.removeAttribute('data-offfeed-related');
      related.clear();
      const prevShort = allowedShort;
      currentURL = location.href;
      const url = new URL(currentURL);
      page = route(url);
      // Convert a specific Short to /watch unless it came from the sidebar Shorts
      // feed, or YouTube bounced /watch back to /shorts (e.g. HTTP 303).
      if (page === 'yt-shorts') {
        const match = url.pathname.match(/^\/shorts\/([\w-]{11})\/*$/);
        const id = match?.[1] || null;
        const fromSidebar = !id || Date.now() - shortsNavAt < 10000;
        shortsNavAt = 0;
        if (fromSidebar) {
          shortsFeed = true;
          allowedShort = null;
          bouncedShort = null;
        } else if (id === bouncedShort) {
          shortsFeed = false;
          allowedShort = id;
        } else if ((prevShort && id !== prevShort) || (bouncedShort && id !== bouncedShort)) {
          shortsFeed = true;
          allowedShort = null;
        } else if (!shortsFeed) {
          // Without a readable guard, a server bounce could redirect forever.
          if (id === allowedShort || getShortTry() === id || !setShortTry(id)) {
            allowedShort = id;
            bouncedShort = id;
          } else {
            allowedShort = null;
            url.pathname = '/watch';
            url.searchParams.set('v', id);
            location.replace(url.href);
          }
        }
      } else {
        shortsFeed = false;
        allowedShort = null;
        bouncedShort = null;
        if (page === 'yt-watch') setShortTry(null);
      }
    }
    let next = page;
    if ((page === 'x-home' && !xForYou()) ||
        (page === 'red-home' && redFollowing()) ||
        (page === 'yt-shorts' && allowedShort)) next = 'native';
    const expected = next === 'native' ? null : next;
    const changed = next !== mode;
    if (changed || (typeof root.getAttribute === 'function' && root.getAttribute('data-offfeed') !== expected)) {
      mode = next;
      if (mode === 'native') root.removeAttribute('data-offfeed');
      else root.setAttribute('data-offfeed', mode);
      if (changed && rules[mode]) document.querySelectorAll('video,audio').forEach(pauseHidden);
    }
    if (page === 'x-post') trimThread();
  }
  function queue() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(sync);
  }
  function start() {
    root = document.documentElement;
    if (typeof GM_addStyle === 'function') GM_addStyle(css);
    else {
      const style = document.createElement('style');
      style.textContent = css;
      (document.head || root).append(style);
    }
    sync();
    // Hydration can clear the marker without changing the URL or any children.
    new MutationObserver(() => {
      if (mode !== 'native' && root.getAttribute('data-offfeed') !== mode) sync();
    }).observe(root, {attributes:true, attributeFilter:['data-offfeed']});
    for (const event of ['popstate','hashchange','pageshow']) window.addEventListener(event,sync);
    window.navigation?.addEventListener('currententrychange',queue);
    if (site === 'yt') {
      for (const event of ['yt-navigate-finish','yt-page-data-updated']) {
        document.addEventListener(event, sync, true);
      }
      const trackShortsNav = e => {
        const sidebarShorts = matchYouTubeSidebarShorts(e);
        if (sidebarShorts !== null) {
          shortsNavAt = sidebarShorts ? Date.now() : 0;
          return;
        }
        const path = typeof e.composedPath === 'function' ? e.composedPath() : [e.target];
        const link = path.find(n => n?.matches?.('a[href]')) || e.target?.closest?.('a[href]');
        const href = link?.getAttribute?.('href') || '';
        if (/^(?:https?:\/\/[^/]+)?\/shorts\/[\w-]{11}(?:[/?#]|$)/i.test(href)) shortsNavAt = 0;
      };
      document.addEventListener('pointerdown', trackShortsNav, true);
      document.addEventListener('click', trackShortsNav, true);
    }
    document.addEventListener('play', e => {
      const target = e.target;
      if (!target || (target.tagName !== 'VIDEO' && target.tagName !== 'AUDIO')) return;
      if (currentURL !== location.href) sync();
      pauseHidden(target);
    },true);
    // Douyin may move a preview into a card after it has already started playing.
    if (site === 'douyin') document.addEventListener('timeupdate', e => {
      if (mode === 'douyin-home' && e.target?.tagName === 'VIDEO') pauseHidden(e.target);
    }, true);
    // CSS applies to newly inserted cards without observing the entire feed.
    // Only tabs shared by multiple views need extra state detection.
    if (site === 'x' || site === 'red') {
      const observer = new MutationObserver(records => {
        if (currentURL !== location.href) { sync(); return; }
        if (page === 'x-post') {
          if (records.some(r => r.type === 'childList' ||
              (r.attributeName === 'style' && r.target?.matches?.('[data-testid="cellInnerDiv"]')))) queue();
          return;
        }
        if (page !== 'x-home' && page !== 'red-home') return;
        if (records.some(r => r.type === 'childList' ||
            (r.attributeName !== 'style' && r.target.closest?.('[role=tablist],.channel-container,#channel-container,.channel-list,.side-bar')))) queue();
      });
      const attributeFilter = site === 'x'
        ? ['aria-selected','aria-current','class','style']
        : ['aria-selected','aria-current','class'];
      observer.observe(root, {subtree:true,childList:true,attributes:true,attributeFilter});
    }
    // History API fallback for browsers without the Navigation API.
    setInterval(() => { if (currentURL !== location.href) sync(); }, 300);
  }
  if (document.documentElement) start();
  else {
    const boot = new MutationObserver(() => {
      if (document.documentElement) { boot.disconnect(); start(); }
    });
    boot.observe(document,{childList:true});
  }
})();
