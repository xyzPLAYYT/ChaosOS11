/* ChaosOS 11 — App Registry, Virtual Filesystem & LocalStorage Persistence */

window.ChaosState = (() => {
  const STORAGE_KEY = 'chaosos11_state_v1';

  const APPS = [
    { id: 'browser', name: 'ChaosEdge', w: 860, h: 560, pinned: true },
    { id: 'explorer', name: 'File Explorer', w: 840, h: 540, pinned: true },
    { id: 'settings', name: 'Settings', w: 860, h: 570, pinned: true },
    { id: 'terminal', name: 'Terminal', w: 720, h: 460, pinned: true },
    { id: 'taskmgr', name: 'Task Manager', w: 760, h: 500, pinned: false },
    { id: 'controlpanel', name: 'Control Panel', w: 760, h: 500, pinned: false },
    { id: 'notepad', name: 'Notepad', w: 620, h: 460, pinned: true },
    { id: 'calculator', name: 'Calculator', w: 340, h: 490, pinned: true },
    { id: 'calendar', name: 'Calendar', w: 760, h: 520, pinned: false },
    { id: 'clock', name: 'Clock', w: 540, h: 430, pinned: false },
    { id: 'recycle', name: 'Recycle Bin', w: 680, h: 460, pinned: false },
    { id: 'paint', name: 'Paint', w: 800, h: 540, pinned: false },
    { id: 'media', name: 'Media Player', w: 620, h: 460, pinned: false },
    { id: 'store', name: 'Macrosoft Store', w: 820, h: 540, pinned: true },
    { id: 'chaos', name: 'Chaos Center', w: 760, h: 560, pinned: true },
  ];

  const DEFAULT_FS = {
    'Desktop': [
      { id: 'f_readme', name: 'README_FIRST.txt', type: 'file', size: '1 KB', modified: '2026-12-20', content: 'Welcome to ChaosOS 11!\n\nEverything is completely safe and simulated inside your browser.\nTry opening Chaos Center to crank up the madness, or inspect Task Manager to see what gravity.exe is up to.' },
    ],
    'Documents': [
      { id: 'f_plan', name: 'World_Domination_Draft.txt', type: 'file', size: '3 KB', modified: '2026-12-19', content: 'Step 1: Learn CSS grid.\nStep 2: Drink water.\nStep 3: Close at least 3 of the 47 open browser tabs.\nStep 4: ???\nStep 5: Profit.' },
      { id: 'f_budget', name: 'Coffee_Budget_2026.txt', type: 'file', size: '2 KB', modified: '2026-12-18', content: 'Monthly espresso allocation: classified.\nROI: keeping this simulator awake.' },
      { id: 'd_work', name: 'Projects', type: 'folder', size: '—', modified: '2026-12-15', children: [] },
    ],
    'Downloads': [
      { id: 'f_ram', name: 'totally_real_ram_upgrade.txt', type: 'file', size: '64 MB', modified: '2026-12-17', content: 'Congratulations! You downloaded 0 bytes of physical RAM and 100% pure optimism.' },
    ],
    'Pictures': [
      { id: 'f_wall', name: 'Abstract_Blue_Vibes.txt', type: 'file', size: '4 KB', modified: '2026-12-12', content: 'ASCII wallpaper placeholder — use Paint to export your own PNG masterpiece!' },
    ],
    'Music': [
      { id: 'f_track', name: 'kernel_panic_lofi.txt', type: 'file', size: '4 MB', modified: '2026-12-10', content: 'Play the live synthesized beats inside Media Player!' },
    ],
    'Videos': [],
    'Recycle Bin': [
      { id: 'f_old', name: 'New Folder (7).txt', type: 'file', size: '0 KB', modified: '2026-11-29', origin: 'Desktop', content: 'Nobody remembers what was supposed to go in here.' },
    ],
  };

  function defaultDesktopIcons() {
    const list = [
      { id: 'ic_browser', appId: 'browser', label: 'ChaosEdge' },
      { id: 'ic_explorer', appId: 'explorer', label: 'File Explorer' },
      { id: 'ic_chaos', appId: 'chaos', label: 'Chaos Center' },
      { id: 'ic_terminal', appId: 'terminal', label: 'Terminal' },
      { id: 'ic_settings', appId: 'settings', label: 'Settings' },
      { id: 'ic_notepad', appId: 'notepad', label: 'Notepad' },
      { id: 'ic_calculator', appId: 'calculator', label: 'Calculator' },
      { id: 'ic_paint', appId: 'paint', label: 'Paint' },
      { id: 'ic_media', appId: 'media', label: 'Media Player' },
      { id: 'ic_store', appId: 'store', label: 'Macrosoft Store' },
      { id: 'ic_taskmgr', appId: 'taskmgr', label: 'Task Manager' },
      { id: 'ic_recycle', appId: 'recycle', label: 'Recycle Bin' },
    ];
    return list.map((item, i) => ({
      ...item,
      x: 18 + Math.floor(i / 6) * 96,
      y: 18 + (i % 6) * 92,
    }));
  }

  function defaultState() {
    return {
      settings: {
        theme: 'dark',
        wallpaper: 'bloom',
        animatedWallpaper: true,
        accent: '#4cc2ff',
        accentStrong: '#0078d4',
        transparency: 0.76,
        taskbarAlign: 'center',
        animations: true,
        notifications: true,
        brightness: 100,
        volume: 70,
        soundMuted: false,
      },
      chaos: {
        enabled: true,
        level: 1,
        frequencySec: 28,
        log: [],
      },
      desktopIcons: defaultDesktopIcons(),
      fs: JSON.parse(JSON.stringify(DEFAULT_FS)),
      recentApps: ['chaos', 'explorer', 'browser', 'notepad'],
      calendarEvents: [
        { id: 'ev1', date: '2026-12-20', title: 'Survive ChaosOS 11 Launch' },
        { id: 'ev2', date: '2026-12-25', title: 'Unscheduled Update Day' },
      ],
      installedStoreApps: [],
      notifications: [
        {
          id: 'welcome',
          title: 'Welcome to ChaosOS 11',
          message: 'Your desktop is running smoothly. Probably too smoothly.',
          severity: 'info',
          time: 'Just now',
        },
      ],
    };
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      const base = defaultState();
      return {
        ...base,
        ...parsed,
        settings: { ...base.settings, ...(parsed.settings || {}) },
        chaos: { ...base.chaos, ...(parsed.chaos || {}) },
        fs: parsed.fs || base.fs,
        desktopIcons: Array.isArray(parsed.desktopIcons) && parsed.desktopIcons.length ? parsed.desktopIcons : base.desktopIcons,
        calendarEvents: Array.isArray(parsed.calendarEvents) ? parsed.calendarEvents : base.calendarEvents,
        installedStoreApps: Array.isArray(parsed.installedStoreApps) ? parsed.installedStoreApps : [],
        notifications: Array.isArray(parsed.notifications) ? parsed.notifications : base.notifications,
      };
    } catch {
      return defaultState();
    }
  }

  const state = load();

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }

  function resetAll() {
    localStorage.removeItem(STORAGE_KEY);
    location.reload();
  }

  function uid(prefix = 'id') {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  }

  function getAppMeta(id) {
    return APPS.find((a) => a.id === id);
  }

  function applySettings() {
    const s = state.settings;
    document.documentElement.setAttribute('data-theme', s.theme);
    document.documentElement.style.setProperty('--accent', s.accent);
    document.documentElement.style.setProperty('--accent-strong', s.accentStrong);
    document.documentElement.style.setProperty('--glass-alpha', String(s.transparency));
    document.documentElement.classList.toggle('no-animations', !s.animations);

    const wp = document.getElementById('wallpaper-layer');
    if (wp) wp.className = `wallpaper-layer wallpaper-${s.wallpaper}`;

    const tb = document.getElementById('taskbar');
    if (tb) {
      tb.classList.toggle('align-left', s.taskbarAlign === 'left');
      tb.classList.toggle('align-center', s.taskbarAlign !== 'left');
    }

    const br = document.getElementById('brightness-overlay');
    if (br) {
      const dark = Math.max(0, (100 - s.brightness) / 100);
      br.style.opacity = String(dark * 0.72);
    }

    window.ChaosSound.setVolume(s.volume / 100);
    window.ChaosSound.setMuted(s.soundMuted);
  }

  return {
    APPS,
    state,
    save,
    resetAll,
    uid,
    getAppMeta,
    applySettings,
    defaultDesktopIcons,
  };
})();
