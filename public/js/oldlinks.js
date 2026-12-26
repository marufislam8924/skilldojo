// Links from before each class had its own page looked like /#class-3.
(function () {
  const h = location.hash.slice(1), l = /^lesson-(\d+)$/.exec(h);
  const to = { courses: '/classes', kana: '/hiragana', vocabulary: '/words', kanji: '/kanji', 'mock-test': '/n5-practice-test', 'live-classes': '/live-classes', 'japan-guide': '/japan-guide' }[h]
    || (/^class-([1-9]|1[0-3])$/.test(h) ? '/' + h : l && l[1] >= 1 && l[1] <= 3 ? '/class-' + (2 + l[1] * 3) : '');
  if (to) location.replace(to);
})();
