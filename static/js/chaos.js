/* ChaosOS 11 — Chaos Engine (Levels 1, 2, 3, Effects, BSOD, Glitch, Fake Lag) */

window.ChaosEngine = (() => {
  let timer = null;
  let lagActive = false;
  let lagX = window.innerWidth / 2;
  let lagY = window.innerHeight / 2;
  let targetX = lagX;
  let targetY = lagY;

  function log(msg, level = 1) {
    const entry = `[${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}] [LV${level}] ${msg}`;
    window.ChaosState.state.chaos.log.unshift(entry);
    if (window.ChaosState.state.chaos.log.length > 40) window.ChaosState.state.chaos.log.pop();
    window.ChaosState.save();
    document.dispatchEvent(new CustomEvent('chaosos:log'));
  }

  function triggerEffect(id, title, message, level = 1) {
    log(`${title}: ${message}`, level);

    switch (id) {
      case 'window_shake': {
        const win = window.ChaosWM.getFocused() || window.ChaosWM.getRunning()[0];
        if (win) {
          win.el.classList.remove('chaos-shake');
          void win.el.offsetWidth;
          win.el.classList.add('chaos-shake');
          window.ChaosSound.error();
        }
        window.ChaosUI.toast(title, message, 'warning');
        break;
      }
      case 'app_freeze': {
        const win = window.ChaosWM.getFocused() || window.ChaosWM.getRunning()[0];
        if (win && !win.el.querySelector('.win-freeze-banner')) {
          const ov = document.createElement('div');
          ov.className = 'win-freeze-banner';
          ov.innerHTML = `<strong>Not Responding</strong><p>${message}</p><button class="btn btn-primary" type="button">Wait patiently</button>`;
          ov.querySelector('button').onclick = () => ov.remove();
          win.contentEl.appendChild(ov);
          setTimeout(() => ov.remove(), 5500);
          window.ChaosSound.error();
        } else {
          window.ChaosUI.toast(title, message, 'error');
        }
        break;
      }
      case 'icon_rearrange':
        window.ChaosDesktop.scrambleIcons();
        window.ChaosUI.toast(title, message, 'info');
        break;
      case 'fake_lag':
        enableFakeLag(5200);
        window.ChaosUI.toast(title, message, 'warning');
        break;
      case 'random_open': {
        const candidates = ['calculator', 'notepad', 'paint', 'clock', 'taskmgr'];
        const pick = candidates[Math.floor(Math.random() * candidates.length)];
        window.ChaosWM.open(pick);
        window.ChaosUI.toast(title, message, 'info');
        break;
      }
      case 'bsod':
        showBSOD();
        break;
      case 'fake_update':
        showFakeUpdate();
        break;
      case 'desktop_glitch':
        triggerGlitch(3200);
        window.ChaosUI.toast(title, message, 'critical');
        break;
      case 'taskbar_vanish': {
        const tb = document.getElementById('taskbar');
        tb?.classList.add('hidden-by-chaos');
        window.ChaosUI.toast(title, message, 'warning');
        setTimeout(() => tb?.classList.remove('hidden-by-chaos'), 4200);
        break;
      }
      case 'window_scatter': {
        const b = window.ChaosWM.desktopBounds();
        window.ChaosWM.getRunning().forEach((w) => {
          if (w.maximized || w.minimized) return;
          const nx = Math.round(20 + Math.random() * Math.max(40, b.w - w.el.offsetWidth - 40));
          const ny = Math.round(16 + Math.random() * Math.max(40, b.h - w.el.offsetHeight - 32));
          w.el.classList.add('snapping');
          w.el.style.left = `${nx}px`;
          w.el.style.top = `${ny}px`;
          setTimeout(() => w.el.classList.remove('snapping'), 260);
        });
        window.ChaosSound.error();
        window.ChaosUI.toast(title, message, 'warning');
        break;
      }
      case 'fake_restart':
        window.ChaosTaskbar.runPowerAction('restart');
        break;
      case 'notification_storm':
        window.ChaosUI.toast('Urgent Update', 'Restarting in 0.004 seconds... just kidding.', 'warning');
        setTimeout(() => window.ChaosUI.toast('RAM Warning', 'Browser tab #34 requested a snack.', 'error'), 350);
        setTimeout(() => window.ChaosUI.toast('System Mood', 'Chaotic Neutral achieved.', 'info'), 700);
        window.ChaosSound.error();
        break;
      case 'drama_alert':
        window.ChaosSound.error();
        window.ChaosUI.toast('Task Failed Successfully', message, 'error');
        break;
      default:
        window.ChaosUI.toast(title, message, id === 'storage_warning' ? 'error' : 'info');
    }
  }

  function showBSOD() {
    const el = document.getElementById('bsod-screen');
    const pct = document.getElementById('bsod-percent');
    const code = document.getElementById('bsod-code');
    const codes = ['TOO_MUCH_VIBES_EXCEPTION', 'COFFEE_NOT_FOUND', 'CSS_Z_INDEX_999999', 'KERNEL_DRAMATIC_PAUSE'];
    code.textContent = codes[Math.floor(Math.random() * codes.length)];
    el.classList.remove('hidden');
    window.ChaosSound.glitch();
    let p = 0;
    const iv = setInterval(() => {
      p += Math.floor(Math.random() * 18) + 8;
      pct.textContent = String(Math.min(100, p));
      if (p >= 100) clearInterval(iv);
    }, 320);
  }

  function showFakeUpdate() {
    const el = document.getElementById('update-screen');
    const pct = document.getElementById('update-percent');
    el.classList.remove('hidden');
    let p = 4;
    const iv = setInterval(() => {
      p += Math.floor(Math.random() * 9) + 3;
      pct.textContent = `${Math.min(99, p)}% complete`;
      if (el.classList.contains('hidden')) clearInterval(iv);
    }, 700);
  }

  function triggerGlitch(ms = 3000) {
    document.body.classList.add('chaos-glitch');
    document.getElementById('glitch-overlay')?.classList.remove('hidden');
    window.ChaosSound.glitch();
    setTimeout(() => {
      document.body.classList.remove('chaos-glitch');
      document.getElementById('glitch-overlay')?.classList.add('hidden');
    }, ms);
  }

  function enableFakeLag(ms = 5000) {
    const cur = document.getElementById('fake-cursor');
    if (!cur) return;
    lagActive = true;
    document.body.classList.add('chaos-lag-cursor');
    cur.classList.remove('hidden');

    const loop = () => {
      if (!lagActive) return;
      lagX += (targetX - lagX) * 0.08;
      lagY += (targetY - lagY) * 0.08;
      cur.style.left = `${lagX}px`;
      cur.style.top = `${lagY}px`;
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);

    setTimeout(() => {
      lagActive = false;
      document.body.classList.remove('chaos-lag-cursor');
      cur.classList.add('hidden');
    }, ms);
  }

  async function triggerRandom(overrideLevel) {
    const lvl = overrideLevel || window.ChaosState.state.chaos.level || 1;
    try {
      const res = await fetch(`/api/chaos/event?level=${lvl}`);
      const ev = await res.json();
      triggerEffect(ev.id, ev.title, ev.message, ev.level || lvl);
    } catch {
      triggerEffect('notification_mood', 'Offline Chaos', 'Even without Flask responding, ChaosOS found a way to be weird.', lvl);
    }
  }

  function calmEverything() {
    document.body.classList.remove('chaos-glitch', 'chaos-lag-cursor');
    document.getElementById('glitch-overlay')?.classList.add('hidden');
    document.getElementById('bsod-screen')?.classList.add('hidden');
    document.getElementById('update-screen')?.classList.add('hidden');
    document.getElementById('fake-cursor')?.classList.add('hidden');
    document.getElementById('taskbar')?.classList.remove('hidden-by-chaos');
    document.querySelectorAll('.win-freeze-banner').forEach((n) => n.remove());
    lagActive = false;
    window.ChaosUI.toast('Calm Restored', 'All active chaos overlays have been cleared.', 'success');
  }

  function reschedule() {
    if (timer) clearInterval(timer);
    const c = window.ChaosState.state.chaos;
    if (!c.enabled) return;
    const ms = Math.max(8, Number(c.frequencySec) || 28) * 1000;
    timer = setInterval(() => {
      if (window.ChaosState.state.chaos.enabled) triggerRandom();
    }, ms);
  }

  function init() {
    document.addEventListener('pointermove', (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
    });
    document.getElementById('bsod-exit-btn')?.addEventListener('click', () => {
      document.getElementById('bsod-screen')?.classList.add('hidden');
      window.ChaosUI.toast('Recovered', 'System survived that dramatic pause.', 'success');
    });
    document.getElementById('update-skip-btn')?.addEventListener('click', () => {
      document.getElementById('update-screen')?.classList.add('hidden');
      window.ChaosUI.toast('Update Skipped', 'We will remind you again at an inconvenient moment.', 'warning');
    });
    reschedule();
  }

  return { init, reschedule, triggerRandom, triggerEffect, showBSOD, showFakeUpdate, triggerGlitch, enableFakeLag, calmEverything, log };
})();
