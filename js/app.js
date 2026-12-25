/* ============================================================
   AIRadar · app.js
   data/items.json → filter (category · pricing · search) → cards
   ============================================================ */
(function () {
  'use strict';

  var CATEGORY_LABEL = {
    audio: '오디오·음악',
    image_video: '이미지·영상',
    coding: '코딩·웹',
    design_productivity: '디자인·생산성'
  };

  var PRICING_LABEL = {
    free: '완전 무료',
    open_source: '오픈소스',
    freemium: '무료 플랜'
  };

  var state = { category: 'all', pricing: 'all', query: '' };
  var ALL_ITEMS = [];
  var META = {};

  var $ = function (sel) { return document.querySelector(sel); };
  var grid = $('#grid');
  var empty = $('#empty');
  var searchInput = $('#search');
  var searchClear = $('#searchClear');
  var resultCount = $('#resultCount');
  var resetFilters = $('#resetFilters');
  var emptyReset = $('#emptyReset');
  var categoryPills = $('#categoryPills');
  var pricingPills = $('#pricingPills');

  function norm(s) {
    return String(s == null ? '' : s).normalize('NFC').toLowerCase();
  }

  function svgIcon(pathD) {
    var ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    var p = document.createElementNS(ns, 'path');
    p.setAttribute('d', pathD);
    svg.appendChild(p);
    return svg;
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function matches(item) {
    if (state.category !== 'all' && item.category !== state.category) return false;
    if (state.pricing !== 'all' && item.pricing_type !== state.pricing) return false;
    if (state.query) {
      var hay = norm([item.name, item.summary].concat(item.tags || []).join(' '));
      var tokens = state.query.split(/\s+/).filter(Boolean);
      for (var i = 0; i < tokens.length; i++) {
        if (hay.indexOf(tokens[i]) === -1) return false;
      }
    }
    return true;
  }

  function buildCard(item) {
    var card = el('article', 'card' + (item.featured ? ' is-featured' : ''));
    card.dataset.id = item.id;
    card.dataset.category = item.category;
    card.dataset.pricing = item.pricing_type;

    // top row: category + badges
    var top = el('div', 'card-top');
    var chip = el('span', 'cat-chip');
    chip.dataset.cat = item.category;
    chip.appendChild(el('span', 'dot'));
    chip.appendChild(document.createTextNode(CATEGORY_LABEL[item.category] || item.category));
    top.appendChild(chip);

    var badges = el('span', 'badges');
    if (item.featured) badges.appendChild(el('span', 'badge badge-featured', '추천'));
    badges.appendChild(el('span', 'badge badge-' + item.pricing_type, PRICING_LABEL[item.pricing_type] || item.pricing_type));
    top.appendChild(badges);
    card.appendChild(top);

    // name
    card.appendChild(el('h3', null, item.name));

    // summary
    card.appendChild(el('p', 'card-summary', item.summary));

    // free tier detail
    var freeBox = el('div', 'free-box');
    freeBox.appendChild(el('span', 'free-label', '무료 조건'));
    freeBox.appendChild(el('p', 'free-text', item.free_tier_detail));
    card.appendChild(freeBox);

    // tags
    var tags = el('div', 'tags');
    (item.tags || []).forEach(function (t) {
      tags.appendChild(el('span', 'tag', t));
    });
    card.appendChild(tags);

    // footer: verified date + link (affiliate_url || url)
    var foot = el('div', 'card-foot');
    var verified = el('span', 'verified');
    verified.appendChild(svgIcon('M5 12.5l4.2 4.2L19 7'));
    verified.appendChild(document.createTextNode((item.verified_at || META.updated_at || '') + ' 확인'));
    foot.appendChild(verified);

    var href = item.affiliate_url || item.url;
    var isAffiliate = Boolean(item.affiliate_url);
    var link = el('a', 'card-link' + (isAffiliate ? ' is-affiliate' : ''));
    link.href = href;
    link.target = '_blank';
    link.rel = isAffiliate ? 'sponsored nofollow noopener' : 'noopener';
    link.dataset.role = isAffiliate ? 'affiliate' : 'official';
    link.setAttribute('aria-label', item.name + (isAffiliate ? ' 제휴 링크' : ' 공식 사이트') + ' 열기 (새 창)');
    link.appendChild(document.createTextNode(isAffiliate ? '제휴 링크' : '공식 사이트'));
    link.appendChild(svgIcon('M7 17L17 7M9 7h8v8'));
    foot.appendChild(link);

    card.appendChild(foot);
    return card;
  }

  function render() {
    var list = ALL_ITEMS.filter(matches);
    // stable sort: featured first
    list = list
      .map(function (item, idx) { return { item: item, idx: idx }; })
      .sort(function (a, b) {
        var fa = a.item.featured ? 0 : 1;
        var fb = b.item.featured ? 0 : 1;
        return fa - fb || a.idx - b.idx;
      })
      .map(function (x) { return x.item; });

    grid.textContent = '';
    var frag = document.createDocumentFragment();
    list.forEach(function (item) { frag.appendChild(buildCard(item)); });
    grid.appendChild(frag);
    grid.setAttribute('aria-busy', 'false');

    var isEmpty = list.length === 0;
    grid.hidden = isEmpty;
    empty.hidden = !isEmpty;

    // result count
    resultCount.textContent = '';
    resultCount.appendChild(el('strong', null, list.length + '개'));
    resultCount.appendChild(document.createTextNode(' 표시 · 전체 ' + ALL_ITEMS.length + '개'));

    var filtered = state.category !== 'all' || state.pricing !== 'all' || state.query !== '';
    resetFilters.hidden = !filtered;

    // pills state
    Array.prototype.forEach.call(categoryPills.querySelectorAll('.pill'), function (b) {
      var on = b.dataset.cat === state.category;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    Array.prototype.forEach.call(pricingPills.querySelectorAll('.pill'), function (b) {
      var on = b.dataset.price === state.pricing;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });

    searchClear.hidden = !searchInput.value;
  }

  function setMeta() {
    var updated = META.updated_at || '';
    var count = typeof META.count === 'number' ? META.count : ALL_ITEMS.length;

    $('#footerBadge').textContent = '마지막 업데이트: ' + updated + ' · ' + count + '개 항목';
    $('#topVerifiedText').textContent = updated + ' 기준 ' + count + '개';
    $('#statCount').textContent = String(count);
    $('#statDate').textContent = updated;

    var cats = {};
    ALL_ITEMS.forEach(function (i) { cats[i.category] = true; });
    $('#statCats').textContent = String(Object.keys(cats).length);
  }

  function resetAll() {
    state.category = 'all';
    state.pricing = 'all';
    state.query = '';
    searchInput.value = '';
    render();
    searchInput.focus({ preventScroll: true });
  }

  function bindEvents() {
    categoryPills.addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-cat]');
      if (!btn) return;
      state.category = btn.dataset.cat;
      render();
    });

    pricingPills.addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-price]');
      if (!btn) return;
      state.pricing = btn.dataset.price;
      render();
    });

    searchInput.addEventListener('input', function () {
      state.query = norm(searchInput.value.trim());
      render();
    });

    searchClear.addEventListener('click', function () {
      searchInput.value = '';
      state.query = '';
      render();
      searchInput.focus();
    });

    resetFilters.addEventListener('click', resetAll);
    emptyReset.addEventListener('click', resetAll);

    // "/" focuses search on desktop
    document.addEventListener('keydown', function (e) {
      if (e.key === '/' && document.activeElement !== searchInput) {
        e.preventDefault();
        searchInput.focus();
      }
      if (e.key === 'Escape' && document.activeElement === searchInput && searchInput.value) {
        searchInput.value = '';
        state.query = '';
        render();
      }
    });
  }

  function showError(msg) {
    grid.setAttribute('aria-busy', 'false');
    grid.textContent = '';
    grid.hidden = true;
    empty.hidden = false;
    empty.querySelector('.empty-title').textContent = '목록을 불러오지 못했어요';
    empty.querySelector('.empty-sub').textContent = msg || '잠시 후 새로고침해 주세요.';
    resultCount.textContent = '불러오기 실패';
    $('#footerBadge').textContent = '마지막 업데이트: 확인 불가 · 0개 항목';
    $('#topVerifiedText').textContent = '오프라인';
  }

  function init() {
    bindEvents();
    fetch('data/items.json', { cache: 'no-store' })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (data) {
        if (!data || !Array.isArray(data.items)) throw new Error('데이터 형식이 올바르지 않습니다.');
        ALL_ITEMS = data.items;
        META = data.meta || {};
        setMeta();
        render();
      })
      .catch(function (err) {
        showError('데이터를 불러오지 못했습니다 (' + err.message + ').');
      });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
