/* ChaosOS 11 — Taskbar, Start Menu, Quick Settings, Notification Center & Power Menu */

window.ChaosTaskbar = (() => {
  let miniCalDate = new Date();

  function closeFlyouts(exceptId) {
    ['start-menu', 'quick-settings', 'notification-center'].forEach((id) => {
      if (id !== exceptId) document.getElementById(id)?.classList.add('hidden');
    });
    document.getElementById('power-menu')?.classList.add('hidden');
  }

  function toggleFlyout(id) {
    const el = document.getElementById(id);
    if (!el) return;
    const isHidden = el.classList.contains('hidden');
    closeFlyouts(id);
    el.classList.toggle('hidden', !isHidden);
    if (id === 'start-menu' && isHidden) {
      renderStartMenu('');
      setTimeout(() => document.getElementById('start-search')?.focus(), 40);
    }
    if (id === 'notification-center' && isHidden) {
      renderNotifications();
      renderMiniCalendar();
    }
  }

  function refresh() {
    const container = document.getElementById('taskbar-apps');
    if (!container) return;
    const pinned = window.ChaosState.APPS.filter((a) => a.pinned);
    const running = window.ChaosWM.getRunning();
    const focused = window.ChaosWM.getFocused();

    const ids = new Set(pinned.map((a) => a.id));
    running.forEach((w) => ids.add(w.appId));

    container.innerHTML = '';
    ids.forEach((appId) => {
      const meta = window.ChaosState.getAppMeta(appId);
      if (!meta) return;
      const isRun = running.some((w) => w.appId === appId);
      const isFocus = focused && focused.appId === appId;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `taskbar-btn${isRun ? ' running' : ''}${isFocus ? ' active' : ''}`;
      btn.title = meta.name;
      btn.innerHTML = window.ChaosIcons.app(appId);
      btn.addEventListener('click', () => {
        window.ChaosSound.click();
        closeFlyouts();
        window.ChaosWM.toggleApp(appId);
      });
      btn.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        window.ChaosDesktop.showContextMenu(e.clientX, e.clientY, [
          { label: isRun ? `Focus ${meta.name}` : `Open ${meta.name}`, icon: 'plus', action: () => window.ChaosWM.open(appId) },
          isRun ? { label: 'Close window', icon: 'x', danger: true, action: () => window.ChaosWM.closeByAppId(appId) } : null,
        ].filter(Boolean));
      });
      container.appendChild(btn);
    });

    // Chaos pill status
    const pill = document.getElementById('chaos-pill-label');
    const dot = document.querySelector('#chaos-pill-btn .chaos-dot');
    const c = window.ChaosState.state.chaos;
    if (pill && dot) {
      if (!c.enabled) {
        pill.textContent = 'CALM';
        dot.className = 'chaos-dot off';
      } else {
        pill.textContent = `LV ${c.level}`;
        dot.className = `chaos-dot${c.level === 2 ? ' lv2' : c.level === 3 ? ' lv3' : ''}`;
      }
    }
  }

  function renderStartMenu(query = '') {
    const content = document.getElementById('start-content');
    if (!content) return;
    const q = query.trim().toLowerCase();
    const apps = window.ChaosState.APPS.filter((a) => !q || a.name.toLowerCase().includes(q) || a.id.includes(q));

    const recentHtml = q ? '' : `
      <div class="start-section-title"><span>Recommended</span></div>
      <div class="start-rec-list">
        ${window.ChaosState.state.recentApps.slice(0, 4).map((id) => {
          const m = window.ChaosState.getAppMeta(id);
          if (!m) return '';
          return `<button type="button" class="start-rec-item" data-launch="${m.id}">
            <span style="width:26px;height:26px;display:grid;place-items:center">${window.ChaosIcons.app(m.id)}</span>
            <span><strong>${m.name}</strong><small>Recently opened</small></span>
          </button>`;
        }).join('')}
      </div>
    `;

    content.innerHTML = `
      <div class="start-section-title"><span>${q ? `Search results (${apps.length})` : 'Pinned & All Apps'}</span></div>
      <div class="start-grid">
        ${apps.map((a) => `
          <button type="button" class="start-app-btn" data-launch="${a.id}">
            ${window.ChaosIcons.app(a.id)}
            <span>${a.name}</span>
          </button>
        `).join('')}
      </div>
      ${recentHtml}
    `;

    content.querySelectorAll('[data-launch]').forEach((btn) => {
      btn.addEventListener('click', () => {
        closeFlyouts();
        window.ChaosWM.open(btn.dataset.launch);
      });
    });
  }

  function renderNotifications() {
    const list = document.getElementById('nc-list');
    if (!list) return;
    const notes = window.ChaosState.state.notifications;
    if (!notes.length) {
      list.innerHTML = '<p style="color:var(--text-muted);font-size:12px;margin:8px 0;">All quiet. Suspiciously quiet.</p>';
      return;
    }
    list.innerHTML = notes.slice(0, 12).map((n) => `
      <div class="nc-item">
        <strong>${n.title}</strong>
        <p>${n.message}</p>
      </div>
    `).join('');
  }

  function renderMiniCalendar() {
    const grid = document.getElementById('nc-cal-grid');
    const title = document.getElementById('nc-cal-month');
    if (!grid || !title) return;
    const y = miniCalDate.getFullYear();
    const m = miniCalDate.getMonth();
    const now = new Date();
    title.textContent = miniCalDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    const first = new Date(y, m, 1).getDay();
    const days = new Date(y, m + 1, 0).getDate();
    const prevDays = new Date(y, m, 0).getDate();

    let html = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => `<div class="mini-cal-dow">${d}</div>`).join('');
    for (let i = first - 1; i >= 0; i--) {
      html += `<div class="mini-cal-day muted">${prevDays - i}</div>`;
    }
    for (let d = 1; d <= days; d++) {
      const isToday = y === now.getFullYear() && m === now.getMonth() && d === now.getDate();
      html += `<div class="mini-cal-day${isToday ? ' today' : ''}">${d}</div>`;
    }
    grid.innerHTML = html;
  }

  function updateClock() {
    const now = new Date();
    const tEl = document.getElementById('taskbar-time');
    const dEl = document.getElementById('taskbar-date');
    if (tEl) tEl.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    if (dEl) dEl.textContent = now.toLocaleDateString([], { month: 'numeric', day: 'numeric', year: 'numeric' });
  }

  function runPowerAction(mode) {
    closeFlyouts();
    const screen = document.getElementById('power-screen');
    const content = document.getElementById('power-screen-content');
    screen.classList.remove('hidden');

    if (mode === 'sleep') {
      content.innerHTML = `<h2>Sleeping...</h2><p style="opacity:.7">ChaosOS is taking a quick power nap.</p><button class="ghost-overlay-btn" id="wake-btn">Wake up</button>`;
      document.getElementById('wake-btn').onclick = () => screen.classList.add('hidden');
    } else if (mode === 'restart') {
      content.innerHTML = `<div class="spinner large"></div><h2>Restarting...</h2><p style="opacity:.7">Telling background processes to act normal.</p>`;
      setTimeout(() => {
        screen.classList.add('hidden');
        window.ChaosUI?.toast('Welcome Back', 'Restart complete. Chaos levels remain questionable.', 'info');
      }, 2400);
    } else {
      content.innerHTML = `<h2>It is now safe to pretend to turn off your computer.</h2><p style="opacity:.65">No real PCs were harmed.</p><button class="ghost-overlay-btn" id="power-on-btn">Turn back on</button>`;
      document.getElementById('power-on-btn').onclick = () => screen.classList.add('hidden');
    }
  }

  function init() {
    document.getElementById('start-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleFlyout('start-menu');
    });
    document.getElementById('search-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleFlyout('start-menu');
    });
    document.getElementById('tray-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleFlyout('quick-settings');
    });
    document.getElementById('clock-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleFlyout('notification-center');
    });
    document.getElementById('chaos-pill-btn')?.addEventListener('click', () => {
      closeFlyouts();
      window.ChaosWM.open('chaos');
    });
    document.getElementById('start-search')?.addEventListener('input', (e) => {
      renderStartMenu(e.target.value);
    });
    document.getElementById('start-power-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      document.getElementById('power-menu')?.classList.toggle('hidden');
    });
    document.querySelectorAll('[data-power]').forEach((btn) => {
      btn.addEventListener('click', () => runPowerAction(btn.dataset.power));
    });

    // Quick settings controls
    document.querySelectorAll('[data-qs]').forEach((tile) => {
      tile.addEventListener('click', () => {
        const key = tile.dataset.qs;
        const s = window.ChaosState.state.settings;
        if (key === 'theme') {
          s.theme = s.theme === 'dark' ? 'light' : 'dark';
          s.wallpaper = s.theme === 'light' ? 'light' : 'bloom';
          window.ChaosState.applySettings();
          window.ChaosState.save();
          tile.classList.toggle('active', s.theme === 'dark');
        } else if (key === 'chaos') {
          window.ChaosState.state.chaos.enabled = !window.ChaosState.state.chaos.enabled;
          tile.classList.toggle('active', window.ChaosState.state.chaos.enabled);
          window.ChaosEngine?.reschedule();
          window.ChaosState.save();
          refresh();
        } else if (key === 'mute') {
          s.soundMuted = !s.soundMuted;
          tile.classList.toggle('active', s.soundMuted);
          window.ChaosState.applySettings();
          window.ChaosState.save();
        } else {
          tile.classList.toggle('active');
        }
      });
    });

    document.getElementById('qs-brightness')?.addEventListener('input', (e) => {
      window.ChaosState.state.settings.brightness = Number(e.target.value);
      window.ChaosState.applySettings();
      window.ChaosState.save();
    });
    document.getElementById('qs-volume')?.addEventListener('input', (e) => {
      window.ChaosState.state.settings.volume = Number(e.target.value);
      window.ChaosState.applySettings();
      window.ChaosState.save();
    });
    document.getElementById('qs-settings-btn')?.addEventListener('click', () => {
      closeFlyouts();
      window.ChaosWM.open('settings');
    });

    document.getElementById('nc-clear-btn')?.addEventListener('click', () => {
      window.ChaosState.state.notifications = [];
      window.ChaosState.save();
      renderNotifications();
    });
    document.getElementById('nc-cal-prev')?.addEventListener('click', () => {
      miniCalDate = new Date(miniCalDate.getFullYear(), miniCalDate.getMonth() - 1, 1);
      renderMiniCalendar();
    });
    document.getElementById('nc-cal-next')?.addEventListener('click', () => {
      miniCalDate = new Date(miniCalDate.getFullYear(), miniCalDate.getMonth() + 1, 1);
      renderMiniCalendar();
    });

    document.addEventListener('pointerdown', (e) => {
      if (!e.target.closest('.flyout') && !e.target.closest('#taskbar')) closeFlyouts();
      if (!e.target.closest('#context-menu')) {
        document.getElementById('context-menu')?.classList.add('hidden');
      }
    });

    updateClock();
    setInterval(updateClock, 1000);
    refresh();
  }

  return { init, refresh, toggleFlyout, closeFlyouts, renderNotifications, runPowerAction };
})();
