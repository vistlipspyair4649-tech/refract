// Refract: Android (Capacitor) only. Saving/sharing PNGs and the Android back button.
// Loaded after the app script; it does nothing in a normal browser.
(function () {
  const cx = window.capacitorExports;
  if (!cx || !cx.Capacitor || !cx.Capacitor.isNativePlatform()) return;
  const Filesystem = cx.registerPlugin('Filesystem');
  const Share = cx.registerPlugin('Share');
  const App = cx.registerPlugin('App');
  const $ = id => document.getElementById(id);
  const say = t => { try { hud(t); } catch (e) {} };

  // "Install as an app" never applies inside the installed app.
  const inst = $('mInstall');
  if (inst) { inst.hidden = true; new MutationObserver(() => { if (!inst.hidden) inst.hidden = true; }).observe(inst, { attributes: true }); }

  // Export: write the PNG to the app's cache, then open Android's share sheet
  // (the user picks where it goes: Photos, Files, Drive, another app...).
  const saveBtn = $('expSave'), shareBtn = $('expShare');
  if (saveBtn) saveBtn.textContent = '保存・共有';
  if (shareBtn) { shareBtn.hidden = true; new MutationObserver(() => { if (!shareBtn.hidden) shareBtn.hidden = true; }).observe(shareBtn, { attributes: true }); }
  const hint = document.querySelector('#mExp p');
  if (hint) hint.textContent = '「保存・共有」から、フォトやファイル、ほかのアプリに保存できます。';

  let busy = false;
  async function savePng() {
    if (busy) return;
    const src = $('expImg').src || '';
    if (!src.startsWith('data:image/png;base64,')) return;
    const title = (($('bTitleT') && $('bTitleT').textContent) || 'Refract').trim() || 'Refract';
    const name = title.replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_').slice(0, 80) + '.png';
    busy = true;
    try {
      const r = await Filesystem.writeFile({ path: name, data: src.slice(src.indexOf(',') + 1), directory: 'CACHE' });
      await Share.share({ title: name, files: [r.uri], dialogTitle: '画像を保存・共有' });
    } catch (e) {
      const m = String((e && (e.message || e.errorMessage)) || '');
      if (!/cancel/i.test(m)) say('保存できませんでした');
    } finally { busy = false; }
  }
  // Capture phase, so the browser-only download code in the app does not run.
  document.addEventListener('click', e => {
    const t = e.target && e.target.closest && e.target.closest('#expSave');
    if (!t) return;
    e.preventDefault(); e.stopImmediatePropagation();
    savePng();
  }, true);

  // Back button: close whatever is on top; with nothing open, send the app to the background (work is autosaved).
  App.addListener('backButton', () => {
    const m = [...document.querySelectorAll('.modal.open')].pop();
    if (m) {
      if (m.id === 'mAdj') $('adjCancel').click();
      else if (m.id === 'mGuide') $('gdSkip').click();
      else m.classList.remove('open');
      return;
    }
    if (document.querySelector('.panel.open')) { try { closePanels(); } catch (e) {} return; }
    if ($('trBar') && $('trBar').classList.contains('show')) { $('trCancel').click(); return; }
    App.minimizeApp();
  });
})();
