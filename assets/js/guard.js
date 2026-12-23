// Visitors can press and type, but not select, copy, drag or save. This deters casual copying only:
// anything a browser can show can still be captured, so originals should never be uploaded here.
const typing = e => e.target.closest?.('input,textarea,select');
for (const t of ['copy', 'cut', 'contextmenu', 'selectstart']) document.addEventListener(t, e => { if (!typing(e)) e.preventDefault(); });
document.addEventListener('dragstart', e => e.preventDefault());
// save, view source and print shortcuts (e.code also covers Arabic keyboards); select all outside a text field
addEventListener('keydown', e => {
  if (!(e.ctrlKey || e.metaKey)) return;
  if (['KeyS', 'KeyU', 'KeyP'].includes(e.code) || (e.code === 'KeyA' && !typing(e))) e.preventDefault();
});
