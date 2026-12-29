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

// v1.2 — Real .exe launcher inside GenZ Store & real Linux folder explorer
(function () {
  if (!window.genzOS) return;
  const layer = document.getElementById('windows-layer');
  if (!layer) return;

  const obs2 = new MutationObserver((mutations) => {
    for (const m of mutations) {
      for (const node of m.addedNodes) {
        if (!(node instanceof HTMLElement)) continue;
        const titleEl = node.querySelector && node.querySelector('.win-header span');
        const title = titleEl ? titleEl.textContent.trim() : '';
        const body = node.querySelector && node.querySelector('.win-body');

        if (title === 'Store' && body && !body.dataset.exeHub) {
          body.dataset.exeHub = '1';
          body.innerHTML = `
            <div class="p-4 flex-1 overflow-y-auto space-y-3 text-xs">
              <div class="p-3.5 rounded-2xl bg-white/15 border border-white/25">
                <div class="font-bold text-sm">GenZ Exe Engine (Wine-Proton WoW64)</div>
                <div class="text-white/80 mt-0.5">Lance tes logiciels Windows .exe (32-bit & 64-bit) directement sur GenZ OS.</div>
              </div>
              <form id="exe-form" class="flex gap-2">
                <input id="exe-path" placeholder="Chemin du .exe (ex: notepad.exe ou /mnt/app.exe)" class="flex-1 px-3 py-2 rounded-xl bg-slate-950/50 border border-white/20 text-white outline-none" />
                <button class="px-4 py-2 rounded-xl bg-white text-indigo-900 font-semibold">Lancer .exe</button>
              </form>
              <div class="grid grid-cols-2 gap-2">
                <button data-quick-exe="notepad.exe" class="p-3 rounded-2xl bg-white/10 hover:bg-white/20 text-left">
                  <div class="font-semibold">Tester Bloc-notes (.exe)</div>
                  <div class="text-[10px] text-sky-200">notepad.exe intégré</div>
                </button>
                <button data-quick-exe="winecfg" class="p-3 rounded-2xl bg-white/10 hover:bg-white/20 text-left">
                  <div class="font-semibold">Config Moteur .exe</div>
                  <div class="text-[10px] text-sky-200">winecfg (Windows 10/11)</div>
                </button>
              </div>
              <div id="exe-status" class="text-[11px] text-emerald-300"></div>
            </div>
          `;
          const st = body.querySelector('#exe-status');
          const launch = async (p) => {
            st.textContent = 'Lancement de ' + p + '...';
            const r = await window.genzOS.runExe(p);
            st.textContent = r.ok ? 'Lancé : ' + p : 'Erreur : ' + r.err;
          };
          body.querySelector('#exe-form').addEventListener('submit', (e) => {
            e.preventDefault();
            const v = body.querySelector('#exe-path').value.trim();
            if (v) launch(v);
          });
          body.querySelectorAll('[data-quick-exe]').forEach((b) =>
            b.addEventListener('click', () => launch(b.dataset.quickExe))
          );
        }

        if (title === 'Fichiers' && body && !body.dataset.realFiles) {
          body.dataset.realFiles = '1';
          let cwd = '/root';
          const load = async (dir) => {
            cwd = dir;
            const res = await window.genzOS.listDir(dir);
            body.innerHTML = `
              <div class="flex flex-1 overflow-hidden text-xs">
                <div class="w-32 border-r border-white/15 p-2 space-y-1 bg-white/5 shrink-0">
                  <button data-d="/root" class="w-full text-left px-2 py-1.5 rounded-xl hover:bg-white/15">/root</button>
                  <button data-d="/mnt" class="w-full text-left px-2 py-1.5 rounded-xl hover:bg-white/15">Clés USB (/mnt)</button>
                  <button data-d="/opt" class="w-full text-left px-2 py-1.5 rounded-xl hover:bg-white/15">/opt</button>
                  <button data-d="/etc" class="w-full text-left px-2 py-1.5 rounded-xl hover:bg-white/15">/etc</button>
                </div>
                <div class="flex-1 flex flex-col overflow-hidden">
                  <div class="px-3 py-2 border-b border-white/15 mono text-sky-200">${cwd}</div>
                  <div class="flex-1 p-3 grid grid-cols-3 gap-2 content-start overflow-y-auto">
                    ${(res.items || []).map((it) => `
                      <button data-item="${it.full}" data-dir="${it.isDir ? '1' : '0'}" class="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-left truncate">
                        ${it.isDir ? '📁 ' : (it.name.toLowerCase().endsWith('.exe') ? '🚀 ' : '📄 ')}${it.name}
                      </button>
                    `).join('') || '<div class="col-span-3 text-white/60">(Dossier vide)</div>'}
                  </div>
                </div>
              </div>
            `;
            body.querySelectorAll('[data-d]').forEach((b) => b.addEventListener('click', () => load(b.dataset.d)));
            body.querySelectorAll('[data-item]').forEach((b) =>
              b.addEventListener('click', () => {
                if (b.dataset.dir === '1') load(b.dataset.item);
                else if (b.dataset.item.toLowerCase().endsWith('.exe')) window.genzOS.runExe(b.dataset.item);
              })
            );
          };
          load('/root');
        }
      }
    }
  });
  obs2.observe(layer, { childList: true });
})();
