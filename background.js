// Alt+D でダーク表示を切り替え。
// iPhone 偽装: declarativeNetRequest で User-Agent ヘッダを差し替える。

const IPHONE_UA =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) ' +
  'AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';

const RULE_ID = 1;

async function syncUaRule() {
  const { uaMobile } = await chrome.storage.local.get({ uaMobile: false });
  if (uaMobile) {
    await chrome.declarativeNetRequest.updateDynamicRules({
      removeRuleIds: [RULE_ID],
      addRules: [
        {
          id: RULE_ID,
          priority: 1,
          action: {
            type: 'modifyHeaders',
            requestHeaders: [
              { header: 'user-agent', operation: 'set', value: IPHONE_UA },
              { header: 'sec-ch-ua', operation: 'remove' },
              { header: 'sec-ch-ua-mobile', operation: 'remove' },
              { header: 'sec-ch-ua-platform', operation: 'remove' },
            ],
          },
          condition: {
            urlFilter: '||member.studying.jp',
            resourceTypes: [
              'main_frame',
              'sub_frame',
              'stylesheet',
              'script',
              'image',
              'font',
              'object',
              'xmlhttprequest',
              'ping',
              'media',
              'websocket',
              'other',
            ],
          },
        },
      ],
    });
  } else {
    await chrome.declarativeNetRequest.updateDynamicRules({
      removeRuleIds: [RULE_ID],
    });
  }
}

chrome.runtime.onInstalled.addListener(syncUaRule);
chrome.runtime.onStartup.addListener(syncUaRule);
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && 'uaMobile' in changes) syncUaRule();
});

chrome.commands.onCommand.addListener((command) => {
  if (command !== 'toggle-dark') return;
  chrome.storage.local.get({ enabled: true }, (result) => {
    chrome.storage.local.set({ enabled: !result.enabled });
  });
});
