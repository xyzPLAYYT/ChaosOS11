/* ChaosOS 11 — All 15 Interactive Desktop Applications */

window.ChaosApps = (() => {
  const todayStr = () => new Date().toISOString().slice(0, 10);

  function mount(win, opts = {}) {
    const fn = registry[win.appId];
    if (fn) fn(win, opts);
    else win.contentEl.innerHTML = `<div class="app-main"><p>App "${win.appId}" not implemented.</p></div>`;
  }

  /* ================= 1. BROWSER (ChaosEdge) ================= */
  function renderBrowser(win) {
    const el = win.contentEl;
    const pages = {
      'chaosos://home': () => `
        <div class="browser-page">
          <div class="browser-hero">
            <h2>ChaosEdge</h2>
            <p style="color:var(--text-muted)">The browser that asks: "Do you really need 48 tabs?"</p>
            <div style="display:flex;gap:8px;max-width:480px;margin:16px auto;">
              <input class="app-input" style="flex:1" id="edge-q" placeholder="Search the imaginary web...">
              <button class="btn btn-primary" id="edge-go">Search</button>
            </div>
          </div>
          <div class="store-grid">
            <div class="app-card"><strong>ChaosNews</strong><p style="color:var(--text-muted);font-size:12px;">Latest breaking non-emergencies.</p><button class="btn" data-nav="chaosos://news">Open</button></div>
            <div class="app-card"><strong>WikiChaos</strong><p style="color:var(--text-muted);font-size:12px;">Encyclopedia of mild confusion.</p><button class="btn" data-nav="chaosos://wiki">Open</button></div>
            <div class="app-card"><strong>ChaosWeather</strong><p style="color:var(--text-muted);font-size:12px;">100% chance of pop-up notifications.</p><button class="btn" data-nav="chaosos://weather">Open</button></div>
          </div>
        </div>`,
      'chaosos://news': () => `
        <div class="browser-page">
          <h2>ChaosNews Daily</h2>
          <div id="news-feed" class="app-card">Loading parody headlines from Flask...</div>
        </div>`,
      'chaosos://wiki': () => `
        <div class="browser-page">
          <h2>WikiChaos: Blue Screen of Death</h2>
          <div class="app-card">
            <p>The <strong>Blue Screen of Death (BSOD)</strong> is your operating system's way of saying "I need a dramatic moment to think about what just happened."</p>
            <p style="color:var(--text-muted)">See also: <em>Task Manager (Not Responding)</em>, <em>New Folder (7)</em>, <em>Restart Later (3 minutes)</em>.</p>
          </div>
        </div>`,
      'chaosos://weather': () => `
        <div class="browser-page">
          <h2>ChaosWeather Forecast</h2>
          <div class="app-card">
            <strong style="font-size:28px">22°C</strong>
            <p style="color:var(--text-muted)">Partly cloudy with a 40% chance of random window shaking after 2:00 PM.</p>
          </div>
        </div>`,
    };

    const history = ['chaosos://home'];
    let hIdx = 0;

    el.innerHTML = `
      <div class="app-toolbar">
        <button class="icon-btn-sm" id="br-back" title="Back">${window.ChaosIcons.get('chevron-left')}</button>
        <button class="icon-btn-sm" id="br-fwd" title="Forward">${window.ChaosIcons.get('chevron-right')}</button>
        <button class="icon-btn-sm" id="br-ref" title="Refresh">${window.ChaosIcons.get('refresh')}</button>
        <input class="app-input" id="br-url" style="flex:1" value="chaosos://home">
      </div>
      <div class="browser-bookmarks">
        <button class="bookmark-chip" data-nav="chaosos://home">Home</button>
        <button class="bookmark-chip" data-nav="chaosos://news">ChaosNews</button>
        <button class="bookmark-chip" data-nav="chaosos://wiki">WikiChaos</button>
        <button class="bookmark-chip" data-nav="chaosos://weather">Weather</button>
      </div>
      <div class="app-main" id="br-view"></div>
    `;

    const view = el.querySelector('#br-view');
    const urlInput = el.querySelector('#br-url');

    async function go(url, push = true) {
      urlInput.value = url;
      if (push) {
        history.splice(hIdx + 1);
        history.push(url);
        hIdx = history.length - 1;
      }
      if (pages[url]) {
        view.innerHTML = pages[url]();
      } else {
        view.innerHTML = `<div class="browser-page"><div class="app-card"><h3>404 — Too Imaginary</h3><p>ChaosEdge searched everywhere for <code>${url}</code> and only found a half-eaten cookie.</p><button class="btn btn-primary" data-nav="chaosos://home">Back Home</button></div></div>`;
      }

      if (url === 'chaosos://news') {
        const feed = view.querySelector('#news-feed');
        try {
          const r = await fetch('/api/news');
          const data = await r.json();
          feed.innerHTML = data.headlines.map((h) => `<p style="padding:8px 0;border-bottom:1px solid var(--border-subtle);margin:0;">• ${h}</p>`).join('');
        } catch {
          feed.innerHTML = '<p>Local newsroom is currently rebooting.</p>';
        }
      }

      view.querySelectorAll('[data-nav]').forEach((b) => b.onclick = () => go(b.dataset.nav));
      const qBtn = view.querySelector('#edge-go');
      if (qBtn) {
        qBtn.onclick = () => {
          const q = view.querySelector('#edge-q').value.trim();
          if (q) go(`chaosos://search?q=${encodeURIComponent(q)}`);
        };
      }
    }

    el.querySelectorAll('.bookmark-chip').forEach((b) => b.onclick = () => go(b.dataset.nav));
    el.querySelector('#br-back').onclick = () => { if (hIdx > 0) go(history[--hIdx], false); };
    el.querySelector('#br-fwd').onclick = () => { if (hIdx < history.length - 1) go(history[++hIdx], false); };
    el.querySelector('#br-ref').onclick = () => go(history[hIdx], false);
    urlInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(urlInput.value.trim()); });
    go('chaosos://home', false);
  }

  /* ================= 2. FILE EXPLORER ================= */
  function renderExplorer(win, opts = {}) {
    const el = win.contentEl;
    let currentFolder = opts.folder || 'Home';
    let viewMode = 'grid';
    let sortKey = 'name';
    let search = '';
    let selectedId = null;
    let clipboard = null;

    const folders = ['Home', 'Desktop', 'Documents', 'Downloads', 'Pictures', 'Music', 'Videos', 'This PC', 'Recycle Bin'];

    el.innerHTML = `
      <div class="app-toolbar">
        <button class="btn" id="fe-new-folder">${window.ChaosIcons.get('plus')} Folder</button>
        <button class="btn" id="fe-new-file">${window.ChaosIcons.get('plus')} File</button>
        <button class="btn" id="fe-paste">Paste</button>
        <div class="fe-breadcrumbs" id="fe-crumb"></div>
        <input class="app-input" id="fe-search" placeholder="Search..." style="width:140px">
        <button class="btn" id="fe-view">Grid/List</button>
        <select class="app-input" id="fe-sort">
          <option value="name">Name</option>
          <option value="type">Type</option>
          <option value="modified">Date</option>
        </select>
      </div>
      <div class="app-layout-split">
        <aside class="app-sidebar" id="fe-sidebar"></aside>
        <div class="app-main" id="fe-main"></div>
      </div>
      <div class="app-statusbar"><span id="fe-count">0 items</span><span id="fe-info">Stored in LocalStorage</span></div>
    `;

    const sidebar = el.querySelector('#fe-sidebar');
    const main = el.querySelector('#fe-main');
    const crumb = el.querySelector('#fe-crumb');

    function getItems() {
      if (currentFolder === 'Home' || currentFolder === 'This PC') {
        return ['Desktop', 'Documents', 'Downloads', 'Pictures', 'Music', 'Videos'].map((name) => ({
          id: `virt_${name}`,
          name,
          type: 'folder',
          size: `${(window.ChaosState.state.fs[name] || []).length} items`,
          modified: todayStr(),
          virtual: true,
        }));
      }
      return (window.ChaosState.state.fs[currentFolder] || []);
    }

    function render() {
      sidebar.innerHTML = folders.map((f) => `
        <button type="button" class="sidebar-btn${f === currentFolder ? ' active' : ''}" data-folder="${f}">
          ${window.ChaosIcons.get(f === 'Recycle Bin' ? 'trash' : 'folder')}<span>${f}</span>
        </button>
      `).join('');
      sidebar.querySelectorAll('[data-folder]').forEach((b) => {
        b.onclick = () => { currentFolder = b.dataset.folder; selectedId = null; render(); };
      });

      crumb.textContent = `ChaosOS  ›  ${currentFolder}`;

      let items = [...getItems()];
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        items = items.filter((i) => i.name.toLowerCase().includes(q));
      }
      items.sort((a, b) => String(a[sortKey] || '').localeCompare(String(b[sortKey] || '')));

      el.querySelector('#fe-count').textContent = `${items.length} item${items.length === 1 ? '' : 's'}`;

      if (!items.length) {
        main.innerHTML = '<p style="color:var(--text-muted);text-align:center;margin-top:40px;">This folder is empty.</p>';
        return;
      }

      if (viewMode === 'grid') {
        main.innerHTML = `<div class="fe-grid">${items.map((it) => `
          <div class="fe-item${it.id === selectedId ? ' selected' : ''}" data-id="${it.id}">
            <span style="width:36px;height:36px;display:grid;place-items:center">${window.ChaosIcons.get(it.type === 'folder' ? 'folder' : 'file')}</span>
            <span class="fe-item-name">${it.name}</span>
          </div>
        `).join('')}</div>`;
      } else {
        main.innerHTML = `<table class="fe-list">
          <thead><tr><th>Name</th><th>Type</th><th>Size</th><th>Modified</th></tr></thead>
          <tbody>${items.map((it) => `
            <tr data-id="${it.id}" class="${it.id === selectedId ? 'selected' : ''}">
              <td>${it.name}</td><td>${it.type}</td><td>${it.size || '—'}</td><td>${it.modified || '—'}</td>
            </tr>
          `).join('')}</tbody>
        </table>`;
      }

      main.querySelectorAll('[data-id]').forEach((node) => {
        const it = items.find((x) => x.id === node.dataset.id);
        node.onclick = () => { selectedId = it.id; render(); };
        node.ondblclick = () => {
          if (it.virtual) { currentFolder = it.name; render(); return; }
          if (it.type === 'file') {
            window.ChaosWM.open('notepad', { file: it, folder: currentFolder });
          } else {
            window.ChaosUI.showModal(it.name, `<p>Simulated subfolder with ${(it.children || []).length} items.</p>`);
          }
        };
        node.oncontextmenu = (e) => {
          e.preventDefault();
          if (it.virtual) return;
          window.ChaosDesktop.showContextMenu(e.clientX, e.clientY, [
            { label: 'Preview / Open', icon: 'info', action: () => {
              if (it.type === 'file') window.ChaosUI.showModal(`Preview: ${it.name}`, `<pre style="white-space:pre-wrap;font-family:var(--font-mono);font-size:12px;">${it.content || '(empty file)'}</pre>`);
            }},
            { label: 'Copy', icon: 'copy', action: () => { clipboard = JSON.parse(JSON.stringify(it)); window.ChaosUI.toast('Copied', `${it.name} copied to clipboard.`, 'info'); } },
            { label: 'Rename', icon: 'edit', action: () => {
              const next = prompt('Rename item:', it.name);
              if (next && next.trim()) { it.name = next.trim(); window.ChaosState.save(); render(); }
            }},
            { label: 'Properties', icon: 'info', action: () => {
              window.ChaosUI.showModal('Properties', `<p><strong>Name:</strong> ${it.name}</p><p><strong>Type:</strong> ${it.type}</p><p><strong>Size:</strong> ${it.size || '—'}</p><p><strong>Location:</strong> ${currentFolder}</p><p><strong>Modified:</strong> ${it.modified || '—'}</p>`);
            }},
            { sep: true },
            { label: 'Delete', icon: 'trash', danger: true, action: () => {
              const arr = window.ChaosState.state.fs[currentFolder];
              const idx = arr.findIndex((x) => x.id === it.id);
              if (idx !== -1) {
                const [removed] = arr.splice(idx, 1);
                if (currentFolder !== 'Recycle Bin') {
                  removed.origin = currentFolder;
                  window.ChaosState.state.fs['Recycle Bin'].push(removed);
                }
                window.ChaosState.save();
                render();
              }
            }},
          ]);
        };
      });
    }

    el.querySelector('#fe-new-folder').onclick = () => {
      if (['Home', 'This PC', 'Recycle Bin'].includes(currentFolder)) return;
      const name = prompt('Folder name:', 'New Folder');
      if (!name || !name.trim()) return;
      window.ChaosState.state.fs[currentFolder].push({ id: window.ChaosState.uid('fld'), name: name.trim(), type: 'folder', size: '—', modified: todayStr(), children: [] });
      window.ChaosState.save(); render();
    };
    el.querySelector('#fe-new-file').onclick = () => {
      if (['Home', 'This PC', 'Recycle Bin'].includes(currentFolder)) return;
      const name = prompt('File name:', 'note.txt');
      if (!name || !name.trim()) return;
      window.ChaosState.state.fs[currentFolder].push({ id: window.ChaosState.uid('file'), name: name.trim(), type: 'file', size: '1 KB', modified: todayStr(), content: '' });
      window.ChaosState.save(); render();
    };
    el.querySelector('#fe-paste').onclick = () => {
      if (!clipboard || ['Home', 'This PC', 'Recycle Bin'].includes(currentFolder)) return;
      window.ChaosState.state.fs[currentFolder].push({ ...clipboard, id: window.ChaosState.uid('copy'), name: `${clipboard.name} (Copy)` });
      window.ChaosState.save(); render();
    };
    el.querySelector('#fe-view').onclick = () => { viewMode = viewMode === 'grid' ? 'list' : 'grid'; render(); };
    el.querySelector('#fe-sort').onchange = (e) => { sortKey = e.target.value; render(); };
    el.querySelector('#fe-search').oninput = (e) => { search = e.target.value; render(); };

    render();
  }

  /* ================= 3. SETTINGS ================= */
  function renderSettings(win, opts = {}) {
    const el = win.contentEl;
    const sections = [
      ['system', 'System'], ['bluetooth', 'Bluetooth & devices'], ['network', 'Network & Internet'],
      ['personalization', 'Personalization'], ['apps', 'Apps'], ['accounts', 'Accounts'],
      ['time', 'Time & language'], ['gaming', 'Gaming'], ['accessibility', 'Accessibility'],
      ['privacy', 'Privacy & security'], ['update', 'Windows Update'],
    ];
    let active = opts.section || 'personalization';

    el.innerHTML = `
      <div class="app-layout-split">
        <aside class="app-sidebar" id="set-nav"></aside>
        <div class="app-main" id="set-body"></div>
      </div>
    `;

    const nav = el.querySelector('#set-nav');
    const body = el.querySelector('#set-body');

    function draw() {
      const s = window.ChaosState.state.settings;
      nav.innerHTML = sections.map(([id, label]) => `
        <button type="button" class="sidebar-btn${id === active ? ' active' : ''}" data-sec="${id}">${label}</button>
      `).join('');
      nav.querySelectorAll('[data-sec]').forEach((b) => { b.onclick = () => { active = b.dataset.sec; draw(); }; });

      if (active === 'personalization') {
        body.innerHTML = `
          <h2 style="margin-top:0">Personalization</h2>
          <div class="app-card">
            <strong>Wallpaper</strong>
            <div class="wallpaper-swatches">
              ${['bloom', 'aurora', 'sunset', 'light', 'midnight'].map((w) => `
                <button type="button" class="wp-swatch wallpaper-${w}${s.wallpaper === w ? ' active' : ''}" data-wp="${w}">${w}</button>
              `).join('')}
            </div>
          </div>
          <div class="settings-row">
            <div><strong>Animated wallpaper</strong><small>Flowing abstract background shapes</small></div>
            <label class="toggle"><input type="checkbox" id="s-anim-wp" ${s.animatedWallpaper ? 'checked' : ''}><span></span></label>
          </div>
          <div class="settings-row">
            <div><strong>Color mode</strong><small>Switch between dark and light desktop themes</small></div>
            <button class="btn btn-primary" id="s-theme">${s.theme === 'dark' ? 'Switch to Light' : 'Switch to Dark'}</button>
          </div>
          <div class="app-card">
            <strong>Accent color</strong>
            <div class="accent-swatches">
              ${[['#4cc2ff', '#0078d4'], ['#a78bfa', '#7c3aed'], ['#34d399', '#059669'], ['#fb7185', '#e11d48'], ['#fbbf24', '#d97706']].map(([a, b]) => `
                <button type="button" class="accent-dot${s.accent === a ? ' active' : ''}" style="background:${a}" data-acc="${a}" data-acc-strong="${b}"></button>
              `).join('')}
            </div>
          </div>
          <div class="settings-row">
            <div><strong>Glass transparency</strong><small>Adjust Acrylic / Mica opacity</small></div>
            <input type="range" id="s-alpha" min="0.48" max="0.96" step="0.04" value="${s.transparency}">
          </div>
          <div class="settings-row">
            <div><strong>Taskbar alignment</strong><small>Center (Windows 11) or Left (Classic)</small></div>
            <select class="app-input" id="s-align">
              <option value="center" ${s.taskbarAlign === 'center' ? 'selected' : ''}>Center</option>
              <option value="left" ${s.taskbarAlign === 'left' ? 'selected' : ''}>Left</option>
            </select>
          </div>
          <div class="settings-row">
            <div><strong>System animations</strong><small>Window transitions and motion effects</small></div>
            <label class="toggle"><input type="checkbox" id="s-anim" ${s.animations ? 'checked' : ''}><span></span></label>
          </div>
          <div class="settings-row">
            <div><strong>Toast notifications</strong><small>Show pop-up alerts and chaos toasts</small></div>
            <label class="toggle"><input type="checkbox" id="s-notif" ${s.notifications ? 'checked' : ''}><span></span></label>
          </div>
        `;
        body.querySelectorAll('[data-wp]').forEach((b) => { b.onclick = () => { s.wallpaper = b.dataset.wp; window.ChaosState.applySettings(); window.ChaosState.save(); draw(); }; });
        body.querySelectorAll('[data-acc]').forEach((b) => { b.onclick = () => { s.accent = b.dataset.acc; s.accentStrong = b.dataset.accStrong; window.ChaosState.applySettings(); window.ChaosState.save(); draw(); }; });
        body.querySelector('#s-anim-wp').onchange = (e) => { s.animatedWallpaper = e.target.checked; window.ChaosState.save(); };
        body.querySelector('#s-theme').onclick = () => { s.theme = s.theme === 'dark' ? 'light' : 'dark'; window.ChaosState.applySettings(); window.ChaosState.save(); draw(); };
        body.querySelector('#s-alpha').oninput = (e) => { s.transparency = Number(e.target.value); window.ChaosState.applySettings(); window.ChaosState.save(); };
        body.querySelector('#s-align').onchange = (e) => { s.taskbarAlign = e.target.value; window.ChaosState.applySettings(); window.ChaosState.save(); };
        body.querySelector('#s-anim').onchange = (e) => { s.animations = e.target.checked; window.ChaosState.applySettings(); window.ChaosState.save(); };
        body.querySelector('#s-notif').onchange = (e) => { s.notifications = e.target.checked; window.ChaosState.save(); };
      } else if (active === 'update') {
        body.innerHTML = `<h2 style="margin-top:0">Windows Update</h2><div class="app-card"><strong>You're mostly up to date</strong><p style="color:var(--text-muted)">Last checked: right when you weren't looking.</p><button class="btn btn-primary" id="upd-fake">Preview Fake Update Screen</button></div>`;
        body.querySelector('#upd-fake').onclick = () => window.ChaosEngine.showFakeUpdate();
      } else if (active === 'system') {
        body.innerHTML = `<h2 style="margin-top:0">System</h2>
          <div class="settings-row"><div><strong>ChaosOS 11 Pro</strong><small>Build 26100.4040 • Simulated Browser Kernel</small></div><button class="btn btn-danger" id="s-reset">Reset OS State</button></div>
          <div class="settings-row"><div><strong>Sound Effects</strong><small>Synthesized Web Audio system alerts</small></div><label class="toggle"><input type="checkbox" id="s-mute" ${!s.soundMuted ? 'checked' : ''}><span></span></label></div>`;
        body.querySelector('#s-reset').onclick = () => { if (confirm('Reset all ChaosOS LocalStorage state?')) window.ChaosState.resetAll(); };
        body.querySelector('#s-mute').onchange = (e) => { s.soundMuted = !e.target.checked; window.ChaosState.applySettings(); window.ChaosState.save(); };
      } else {
        const label = sections.find((x) => x[0] === active)?.[1] || active;
        body.innerHTML = `<h2 style="margin-top:0">${label}</h2>
          <div class="app-card"><strong>Status: Optimistically Operational</strong><p style="color:var(--text-muted)">This simulated ${label} panel reports 0 critical issues and 100% browser safety.</p></div>`;
      }
    }
    draw();
  }

  /* ================= 4. TERMINAL ================= */
  function renderTerminal(win) {
    const el = win.contentEl;
    let cwd = 'Documents';
    el.innerHTML = `
      <div class="terminal-wrap" id="term-out">
        <div class="term-line accent">ChaosOS 11 PowerShell [Version 11.404.0]</div>
        <div class="term-line">Type <strong>help</strong> for commands. Try <strong>neofetch</strong>, <strong>ls</strong>, <strong>joke</strong>, <strong>chaos</strong>, or <strong>bsod</strong>.</div>
        <div class="term-prompt-row">
          <span class="term-prompt" id="term-cwd">C:\\ChaosOS\\${cwd}&gt;</span>
          <input class="term-input" id="term-in" autocomplete="off" spellcheck="false">
        </div>
      </div>
    `;
    const out = el.querySelector('#term-out');
    const promptRow = el.querySelector('.term-prompt-row');
    const input = el.querySelector('#term-in');

    function print(text, cls = '') {
      const div = document.createElement('div');
      div.className = `term-line ${cls}`;
      div.textContent = text;
      out.insertBefore(div, promptRow);
      out.scrollTop = out.scrollHeight;
    }

    input.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter') return;
      const raw = input.value.trim();
      input.value = '';
      if (!raw) return;
      print(`C:\\ChaosOS\\${cwd}> ${raw}`, 'accent');
      const [cmd, ...args] = raw.split(/\s+/);
      const argStr = args.join(' ');
      const c = cmd.toLowerCase();

      if (c === 'help') print('Commands: help, ls, cd, pwd, cat, mkdir, touch, echo, whoami, date, neofetch, joke, chaos, bsod, clear, exit');
      else if (c === 'clear' || c === 'cls') out.querySelectorAll('.term-line').forEach((n) => n.remove());
      else if (c === 'pwd') print(`C:\\ChaosOS\\${cwd}`);
      else if (c === 'whoami') print('chaosos\\caffeinated-human');
      else if (c === 'date') print(new Date().toString());
      else if (c === 'echo') print(argStr);
      else if (c === 'ls' || c === 'dir') {
        const items = window.ChaosState.state.fs[cwd] || [];
        print(items.length ? items.map((i) => `${i.type === 'folder' ? '[DIR]' : '     '}  ${i.name}`).join('\n') : '(empty)');
      } else if (c === 'cd') {
        const target = Object.keys(window.ChaosState.state.fs).find((k) => k.toLowerCase() === argStr.toLowerCase());
        if (target) { cwd = target; el.querySelector('#term-cwd').textContent = `C:\\ChaosOS\\${cwd}>`; }
        else print(`Directory not found: ${argStr}`, 'err');
      } else if (c === 'cat') {
        const f = (window.ChaosState.state.fs[cwd] || []).find((i) => i.name.toLowerCase() === argStr.toLowerCase());
        print(f ? (f.content || '(empty)') : `File not found: ${argStr}`, f ? '' : 'err');
      } else if (c === 'mkdir' && argStr) {
        window.ChaosState.state.fs[cwd].push({ id: window.ChaosState.uid('fld'), name: argStr, type: 'folder', size: '—', modified: todayStr(), children: [] });
        window.ChaosState.save(); print(`Created folder ${argStr}`, 'ok');
      } else if (c === 'touch' && argStr) {
        window.ChaosState.state.fs[cwd].push({ id: window.ChaosState.uid('file'), name: argStr, type: 'file', size: '0 KB', modified: todayStr(), content: '' });
        window.ChaosState.save(); print(`Created file ${argStr}`, 'ok');
      } else if (c === 'neofetch') {
        print('  ChaosOS 11 Pro (Browser Edition)\n  Kernel: Imagination.js 2026\n  Shell: ChaosSH\n  CPU: 100% Vibes\n  Memory: 47 tabs / 16 GB\n  Mood: Mildly Unpredictable', 'ok');
      } else if (c === 'joke') {
        print('Why did the window crash? It lost its frame of mind.');
      } else if (c === 'chaos') {
        window.ChaosEngine.triggerRandom();
        print('Summoned a random chaos event!', 'ok');
      } else if (c === 'bsod') {
        window.ChaosEngine.showBSOD();
      } else if (c === 'sudo') {
        print('Nice try. This is ChaosOS, not Linux.', 'err');
      } else if (c === 'exit') {
        window.ChaosWM.close(win.id);
      } else {
        print(`'${cmd}' is not recognized as an internal command. Try 'help'.`, 'err');
      }
    });
    setTimeout(() => input.focus(), 60);
  }

  /* ================= 5. TASK MANAGER ================= */
  function renderTaskMgr(win) {
    const el = win.contentEl;
    const daemons = [
      { name: 'gravity.exe', desc: 'Keeps desktop icons on the floor', cpu: '4%', mem: '64 MB' },
      { name: 'chrome_tab_hoarder.exe', desc: 'Quietly collecting RAM', cpu: '28%', mem: '3.2 GB' },
      { name: 'existential_dread.dll', desc: 'Idle background service', cpu: '1%', mem: '12 MB' },
      { name: 'chaos_scheduler.sys', desc: 'Waiting for the worst moment', cpu: '6%', mem: '88 MB' },
    ];

    el.innerHTML = `
      <div class="app-main">
        <div class="tm-metrics">
          <div class="tm-metric"><small>CPU</small><strong id="tm-cpu">19%</strong><div class="tm-bar"><i id="tm-cpu-b" style="width:19%"></i></div></div>
          <div class="tm-metric"><small>Memory</small><strong id="tm-mem">62%</strong><div class="tm-bar"><i id="tm-mem-b" style="width:62%"></i></div></div>
          <div class="tm-metric"><small>Disk</small><strong>14%</strong><div class="tm-bar"><i style="width:14%"></i></div></div>
          <div class="tm-metric"><small>Chaos</small><strong id="tm-ch">LV ${window.ChaosState.state.chaos.level}</strong><div class="tm-bar"><i style="width:${window.ChaosState.state.chaos.level * 33}%;background:var(--danger)"></i></div></div>
        </div>
        <table class="fe-list">
          <thead><tr><th>Process</th><th>CPU</th><th>Memory</th><th>Action</th></tr></thead>
          <tbody id="tm-rows"></tbody>
        </table>
      </div>
    `;

    function drawRows() {
      const running = window.ChaosWM.getRunning().map((w) => ({
        winId: w.id,
        name: `${w.title}.exe`,
        cpu: `${Math.floor(Math.random() * 14) + 1}%`,
        mem: `${Math.floor(Math.random() * 240) + 40} MB`,
      }));
      const all = [...running, ...daemons];
      const tbody = el.querySelector('#tm-rows');
      tbody.innerHTML = all.map((p) => `
        <tr>
          <td><strong>${p.name}</strong><div style="font-size:11px;color:var(--text-muted)">${p.desc || 'Active window'}</div></td>
          <td>${p.cpu}</td>
          <td>${p.mem}</td>
          <td><button class="btn btn-danger" style="padding:4px 8px;font-size:11.5px" data-kill="${p.winId || ''}" data-name="${p.name}">End task</button></td>
        </tr>
      `).join('');
      tbody.querySelectorAll('[data-kill]').forEach((b) => {
        b.onclick = () => {
          if (b.dataset.kill) window.ChaosWM.close(b.dataset.kill);
          else window.ChaosUI.toast('Permission Denied', `${b.dataset.name} politely refused to be terminated.`, 'warning');
          drawRows();
        };
      });
    }

    drawRows();
    const iv = setInterval(() => {
      const cpu = Math.floor(Math.random() * 45) + 12;
      const mem = Math.floor(Math.random() * 25) + 52;
      el.querySelector('#tm-cpu').textContent = `${cpu}%`;
      el.querySelector('#tm-cpu-b').style.width = `${cpu}%`;
      el.querySelector('#tm-mem').textContent = `${mem}%`;
      el.querySelector('#tm-mem-b').style.width = `${mem}%`;
    }, 1800);
    win.onClose = () => clearInterval(iv);
  }

  /* ================= 6. CONTROL PANEL ================= */
  function renderControlPanel(win) {
    const items = [
      ['System & Security', 'View OS info & reset state', () => window.ChaosWM.open('settings', { section: 'system' })],
      ['Appearance & Personalization', 'Wallpapers, theme & accent', () => window.ChaosWM.open('settings', { section: 'personalization' })],
      ['Chaos Engine Controls', 'Tune unpredictable madness', () => window.ChaosWM.open('chaos')],
      ['Programs & Store', 'Install parody apps', () => window.ChaosWM.open('store')],
      ['Clock & Calendar', 'Timers, world clock & dates', () => window.ChaosWM.open('clock')],
      ['Troubleshooting', 'Pretend to fix a problem', () => window.ChaosUI.toast('Troubleshooter', 'Couldn’t identify the problem, but felt great about trying.', 'info')],
    ];
    win.contentEl.innerHTML = `<div class="app-main">
      <h2 style="margin-top:0">Control Panel (Classic)</h2>
      <div class="cp-grid">
        ${items.map(([t, d], i) => `<button class="cp-card" data-cp="${i}"><span>${window.ChaosIcons.get('settings')}</span><span><strong>${t}</strong><small>${d}</small></span></button>`).join('')}
      </div>
    </div>`;
    win.contentEl.querySelectorAll('[data-cp]').forEach((b) => { b.onclick = items[Number(b.dataset.cp)][2]; });
  }

  /* ================= 7. NOTEPAD ================= */
  function renderNotepad(win, opts = {}) {
    let fileRef = opts.file || null;
    const folder = opts.folder || 'Documents';
    win.contentEl.innerHTML = `
      <div class="app-toolbar">
        <button class="btn" id="np-new">New</button>
        <button class="btn btn-primary" id="np-save">Save to ${folder}</button>
        <button class="btn" id="np-dl">Download .txt</button>
        <span style="flex:1"></span>
        <span id="np-name" style="font-size:12px;color:var(--text-muted)">${fileRef ? fileRef.name : 'Untitled.txt'}</span>
      </div>
      <textarea class="notepad-area" id="np-text" placeholder="Start typing something brilliant (or deeply questionable)...">${fileRef ? (fileRef.content || '') : ''}</textarea>
      <div class="app-statusbar"><span id="np-stats">0 words • 0 chars</span><span>UTF-8 • ChaosPad</span></div>
    `;
    const area = win.contentEl.querySelector('#np-text');
    const stats = win.contentEl.querySelector('#np-stats');
    const updateStats = () => {
      const txt = area.value;
      const words = txt.trim() ? txt.trim().split(/\s+/).length : 0;
      stats.textContent = `${words} words • ${txt.length} chars`;
    };
    area.oninput = updateStats;
    updateStats();

    win.contentEl.querySelector('#np-new').onclick = () => { fileRef = null; area.value = ''; win.contentEl.querySelector('#np-name').textContent = 'Untitled.txt'; updateStats(); };
    win.contentEl.querySelector('#np-save').onclick = () => {
      if (!fileRef) {
        const name = prompt('Save as:', 'notes.txt');
        if (!name || !name.trim()) return;
        fileRef = { id: window.ChaosState.uid('file'), name: name.trim(), type: 'file', size: `${Math.max(1, Math.round(area.value.length / 100))} KB`, modified: todayStr(), content: area.value };
        window.ChaosState.state.fs[folder].push(fileRef);
      } else {
        fileRef.content = area.value;
        fileRef.modified = todayStr();
      }
      window.ChaosState.save();
      win.contentEl.querySelector('#np-name').textContent = fileRef.name;
      window.ChaosUI.toast('Saved', `${fileRef.name} saved to ${folder}.`, 'success');
    };
    win.contentEl.querySelector('#np-dl').onclick = () => {
      const blob = new Blob([area.value], { type: 'text/plain' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = fileRef ? fileRef.name : 'chaosos-note.txt';
      a.click();
    };
  }

  /* ================= 8. CALCULATOR ================= */
  function renderCalculator(win) {
    let expr = '';
    const keys = ['C', '⌫', '%', '/', '7', '8', '9', '*', '4', '5', '6', '-', '1', '2', '3', '+', '0', '.', '=', ''];
    win.contentEl.innerHTML = `
      <div class="calc-wrap">
        <div class="calc-display">
          <div class="calc-expr" id="c-expr"></div>
          <div class="calc-val" id="c-val">0</div>
          <div class="calc-note" id="c-note"></div>
        </div>
        <div class="calc-keys">
          ${keys.filter(Boolean).map((k) => `<button type="button" class="calc-key${k === '=' ? ' eq' : ''}" data-k="${k}">${k}</button>`).join('')}
        </div>
      </div>
    `;
    const exprEl = win.contentEl.querySelector('#c-expr');
    const valEl = win.contentEl.querySelector('#c-val');
    const noteEl = win.contentEl.querySelector('#c-note');

    win.contentEl.querySelectorAll('[data-k]').forEach((btn) => {
      btn.onclick = () => {
        const k = btn.dataset.k;
        noteEl.textContent = '';
        if (k === 'C') { expr = ''; valEl.textContent = '0'; exprEl.textContent = ''; }
        else if (k === '⌫') { expr = expr.slice(0, -1); valEl.textContent = expr || '0'; }
        else if (k === '=') {
          try {
            if (!/^[0-9+\-*/%.() ]+$/.test(expr)) throw new Error('bad');
            const res = Function(`"use strict";return (${expr})`)();
            exprEl.textContent = `${expr} =`;
            if (!Number.isFinite(res)) { valEl.textContent = 'Nope'; noteEl.textContent = 'Dividing by zero voids the warranty.'; expr = ''; }
            else {
              valEl.textContent = String(Number(res.toFixed(8)));
              expr = valEl.textContent;
              if (res === 42) noteEl.textContent = 'Meaning of life detected.';
              if (res === 404) noteEl.textContent = 'Answer not found.';
            }
          } catch { noteEl.textContent = 'Math looked confused.'; }
        } else {
          expr += k;
          valEl.textContent = expr;
        }
      };
    });
  }

  /* ================= 9. CALENDAR ================= */
  function renderCalendar(win) {
    let viewDate = new Date();
    win.contentEl.innerHTML = `
      <div class="app-toolbar">
        <button class="btn" id="cal-prev">Prev</button>
        <strong id="cal-title" style="flex:1;text-align:center"></strong>
        <button class="btn" id="cal-next">Next</button>
        <button class="btn btn-primary" id="cal-add">+ Event</button>
      </div>
      <div class="app-main"><div class="cal-grid" id="cal-grid"></div></div>
    `;
    function draw() {
      const y = viewDate.getFullYear();
      const m = viewDate.getMonth();
      win.contentEl.querySelector('#cal-title').textContent = viewDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      const first = new Date(y, m, 1).getDay();
      const days = new Date(y, m + 1, 0).getDate();
      const now = new Date();
      let html = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => `<div style="text-align:center;font-weight:600;color:var(--text-muted);font-size:11.5px;padding-bottom:4px">${d}</div>`).join('');
      for (let i = 0; i < first; i++) html += '<div></div>';
      for (let d = 1; d <= days; d++) {
        const key = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        const isToday = y === now.getFullYear() && m === now.getMonth() && d === now.getDate();
        const evs = window.ChaosState.state.calendarEvents.filter((e) => e.date === key);
        html += `<div class="cal-cell${isToday ? ' today' : ''}"><strong>${d}</strong>${evs.map((e) => `<div class="cal-ev" title="${e.title}">${e.title}</div>`).join('')}</div>`;
      }
      win.contentEl.querySelector('#cal-grid').innerHTML = html;
    }
    win.contentEl.querySelector('#cal-prev').onclick = () => { viewDate = new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1); draw(); };
    win.contentEl.querySelector('#cal-next').onclick = () => { viewDate = new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1); draw(); };
    win.contentEl.querySelector('#cal-add').onclick = () => {
      const title = prompt('Event title:');
      if (!title) return;
      const date = prompt('Date (YYYY-MM-DD):', todayStr()) || todayStr();
      window.ChaosState.state.calendarEvents.push({ id: window.ChaosState.uid('ev'), date, title });
      window.ChaosState.save(); draw();
    };
    draw();
  }

  /* ================= 10. CLOCK ================= */
  function renderClock(win) {
    let swRunning = false; let swMs = 0; let swTimer = null;
    let timerSec = 60; let tTimer = null;
    win.contentEl.innerHTML = `
      <div class="app-main">
        <div class="clock-hero" id="ck-now">00:00:00</div>
        <div class="clock-sub" id="ck-date"></div>
        <div class="app-card">
          <strong>Stopwatch</strong>
          <div style="font-size:22px;font-family:var(--font-mono);margin:6px 0" id="ck-sw">00:00.0</div>
          <div style="display:flex;gap:8px">
            <button class="btn btn-primary" id="ck-sw-toggle">Start</button>
            <button class="btn" id="ck-sw-reset">Reset</button>
          </div>
        </div>
        <div class="app-card">
          <strong>Quick Timer</strong>
          <div style="display:flex;align-items:center;gap:8px;margin-top:8px">
            <input class="app-input" id="ck-t-in" type="number" min="1" value="60" style="width:90px">
            <span>sec</span>
            <button class="btn btn-primary" id="ck-t-start">Start Timer</button>
            <span id="ck-t-out" style="font-family:var(--font-mono);margin-left:auto"></span>
          </div>
        </div>
      </div>
    `;
    const tick = () => {
      const n = new Date();
      win.contentEl.querySelector('#ck-now').textContent = n.toLocaleTimeString([], { hour12: false });
      win.contentEl.querySelector('#ck-date').textContent = n.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
    };
    tick();
    const clockIv = setInterval(tick, 1000);

    win.contentEl.querySelector('#ck-sw-toggle').onclick = (e) => {
      swRunning = !swRunning;
      e.target.textContent = swRunning ? 'Pause' : 'Start';
      if (swRunning) {
        swTimer = setInterval(() => {
          swMs += 100;
          win.contentEl.querySelector('#ck-sw').textContent = `${String(Math.floor(swMs / 60000)).padStart(2, '0')}:${String(Math.floor((swMs % 60000) / 1000)).padStart(2, '0')}.${Math.floor((swMs % 1000) / 100)}`;
        }, 100);
      } else clearInterval(swTimer);
    };
    win.contentEl.querySelector('#ck-sw-reset').onclick = () => {
      swMs = 0;
      win.contentEl.querySelector('#ck-sw').textContent = '00:00.0';
    };
    win.contentEl.querySelector('#ck-t-start').onclick = () => {
      clearInterval(tTimer);
      timerSec = Math.max(1, Number(win.contentEl.querySelector('#ck-t-in').value) || 60);
      const out = win.contentEl.querySelector('#ck-t-out');
      out.textContent = `${timerSec}s`;
      tTimer = setInterval(() => {
        timerSec -= 1;
        out.textContent = `${timerSec}s`;
        if (timerSec <= 0) {
          clearInterval(tTimer);
          window.ChaosSound.alarm();
          window.ChaosUI.toast('Timer Done!', 'Time is up. Back to controlled chaos.', 'info');
        }
      }, 1000);
    };
    win.onClose = () => { clearInterval(clockIv); clearInterval(swTimer); clearInterval(tTimer); };
  }

  /* ================= 11. RECYCLE BIN ================= */
  function renderRecycle(win) {
    win.contentEl.innerHTML = `
      <div class="app-toolbar">
        <button class="btn btn-danger" id="rb-empty">Empty Recycle Bin</button>
        <span style="flex:1"></span>
        <span style="font-size:12px;color:var(--text-muted)">Home of forgotten drafts</span>
      </div>
      <div class="app-main" id="rb-list"></div>
    `;
    function draw() {
      const items = window.ChaosState.state.fs['Recycle Bin'] || [];
      const list = win.contentEl.querySelector('#rb-list');
      if (!items.length) {
        list.innerHTML = '<p style="color:var(--text-muted);text-align:center;margin-top:40px">Recycle Bin is empty. So clean it feels illegal.</p>';
        return;
      }
      list.innerHTML = items.map((it) => `
        <div class="settings-row">
          <div><strong>${it.name}</strong><small>Origin: ${it.origin || 'Unknown'}</small></div>
          <div style="display:flex;gap:6px">
            <button class="btn" data-restore="${it.id}">Restore</button>
            <button class="btn btn-danger" data-del="${it.id}">Delete</button>
          </div>
        </div>
      `).join('');
      list.querySelectorAll('[data-restore]').forEach((b) => {
        b.onclick = () => {
          const idx = items.findIndex((x) => x.id === b.dataset.restore);
          if (idx !== -1) {
            const [item] = items.splice(idx, 1);
            const dest = item.origin && window.ChaosState.state.fs[item.origin] ? item.origin : 'Documents';
            window.ChaosState.state.fs[dest].push(item);
            window.ChaosState.save(); draw();
          }
        };
      });
      list.querySelectorAll('[data-del]').forEach((b) => {
        b.onclick = () => {
          const idx = items.findIndex((x) => x.id === b.dataset.del);
          if (idx !== -1) { items.splice(idx, 1); window.ChaosState.save(); draw(); }
        };
      });
    }
    win.contentEl.querySelector('#rb-empty').onclick = () => {
      window.ChaosState.state.fs['Recycle Bin'] = [];
      window.ChaosState.save(); draw();
      window.ChaosUI.toast('Recycle Bin Emptied', 'Goodbye, New Folder (7).', 'info');
    };
    draw();
  }

  /* ================= 12. PAINT ================= */
  function renderPaint(win) {
    let color = '#0f172a'; let size = 5; let tool = 'brush'; let drawing = false;
    win.contentEl.innerHTML = `
      <div class="app-toolbar">
        <button class="btn btn-primary" id="pt-brush">Brush</button>
        <button class="btn" id="pt-erase">Eraser</button>
        <input type="range" id="pt-size" min="2" max="28" value="5" style="width:90px">
        ${['#0f172a', '#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899'].map((c) => `<button type="button" class="paint-swatch${c === color ? ' active' : ''}" data-c="${c}" style="background:${c}"></button>`).join('')}
        <span style="flex:1"></span>
        <button class="btn" id="pt-clear">Clear</button>
        <button class="btn" id="pt-save">Export PNG</button>
      </div>
      <div class="paint-stage"><canvas class="paint-canvas" width="680" height="400" id="pt-canvas"></canvas></div>
    `;
    const cv = win.contentEl.querySelector('#pt-canvas');
    const ctx = cv.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const pos = (e) => {
      const r = cv.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top];
    };
    cv.addEventListener('pointerdown', (e) => { drawing = true; const [x, y] = pos(e); ctx.beginPath(); ctx.moveTo(x, y); });
    cv.addEventListener('pointermove', (e) => {
      if (!drawing) return;
      const [x, y] = pos(e);
      ctx.strokeStyle = tool === 'eraser' ? '#ffffff' : color;
      ctx.lineWidth = size;
      ctx.lineTo(x, y);
      ctx.stroke();
    });
    window.addEventListener('pointerup', () => { drawing = false; });

    win.contentEl.querySelector('#pt-brush').onclick = () => { tool = 'brush'; };
    win.contentEl.querySelector('#pt-erase').onclick = () => { tool = 'eraser'; };
    win.contentEl.querySelector('#pt-size').oninput = (e) => { size = Number(e.target.value); };
    win.contentEl.querySelectorAll('[data-c]').forEach((b) => {
      b.onclick = () => {
        color = b.dataset.c; tool = 'brush';
        win.contentEl.querySelectorAll('.paint-swatch').forEach((s) => s.classList.toggle('active', s === b));
      };
    });
    win.contentEl.querySelector('#pt-clear').onclick = () => { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height); };
    win.contentEl.querySelector('#pt-save').onclick = () => {
      const a = document.createElement('a');
      a.download = 'chaosos-masterpiece.png';
      a.href = cv.toDataURL('image/png');
      a.click();
    };
  }

  /* ================= 13. MEDIA PLAYER ================= */
  function renderMedia(win) {
    const tracks = [
      { title: 'Kernel Panic Lo-Fi', notes: [261.6, 329.6, 392, 493.8] },
      { title: 'Waiting for Update (Remix)', notes: [220, 261.6, 329.6, 440] },
      { title: 'Midnight Debugging Synth', notes: [196, 246.9, 293.6, 392] },
    ];
    let idx = 0; let playing = false; let step = 0; let iv = null;
    win.contentEl.innerHTML = `
      <div class="app-main">
        <canvas class="mp-visualizer" id="mp-vis" width="560" height="150"></canvas>
        <div style="text-align:center;margin-top:12px">
          <strong id="mp-title" style="font-size:16px">${tracks[0].title}</strong>
          <div style="color:var(--text-muted);font-size:12px">Synthesized via Web Audio API</div>
        </div>
        <div class="mp-controls">
          <button class="btn" id="mp-prev">Prev</button>
          <button class="btn btn-primary" id="mp-play">Play</button>
          <button class="btn" id="mp-next">Next</button>
        </div>
      </div>
    `;
    const cv = win.contentEl.querySelector('#mp-vis');
    const ctx = cv.getContext('2d');
    const drawVis = () => {
      ctx.fillStyle = '#090d16';
      ctx.fillRect(0, 0, cv.width, cv.height);
      const bars = 28;
      for (let i = 0; i < bars; i++) {
        const h = playing ? 20 + Math.random() * 110 : 8 + Math.sin(i * 0.4) * 5;
        ctx.fillStyle = i % 2 ? '#38bdf8' : '#8b5cf6';
        ctx.fillRect(10 + i * 19.5, cv.height - h, 12, h);
      }
    };
    const visIv = setInterval(drawVis, 120);

    function togglePlay(force) {
      playing = typeof force === 'boolean' ? force : !playing;
      win.contentEl.querySelector('#mp-play').textContent = playing ? 'Pause' : 'Play';
      clearInterval(iv);
      if (playing) {
        iv = setInterval(() => {
          const ns = tracks[idx].notes;
          window.ChaosSound.ctx();
          const c = window.ChaosSound.ctx();
          if (c && !window.ChaosSound.isMuted()) {
            const osc = c.createOscillator();
            const g = c.createGain();
            osc.type = 'triangle';
            osc.frequency.value = ns[step % ns.length];
            g.gain.value = 0.08;
            g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.36);
            osc.connect(g); g.connect(c.destination);
            osc.start(); osc.stop(c.currentTime + 0.38);
          }
          step++;
        }, 420);
      }
    }
    win.contentEl.querySelector('#mp-play').onclick = () => togglePlay();
    win.contentEl.querySelector('#mp-prev').onclick = () => { idx = (idx - 1 + tracks.length) % tracks.length; win.contentEl.querySelector('#mp-title').textContent = tracks[idx].title; };
    win.contentEl.querySelector('#mp-next').onclick = () => { idx = (idx + 1) % tracks.length; win.contentEl.querySelector('#mp-title').textContent = tracks[idx].title; };
    win.onClose = () => { clearInterval(iv); clearInterval(visIv); };
  }

  /* ================= 14. MACROSOFT STORE PARODY ================= */
  function renderStore(win) {
    const catalog = [
      { id: 'more_ram', name: 'Download More RAM', desc: 'Adds 0 GB physically and +100% optimism.' },
      { id: 'anti_proc', name: 'Anti-Procrastination.exe', desc: 'Stares at you silently until you finish your work.' },
      { id: 'meeting_audio', name: 'Fake Meeting Audio', desc: 'Plays occasional "Yeah, makes sense" sounds.' },
      { id: 'darker_mode', name: 'Darker Mode Pro', desc: 'So dark it bends nearby light.' },
      { id: 'clippy_vip', name: 'Clippy AI Premium', desc: 'Interrupts every 45 seconds with unsolicited tips.' },
      { id: 'btn_polish', name: 'Button Polisher 11', desc: 'Makes rounded corners 2% rounder.' },
    ];
    win.contentEl.innerHTML = `<div class="app-main">
      <h2 style="margin-top:0">Macrosoft Store</h2>
      <div class="store-grid" id="st-grid"></div>
    </div>`;
    const grid = win.contentEl.querySelector('#st-grid');
    function draw() {
      const inst = window.ChaosState.state.installedStoreApps;
      grid.innerHTML = catalog.map((a) => `
        <div class="store-card">
          <strong>${a.name}</strong>
          <small>${a.desc}</small>
          <button class="btn ${inst.includes(a.id) ? '' : 'btn-primary'}" data-inst="${a.id}">${inst.includes(a.id) ? 'Installed ✓' : 'Get (Free)'}</button>
        </div>
      `).join('');
      grid.querySelectorAll('[data-inst]').forEach((b) => {
        b.onclick = () => {
          const id = b.dataset.inst;
          const app = catalog.find((x) => x.id === id);
          if (inst.includes(id)) return;
          b.textContent = 'Installing...';
          setTimeout(() => {
            inst.push(id);
            window.ChaosState.save();
            window.ChaosUI.toast('Installed', `${app.name} is now boosting imaginary productivity.`, 'success');
            draw();
          }, 800);
        };
      });
    }
    draw();
  }

  /* ================= 15. CHAOS CENTER ================= */
  function renderChaosCenter(win) {
    const el = win.contentEl;
    const manual = [
      ['notification_mood', 'Mood Toast', 1],
      ['window_shake', 'Shake Window', 2],
      ['app_freeze', 'Freeze App', 2],
      ['icon_rearrange', 'Scramble Icons', 2],
      ['fake_lag', 'Lag Cursor', 2],
      ['random_open', 'Random App', 2],
      ['storage_warning', 'Storage Warning', 2],
      ['bsod', 'BSOD', 3],
      ['fake_update', 'Fake Update', 3],
      ['desktop_glitch', 'Glitch Screen', 3],
      ['taskbar_vanish', 'Hide Taskbar', 3],
      ['window_scatter', 'Scatter Windows', 3],
      ['notification_storm', 'Toast Storm', 3],
      ['fake_restart', 'Fake Restart', 3],
    ];

    function draw() {
      const c = window.ChaosState.state.chaos;
      el.innerHTML = `
        <div class="app-main">
          <div class="settings-row">
            <div><strong>Chaos Engine</strong><small>Randomly triggers simulated OS mischief in your browser</small></div>
            <label class="toggle"><input type="checkbox" id="ch-en" ${c.enabled ? 'checked' : ''}><span></span></label>
          </div>
          <div class="app-card">
            <strong>Chaos Intensity</strong>
            <div class="chaos-levels">
              <button type="button" class="chaos-level-btn${c.level === 1 ? ' active' : ''}" data-lv="1"><strong>Level 1: Mild</strong><small>Funny toasts, moods & fake reminders</small></button>
              <button type="button" class="chaos-level-btn lv2${c.level === 2 ? ' active' : ''}" data-lv="2"><strong>Level 2: Moderate</strong><small>Shakes, freezes, icon scrambles & lag</small></button>
              <button type="button" class="chaos-level-btn lv3${c.level === 3 ? ' active' : ''}" data-lv="3"><strong>Level 3: Maximum</strong><small>BSOD, glitches, taskbar vanish & storms</small></button>
            </div>
            <div style="display:flex;align-items:center;gap:12px;margin-top:10px">
              <small style="color:var(--text-muted)">Frequency: every <strong>${c.frequencySec}s</strong></small>
              <input type="range" id="ch-freq" min="8" max="90" value="${c.frequencySec}" style="flex:1">
              <button class="btn btn-primary" id="ch-rand">Trigger Random Event</button>
              <button class="btn" id="ch-calm">Emergency Calm</button>
            </div>
          </div>
          <div class="app-card">
            <strong>Manual Event Triggers</strong>
            <div class="chaos-triggers">
              ${manual.map(([id, label, lv]) => `<button type="button" class="btn" data-trig="${id}" data-label="${label}" data-lv="${lv}">${label}</button>`).join('')}
            </div>
          </div>
          <div class="app-card">
            <strong>Chaos Event Log</strong>
            <div class="chaos-log" id="ch-log">${c.log.length ? c.log.map((l) => `<div>${l}</div>`).join('') : '<div>No chaos recorded yet. Tempt fate above.</div>'}</div>
          </div>
        </div>
      `;

      el.querySelector('#ch-en').onchange = (e) => { c.enabled = e.target.checked; window.ChaosEngine.reschedule(); window.ChaosState.save(); window.ChaosTaskbar.refresh(); };
      el.querySelectorAll('[data-lv]').forEach((b) => {
        b.onclick = () => { c.level = Number(b.dataset.lv); window.ChaosEngine.reschedule(); window.ChaosState.save(); window.ChaosTaskbar.refresh(); draw(); };
      });
      el.querySelector('#ch-freq').onchange = (e) => { c.frequencySec = Number(e.target.value); window.ChaosEngine.reschedule(); window.ChaosState.save(); draw(); };
      el.querySelector('#ch-rand').onclick = () => window.ChaosEngine.triggerRandom();
      el.querySelector('#ch-calm').onclick = () => window.ChaosEngine.calmEverything();
      el.querySelectorAll('[data-trig]').forEach((b) => {
        b.onclick = () => window.ChaosEngine.triggerEffect(b.dataset.trig, b.dataset.label, `Manually triggered ${b.dataset.label}.`, Number(b.dataset.lv));
      });
    }

    const onLog = () => {
      const box = el.querySelector('#ch-log');
      if (box) box.innerHTML = window.ChaosState.state.chaos.log.map((l) => `<div>${l}</div>`).join('');
    };
    document.addEventListener('chaosos:log', onLog);
    win.onClose = () => document.removeEventListener('chaosos:log', onLog);
    draw();
  }

  const registry = {
    browser: renderBrowser,
    explorer: renderExplorer,
    settings: renderSettings,
    terminal: renderTerminal,
    taskmgr: renderTaskMgr,
    controlpanel: renderControlPanel,
    notepad: renderNotepad,
    calculator: renderCalculator,
    calendar: renderCalendar,
    clock: renderClock,
    recycle: renderRecycle,
    paint: renderPaint,
    media: renderMedia,
    store: renderStore,
    chaos: renderChaosCenter,
  };

  return { mount };
})();
