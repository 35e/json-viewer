export const DEFAULTS = {
  enabled: true,
  theme: 'auto',
  expandDepth: 2,
  sniffPlainText: true,
  linkifyUrls: true,
  maxAutoFormatBytes: 8_000_000,
};

export function mergeOptions(stored) {
  const out = {};
  for (const key of Object.keys(DEFAULTS)) {
    out[key] = stored && Object.prototype.hasOwnProperty.call(stored, key)
      ? stored[key]
      : DEFAULTS[key];
  }
  return out;
}

export function getOptions() {
  return new Promise((resolve) => {
    try {
      chrome.storage.sync.get(DEFAULTS, (items) => {
        resolve(mergeOptions(chrome.runtime.lastError ? null : items));
      });
    } catch {
      resolve(mergeOptions(null));
    }
  });
}

export function setOptions(patch) {
  return new Promise((resolve) => {
    try {
      chrome.storage.sync.set(patch, () => resolve(!chrome.runtime.lastError));
    } catch {
      resolve(false);
    }
  });
}
