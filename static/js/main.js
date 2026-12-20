/* ChaosOS 11 — Toast UI, Boot Sequence, Keyboard Shortcuts & App Entrypoint */

window.ChaosUI = (() => {
  function toast(title, message, severity = 'info') {
    const settings = window.ChaosState.state.settings;
    const entry = {
      id: window.ChaosState.uid('nt'),
      title,
      message,
      severity,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    window.ChaosState.state.notifications.unshift(entry);
    if (window.ChaosState.state.notifications.length > 30) {
      window.ChaosState.state.notifications.pop();
    }
    window.ChaosState.save();

    if (!settings.notifications) return;

    const container = document.getElementById('toast-container');
    if (!container) return;
    const el = document.createElement('div');
    el.className = `toast ${severity}`;
    el.innerHTML = `
      <div class="toast-icon">${window.ChaosIcons.get(severity === 'info' ? 'bell' : 'flame')}</div>
      <div class="toast-body">
        <div class="toast-title">${title}</div>
        <div class="toast-msg">${message}</div>
      </div>
      <button type="button" class="toast-close">${window.ChaosIcons.get('x')}</button>
    `;
    const remove = () => {
      el.classList.add('leaving');
      setTimeout(() => el.remove(), 220);
    };
    el.querySelector('.toast-close').onclick = remove;
    container.appendChild(el);
    if (severity === 'error' || severity === 'critical') window.ChaosSound.error();
    else window.ChaosSound.notify();
    setTimeout(remove, 5200);
  }

  function showModal(title, html, buttons = [{ label: 'Close', primary: true }]) {
    const ov = document.getElementById('modal-overlay');
    const dlg = document.getElementById('modal-dialog');
    dlg.innerHTML = `<h3>${title}</h3><div>${html}</div><div class="modal-actions"></div>`;
    const act = dlg.querySelector('.modal-actions');
    buttons.forEach((b) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `btn${b.primary ? ' btn-primary' : ''}${b.danger ? ' btn-danger' : ''}`;
      btn.textContent = b.label;
      btn.onclick = () => {
        ov.classList.add('hidden');
        if (b.onClick) b.onClick();
      };
      act.appendChild(btn);
    });
    ov.classList.remove('hidden');
  }

  return { toast, showModal };
})();

document.addEventListener('DOMContentLoaded', () => {
  window.ChaosIcons.hydrate(document);
  window.ChaosState.applySettings();
  window.ChaosDesktop.init();
  window.ChaosTaskbar.init();
  window.ChaosEngine.init();

  // Keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    if (e.altKey && e.key === 'F4') {
      const f = window.ChaosWM.getFocused();
      if (f) {
        e.preventDefault();
        window.ChaosWM.close(f.id);
      }
    }
    if (e.key === 'Escape') {
      window.ChaosTaskbar.closeFlyouts();
      document.getElementById('context-menu')?.classList.add('hidden');
      document.getElementById('modal-overlay')?.classList.add('hidden');
    }
  });

  // Simulated Windows 11 boot sequence
  const boot = document.getElementById('boot-screen');
  const status = document.getElementById('boot-status');
  const messages = [
    'Starting Chaos Kernel...',
    'Loading 47 unnecessary widgets...',
    'Calibrating sarcasm engine...',
    'Ready (probably)!',
  ];
  messages.forEach((m, i) => {
    setTimeout(() => { if (status) status.textContent = m; }, i * 320);
  });
  setTimeout(() => {
    boot?.classList.add('fade-out');
    setTimeout(() => boot?.classList.add('hidden'), 480);
    window.ChaosSound.startup();
    // Open Chaos Center subtly as first greeting
    window.ChaosWM.open('chaos');
  }, 1450);
});
