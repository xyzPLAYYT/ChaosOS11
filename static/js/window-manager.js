/* ChaosOS 11 — Desktop Window Manager (Drag, Resize, Snap Layouts, Z-index) */

window.ChaosWM = (() => {
  const layer = () => document.getElementById('windows-layer');
  const windows = new Map();
  let zCounter = 120;
  let focusedId = null;

  function desktopBounds() {
    const tbH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--taskbar-h'), 10) || 48;
    return { w: window.innerWidth, h: window.innerHeight - tbH };
  }

  function focus(winId) {
    windows.forEach((entry, id) => {
      entry.el.classList.toggle('focused', id === winId);
    });
    const entry = windows.get(winId);
    if (!entry) return;
    entry.el.style.zIndex = String(++zCounter);
    focusedId = winId;
    window.ChaosTaskbar?.refresh();
  }

  function open(appId, opts = {}) {
    const meta = window.ChaosState.getAppMeta(appId);
    if (!meta) return null;

    // If single instance already open, restore and focus
    for (const [id, entry] of windows.entries()) {
      if (entry.appId === appId && !opts.allowMultiple) {
        if (entry.minimized) restore(id);
        focus(id);
        if (opts.onReuse) opts.onReuse(entry);
        return entry;
      }
    }

    const winId = window.ChaosState.uid('win');
    const b = desktopBounds();
    const w = Math.min(opts.width || meta.w, Math.max(320, b.w - 36));
    const h = Math.min(opts.height || meta.h, Math.max(240, b.h - 32));
    const offset = (windows.size % 7) * 26;
    const x = Math.max(12, Math.min(b.w - w - 12, Math.round((b.w - w) / 2 - 40 + offset)));
    const y = Math.max(12, Math.min(b.h - h - 12, Math.round((b.h - h) / 2 - 20 + offset)));

    const el = document.createElement('section');
    el.className = 'window';
    el.dataset.winId = winId;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.width = `${w}px`;
    el.style.height = `${h}px`;
    el.style.zIndex = String(++zCounter);

    el.innerHTML = `
      <header class="win-titlebar">
        <div class="win-title-left">
          <span class="win-title-icon">${window.ChaosIcons.app(appId)}</span>
          <span class="win-title-text">${opts.title || meta.name}</span>
        </div>
        <div class="win-controls">
          <div class="snap-layouts" aria-label="Snap layouts">
            <div class="snap-box">
              <button type="button" data-snap="left" title="Snap Left"></button>
              <button type="button" data-snap="right" title="Snap Right"></button>
            </div>
            <div class="snap-box">
              <button type="button" data-snap="tl" title="Top Left"></button>
              <div class="snap-col">
                <button type="button" data-snap="tr" title="Top Right"></button>
                <button type="button" data-snap="br" title="Bottom Right"></button>
              </div>
            </div>
          </div>
          <button type="button" class="win-ctrl minimize" title="Minimize">${window.ChaosIcons.get('minus')}</button>
          <button type="button" class="win-ctrl maximize" title="Maximize">${window.ChaosIcons.get('square')}</button>
          <button type="button" class="win-ctrl close" title="Close">${window.ChaosIcons.get('x')}</button>
        </div>
      </header>
      <div class="win-content"></div>
      <div class="resize-handle resize-n" data-dir="n"></div>
      <div class="resize-handle resize-s" data-dir="s"></div>
      <div class="resize-handle resize-e" data-dir="e"></div>
      <div class="resize-handle resize-w" data-dir="w"></div>
      <div class="resize-handle resize-ne" data-dir="ne"></div>
      <div class="resize-handle resize-nw" data-dir="nw"></div>
      <div class="resize-handle resize-se" data-dir="se"></div>
      <div class="resize-handle resize-sw" data-dir="sw"></div>
    `;

    const entry = {
      id: winId,
      appId,
      title: opts.title || meta.name,
      el,
      contentEl: el.querySelector('.win-content'),
      minimized: false,
      maximized: false,
      prevRect: { x, y, w, h },
      onClose: null,
    };
    windows.set(winId, entry);
    layer().appendChild(el);

    bindWindowEvents(entry);
    window.ChaosApps?.mount(entry, opts);

    // Track recent apps
    const rec = window.ChaosState.state.recentApps;
    const idx = rec.indexOf(appId);
    if (idx !== -1) rec.splice(idx, 1);
    rec.unshift(appId);
    if (rec.length > 8) rec.pop();
    window.ChaosState.save();

    focus(winId);
    window.ChaosTaskbar?.refresh();
    return entry;
  }

  function bindWindowEvents(entry) {
    const { el, id } = entry;
    el.addEventListener('pointerdown', () => focus(id));

    const titlebar = el.querySelector('.win-titlebar');
    el.querySelector('.win-ctrl.minimize').addEventListener('click', (e) => {
      e.stopPropagation();
      minimize(id);
    });
    el.querySelector('.win-ctrl.maximize').addEventListener('click', (e) => {
      e.stopPropagation();
      toggleMaximize(id);
    });
    el.querySelector('.win-ctrl.close').addEventListener('click', (e) => {
      e.stopPropagation();
      close(id);
    });

    el.querySelectorAll('[data-snap]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        snap(id, btn.dataset.snap);
      });
    });

    titlebar.addEventListener('dblclick', (e) => {
      if (e.target.closest('.win-controls')) return;
      toggleMaximize(id);
    });

    // Drag window
    titlebar.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.win-controls') || e.button !== 0) return;
      if (entry.maximized) toggleMaximize(id);
      const startX = e.clientX;
      const startY = e.clientY;
      const rect = el.getBoundingClientRect();
      const origX = rect.left;
      const origY = rect.top;
      const preview = document.getElementById('snap-preview');

      const onMove = (ev) => {
        const nx = origX + (ev.clientX - startX);
        const ny = Math.max(0, origY + (ev.clientY - startY));
        el.style.left = `${nx}px`;
        el.style.top = `${ny}px`;

        const b = desktopBounds();
        if (ev.clientX <= 8) {
          showPreview(preview, 0, 0, b.w / 2, b.h);
        } else if (ev.clientX >= b.w - 8) {
          showPreview(preview, b.w / 2, 0, b.w / 2, b.h);
        } else if (ev.clientY <= 6) {
          showPreview(preview, 0, 0, b.w, b.h);
        } else {
          preview.classList.add('hidden');
        }
      };

      const onUp = (ev) => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        preview.classList.add('hidden');
        const b = desktopBounds();
        if (ev.clientX <= 8) snap(id, 'left');
        else if (ev.clientX >= b.w - 8) snap(id, 'right');
        else if (ev.clientY <= 6) toggleMaximize(id, true);
      };

      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    });

    // Resize window
    el.querySelectorAll('.resize-handle').forEach((handle) => {
      handle.addEventListener('pointerdown', (e) => {
        if (entry.maximized || e.button !== 0) return;
        e.stopPropagation();
        const dir = handle.dataset.dir;
        const startX = e.clientX;
        const startY = e.clientY;
        const r = el.getBoundingClientRect();
        const onMove = (ev) => {
          const dx = ev.clientX - startX;
          const dy = ev.clientY - startY;
          let { left, top, width, height } = r;
          if (dir.includes('e')) width = Math.max(280, r.width + dx);
          if (dir.includes('s')) height = Math.max(200, r.height + dy);
          if (dir.includes('w')) {
            const nw = Math.max(280, r.width - dx);
            left = r.left + (r.width - nw);
            width = nw;
          }
          if (dir.includes('n')) {
            const nh = Math.max(200, r.height - dy);
            top = Math.max(0, r.top + (r.height - nh));
            height = nh;
          }
          el.style.left = `${left}px`;
          el.style.top = `${top}px`;
          el.style.width = `${width}px`;
          el.style.height = `${height}px`;
        };
        const onUp = () => {
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
        };
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
      });
    });
  }

  function showPreview(el, x, y, w, h) {
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.width = `${w}px`;
    el.style.height = `${h}px`;
    el.classList.remove('hidden');
  }

  function snap(winId, zone) {
    const entry = windows.get(winId);
    if (!entry) return;
    const b = desktopBounds();
    entry.maximized = false;
    entry.el.classList.remove('maximized');
    entry.el.classList.add('snapping');

    const map = {
      left: [0, 0, b.w / 2, b.h],
      right: [b.w / 2, 0, b.w / 2, b.h],
      tl: [0, 0, b.w / 2, b.h / 2],
      tr: [b.w / 2, 0, b.w / 2, b.h / 2],
      bl: [0, b.h / 2, b.w / 2, b.h / 2],
      br: [b.w / 2, b.h / 2, b.w / 2, b.h / 2],
    };
    const [x, y, w, h] = map[zone] || [24, 24, b.w - 48, b.h - 48];
    entry.el.style.left = `${x}px`;
    entry.el.style.top = `${y}px`;
    entry.el.style.width = `${w}px`;
    entry.el.style.height = `${h}px`;
    setTimeout(() => entry.el.classList.remove('snapping'), 220);
    focus(winId);
  }

  function toggleMaximize(winId, forceMax) {
    const entry = windows.get(winId);
    if (!entry) return;
    const target = typeof forceMax === 'boolean' ? forceMax : !entry.maximized;
    entry.el.classList.add('snapping');
    if (target) {
      const r = entry.el.getBoundingClientRect();
      entry.prevRect = { x: r.left, y: r.top, w: r.width, h: r.height };
      const b = desktopBounds();
      entry.el.style.left = '0px';
      entry.el.style.top = '0px';
      entry.el.style.width = `${b.w}px`;
      entry.el.style.height = `${b.h}px`;
      entry.el.classList.add('maximized');
      entry.maximized = true;
    } else {
      const p = entry.prevRect;
      entry.el.style.left = `${p.x}px`;
      entry.el.style.top = `${p.y}px`;
      entry.el.style.width = `${p.w}px`;
      entry.el.style.height = `${p.h}px`;
      entry.el.classList.remove('maximized');
      entry.maximized = false;
    }
    setTimeout(() => entry.el.classList.remove('snapping'), 220);
    focus(winId);
  }

  function minimize(winId) {
    const entry = windows.get(winId);
    if (!entry) return;
    entry.minimized = true;
    entry.el.classList.add('minimized');
    if (focusedId === winId) focusedId = null;
    window.ChaosTaskbar?.refresh();
  }

  function restore(winId) {
    const entry = windows.get(winId);
    if (!entry) return;
    entry.minimized = false;
    entry.el.classList.remove('minimized');
    focus(winId);
  }

  function close(winId) {
    const entry = windows.get(winId);
    if (!entry) return;
    if (typeof entry.onClose === 'function') entry.onClose();
    entry.el.remove();
    windows.delete(winId);
    if (focusedId === winId) focusedId = null;
    window.ChaosTaskbar?.refresh();
  }

  function toggleApp(appId) {
    for (const [id, entry] of windows.entries()) {
      if (entry.appId === appId) {
        if (entry.minimized) restore(id);
        else if (focusedId === id) minimize(id);
        else focus(id);
        return;
      }
    }
    open(appId);
  }

  function getRunning() {
    return Array.from(windows.values());
  }

  function getFocused() {
    return focusedId ? windows.get(focusedId) : null;
  }

  function isAppRunning(appId) {
    for (const entry of windows.values()) {
      if (entry.appId === appId) return entry;
    }
    return null;
  }

  function closeByAppId(appId) {
    const entry = isAppRunning(appId);
    if (entry) close(entry.id);
  }

  return {
    open,
    close,
    closeByAppId,
    minimize,
    restore,
    toggleMaximize,
    toggleApp,
    snap,
    focus,
    getRunning,
    getFocused,
    isAppRunning,
    desktopBounds,
  };
})();
