const DEFAULTS = {
  bgTop: '#0c2f1d',
  bgBottom: '#050b08',
  cellBg: '#0e1811',
  cellBorder: '#146124',
  linkColor: '#47d75d',
  statusGreen: '#67d874',
  hideTitleGif: true,
  hideClockGif: true,
  bgImage: '',
  bgBlur: 8,
  tintOpacity: 0.75
};

const DARK_MODE = {
  bgTop: '#161b22',
  bgBottom: '#090c10',
  cellBg: '#0d1117',
  cellBorder: '#30363d',
  linkColor: '#58a6ff',
  statusGreen: '#3fb950',
  hideTitleGif: true,
  hideClockGif: true,
  bgImage: '',
  bgBlur: 8,
  tintOpacity: 0.85
};

const BLEAK = {
  bgTop: 'rgb(62, 96, 78)',
  bgBottom: 'rgb(47, 55, 51)',
  cellBg: 'rgb(54, 69, 58)',
  cellBorder: 'rgb(64, 89, 69)',
  linkColor: 'rgb(208, 251, 216)',
  statusGreen: 'rgb(207, 221, 209)',
  hideTitleGif: true,
  hideClockGif: true,
  hidePersonalInfo: true,
  bgImage: 'https://img.forbes.kz/forbes-photobank/media/2025-06-20/1679deab-3fda-4398-8d2f-6ec43b450d1c.webp',
  bgBlur: 12,
  tintOpacity: 0.71
};

const COLDOCEAN = {
  bgTop: 'rgb(124, 147, 181)',
  bgBottom: 'rgb(3, 18, 47)',
  cellBg: 'rgb(36, 54, 78)',
  cellBorder: 'rgb(72, 91, 124)',
  linkColor: 'rgb(239, 236, 221)',
  statusGreen: 'rgb(246, 244, 235)',
  hideTitleGif: true,
  hideClockGif: true,
  hidePersonalInfo: true,
  bgImage: '',
  bgBlur: 11,
  tintOpacity: 1
};
const TEALWAVE = {
  bgTop: 'rgb(23, 67, 68)',
  bgBottom: 'rgb(19, 42, 43)',
  cellBg: 'rgb(5, 27, 28)',
  cellBorder: 'rgb(1, 191, 166)',
  linkColor: 'rgb(218, 250, 245)',
  statusGreen: 'rgb(218, 250, 245)',
  hideTitleGif: true,
  hideClockGif: true,
  hidePersonalInfo: true,
  bgImage: '',
  bgBlur: 11,
  tintOpacity: 1
};

const BUILTIN_THEMES = {
  'DarkMode' : {...DARK_MODE},
  'HackerTheme': { ...DEFAULTS },
  'BleakGreen' : {...BLEAK},
  'ColdOcean' : {...COLDOCEAN},
  'TealWave' : {...TEALWAVE}
};

const blurInput = document.getElementById('bgBlur');
const tintInput = document.getElementById('tintOpacity');
const blurVal = document.getElementById('blurVal');
const tintVal = document.getElementById('tintVal');
const bgImageInput = document.getElementById('bgImage');
const bgFileInput = document.getElementById('bgFile');
const themeList = document.getElementById('themeList');
const newThemeName = document.getElementById('newThemeName');

blurInput.addEventListener('input', () => blurVal.textContent = blurInput.value);
tintInput.addEventListener('input', () => tintVal.textContent = tintInput.value);

document.getElementById('useBuiltin').addEventListener('click', () => {
  bgImageInput.value = 'builtin';
  bgFileInput.value = '';
});

document.getElementById('clearImg').addEventListener('click', () => {
  bgImageInput.value = '';
  bgFileInput.value = '';
});

bgFileInput.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    bgImageInput.value = reader.result;
  };
  reader.readAsDataURL(file);
});

