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
