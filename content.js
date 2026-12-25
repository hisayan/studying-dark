// 保存された設定を読み、html 要素にクラスを付ける。
// document_start で走るので、画面が白く光る前に適用される。

function apply(enabled) {
  document.documentElement.classList.toggle('studying-dark', enabled);
}

chrome.storage.local.get({ enabled: true }, (result) => {
  apply(result.enabled);
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes.enabled) {
    apply(changes.enabled.newValue);
  }
});

// iPhone 偽装の有効/無効を、MAIN world の ua-spoof.js が読める
// localStorage フラグに同期する。切り替え後は再読み込みで効く。
function syncUaFlag(uaMobile) {
  try {
    window.localStorage.setItem('studyingDarkUaMobile', uaMobile ? '1' : '0');
  } catch (e) { /* localStorage が使えない場合はヘッダ偽装のみ */ }
}

chrome.storage.local.get({ uaMobile: false }, (result) => {
  syncUaFlag(result.uaMobile);
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes.uaMobile) {
    syncUaFlag(changes.uaMobile.newValue);
  }
});

// 再生開始直後、マウスがコントロールバー上に止まっていると
// hover でバーがすぐ再表示されてしまう。バーからマウスが
// 一度離れるまで表示を抑える。
document.addEventListener('play', (event) => {
  const player = event.target.closest && event.target.closest('.video-js');
  if (!player) return;
  player.classList.add('studying-dark-suppress-bar');
  const bar = player.querySelector('.vjs-control-bar');
  if (!bar) return;
  const clear = () => {
    player.classList.remove('studying-dark-suppress-bar');
    bar.removeEventListener('mouseleave', clear);
  };
  bar.addEventListener('mouseleave', clear);
}, true);

// マウスが止まっている間は、再生中のコントロールバーを隠し続ける。
// マウスを動かしたら解除され、下端ホバーで表示できる。
let studyingDarkLastMove = Date.now();
document.addEventListener('mousemove', () => {
  studyingDarkLastMove = Date.now();
  document.querySelectorAll('.video-js.studying-dark-suppress-bar')
    .forEach((player) => player.classList.remove('studying-dark-suppress-bar'));
}, true);
setInterval(() => {
  if (Date.now() - studyingDarkLastMove < 800) return;
  document.querySelectorAll('.video-js.vjs-playing')
    .forEach((player) => player.classList.add('studying-dark-suppress-bar'));
}, 300);

// CSS で負ける場合に備え、止まっている間は inline style でも隠す。
setInterval(() => {
  const stationary = Date.now() - studyingDarkLastMove >= 800;
  document.querySelectorAll('.video-js.vjs-playing .vjs-control-bar')
    .forEach((bar) => {
      if (stationary) bar.style.setProperty('opacity', '0', 'important');
      else bar.style.removeProperty('opacity');
    });
}, 200);
