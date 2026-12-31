/* 반도체 벨트 아파트 공정 지도 (2026-11). 데이터: /assets/data/apt-belt.json (아파트공정/02_분석/make_site_data.py가 만든다) */
(function () {
  var STAGE = {
    base:   { label: '기초·터파기', color: '#F59E0B' },
    rise:   { label: '골조 상승',   color: '#F46D43' },
    top:    { label: '골조 완료',   color: '#3B82F6' },
    finish: { label: '마감 단계',   color: '#22A55B' },
    hold:   { label: '판독 보류',   color: '#94A3B8' }
  };
  // 단지별 페이지가 있는 단지 (id → 주소)
  var PAGE = { '23': '/apartments/yongin-prugio-onecluster/', '20': '/apartments/doosan-weve-central-yongin/', '13': '/apartments/anseong-ayang-yemizi/', '22': '/apartments/yongin-dunjeon-efete/' };
  var ORDER = ['base', 'rise', 'top', 'finish', 'hold'];
  var D, map, markers = {}, city = '전체';

  function el(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fmtYM(s) { return s ? s.replace('-', '.') : '-'; }

  function spark(series) {
    var w = 300, h = 90, p = 6, n = series.length;
    if (!n) return '';
    var xs = function (i) { return p + (w - 2 * p) * i / Math.max(1, n - 1); };
    var ys = function (v) { return h - p - (h - 2 * p) * v / 100; };
    var d = series.map(function (s, i) { return (i ? 'L' : 'M') + xs(i).toFixed(1) + ' ' + ys(s[1]).toFixed(1); }).join(' ');
    var ticks = '';
    series.forEach(function (s, i) { if (s[0].slice(4) === 'Q1') ticks += '<text x="' + xs(i).toFixed(1) + '" y="' + (h + 12) + '" font-size="10" text-anchor="middle" fill="#64748B">' + s[0].slice(0, 4) + '</text>'; });
    return '<svg viewBox="0 0 ' + w + ' ' + (h + 16) + '" class="apt-spark" role="img" aria-label="레이더 강반사 분기 그래프">' +
      '<line x1="' + p + '" x2="' + (w - p) + '" y1="' + ys(50) + '" y2="' + ys(50) + '" stroke="#CBD5E1" stroke-dasharray="3 3"/>' +
      '<path d="' + d + '" fill="none" stroke="#F46D43" stroke-width="2"/>' + ticks + '</svg>';
  }

  function panel(it) {
    var st = STAGE[it.stage];
    el('aptPanel').innerHTML =
      '<div class="apt-p-head"><span class="apt-dot" style="background:' + st.color + '"></span>' + esc(st.label) + '</div>' +
      '<h3>' + esc(it.name) + '</h3>' +
      '<div class="apt-p-meta">' + esc(it.city) + ' · ' + it.units.toLocaleString() + '세대(해당 공고의 공급 세대) · 입주예정 ' + fmtYM(it.movein) +
      (it.months_left != null ? ' · <b>' + (it.months_left >= 0 ? it.months_left + '개월 남음' : '입주예정월 경과') + '</b>' : '') + '</div>' +
      '<div class="apt-p-imgs"><figure><img src="/assets/img/apt/' + it.id + '_2022.jpg" alt="2022년 영상" loading="lazy"><figcaption>2022년 가을</figcaption></figure>' +
      '<figure><img src="/assets/img/apt/' + it.id + '_2026.jpg" alt="최근 영상" loading="lazy"><figcaption>최근</figcaption></figure></div>' +
      '<div class="apt-p-chart"><div class="apt-p-ct">레이더 강반사 화소 비율(%, 분기 중앙값)</div>' + spark(it.series) + '</div>' +
      '<p class="apt-p-read">' + esc(it.reading) + '</p>' +
      (PAGE[it.id] ? '<a class="apt-p-cta" href="' + PAGE[it.id] + '">이 단지 공사 과정 자세히 보기 &rarr;</a>'
        : '<a class="apt-p-cta" href="/about/#contact">이 단지 공정 리포트 받아보기 &rarr;</a>');
  }

  function visible(it) { return city === '전체' || it.city === city; }

  function draw() {
    var items = D.items.filter(visible);
    // stats
    var cnt = {}; ORDER.forEach(function (k) { cnt[k] = 0; });
    var units = 0; items.forEach(function (it) { cnt[it.stage]++; units += it.units; });
    el('aptStats').innerHTML = '<div><b>' + items.length + '</b><span>단지</span></div><div><b>' + units.toLocaleString() + '</b><span>공급 세대(공고 기준)</span></div>' +
      ORDER.map(function (k) { return '<div><b style="color:' + STAGE[k].color + '">' + cnt[k] + '</b><span>' + STAGE[k].label + '</span></div>'; }).join('');
    // markers
    Object.keys(markers).forEach(function (id) {
      var it = markers[id].it, on = visible(it);
      if (on && !map.hasLayer(markers[id].m)) markers[id].m.addTo(map);
      if (!on && map.hasLayer(markers[id].m)) map.removeLayer(markers[id].m);
    });
    if (items.length) map.fitBounds(L.latLngBounds(items.map(function (it) { return [it.lat, it.lon]; })).pad(0.15));
    // table
    var rows = items.slice().sort(function (a, b) { return a.movein < b.movein ? -1 : a.movein > b.movein ? 1 : 0; });
    el('aptTable').querySelector('tbody').innerHTML = rows.map(function (it) {
      var st = STAGE[it.stage];
      return '<tr><td><a href="javascript:void(0)" data-id="' + it.id + '">' + esc(it.name) + '</a></td><td>' + esc(it.city) + '</td><td>' + it.units.toLocaleString() +
        '</td><td>' + fmtYM(it.movein) + '</td><td><span class="apt-dot" style="background:' + st.color + '"></span>' + st.label + '</td><td>' + (it.rise_start || '-') + '</td></tr>';
    }).join('');
  }

  function select(id) {
    var it = markers[id].it; panel(it);
    map.setView([it.lat, it.lon], Math.max(map.getZoom(), 13));
    markers[id].m.openTooltip();
    if (window.innerWidth < 900) el('aptPanel').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function init() {
    map = L.map('aptMap', { scrollWheelZoom: false }).setView([37.15, 127.12], 10);
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 17, attribution: 'Esri World Imagery (Esri, Maxar, Earthstar Geographics, GIS User Community)'
    }).addTo(map);
    D.items.forEach(function (it) {
      var m = L.circleMarker([it.lat, it.lon], { radius: 8, color: '#fff', weight: 2, fillColor: STAGE[it.stage].color, fillOpacity: 0.95 })
        .bindTooltip(esc(it.name) + ' · ' + STAGE[it.stage].label, { direction: 'top' })
        .on('click', function () { select(it.id); });
      markers[it.id] = { m: m, it: it };
    });
    var cities = ['전체'].concat(D.cities);
    el('aptFilter').innerHTML = cities.map(function (c) { return '<button type="button" data-c="' + esc(c) + '"' + (c === city ? ' class="on"' : '') + '>' + esc(c) + '</button>'; }).join('');
    el('aptFilter').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      city = b.getAttribute('data-c');
      Array.prototype.forEach.call(el('aptFilter').children, function (x) { x.classList.toggle('on', x === b); });
      draw();
    });
    el('aptTable').addEventListener('click', function (e) { var a = e.target.closest('a[data-id]'); if (a) select(a.getAttribute('data-id')); });
    el('aptLegend').innerHTML = ORDER.map(function (k) { return '<span><i style="background:' + STAGE[k].color + '"></i>' + STAGE[k].label + '</span>'; }).join('');
    el('aptUpdated').textContent = '기준일 ' + D.updated + ' (레이더 ' + D.radar_last + ').';
    draw();
  }

  function start() {
    if (!el('aptMap')) return;
    fetch('/assets/data/apt-belt.json?v=' + Date.now()).then(function (r) { return r.json(); }).then(function (d) { D = d; init(); })
      .catch(function () { el('aptPanel').innerHTML = '<div class="apt-panel-empty">데이터를 불러오지 못했습니다. 새로고침해 주세요.</div>'; });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
