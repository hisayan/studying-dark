// ページ内 JavaScript が見る navigator も iPhone に偽装する（MAIN world）。
// 有効かどうかは content.js が localStorage に同期したフラグで判定する。
// document_start で同期的に読めるので、サイトの判定スクリプトより先に効く。

(function () {
  var enabled = false;
  try {
    enabled = window.localStorage.getItem('studyingDarkUaMobile') === '1';
  } catch (e) {
    enabled = false;
  }
  if (!enabled) return;

  var UA =
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) ' +
    'AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';

  function define(name, value) {
    try {
      Object.defineProperty(window.navigator, name, {
        get: function () { return value; },
        configurable: true,
      });
    } catch (e) { /* 失敗しても他は続ける */ }
  }

  define('userAgent', UA);
  define('appVersion', UA.replace(/^Mozilla\//, ''));
  define('platform', 'iPhone');
  define('vendor', 'Apple Computer, Inc.');
  define('maxTouchPoints', 5);
  define('standalone', false);
  // iOS Safari には userAgentData が無い。デスクトップ Chrome の値が残ると
  // 矛盾するので、モバイルとして一貫した値を返す。
  define('userAgentData', {
    brands: [],
    mobile: true,
    platform: 'iOS',
    getHighEntropyValues: function () {
      return Promise.resolve({
        architecture: '',
        bitness: '',
        brands: [],
        fullVersionList: [],
        mobile: true,
        model: 'iPhone',
        platform: 'iOS',
        platformVersion: '18.0',
        uaFullVersion: '',
        wow64: false,
      });
    },
    toJSON: function () {
      return { brands: [], mobile: true, platform: 'iOS' };
    },
  });
})();
