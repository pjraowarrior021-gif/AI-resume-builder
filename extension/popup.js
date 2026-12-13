const statusEl = document.getElementById('status');
const fileEl = document.getElementById('file');

fileEl.addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    const profile = JSON.parse(await file.text());
    await chrome.storage.local.set({ foliopressProfile: profile });
    statusEl.textContent = `Loaded profile: ${profile?.personal?.fullName || 'Ready'}`;
  } catch {
    statusEl.textContent = 'Invalid JSON file.';
  }
});

document.getElementById('fill').addEventListener('click', async () => {
  const { foliopressProfile } = await chrome.storage.local.get('foliopressProfile');
  if (!foliopressProfile) {
    statusEl.textContent = 'Import foliopress-autofill.json first.';
    return;
  }
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) return;
  const [{ result }] = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    files: ['content.js'],
  });
  await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: (p) => window.__foliopressFill && window.__foliopressFill(p),
    args: [foliopressProfile],
  });
  statusEl.textContent = result ? `Autofilled fields (${result})` : 'Autofilled matching fields.';
});

document.getElementById('clip').addEventListener('click', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const target = `https://foliopress-studio.vercel.app/?jobUrl=${encodeURIComponent(tab?.url || '')}`;
  chrome.tabs.create({ url: target });
});
