if (!/dschedulesemestr\.asp/i.test(window.location.href)) {
  const BUILTIN_IMAGE = 'bg.jpg';

  const DEFAULTS = {
    bgTop: '#161b22',
    bgBottom: '#090c10',
    cellBg: '#0d1117',
    cellBorder: '#30363d',
    linkColor: '#58a6ff',
    statusGreen: '#3fb950',
    hideTitleGif: true,
    hideClockGif: true,
    hidePersonalInfo: true,
    bgImage: '',
    bgBlur: 8,
    tintOpacity: 0.85
  };

  let currentSettings = { ...DEFAULTS };
  document.documentElement.classList.add('ext-themed');

  function hexToRgba(hex, alpha) {
    const clean = hex.replace('#', '');
    const r = parseInt(clean.substring(0, 2), 16);
    const g = parseInt(clean.substring(2, 4), 16);
    const b = parseInt(clean.substring(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  function ensureBgLayers() {
    let wrap = document.getElementById('ext-bg-wrap');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.id = 'ext-bg-wrap';
      Object.assign(wrap.style, {
        position: 'fixed',
        inset: '0',
        zIndex: '-1',
        pointerEvents: 'none',
        overflow: 'hidden'
      });

      const imgLayer = document.createElement('div');
      imgLayer.id = 'ext-bg-img';
      Object.assign(imgLayer.style, {
        position: 'absolute',
        inset: '-30px',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      });

      const gradLayer = document.createElement('div');
      gradLayer.id = 'ext-bg-grad';
      Object.assign(gradLayer.style, {
        position: 'absolute',
        inset: '0'
      });

      wrap.appendChild(imgLayer);
      wrap.appendChild(gradLayer);
      document.documentElement.appendChild(wrap);
    }
    return {
      wrap,
      imgLayer: document.getElementById('ext-bg-img'),
      gradLayer: document.getElementById('ext-bg-grad')
    };
  }

function cleanDom() {
    document.querySelectorAll('img').forEach((img) => {
      const src = (img.getAttribute('src') || img.src || '').toLowerCase();
      if (currentSettings.hideTitleGif && src.includes('title.gif')) img.remove();
      if (currentSettings.hideClockGif && src.includes('clock.gif')) img.remove();
    });

    // Matches "(S0000000 │ mail@do.kz)" inside span.text
    document.querySelectorAll('span.text').forEach((span) => {
      if (/\([A-Z]\d+\s*[│|]\s*\S+@\S+\)/i.test(span.textContent)) {
        if (currentSettings.hidePersonalInfo) {
          span.style.setProperty('display', 'none', 'important');
        } else {
          span.style.removeProperty('display');
        }
      }
    });
  }

  function applySettings(raw) {
    currentSettings = { ...DEFAULTS, ...raw };
    const s = currentSettings;
    const root = document.documentElement;

    root.style.setProperty('--bg-top', s.bgTop);
    root.style.setProperty('--bg-bottom', s.bgBottom);
    root.style.setProperty('--cell-bg', s.cellBg);
    root.style.setProperty('--cell-border', s.cellBorder);
    root.style.setProperty('--link-color', s.linkColor);
    root.style.setProperty('--status-green', s.statusGreen);

    const { wrap, imgLayer, gradLayer } = ensureBgLayers();
    wrap.style.backgroundColor = s.bgBottom;

    let resolvedImg = (s.bgImage || '').trim();
    if (resolvedImg === 'builtin') {
      resolvedImg = chrome.runtime.getURL(BUILTIN_IMAGE);
    }

    if (resolvedImg) {
      const safeUrl = resolvedImg.replace(/"/g, '\\"');
      imgLayer.style.backgroundImage = `url("${safeUrl}")`;
      imgLayer.style.filter = `blur(${s.bgBlur}px)`;
      gradLayer.style.background = `linear-gradient(to bottom, ${hexToRgba(s.bgTop, s.tintOpacity)}, ${hexToRgba(s.bgBottom, s.tintOpacity)})`;
    } else {
      imgLayer.style.backgroundImage = 'none';
      imgLayer.style.filter = 'none';
      gradLayer.style.background = `linear-gradient(to bottom, ${s.bgTop}, ${s.bgBottom})`;
    }

    cleanDom();
  }

  const keys = Object.keys(DEFAULTS);
  chrome.storage.local.get(keys, applySettings);
  chrome.storage.onChanged.addListener(() => {
    chrome.storage.local.get(keys, applySettings);
  });

  const observer = new MutationObserver(destroyGifs);
  observer.observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('DOMContentLoaded', destroyGifs);
}