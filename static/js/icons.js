/* ChaosOS 11 — Crisp Offline SVG Icons (Lucide-style UI + Win11-style App Icons) */

window.ChaosIcons = (() => {
  const ui = {
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    power: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2v10"/><path d="M18.4 6.6a9 9 0 1 1-12.8 0"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4m11.4-11.4 1.4-1.4"/></svg>',
    'sun-moon': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 8a4 4 0 0 0 0 8V8Z"/><circle cx="12" cy="12" r="9"/></svg>',
    'rotate-cw': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 12a9 9 0 1 1-2.6-6.4L21 8"/><path d="M21 3v5h-5"/></svg>',
    wifi: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 12.5a11 11 0 0 1 14 0M8.5 16a6 6 0 0 1 7 0M2 9a16 16 0 0 1 20 0"/><circle cx="12" cy="20" r="1" fill="currentColor"/></svg>',
    bluetooth: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m7 7 10 10-5 5V2l5 5L7 17"/></svg>',
    plane: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M17.8 19.2 16 11l3.5-3.5a2 2 0 1 0-2.8-2.8L13 8.2 4.8 6.4 3 8.2l6.5 3.6-2.8 2.8-2.7-.5-1.2 1.2 3.4 1.9 1.9 3.4 1.2-1.2-.5-2.7 2.8-2.8L15.8 21Z"/></svg>',
    'volume-2': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M11 5 6 9H2v6h4l5 4V5Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/></svg>',
    'battery-charging': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="2" y="7" width="17" height="10" rx="2"/><path d="M22 11v2"/><path d="m11 7-2 5h4l-2 5"/></svg>',
    flame: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2c1 4 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 2-5 0 2 1.5 2.5 2 1.5C11.5 6 11 4 12 2Z"/></svg>',
    settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3h.1a1.6 1.6 0 0 0 .9-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8v.1a1.6 1.6 0 0 0 1.5.9H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1Z"/></svg>',
    'chevron-left': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m15 18-6-6 6-6"/></svg>',
    'chevron-right': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m9 18 6-6-6-6"/></svg>',
    minus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14"/></svg>',
    square: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="5" width="14" height="14" rx="1.5"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>',
    folder: '<svg viewBox="0 0 24 24" fill="#fbbf24" stroke="#d97706" stroke-width="1.2"><path d="M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6Z"/></svg>',
    file: '<svg viewBox="0 0 24 24" fill="#e2e8f0" stroke="#64748b" stroke-width="1.4"><path d="M6 2h9l5 5v15H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z"/><path d="M14 2v6h6" fill="none"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M8 6V4h8v2m-9 0 1 14h8l1-14"/></svg>',
    edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/></svg>',
    image: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>',
    bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a2 2 0 0 0 3.4 0"/></svg>',
    refresh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a9 9 0 1 1-2.6-6.4L21 8"/><path d="M21 3v5h-5"/></svg>',
  };

  const apps = {
    browser: '<svg viewBox="0 0 36 36"><defs><linearGradient id="gBr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#38bdf8"/><stop offset="1" stop-color="#2563eb"/></linearGradient></defs><circle cx="18" cy="18" r="15" fill="url(#gBr)"/><path d="M9 18c0-6 5-9 10-9 3.5 0 6.5 1.8 8 4.6-4-.8-8.5 1-10.5 5.4-1 2.2-1 4.6 0 6.6C12 25.5 9 22.3 9 18Z" fill="#34d399" opacity=".9"/><circle cx="18" cy="18" r="5" fill="#fff" opacity=".92"/></svg>',
    explorer: '<svg viewBox="0 0 36 36"><path d="M4 9a3 3 0 0 1 3-3h7l3 3h12a3 3 0 0 1 3 3v16a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V9Z" fill="#f59e0b"/><path d="M4 14h28v14a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V14Z" fill="#fbbf24"/><rect x="11" y="21" width="14" height="3.2" rx="1.6" fill="#0ea5e9"/></svg>',
    settings: '<svg viewBox="0 0 36 36"><rect x="3" y="3" width="30" height="30" rx="8" fill="#475569"/><circle cx="18" cy="18" r="9" fill="#94a3b8"/><circle cx="18" cy="18" r="4.5" fill="#0f172a"/></svg>',
    terminal: '<svg viewBox="0 0 36 36"><rect x="3" y="5" width="30" height="26" rx="5" fill="#0f172a" stroke="#334155" stroke-width="2"/><path d="m10 13 5 5-5 5M18 23h8" stroke="#38bdf8" stroke-width="2.6" stroke-linecap="round" fill="none"/></svg>',
    taskmgr: '<svg viewBox="0 0 36 36"><rect x="3" y="5" width="30" height="26" rx="5" fill="#0f172a" stroke="#38bdf8" stroke-width="1.8"/><path d="M6 22h6l3-9 4 14 3-7 3 2h5" stroke="#34d399" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    controlpanel: '<svg viewBox="0 0 36 36"><rect x="4" y="5" width="28" height="26" rx="6" fill="#1d4ed8"/><rect x="9" y="11" width="18" height="3" rx="1.5" fill="#bfdbfe"/><circle cx="14" cy="12.5" r="3" fill="#fff"/><rect x="9" y="18" width="18" height="3" rx="1.5" fill="#bfdbfe"/><circle cx="22" cy="19.5" r="3" fill="#fff"/><rect x="9" y="25" width="18" height="3" rx="1.5" fill="#bfdbfe"/><circle cx="16" cy="26.5" r="3" fill="#fff"/></svg>',
    notepad: '<svg viewBox="0 0 36 36"><rect x="6" y="4" width="24" height="28" rx="4" fill="#38bdf8"/><rect x="8" y="8" width="20" height="22" rx="2" fill="#e0f2fe"/><path d="M12 14h12M12 19h12M12 24h8" stroke="#0284c7" stroke-width="2" stroke-linecap="round"/></svg>',
    calculator: '<svg viewBox="0 0 36 36"><rect x="6" y="3" width="24" height="30" rx="5" fill="#1e293b"/><rect x="10" y="7" width="16" height="6" rx="2" fill="#38bdf8"/><g fill="#94a3b8"><rect x="10" y="16" width="4" height="4" rx="1"/><rect x="16" y="16" width="4" height="4" rx="1"/><rect x="22" y="16" width="4" height="4" rx="1"/><rect x="10" y="22" width="4" height="4" rx="1"/><rect x="16" y="22" width="4" height="4" rx="1"/></g><rect x="22" y="22" width="4" height="8" rx="1" fill="#0ea5e9"/><rect x="10" y="27" width="10" height="3" rx="1" fill="#94a3b8"/></svg>',
    calendar: '<svg viewBox="0 0 36 36"><rect x="4" y="6" width="28" height="26" rx="5" fill="#f8fafc"/><path d="M4 11a5 5 0 0 1 5-5h18a5 5 0 0 1 5 5v4H4v-4Z" fill="#ef4444"/><rect x="10" y="19" width="5" height="5" rx="1" fill="#3b82f6"/><rect x="17" y="19" width="5" height="5" rx="1" fill="#cbd5e1"/><rect x="24" y="19" width="4" height="5" rx="1" fill="#cbd5e1"/></svg>',
    clock: '<svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="14" fill="#0ea5e9"/><circle cx="18" cy="18" r="11" fill="#0f172a"/><path d="M18 10v8l5 3" stroke="#f8fafc" stroke-width="2.4" stroke-linecap="round" fill="none"/></svg>',
    recycle: '<svg viewBox="0 0 36 36"><path d="M10 10h16l-1.5 21a2 2 0 0 1-2 1.8h-9a2 2 0 0 1-2-1.8L10 10Z" fill="#cbd5e1"/><rect x="8" y="6" width="20" height="4" rx="2" fill="#94a3b8"/><path d="M14 14v13M18 14v13M22 14v13" stroke="#64748b" stroke-width="2" stroke-linecap="round"/></svg>',
    paint: '<svg viewBox="0 0 36 36"><path d="M18 4C9.5 4 4 10 4 17.5 4 24 8.8 29 14.8 29h2.2a2.5 2.5 0 0 1 1.7 4.3c4.7-.5 13.3-4.6 13.3-15.8C32 9.5 26 4 18 4Z" fill="#f8fafc" stroke="#94a3b8"/><circle cx="12" cy="15" r="2.6" fill="#ef4444"/><circle cx="18" cy="11" r="2.6" fill="#f59e0b"/><circle cx="24" cy="14" r="2.6" fill="#10b981"/><circle cx="24" cy="21" r="2.6" fill="#3b82f6"/></svg>',
    media: '<svg viewBox="0 0 36 36"><rect x="3" y="5" width="30" height="26" rx="7" fill="linear-gradient(#ec4899,#8b5cf6)"/><rect x="3" y="5" width="30" height="26" rx="7" fill="#8b5cf6"/><path d="M14 12v12l11-6-11-6Z" fill="#fff"/></svg>',
    store: '<svg viewBox="0 0 36 36"><path d="M6 12h24v19a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V12Z" fill="#e2e8f0"/><path d="M12 12V9a6 6 0 0 1 12 0v3" stroke="#64748b" stroke-width="2.4" fill="none"/><rect x="13" y="18" width="4.5" height="4.5" fill="#ef4444"/><rect x="18.5" y="18" width="4.5" height="4.5" fill="#22c55e"/><rect x="13" y="23.5" width="4.5" height="4.5" fill="#3b82f6"/><rect x="18.5" y="23.5" width="4.5" height="4.5" fill="#f59e0b"/></svg>',
    chaos: '<svg viewBox="0 0 36 36"><defs><linearGradient id="gCh" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f97316"/><stop offset="1" stop-color="#ef4444"/></linearGradient></defs><rect x="3" y="3" width="30" height="30" rx="8" fill="url(#gCh)"/><path d="M19 7c1.5 5 7 7 7 13a8 8 0 0 1-16 0c0-3 1.4-5.2 3-7.2.2 2.7 2.2 3.4 3 1.9.8-2.2.2-5 3-7.7Z" fill="#fef08a"/></svg>',
    folder: ui.folder,
  };

  function get(name) {
    return ui[name] || '';
  }

  function app(id) {
    return apps[id] || ui.file;
  }

  function hydrate(root = document) {
    root.querySelectorAll('[data-icon]').forEach((el) => {
      const icon = ui[el.dataset.icon];
      if (icon) el.innerHTML = icon;
    });
  }

  return { get, app, hydrate };
})();
