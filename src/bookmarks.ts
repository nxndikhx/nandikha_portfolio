// Bookmarks stay in the visitor's own browser. Each one remembers the page they were on.
const KEY = 'writing-bookmarks';
let mem: Record<string, number> = {};
export function saved(): Record<string, number> { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return mem; } }
export function save(s: Record<string, number>) { mem = s; try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} }
export function wire(after: () => void = () => {}, page = () => 0) {
  document.querySelectorAll<HTMLButtonElement>('[data-save]').forEach((b) => {
    const paint = () => { const on = b.dataset.save! in saved(); b.setAttribute('aria-pressed', String(on)); b.querySelector('span')!.textContent = on ? 'saved' : 'save'; };
    paint(); b.addEventListener('click', () => { const s = saved(), k = b.dataset.save!; if (k in s) delete s[k]; else s[k] = page(); save(s); paint(); after(); });
  });
}
