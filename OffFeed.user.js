// ==UserScript==
// @name         OffFeed · 隐藏推荐流
// @namespace    https://github.com/jielosc/OffFeed
// @version      1.0.1
// @author       jielosc
// @homepageURL  https://github.com/jielosc/OffFeed
// @supportURL   https://github.com/jielosc/OffFeed/issues
// @downloadURL  https://raw.githubusercontent.com/jielosc/OffFeed/main/OffFeed.user.js
// @updateURL    https://raw.githubusercontent.com/jielosc/OffFeed/main/OffFeed.user.js
// @description  X、B站、小红书、抖音桌面网页。隐藏首页推荐、热门信息流和相关推荐，保留原版搜索、作者和关注页。
// @match        https://x.com/*
// @match        https://www.x.com/*
// @match        https://twitter.com/*
// @match        https://www.twitter.com/*
// @match        https://bilibili.com/*
// @match        https://www.bilibili.com/*
// @match        https://search.bilibili.com/*
// @match        https://space.bilibili.com/*
// @match        https://t.bilibili.com/*
// @match        https://live.bilibili.com/*
// @match        https://www.xiaohongshu.com/*
// @match        https://xiaohongshu.com/*
// @match        https://www.douyin.com/*
// @match        https://douyin.com/*
// @match        https://live.douyin.com/*
// @run-at       document-start
// @noframes
// @grant        GM_addStyle
// ==/UserScript==

