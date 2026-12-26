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
  // 再生開始時にプレイヤーへフォーカスを移し、左右キーシークが効くようにする。
  if (!player.contains(document.activeElement)) {
    if (!player.hasAttribute('tabindex')) player.setAttribute('tabindex', '-1');
    player.focus({ preventScroll: true });
  }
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

// 左右キーで 10 秒巻き戻し／早送り（モバイルモードでも効くように）。
// 最後に操作したプレイヤーが対象。プレイヤーの外をクリックしたら対象から外れる。
// フォーカスだけでは再生直後に効かないことがあったため、この形にしている。
let studyingDarkLastPlayer = null;
document.addEventListener('click', (event) => {
  const player = event.target.closest && event.target.closest('.video-js');
  studyingDarkLastPlayer = player || null;
}, true);
document.addEventListener('play', (event) => {
  const player = event.target.closest && event.target.closest('.video-js');
  if (player) studyingDarkLastPlayer = player;
}, true);

document.addEventListener('keydown', (event) => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  if (event.metaKey || event.ctrlKey || event.altKey) return;
  const target = event.target;
  if (target && (target.isContentEditable ||
      /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName || ''))) return;
  const active = document.activeElement;
  const focusedPlayer = active && active.closest && active.closest('.video-js');
  const player = focusedPlayer || studyingDarkLastPlayer;
  if (!player || !document.contains(player)) return;
  const video = player.querySelector('video');
  if (!video || !isFinite(video.duration)) return;
  event.preventDefault();
  event.stopPropagation();
  const delta = event.key === 'ArrowLeft' ? -10 : 10;
  video.currentTime = Math.min(
    Math.max(0, video.currentTime + delta),
    video.duration
  );
}, true);
