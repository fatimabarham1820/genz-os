(function () {
  if (!window.genzOS) return;

  // 1. Real Linux RAM telemetry on the right-hand RAM widget
  async function syncRealRam() {
    try {
      const s = await window.genzOS.getStats();
      const val = document.getElementById('widget-ram-val');
      const sub = document.getElementById('widget-ram-sub');
      const bar = document.getElementById('widget-ram-bar');
      if (val) val.textContent = s.usedGB + 'G';
      if (sub) sub.textContent = `RAM · ${s.usedGB}G / ${s.totalGB}G`;
      if (bar) bar.style.width = s.pct + '%';
    } catch (e) {}
  }
  syncRealRam();
  setInterval(syncRealRam, 3500);

  // 2. Hook vertical Brightness & Volume sliders to real xrandr / amixer
  ['slider-brightness', 'slider-volume'].forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('pointerup', () => {
      const fill = document.getElementById(id === 'slider-brightness' ? 'fill-brightness' : 'fill-volume');
      const pct = parseInt((fill && fill.style.height) || '75', 10);
      if (id === 'slider-brightness') window.genzOS.setBrightness(pct);
      else window.genzOS.setVolume(pct);
    });
  });

  // 3. Upgrade Terminal & GenZ Net when opened inside real GenZ OS
  const observer = new MutationObserver((mutations) => {
    for (const m of mutations) {
      for (const node of m.addedNodes) {
        if (!(node instanceof HTMLElement)) continue;
        // Real Linux Terminal mode
        const tForm = node.querySelector && node.querySelector('#t-form');
        if (tForm && !tForm.dataset.realHooked) {
          tForm.dataset.realHooked = '1';
          const clone = tForm.cloneNode(true);
          tForm.parentNode.replaceChild(clone, tForm);
          const out = node.querySelector('#t-out');
          const inp = clone.querySelector('#t-in');
          const add = (txt, cls) => {
            const d = document.createElement('div');
            d.className = cls || 'text-slate-200 whitespace-pre-wrap';
            d.textContent = txt;
            out.appendChild(d);
            out.scrollTop = out.scrollHeight;
          };
          add('Mode Noyau Linux réel actif (toutes tes commandes exécutent le vrai système).', 'text-emerald-300');
          clone.addEventListener('submit', async (e) => {
            e.preventDefault();
            const cmd = inp.value.trim();
            inp.value = '';
            if (!cmd) return;
            if (cmd === 'clear') { out.innerHTML = ''; return; }
            add('petit@genzos:~$ ' + cmd, 'text-sky-300');
            const res = await window.genzOS.exec(cmd);
            if (res.out) add(res.out);
            if (res.err) add(res.err, 'text-rose-300');
          });
        }
        // Real GenZ Net Web Browser (<webview>)
        const title = node.querySelector && node.querySelector('.win-header span');
        if (title && title.textContent.trim() === 'GenZ Net') {
          const body = node.querySelector('.win-body');
          if (body && !body.dataset.realWeb) {
            body.dataset.realWeb = '1';
            body.innerHTML = `
              <form id="gn-bar" class="p-2 border-b border-white/15 flex gap-2 bg-slate-950/50">
                <input id="gn-url" value="https://www.google.com" class="flex-1 px-3 py-1 rounded-full bg-white/15 text-xs text-white outline-none" />
                <button class="px-3 py-1 rounded-full bg-white text-indigo-900 text-xs font-semibold">Aller</button>
              </form>
              <webview id="gn-view" src="https://www.google.com" class="flex-1 w-full bg-white"></webview>
            `;
            const bar = body.querySelector('#gn-bar');
            const inp = body.querySelector('#gn-url');
            const view = body.querySelector('#gn-view');
            bar.addEventListener('submit', (e) => {
              e.preventDefault();
              let u = inp.value.trim();
              if (!/^https?:\/\//i.test(u)) u = 'https://' + u;
              view.src = u;
            });
          }
        }
      }
    }
  });
  const layer = document.getElementById('windows-layer');
  if (layer) observer.observe(layer, { childList: true });
})();
