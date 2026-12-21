document.addEventListener('DOMContentLoaded', () => {
  const tabBar = document.getElementById('tab-bar');
  const tabPanels = Array.from(document.querySelectorAll('.tab-panel'));
  const pageTitle = document.getElementById('page-title');
  const swipeArea = document.getElementById('swipe-area');
  const themeToggle = document.getElementById('theme-toggle');
  const installBtn = document.getElementById('install-btn');
  const metaThemeColor = document.getElementById('meta-theme-color');

  // --- 1. TABS AUS CONFIG.JS RENDERN ---
  document.title = APP_CONFIG.appName;
  APP_CONFIG.tabs.forEach((tab, index) => {
    const btn = document.createElement('button');
    btn.className = `tab-btn ${index === 0 ? 'active' : ''}`;
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-selected', index === 0 ? 'true' : 'false');
    btn.dataset.target = tab.id;
    btn.dataset.title = tab.title;
    btn.innerHTML = `<span class="icon">${tab.icon}</span><span class="label">${tab.label}</span>`;
    tabBar.appendChild(btn);
  });

  const tabButtons = Array.from(document.querySelectorAll('.tab-btn'));
  const tabIds = APP_CONFIG.tabs.map(t => t.id);

  // --- 2. ROUTING & TAB-WECHSEL ---
  function switchTab(targetId, updateHistory = true) {
    if (!tabIds.includes(targetId)) targetId = tabIds[0];

    tabButtons.forEach(btn => {
      const isMatch = btn.dataset.target === targetId;
      btn.classList.toggle('active', isMatch);
      btn.setAttribute('aria-selected', isMatch);
      if (isMatch) pageTitle.textContent = btn.dataset.title;
    });

    tabPanels.forEach(panel => {
      const isMatch = panel.id === targetId;
      panel.hidden = !isMatch;
      panel.classList.toggle('active', isMatch);
    });

    if (updateHistory && window.location.hash !== `#${targetId}`) {
      history.pushState({ tab: targetId }, '', `#${targetId}`);
    }
  }

  tabButtons.forEach(btn => btn.addEventListener('click', () => switchTab(btn.dataset.target)));
  window.addEventListener('popstate', () => switchTab(window.location.hash.replace('#', '') || tabIds[0], false));
  switchTab(window.location.hash.replace('#', '') || tabIds[0], false);

  // --- 3. OFFLINE-DATEN (LOCALSTORAGE) ---
  const noteForm = document.getElementById('note-form');
  const noteInput = document.getElementById('note-input');
  const noteList = document.getElementById('note-list');
  const clearDataBtn = document.getElementById('clear-data-btn');

  // Daten laden
  let notes = JSON.parse(localStorage.getItem(APP_CONFIG.storageKey)) || [];

  function saveAndRenderNotes() {
    localStorage.setItem(APP_CONFIG.storageKey, JSON.stringify(notes));
    noteList.innerHTML = '';

    if (notes.length === 0) {
      noteList.innerHTML = '<li style="color: var(--text-muted);">Noch keine Offline-Notizen vorhanden.</li>';
      return;
    }

    notes.forEach((note, index) => {
      const li = document.createElement('li');
      li.className = 'note-item';
      li.innerHTML = `
        <span>${note.text}</span>
        <button class="delete-note" data-index="${index}" aria-label="Löschen">✕</button>
      `;
      noteList.appendChild(li);
    });
  }

  noteForm.addEventListener('submit', e => {
    e.preventDefault();
    const text = noteInput.value.trim();
    if (!text) return;
    notes.unshift({ text, createdAt: Date.now() });
    noteInput.value = '';
    saveAndRenderNotes();
  });

  noteList.addEventListener('click', e => {
    if (e.target.classList.contains('delete-note')) {
      const index = Number(e.target.dataset.index);
      notes.splice(index, 1);
      saveAndRenderNotes();
    }
  });

  clearDataBtn.addEventListener('click', () => {
    notes = [];
    saveAndRenderNotes();
  });

  saveAndRenderNotes();

  // --- 4. WISCHGESTEN (SWIPE) ---
  let touchStartX = 0, touchStartY = 0;
  swipeArea.addEventListener('touchstart', e => {
    touchStartX = e.changedTouches[0].screenX;
    touchStartY = e.changedTouches[0].screenY;
  }, { passive: true });

  swipeArea.addEventListener('touchend', e => {
    const deltaX = e.changedTouches[0].screenX - touchStartX;
    const deltaY = e.changedTouches[0].screenY - touchStartY;
    if (Math.abs(deltaX) > 50 && Math.abs(deltaX) > Math.abs(deltaY)) {
      const activeIndex = tabButtons.findIndex(btn => btn.classList.contains('active'));
      if (deltaX < 0 && activeIndex < tabIds.length - 1) switchTab(tabIds[activeIndex + 1]);
      if (deltaX > 0 && activeIndex > 0) switchTab(tabIds[activeIndex - 1]);
    }
  }, { passive: true });

  // --- 5. DARK MODE ---
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
    themeToggle.textContent = theme === 'dark' ? '☀️' : '🌙';
    metaThemeColor.setAttribute('content', theme === 'dark' ? APP_CONFIG.themeColorDark : APP_CONFIG.themeColorLight);
  }
  const savedTheme = localStorage.getItem('theme') || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  applyTheme(savedTheme);
  themeToggle.addEventListener('click', () => applyTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'));

  // --- 6. INSTALL BUTTON & SERVICE WORKER ---
  let deferredPrompt;
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    deferredPrompt = e;
    installBtn.hidden = false;
  });

  installBtn.addEventListener('click', async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    if ((await deferredPrompt.userChoice).outcome === 'accepted') installBtn.hidden = true;
    deferredPrompt = null;
  });

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(console.error);
  }
});
