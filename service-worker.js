const MENU_SEARCH_BIBLE = 'search-bible-selection';

async function appendBackgroundLog(level, message) {
  try {
    const { bgLogs = [] } = await chrome.storage.session.get('bgLogs');
    const entry = {
      ts: new Date().toISOString(),
      level,
      message
    };
    const next = [...bgLogs.slice(-99), entry];
    await chrome.storage.session.set({ bgLogs: next });
  } catch (err) {
    console.error('Failed to record background log:', err);
  }
}

async function configureSidePanel() {
  try {
    await chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });
  } catch (err) {
    console.error('setPanelBehavior failed:', err);
    await appendBackgroundLog('error', `setPanelBehavior failed: ${err.message}`);
  }
}

configureSidePanel();

chrome.runtime.onInstalled.addListener(async (details) => {
  await configureSidePanel();
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: MENU_SEARCH_BIBLE,
      title: 'Search "%s" in Chrome Bible Extension',
      contexts: ['selection']
    });
  });
  const manifest = chrome.runtime.getManifest();
  await appendBackgroundLog(
    'info',
    `Extension v${manifest.version} installed/updated (${details.reason}).`
  );
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId !== MENU_SEARCH_BIBLE || !tab) return;
  const query = (info.selectionText || '').trim();
  if (!query) return;

  // Store pending query first, then open side panel immediately within the user gesture
  const openPromise = chrome.sidePanel.open({ windowId: tab.windowId });
  await chrome.storage.session.set({
    pendingContextSearch: {
      query,
      ts: Date.now()
    }
  });
  await openPromise;
  await appendBackgroundLog('info', `Opened side panel from context menu search: "${query}"`);

  // Flash badge briefly to confirm context menu action
  await chrome.action.setBadgeText({ text: 'GO' });
  await chrome.action.setBadgeBackgroundColor({ color: '#2563eb' });
  setTimeout(async () => {
    try {
      await chrome.action.setBadgeText({ text: '' });
    } catch {
      // Ignore if SW restarted
    }
  }, 1500);
});