function readFormSettings() {
  return {
    bgTop: document.getElementById('bgTop').value,
    bgBottom: document.getElementById('bgBottom').value,
    cellBg: document.getElementById('cellBg').value,
    cellBorder: document.getElementById('cellBorder').value,
    linkColor: document.getElementById('linkColor').value,
    statusGreen: document.getElementById('statusGreen').value,
    hideTitleGif: document.getElementById('hideTitleGif').checked,
    hideClockGif: document.getElementById('hideClockGif').checked,
    hidePersonalInfo: document.getElementById('hidePersonalInfo').checked,
    bgImage: bgImageInput.value,
    bgBlur: Number(blurInput.value),
    tintOpacity: Number(tintInput.value) / 100
  };
}

function populateUI(data) {
  const s = { ...DARK_MODE, ...data };
  ['bgTop', 'bgBottom', 'cellBg', 'cellBorder', 'linkColor', 'statusGreen', 'bgImage'].forEach((k) => {
    document.getElementById(k).value = s[k];
  });
  document.getElementById('hideTitleGif').checked = s.hideTitleGif;
  document.getElementById('hideClockGif').checked = s.hideClockGif;
  document.getElementById('hidePersonalInfo').checked = s.hidePersonalInfo;

  blurInput.value = s.bgBlur;
  blurVal.textContent = s.bgBlur;

  const tintPercent = Math.round(s.tintOpacity * 100);
  tintInput.value = tintPercent;
  tintVal.textContent = tintPercent;
}

function refreshThemeDropdown(userThemes = {}, selectedName = '') {
  const allThemes = { ...BUILTIN_THEMES, ...userThemes };
  themeList.innerHTML = '';
  Object.keys(allThemes).forEach((name) => {
    const opt = document.createElement('option');
    opt.value = name;
    opt.textContent = name;
    if (name === selectedName) opt.selected = true;
    themeList.appendChild(opt);
  });
}

// Initial load
chrome.storage.local.get([...Object.keys(DARK_MODE), 'savedThemes'], (data) => {
  populateUI(data);
  refreshThemeDropdown(data.savedThemes || {});
});

// Apply current inputs to page
document.getElementById('apply').addEventListener('click', () => {
  chrome.storage.local.set(readFormSettings());
});

// Reset to defaults
document.getElementById('reset').addEventListener('click', () => {
  bgFileInput.value = '';
  chrome.storage.local.set(DARK_MODE, () => populateUI(DARK_MODE));
});

// Save current inputs as a named theme
document.getElementById('saveTheme').addEventListener('click', () => {
  const name = newThemeName.value.trim();
  if (!name) return;
  const settings = readFormSettings();

  chrome.storage.local.get(['savedThemes'], (data) => {
    const savedThemes = data.savedThemes || {};
    savedThemes[name] = settings;
    chrome.storage.local.set({ ...settings, savedThemes }, () => {
      newThemeName.value = '';
      refreshThemeDropdown(savedThemes, name);
    });
  });
});

// Load selected theme and apply immediately
document.getElementById('loadTheme').addEventListener('click', () => {
  const name = themeList.value;
  chrome.storage.local.get(['savedThemes'], (data) => {
    const allThemes = { ...BUILTIN_THEMES, ...(data.savedThemes || {}) };
    const chosen = allThemes[name];
    if (!chosen) return;
    populateUI(chosen);
    chrome.storage.local.set(chosen);
  });
});

// Delete selected custom theme
document.getElementById('deleteTheme').addEventListener('click', () => {
  const name = themeList.value;
  if (BUILTIN_THEMES[name]) return; // Protect built-in theme
  chrome.storage.local.get(['savedThemes'], (data) => {
    const savedThemes = data.savedThemes || {};
    delete savedThemes[name];
    chrome.storage.local.set({ savedThemes }, () => refreshThemeDropdown(savedThemes));
  });
});

document.getElementById('exportTheme').addEventListener('click', () => {
  navigator.clipboard.writeText(JSON.stringify(readFormSettings()));
});

document.getElementById('importTheme').addEventListener('click', () => {
  const raw = prompt('Paste theme JSON:');
  if (!raw) return;
  try {
    const imported = { ...DARK_MODE, ...JSON.parse(raw) };
    populateUI(imported);
    chrome.storage.local.set(imported);
  } catch {
    alert('Invalid theme code');
  }
});