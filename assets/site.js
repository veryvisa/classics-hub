// 语言记忆、原文显隐、问题地图按家筛选、吸顶高度、窄屏门图。无外网请求。
(function () {
  var S = { get: function (k) { try { return localStorage.getItem(k) } catch (e) { return null } },
            set: function (k, v) { try { localStorage.setItem(k, v) } catch (e) {} } };
  document.querySelectorAll('.lang a').forEach(function (a) {
    a.addEventListener('click', function () {
      S.set('ch-lang', a.dataset.lang);
      if (location.hash) a.href = a.getAttribute('href').split('#')[0] + location.hash;  // 换文字后留在同一节
    });
  });

  // 吸顶部分的实际高度交给样式：筛选条贴着页头下沿，跳锚点时标题不被盖住
  var head = document.querySelector('header'), filt = document.querySelector('.filter');
  function stick() {
    var root = document.documentElement.style;
    if (head) root.setProperty('--hdr', (getComputedStyle(head).position === 'sticky' ? head.offsetHeight : 0) + 'px');
    if (filt) root.setProperty('--flt', filt.offsetHeight + 'px');
  }

  // 门图：放不下横排时（字会缩到 11px 以下）改成一列竖排；宽回来就还原
  var doors = [].map.call(document.querySelectorAll('svg.door'), function (svg) {
    var saved = [];
    function put(el, attrs) {
      for (var k in attrs) { saved.push([el, k, el.getAttribute(k)]); el.setAttribute(k, attrs[k]) }
    }
    return function () {
      var box = svg.parentNode, cs = getComputedStyle(box);
      var narrow = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) < 624;  // 680 × 11 ÷ 12（最小字号）
      if (narrow === svg.classList.contains('narrow')) return;
      svg.classList.toggle('narrow', narrow);
      if (!narrow) { saved.splice(0).reverse().forEach(function (s) { s[0].setAttribute(s[1], s[2]) }); return }
      var links = svg.querySelectorAll('a'), lines = svg.querySelectorAll('line'), core = svg.querySelector('.core'), sub = svg.querySelector('.sub');
      put(svg, { viewBox: '0 0 280 ' + (130 + links.length * 76) });
      put(svg.querySelector('circle'), { cx: 140, cy: 56 });
      put(core, { x: 140, y: sub ? 62 : 72 });
      if (sub) put(sub, { x: 140, y: 90 });
      [].forEach.call(links, function (a, i) {
        var mid = 160 + i * 76, texts = a.querySelectorAll('text');
        put(lines[i], { x1: 140, y1: i ? mid - 76 : 56, x2: 140, y2: mid });
        put(a.querySelector('rect'), { x: 8, y: mid - 30, width: 264 });
        put(texts[0], { x: 140, y: mid - 4 });
        put(texts[1], { x: 140, y: mid + 17 });
      });
    };
  });
  function layout() { stick(); doors.forEach(function (f) { f() }) }
  window.addEventListener('resize', layout);
  layout();
  var t = document.getElementById('orig-toggle');
  function paint() {
    var hide = S.get('ch-hide-orig') === '1';
    document.body.classList.toggle('hide-orig', hide);
    if (t) t.textContent = hide ? t.dataset.show : t.dataset.hide;
  }
  if (t) t.addEventListener('click', function () { S.set('ch-hide-orig', S.get('ch-hide-orig') === '1' ? '0' : '1'); paint() });
  paint();
  var btns = document.querySelectorAll('.filter button');
  btns.forEach(function (b) {
    b.addEventListener('click', function () {
      btns.forEach(function (x) { x.classList.toggle('on', x === b) });
      document.querySelectorAll('.cell').forEach(function (c) {
        c.style.display = (b.dataset.b === 'all' || c.dataset.b === b.dataset.b) ? '' : 'none';
      });
    });
  });
})();

// 扩展区生僻字（𦈎、𢽾…）：字形在 ClassicsExt 子集里（bin/extglyph.py）。Chromium（实测 143）在字体栈中段的 unicode-range 字体
// 下载完后不重新排字，先画成方框的字一直是方框；这里按本页正文主动加载需要的分片，载完给 html 加 xg（换一种字体描述＝重新排字）。
// Safari 不需要；没有这些字的页面 load 返回空，不加类、不下载。classics-extglyph-render-1130g
(function () {
  var d = document;
  if (!d.fonts || !d.fonts.load) return;
  d.fonts.load('1em ClassicsExt', d.body.textContent).then(function (f) {
    if (f && f.length) d.documentElement.classList.add('xg');
  }, function () {});
})();
