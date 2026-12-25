const toggle = document.getElementById('toggle');
const uaToggle = document.getElementById('ua-toggle');

chrome.storage.local.get({ enabled: true, uaMobile: false }, (result) => {
  toggle.checked = result.enabled;
  uaToggle.checked = result.uaMobile;
});

toggle.addEventListener('change', () => {
  chrome.storage.local.set({ enabled: toggle.checked });
});

uaToggle.addEventListener('change', () => {
  chrome.storage.local.set({ uaMobile: uaToggle.checked });
});
