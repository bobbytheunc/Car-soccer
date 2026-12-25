// On-screen buttons that feed the same key set as the keyboard.
export function addTouchControls(keys) {
  const pad = (side, buttons) => {
    const group = document.createElement('div');
    group.className = `pad ${side}`;
    for (const [code, label, name] of buttons) {
      const b = document.createElement('button');
      b.textContent = label;
      b.setAttribute('aria-label', name);
      const release = () => keys.delete(code);
      b.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        try { b.setPointerCapture(e.pointerId); } catch { /* synthetic events */ }
        keys.add(code);
      });
      for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(type, release);
      b.addEventListener('contextmenu', (e) => e.preventDefault());
      group.appendChild(b);
    }
    document.body.appendChild(group);
  };
  pad('left', [['KeyA', '◀', 'Steer left'], ['KeyD', '▶', 'Steer right']]);
  pad('right', [['KeyS', '▼', 'Reverse'], ['KeyW', '▲', 'Drive forward']]);
  document.addEventListener('visibilitychange', () => keys.clear());
}