// 安装：在 Tampermonkey 中新建脚本，用本文件替换全部示例代码，保存后刷新。
// 仅使用网页已经显示或载入的内容，不请求第三方服务，不保存浏览记录。
// 只在桌面网页生效。可直接从首页搜索，或使用站点提供的关注入口。
(() => {
  'use strict';
  if (window !== window.top) return;
  const host = location.hostname;
  const site = host.endsWith('bilibili.com') ? 'b' : host.endsWith('douyin.com') ? 'd' :
    host.endsWith('xiaohongshu.com') ? 'r' : 'x';
  const config = {
    x: ['X', 'https://x.com/home', 'https://x.com/home#offfeed-follow', 'https://x.com/search?q='],
    b: ['B 站', 'https://www.bilibili.com/', 'https://t.bilibili.com/', 'https://search.bilibili.com/all?keyword='],
    r: ['小红书', 'https://www.xiaohongshu.com/explore', '', 'https://www.xiaohongshu.com/search_result?keyword='],
    d: ['抖音', 'https://www.douyin.com/', 'https://www.douyin.com/follow', 'https://www.douyin.com/search/']
  };
  const [name, home, following, search] = config[site];
  const $ = (s, p = document) => p.querySelector(s);
  const all = (s, p = document) => Array.from(p.querySelectorAll(s));
  const clean = s => (s || '').replace(/\s+/g, ' ').trim();
  const txt = e => clean(e?.textContent);
  const label = e => txt(e) || clean(e?.getAttribute('aria-label'));
  const domain = {
    x: /^(?:www\.)?(?:x|twitter)\.com$/, b: /^(?:(?:www|space|search|t|live)\.)?bilibili\.com$/,
    r: /^(?:www\.)?xiaohongshu\.com$/, d: /^(?:(?:www|live)\.)?douyin\.com$/
  };
  function local(raw) {
    if (!raw) return null;
    try {
      const u = new URL(raw, location.href);
      if (!domain[site].test(u.hostname) || u.username || u.password || u.port || !/^https?:$/.test(u.protocol)) return null;
      u.protocol = 'https:';
      return u;
    } catch { return null; }
  }

  // Only the recommendation routes get a replacement start page.
  // All other routes keep their site's own data, layout, pagination and navigation.
  function route(u) {
    const path = u.pathname.replace(/\/+$/, '') || '/', h = u.hostname, q = u.searchParams;
    if (site === 'x') {
      if (path === '/home' || path === '/') return u.hash === '#offfeed-follow' ? 'xtab' : 'home';
      if (/^\/(?:explore|i\/(?:trending|explore|videos|connect_people|immersive))(?=\/|$)/i.test(path)) return 'home';
      if (/^\/search$/.test(path) && !clean(q.get('q'))) return 'home';
      if (/\/status\/\d+/.test(path)) return 'detail';
      return 'native';
    }
    if (site === 'b') {
      if (h === 'search.bilibili.com') return clean(q.get('keyword')) ? 'native' : 'home';
      if (h === 't.bilibili.com' || h === 'space.bilibili.com') return 'native';
      if (h === 'live.bilibili.com') return /^\/(?:|all|p\/eden\/area-tags)$/i.test(path) ? 'home' : 'native';
      if (/^\/v\/topic\/detail(?:\/|$)/.test(path)) return 'native';
      if (/^\/(?:|index(?:\.html?)?|v|v\/(?:popular|channel|topic|index)(?:\/.*)?|popular(?:\/.*)?|ranking(?:\/.*)?|blackboard\/topic_list|read\/home|anime|guochuang|movie|tv|documentary|variety|cheese|festival)$/i.test(path)) return 'home';
      if (/^\/v\/[^/]+(?:\/[^/]+)?$/.test(path)) return 'home';
      if (/^\/(?:video|bangumi\/play|cheese\/play|opus|read)\//.test(path)) return 'detail';
      return 'native';
    }
    if (site === 'r') {
      if (/^\/(?:explore|discovery\/item|search_result|user\/profile\/[^/]+)\/[^/]+$/.test(path)) return 'detail';
      if (path === '/search_result') return clean(q.get('keyword')) ? 'native' : 'home';
      if (/^\/(?:|explore|discovery|home|recommend|hot|channel(?:\/.*)?)$/.test(path)) return u.hash === '#offfeed-follow' ? 'rtab' : 'home';
      return 'native';
    }
    if (/^\d+$/.test(q.get('modal_id') || '') || /^\/(?:video|note)\/\d+/.test(path)) return 'detail';
    if (h === 'live.douyin.com') return /^\/(?:|category(?:\/.*)?)$/.test(path) ? 'home' : 'native';
    if (/^\/(?:|search|home|jingxuan|recommend|discover|hot|channel|jingxuanfeed|live|explore|hotspot|trending)(?:\/.*)?$/i.test(path)
        && !/^\/search\/.+/.test(path)) return 'home';
    return 'native';
  }

  // Scope secondary recommendations to the site. Never count or truncate cards.
  const trim = {
    x: `
      [data-testid="sidebarColumn"] :is([data-testid="trend"],[data-testid="news_sidebar"],[data-testid="UserCell"],[data-testid="placementTracking"]),
      [data-testid="sidebarColumn"] :is(section,aside):has([data-testid="trend"],[data-testid="UserCell"],[data-testid="news_sidebar"]),
      [data-testid="sidebarColumn"] [aria-label*="Trending" i],
      [data-testid="sidebarColumn"] [aria-label*="趋势"],[data-testid="sidebarColumn"] [aria-label*="趨勢"],
      a[data-testid="AppTabBar_Explore_Link"],nav a[href="/explore"],nav a[href="/i/videos"],
      [data-offfeed-foryou],[data-offfeed-related]
    `,
    b: `
      .header-entry-mini a[href*="/v/popular"],.bili-header a[href*="/v/popular"],
      .trending,.trending-container,.trending-wrap,.bili-header .hot-search,.search-panel .trending,
      .search-panel .hotword,.search-panel .hot-list,.search-panel .trending-box,
      .search-page .search-recommend,.search-page .search-hot,.search-page .hot-search,
      .recommend-list-v1,.recommend-list-container,.right-container .rec-list,.right-container .next-play,
      #reco_list,.recommend-video-container,.bpx-player-ending-related,.bpx-player-ending-related-item,
      .bpx-player-ending-panel .bpx-player-ending-related-wrap,.bpx-player-ending-recommend,
      .bpx-player-toast-wrap:has(.bpx-player-ending-related-item-cancel),
      .bili-dyn-home--member .bili-dyn-banner,.bili-dyn-topic-box,.bili-dyn-live-users__more,
      .bili-dyn-recommend,.bili-dyn-list-recommend,.bili-dyn-topic,.bili-dyn-hot-topic,
      .live-room-recommend-list,.recommend-area,.hot-rank-list
    `,
    r: `
      .side-bar a[href="/explore"],.side-bar a[href="/explore?channel_id=homefeed_recommend"],
      .search-input-section .hot-list,.search-hot-list,.hot-query-container,.trending-container,
      .search-recommend-container,.note-recommend,.note-bottom-recommend,.related-notes,
      .side-bar a[href="/explore/"]
    `,
    d: `
      #douyin-navigation :is(a[href="/"],a[href^="/?recommend"],a[href^="/jingxuan"],a[href^="/hot"],a[href="/recommend"]),
      [data-e2e="douyin-navigation"] :is(a[href^="/jingxuan"],a[href^="/?recommend"]),
      [data-e2e="hot-list"],[data-e2e="search-hot-list"],[data-e2e="search-hot"],
      [data-e2e="related-video"],[data-e2e="recommend-list"],.recommend-video-list,
      .video-detail-recommend,.xgplayer-recommend,.recommend-guide-mask,
      [data-offfeed-dy-entry]
    `
  };
  const globalCSS = `
    html[data-offfeed=cover],html[data-offfeed=cover] body{overflow:hidden!important;overscroll-behavior:none!important}
    html[data-offfeed=cover] body,html[data-offfeed=cover] body *{visibility:hidden!important;pointer-events:none!important}
    html[data-offfeed=cover] body::before,html[data-offfeed=cover] body::after{display:none!important}
    #offfeed-root{all:initial!important;position:fixed!important;z-index:2147483647!important;
      inset:0!important;display:block!important;visibility:visible!important;pointer-events:auto!important}
    html:not([data-offfeed=cover]) #offfeed-root{display:none!important}
    html[data-offfeed] :is(${trim[site]}) {display:none!important}
    html[data-offfeed=detail][data-offfeed-site=d] :is([data-e2e="video-switch-next-arrow"],[data-e2e="video-switch-prev-arrow"],
      .video-switch-container,.xgplayer-next,#relatedVideo,.related-video-list){display:none!important}
    html[data-offfeed=detail][data-offfeed-site=r] :is(.note-switch,.note-switcher,.next-note,.prev-note){display:none!important}
    html[data-offfeed=detail][data-offfeed-site=b] .right-container:not(:has(.video-pod,.video-sections-content-list,.multi-page,.list-box)) .next-button{display:none!important}
    html[data-offfeed=detail][data-offfeed-site=b] .bpx-player-ending-panel:has(.bpx-player-ending-related-item){display:none!important}
    html[data-offfeed=tab][data-offfeed-site=r] :is(.channel-container,.channel-list){display:none!important}
    html[data-offfeed=tab][data-offfeed-site=x] [data-testid="primaryColumn"] [role=tablist] [role=tab][aria-selected="true"]{cursor:default}
  `;
  const skin = `
    *{box-sizing:border-box}
    .page{--bg:#f8f9f6;--paper:#fff;--ink:#1a312c;--muted:#64756d;--line:#dbe3dd;--teal:#146754;
      --sub:#edf4ee;background:var(--bg);color:var(--ink);font:16px/1.6 -apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif;
      height:100%;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;color-scheme:light}
    @media(prefers-color-scheme:dark){.page{--bg:#121817;--paper:#1a2321;--ink:#e3eee9;--muted:#9fafa9;--line:#32413c;--teal:#90debf;--sub:#202e29;color-scheme:dark}}
    a,button{color:inherit;text-decoration:none;font:inherit;cursor:pointer}
    a:hover,button:hover{color:var(--teal);text-decoration:underline;text-underline-offset:4px}
    :focus-visible{outline:2px solid var(--teal);outline-offset:4px}
    header{width:min(1100px,90%);display:flex;align-items:center;justify-content:space-between;margin:auto;padding:26px 0}
    .brand{display:flex;align-items:center;gap:9px;font:700 21px/1.25 system-ui,sans-serif;letter-spacing:-.8px}
    .brand:before{content:"";width:33px;height:20px;border-radius:14px;background:radial-gradient(circle at 10px 50%,var(--bg) 6px,transparent 6.8px),var(--teal)}
    nav{display:flex;align-items:center;gap:22px;font-size:14px}
    .current{color:var(--teal);font-weight:600}
    main{width:min(640px,90%);margin:clamp(34px,20vh,225px) auto 60px}
    h1{font-size:clamp(25px,4vw,36px);font-weight:600;letter-spacing:.02em;margin:0 0 26px;line-height:1.4;text-align:center}
    form{background:var(--paper);display:flex;align-items:center;gap:10px;padding:8px 9px 8px 20px;border:1px solid var(--line);border-radius:17px;
      box-shadow:0 8px 32px #19382d08}
    form:focus-within{border-color:var(--teal)}
    input{font:inherit;min-width:0;flex:1;border:0;color:inherit;background:none;outline:none!important;height:40px}
    input::placeholder{color:var(--muted)}
    button{border:0;background:var(--teal);color:var(--paper);padding:8px 19px;border-radius:11px;font-size:15px}
    button:hover{color:var(--paper);text-decoration:none;filter:brightness(1.1)}
    .status{color:var(--muted);font-size:14px;text-align:center;margin:22px auto;max-width:36em}
    @media(max-width:520px){header{padding:18px 0;flex-wrap:wrap;gap:16px}nav{gap:13px}button{padding:8px 14px}}
  `;
  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }
  function anchor(cls, text, href) {
    const a = el('a',cls,text);
    a.href = href;
    return a;
  }
  const panel = el('div');
  panel.id = 'offfeed-root';
  const shadow = panel.attachShadow({mode:'open'});
  try {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(skin);
    shadow.adoptedStyleSheets = [sheet];
  } catch { shadow.append(el('style','',skin)); }
  const page = el('div','page'), nav = el('nav'), main = el('main'), header = el('header');
  page.lang = 'zh-CN';
  header.append(anchor('brand','OffFeed',home),nav);
  const h = el('h1','','今天想找什么？'), form = el('form'), query = el('input');
  query.type = 'search';
  query.autocomplete = 'off';
  query.placeholder = '搜索' + name + '，或粘贴本站链接';
  query.setAttribute('aria-label',query.placeholder);
  query.maxLength = 2048;
  const button = el('button','','搜索');
  button.type = 'submit';
  form.append(query,button);
  const status = el('p','status');
  status.setAttribute('role','status');
  form.addEventListener('submit',e => {
    e.preventDefault();
    const q = query.value.trim();
    if (!q) { query.focus(); return; }
    if (/^https?:\/\//i.test(q)) {
      const direct = local(q);
      if (!direct || route(direct) === 'home') {
        status.textContent = '请输入关键词或本站的内容、搜索或作者链接。';
        return;
      }
      location.assign(direct.href);
    } else {
      location.assign(search + encodeURIComponent(q));
    }
  });
  main.append(h,form,status);
  page.append(header,main);
  shadow.append(page);

  let root, current = '', type, entered, lastClick, lastNav, queued = false, cover = false;
  let oldPosts = new Set(), switched = 0, loginVisible = false;
  // X can drop the fragment during a native tab click. Keep intent only
  // during that short transition. Opening another page clears it.
  function nextRoute(href) {
    const u = new URL(href), next = route(u);
    if (next === 'home' && !u.hash && performance.now()-lastClick < 1400) {
      if (type === 'xtab' && /^\/(home\/?)?$/.test(u.pathname)) return 'xtab';
      if (type === 'rtab' && /^\/(explore\/?)?$/.test(u.pathname)) return 'rtab';
    }
    return next;
  }
  function rTab() {
    return all('nav a,aside a,.side-bar a,.channel-container .channel,.channel-list > *,[role=tablist] [role=tab]')
      .find(e => /^(关注|關注|已关注|Following)$/i.test(label(e)));
  }
  function updateNav() {
    let follow = following;
    if (site === 'r') {
      const tab = rTab(), u = local(tab?.getAttribute('href'));
      if (u && /^\/(?:follow|following)\/?$/.test(u.pathname)) follow = u.href;
      else if (tab) follow = home + '#offfeed-follow';
    }
    const links = [[name,home]];
    if (follow) links.push(['关注',follow]);
    if (site === 'b') links.push(['历史','https://www.bilibili.com/account/history']);
    if (site === 'x') {
      loginVisible = !!$('a[data-testid="loginButton"],a[href="/i/flow/login"]');
      links.push(loginVisible ? ['登录','https://x.com/i/flow/login'] : ['书签','https://x.com/i/bookmarks']);
    }
    if (site === 'd') links.push(['我的','https://www.douyin.com/user/self']);
    if (site === 'r') {
      const me = local($('.side-bar a[href*="/user/profile/"],nav a[href^="/user/profile/"]')?.getAttribute('href'));
      if (me) links.push(['我的',me.href]);
    }
    const signature = JSON.stringify(links);
    if (lastNav === signature) return;
    lastNav = signature;
    nav.replaceChildren(...links.map(([t,u],i) => anchor(i ? '' : 'current',t,u)));
  }
  function setMode(mode) {
    const next = mode === 'cover';
    if (root.getAttribute('data-offfeed') !== mode) root.setAttribute('data-offfeed',mode);
    if (next && !panel.isConnected) root.append(panel);
    if (next && !cover) {
      for (const v of all('video,audio')) if (!v.paused) v.pause();
      query.value = '';
      page.scrollTop = 0;
      query.focus({preventScroll:true});
    }
    cover = next;
  }
  // X uses one URL for both timelines. Keep it covered until Following is
  // selected and the previous timeline has been replaced.
  function exposeFollowing(now) {
    let tab, postSelector;
    if (type === 'xtab') {
      const bar = $('[data-testid="primaryColumn"] [role=tablist]') || $('main header [role=tablist],main [role=tablist]');
      const tabs = bar ? all('[role=tab]',bar).slice(0,2) : [];
      tab = tabs.find(t => /^(Following|正在关注|正在關注|已关注|已關注|关注中|跟隨中|跟随中|關注中|关注|關注|フォロー中)$/i.test(label(t)));
      if (tab) {
        for (const t of tabs) {
          const other = t !== tab && (tabs[0] === t || /^(For you|为你推荐|爲你推薦|為你推薦|推荐|推薦)$/i.test(label(t)));
          if (t.hasAttribute('data-offfeed-foryou') !== other) t.toggleAttribute('data-offfeed-foryou',other);
        }
      }
      postSelector = '[data-testid="primaryColumn"] article a[href*="/status/"] time';
    } else {
      tab = rTab();
      postSelector = '#exploreFeeds .note-item a.cover';
    }
    if (!tab) {switched = 0;return false;}
    if (!tab.matches('[aria-selected=true],.active,.selected,.channel-active,[aria-current=page]')) {
      switched = 0;
      if (!cover) entered = now;
      if (now-lastClick > 1500 && now-entered < 9000) {
        oldPosts = new Set(all(postSelector).map(t => t.closest('a')?.href).filter(Boolean));
        lastClick = now;
        tab.click();
      }
      return false;
    }
    if (!switched) switched = now;
    if (now-switched < 450) return false;
    if (oldPosts.size) {
      const posts = all(postSelector).map(t => t.closest('a')?.href).filter(Boolean);
      if (posts.length && posts.every(id => oldPosts.has(id))) return false;
      if (!posts.length && now-switched < 1000) return false;
      oldPosts.clear();
    }
    return true;
  }
  // X renders a recommended continuation after some conversations. The heading
  // and all subsequent cells in that continuation are hidden, not the replies.
  function trimConversation() {
    const column = $('[data-testid="primaryColumn"]');
    if (!column) return;
    const cells = all('[data-testid="cellInnerDiv"]',column);
    let below = false;
    for (const cell of cells) {
      const title = $('[role=heading],h2',cell);
      if (title && !title.closest('article') && /^(Discover more|More posts|Relevant posts|探索更多|发现更多|發現更多|查看更多帖子|更多推文|更多貼文|相关推荐|相關推薦)$/i.test(txt(title))) below = true;
      if (below && !cell.hasAttribute('data-offfeed-related')) cell.setAttribute('data-offfeed-related','');
    }
  }
  function sync() {
    queued = false;
    const now = performance.now(), href = location.href;
    if (href !== current) {
      loginVisible = false;
      current = href;
      const next = nextRoute(href);
      if (next !== type || next === 'detail') {
        for (const node of all('[data-offfeed-related],[data-offfeed-foryou]')) {
          node.removeAttribute('data-offfeed-related');
          node.removeAttribute('data-offfeed-foryou');
        }
        entered = now;
        switched = 0;
        lastClick = -Infinity;
        oldPosts.clear();
        status.textContent = '';
      }
      type = next;
    }
    if (type === 'home' || type === 'xtab' || type === 'rtab') {
      const isTab = type !== 'home';
      if (isTab && exposeFollowing(now)) { setMode('tab'); return; }
      setMode('cover');
      updateNav();
      const title = !isTab ? '今天想找什么？' : now-entered < 9500 ? '正在打开关注页…' : '未能打开关注页';
      if (h.textContent !== title) h.textContent = title;
      if (isTab && now-entered >= 9500 && !status.textContent)
        status.textContent = '请确认已登录，或刷新页面重试。';
      return;
    }
    setMode(type);
    if (site === 'x' && type === 'detail') trimConversation();
    if (site === 'd') {
      for (const e of all('#douyin-navigation [role=link],#douyin-navigation a,[data-e2e="douyin-navigation"] [role=button]')) {
        const hide = /^(精选|推荐|热点|熱門|精選|推薦)$/.test(label(e));
        if (hide !== e.hasAttribute('data-offfeed-dy-entry')) e.toggleAttribute('data-offfeed-dy-entry',hide);
      }
    }
  }
  function queue() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(sync);
  }
  function isCovered() {
    if (!root) return false;
    if (current !== location.href) sync();
    return cover;
  }
  function directVideo() {
    if (site !== 'd' || type !== 'detail') return false;
    return /^\/(?:video\/|note\/|$|jingxuan|recommend)/.test(location.pathname);
  }
  const editing = target => target?.isContentEditable || target?.closest?.('input,textarea,select,[role=textbox]');
  // While on the replacement start page, prevent site hotkeys and scroll
  // listeners from advancing a player behind the search box.
  for (const event of ['keydown','keypress','keyup','wheel','touchmove']) {
    window.addEventListener(event,e => {
      if (isCovered()) {
        e.stopImmediatePropagation();
        if (e.target !== panel && event === 'keydown' && !e.metaKey && !e.ctrlKey && !e.altKey &&
            !['Tab','Shift','Escape'].includes(e.key)) query.focus({preventScroll:true});
        return;
      }
      if (directVideo() && !editing(e.target) && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const wheel = event === 'wheel' && e.target?.closest?.('xg-player,.xgplayer,#sliderVideo,[data-e2e="feed-active-video"]');
        if (wheel || ['ArrowDown','ArrowUp','PageDown','PageUp','j','k'].includes(e.key)) {
          e.preventDefault();
          e.stopImmediatePropagation();
        }
      }
    },{capture:true,passive:false});
  }
  window.addEventListener('play',e => {
    if (e.target instanceof HTMLMediaElement && isCovered()) e.target.pause();
  },true);
  // Stop automatic transitions on standalone videos. Do not alter saved site settings.
  window.addEventListener('ended',e => {
    if (!(e.target instanceof HTMLVideoElement) || isCovered()) return;
    const oneBili = site === 'b' && /^\/video\//.test(location.pathname) &&
      e.target.closest('#bilibili-player,.bpx-player-container,.bili-video-player') &&
      !$('.video-pod,.video-sections-content-list,.multi-page,.list-box');
    if (oneBili || directVideo()) e.stopImmediatePropagation();
  },true);
  function start() {
    root = document.documentElement;
    root.setAttribute('data-offfeed-site',site);
    if (typeof GM_addStyle === 'function') GM_addStyle(globalCSS);
    else root.append(el('style','',globalCSS));
    sync();
    for (const event of ['popstate','hashchange','pageshow']) window.addEventListener(event,sync,true);
    window.navigation?.addEventListener('currententrychange',queue);
    const observer = new MutationObserver(() => {
      if (location.href !== current || (cover && !panel.isConnected)) { sync(); return; }
      if (type === 'xtab' || type === 'rtab' || (site === 'r' && cover) ||
          (site === 'x' && (type === 'detail' || (cover && !loginVisible)))) queue();
    });
    observer.observe(root,{subtree:true,childList:true,attributes:true,attributeFilter:['aria-selected','aria-current']});
    // Fallback for history state changes without DOM updates, and delayed tab mounting.
    setInterval(() => {
      if (location.href !== current || (cover && (!panel.isConnected || type !== 'home')) ||
          (type === 'rtab' && !document.hidden)) sync();
    },350);
    if (site === 'd') {
      const navWatch = new MutationObserver(() => {
        if ($('#douyin-navigation,[data-e2e="douyin-navigation"]')) {navWatch.disconnect();queue();}
      });
      navWatch.observe(root,{subtree:true,childList:true});
    }
  }
  if (document.documentElement) start();
  else {
    const boot = new MutationObserver(() => {
      if (document.documentElement) {boot.disconnect();start();}
    });
    boot.observe(document,{childList:true});
  }
})();
