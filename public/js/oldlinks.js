// Links from before each class had its own page looked like /#class-3.
(function () {
  const h = location.hash.slice(1), l = /^lesson-(\d+)$/.exec(h), c = /^class-([1-9]\d?)$/.exec(h);
  const to = { courses: '/classes', kana: '/hiragana', vocabulary: '/words', kanji: '/kanji', 'mock-test': '/n5-practice-test', 'live-classes': '/live-classes', 'japan-guide': '/japan-guide' }[h]
    || (c && c[1] <= 13 ? (c[1] < 5 ? '/' + h : '/lesson-' + Math.floor((c[1] - 2) / 3)) : l && l[1] >= 1 && l[1] <= 10 ? '/' + h : '');
  if (to) location.replace(to);
})();
