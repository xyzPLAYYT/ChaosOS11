/* ChaosOS 11 — Desktop Icons, Lasso Selection, Context Menu & Animated Wallpaper */

window.ChaosDesktop = (() => {
  const selectedIds = new Set();

  function renderIcons() {
    const container = document.getElementById('desktop-icons');
    if (!container) return;
    container.innerHTML = '';

    window.ChaosState.state.desktopIcons.forEach((item) => {
      const el = document.createElement('div');
      el.className = `desktop-icon${selectedIds.has(item.id) ? ' selected' : ''}`;
      el.style.left = `${item.x}px`;
      el.style.top = `${item.y}px`;
      el.dataset.id = item.id;
      el.role = 'listitem';
      const iconHtml = item.isFolder ? window.ChaosIcons.app('folder') : window.ChaosIcons.app(item.appId);
      el.innerHTML = `
        <div class="desktop-icon-art">${iconHtml}</div>
        <div class="desktop-icon-label">${item.label}</div>
      `;

      el.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        e.stopPropagation();
        if (!e.ctrlKey && !selectedIds.has(item.id)) {
          selectedIds.clear();
        }
        selectedIds.add(item.id);
        updateSelectionClasses();

        // Drag icon
        const startX = e.clientX;
        const startY = e.clientY;
        const origins = window.ChaosState.state.desktopIcons
          .filter((i) => selectedIds.has(i.id))
          .map((i) => ({ ref: i, ox: i.x, oy: i.y }));

        let moved = false;
        const onMove = (ev) => {
          const dx = ev.clientX - startX;
          const dy = ev.clientY - startY;
          if (Math.abs(dx) > 4 || Math.abs(dy) > 4) moved = true;
          if (!moved) return;
          origins.forEach((o) => {
            o.ref.x = Math.max(8, Math.min(window.innerWidth - 90, o.ox + dx));
            o.ref.y = Math.max(8, Math.min(window.innerHeight - 130, o.oy + dy));
            const node = container.querySelector(`[data-id="${o.ref.id}"]`);
            if (node) {
              node.classList.add('dragging');
              node.style.left = `${o.ref.x}px`;
              node.style.top = `${o.ref.y}px`;
            }
          });
        };
        const onUp = () => {
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
          container.querySelectorAll('.dragging').forEach((n) => n.classList.remove('dragging'));
          if (moved) window.ChaosState.save();
        };
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
      });

      el.addEventListener('dblclick', (e) => {
        e.stopPropagation();
        if (item.isFolder) {
          window.ChaosWM.open('explorer', { folder: 'Desktop' });
        } else {
          window.ChaosWM.open(item.appId);
        }
      });

      el.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        e.stopPropagation();
        selectedIds.clear();
        selectedIds.add(item.id);
        updateSelectionClasses();
        showContextMenu(e.clientX, e.clientY, [
          { label: 'Open', icon: 'plus', action: () => item.isFolder ? window.ChaosWM.open('explorer', { folder: 'Desktop' }) : window.ChaosWM.open(item.appId) },
          { label: 'Rename', icon: 'edit', action: () => renameIcon(item.id) },
          { sep: true },
          { label: 'Delete shortcut', icon: 'trash', danger: true, action: () => deleteIcon(item.id) },
        ]);
      });

      container.appendChild(el);
    });
  }

  function updateSelectionClasses() {
    document.querySelectorAll('.desktop-icon').forEach((el) => {
      el.classList.toggle('selected', selectedIds.has(el.dataset.id));
    });
  }

  function renameIcon(id) {
    const item = window.ChaosState.state.desktopIcons.find((i) => i.id === id);
    if (!item) return;
    const next = prompt('Rename shortcut:', item.label);
    if (next && next.trim()) {
      item.label = next.trim();
      window.ChaosState.save();
      renderIcons();
    }
  }

  function deleteIcon(id) {
    window.ChaosState.state.desktopIcons = window.ChaosState.state.desktopIcons.filter((i) => i.id !== id);
    selectedIds.delete(id);
    window.ChaosState.save();
    renderIcons();
  }

  function createFolder() {
    const name = prompt('New folder name:', 'New Folder');
    if (!name || !name.trim()) return;
    const x = 110 + Math.floor(Math.random() * 240);
    const y = 60 + Math.floor(Math.random() * 200);
    window.ChaosState.state.desktopIcons.push({
      id: window.ChaosState.uid('fld'),
      label: name.trim(),
      isFolder: true,
      x,
      y,
    });
    window.ChaosState.state.fs.Desktop.push({
      id: window.ChaosState.uid('fs'),
      name: name.trim(),
      type: 'folder',
      size: '—',
      modified: new Date().toISOString().slice(0, 10),
      children: [],
    });
    window.ChaosState.save();
    renderIcons();
  }

  function scrambleIcons() {
    const maxW = Math.max(200, window.innerWidth - 110);
    const maxH = Math.max(200, window.innerHeight - 150);
    window.ChaosState.state.desktopIcons.forEach((i) => {
      i.x = Math.round(24 + Math.random() * (maxW - 40));
      i.y = Math.round(24 + Math.random() * (maxH - 40));
    });
    window.ChaosState.save();
    renderIcons();
  }

  function autoArrangeIcons() {
    window.ChaosState.state.desktopIcons.forEach((item, i) => {
      item.x = 18 + Math.floor(i / 6) * 96;
      item.y = 18 + (i % 6) * 92;
    });
    window.ChaosState.save();
    renderIcons();
  }

  function showContextMenu(x, y, items) {
    const menu = document.getElementById('context-menu');
    if (!menu) return;
    menu.innerHTML = '';
    items.forEach((item) => {
      if (item.sep) {
        const sep = document.createElement('div');
        sep.className = 'context-sep';
        menu.appendChild(sep);
        return;
      }
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `context-item${item.danger ? ' danger' : ''}`;
      btn.innerHTML = `${window.ChaosIcons.get(item.icon || 'info')}<span>${item.label}</span>`;
      btn.addEventListener('click', () => {
        menu.classList.add('hidden');
        item.action();
      });
      menu.appendChild(btn);
    });
    menu.classList.remove('hidden');
    const r = menu.getBoundingClientRect();
    menu.style.left = `${Math.min(x, window.innerWidth - r.width - 8)}px`;
    menu.style.top = `${Math.min(y, window.innerHeight - r.height - 8)}px`;
  }

  function initWallpaperCanvas() {
    const canvas = document.getElementById('wallpaper-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const blobs = [
      { rx: 0.34, ry: 0.44, rad: 0.28, sp: 0.0005, ph: 0, col: 'rgba(56, 189, 248, 0.2)' },
      { rx: 0.65, ry: 0.56, rad: 0.3, sp: 0.0004, ph: 2.1, col: 'rgba(167, 139, 250, 0.2)' },
      { rx: 0.5, ry: 0.38, rad: 0.22, sp: 0.0006, ph: 4.2, col: 'rgba(96, 165, 250, 0.16)' },
    ];

    function tick(t) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (window.ChaosState.state.settings.animatedWallpaper) {
        blobs.forEach((b) => {
          const x = (b.rx + Math.sin(t * b.sp + b.ph) * 0.07) * canvas.width;
          const y = (b.ry + Math.cos(t * b.sp * 1.15 + b.ph) * 0.06) * canvas.height;
          const r = b.rad * Math.min(canvas.width, canvas.height);
          const g = ctx.createRadialGradient(x, y, 0, x, y, r);
          g.addColorStop(0, b.col);
          g.addColorStop(1, 'transparent');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        });
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  function init() {
    renderIcons();
    initWallpaperCanvas();

    const desktop = document.getElementById('desktop');
    const rectEl = document.getElementById('selection-rect');

    // Desktop right-click menu
    desktop.addEventListener('contextmenu', (e) => {
      if (e.target.closest('.window') || e.target.closest('.desktop-icon')) return;
      e.preventDefault();
      showContextMenu(e.clientX, e.clientY, [
        { label: 'Refresh', icon: 'refresh', action: () => { renderIcons(); window.ChaosUI?.toast('Desktop Refreshed', 'Confidence increased by 0.02%.', 'info'); } },
        { label: 'Auto-arrange icons', icon: 'folder', action: autoArrangeIcons },
        { label: 'New folder', icon: 'plus', action: createFolder },
        { sep: true },
        { label: 'Change wallpaper', icon: 'image', action: () => window.ChaosWM.open('settings', { section: 'personalization' }) },
        { label: 'Open Chaos Center', icon: 'flame', action: () => window.ChaosWM.open('chaos') },
        { label: 'Open Terminal', icon: 'info', action: () => window.ChaosWM.open('terminal') },
      ]);
    });

    // Multi-select lasso rectangle
    desktop.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || e.target.closest('.window') || e.target.closest('.desktop-icon')) return;
      selectedIds.clear();
      updateSelectionClasses();
      const sx = e.clientX;
      const sy = e.clientY;

      const onMove = (ev) => {
        const x = Math.min(sx, ev.clientX);
        const y = Math.min(sy, ev.clientY);
        const w = Math.abs(ev.clientX - sx);
        const h = Math.abs(ev.clientY - sy);
        if (w < 6 && h < 6) return;
        rectEl.classList.remove('hidden');
        rectEl.style.left = `${x}px`;
        rectEl.style.top = `${y}px`;
        rectEl.style.width = `${w}px`;
        rectEl.style.height = `${h}px`;

        document.querySelectorAll('.desktop-icon').forEach((node) => {
          const nr = node.getBoundingClientRect();
          const hit = !(nr.right < x || nr.left > x + w || nr.bottom < y || nr.top > y + h);
          if (hit) selectedIds.add(node.dataset.id);
          else selectedIds.delete(node.dataset.id);
        });
        updateSelectionClasses();
      };

      const onUp = () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        rectEl.classList.add('hidden');
      };

      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    });
  }

  return { renderIcons, showContextMenu, scrambleIcons, autoArrangeIcons, init };
})();
