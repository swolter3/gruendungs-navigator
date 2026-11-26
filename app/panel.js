const panelTrigger = document.getElementById('mirror-bar');
const mirrorPanel = document.getElementById('chat-mirror');
const dockedPanel = matchMedia('(min-width: 64rem)');
let outsidePress = false;
// Start docked without moving focus into the panel on page load.
if (dockedPanel.matches) {
  mirrorPanel.open = true;
  panelTrigger.setAttribute('aria-expanded', 'true');
}
panelTrigger.addEventListener('click', () => {
  if (mirrorPanel.open) { mirrorPanel.close(); return; }
  if (dockedPanel.matches) mirrorPanel.show();
  else {
    document.activeElement?.blur();
    mirrorPanel.showModal();
  }
  panelTrigger.setAttribute('aria-expanded', 'true');
});
mirrorPanel.querySelector('.mirror-close').addEventListener('click', () => mirrorPanel.close());
mirrorPanel.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && dockedPanel.matches && !event.defaultPrevented) mirrorPanel.close();
});
mirrorPanel.addEventListener('close', () => {
  if (mirrorPanel.open) return;
  mirrorPanel.querySelector('.editor__cancel')?.click();
  panelTrigger.setAttribute('aria-expanded', 'false');
  const nextFocus = panelTrigger.getClientRects().length ? panelTrigger : document.getElementById('frage-zurueck');
  nextFocus?.focus({ preventScroll: true });
});
dockedPanel.addEventListener('change', () => { if (mirrorPanel.open) mirrorPanel.close(); });

function outsidePanel(event) {
  const bounds = mirrorPanel.getBoundingClientRect();
  return !panelTrigger.contains(event.target) && (event.clientX < bounds.left || event.clientX >= bounds.right || event.clientY < bounds.top || event.clientY >= bounds.bottom);
}
document.addEventListener('pointerdown', (event) => {
  outsidePress = !dockedPanel.matches && mirrorPanel.open && outsidePanel(event);
});
document.addEventListener('click', (event) => {
  const clickedOutside = outsidePress && outsidePanel(event);
  outsidePress = false;
  if (dockedPanel.matches || !mirrorPanel.open || !clickedOutside) return;
  mirrorPanel.close();
});
