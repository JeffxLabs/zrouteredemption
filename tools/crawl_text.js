// Injected by tools/crawl_text.py: records every English phrase a page shows, in the form assets/field-i18n.mjs looks up.
(() => {
  const INLINE = new Set(['A', 'ABBR', 'B', 'BR', 'CODE', 'EM', 'I', 'IMG', 'INPUT', 'KBD', 'MARK', 'SMALL', 'SPAN', 'STRONG', 'SUB', 'SUP', 'TIME', 'U']);
  const SKIP = '[data-no-i18n],[data-i18n-ignore],code,pre,script,style,noscript,template,kbd';
  const seen = window.__text = new Set();
  const squash = s => s.replace(/\s+/g, ' ').trim();
  const words = s => /[A-Za-z]{2,}/.test(s);
  const add = s => { s = squash(s || ''); if (words(s.replace(/<\d+\/>/g, ''))) seen.add(s); };
  const pageScript = () => Boolean(document.querySelector('script[src*="i18n.js"]'));
  function phrase(el) {
    let key = '';
    let kids = 0;
    for (const node of el.childNodes) {
      if (node.nodeType === 3) key += node.nodeValue;
      else if (node.nodeType === 1) { if (!INLINE.has(node.tagName)) return ''; key += ` <${kids++}/> `; }
    }
    const core = key.match(/^((?:\s*<\d+\/>)*)([\s\S]*?)((?:<\d+\/>\s*)*)$/)[2];
    const first = core.match(/<(\d+)\/>/);
    if (!first || !words(core.replace(/<\d+\/>/g, ''))) return '';
    return squash(core.replace(/<(\d+)\/>/g, (m, i) => `<${i - first[1]}/>`))
      .replace(/(<\d+\/>) (?=[,.;:!?)%’])/g, '$1').replace(/([(“]) (?=<\d)/g, '$1');
  }
  function visit(node) {
    if (node.nodeType === 3) { if (node.parentElement && !node.parentElement.closest(SKIP)) visit(node.parentElement); return; }
    if (node.nodeType !== 1 || node.closest(SKIP)) return;
    for (const name of ['aria-label', 'title', 'placeholder', 'alt']) if (node.hasAttribute(name)) add(node.getAttribute(name));
    if (node.tagName === 'TEXTAREA') return;
    const sentence = !pageScript() && node.firstElementChild ? phrase(node) : '';
    if (sentence) add(sentence);
    for (const child of node.childNodes) { if (child.nodeType === 1) visit(child); else if (child.nodeType === 3 && !sentence) add(child.nodeValue); }
  }
  const all = () => { if (document.body) visit(document.body); add(document.title); add(document.querySelector('meta[name=description]')?.content); };
  document.addEventListener('DOMContentLoaded', () => {
    all();
    new MutationObserver(records => { for (const r of records) { visit(r.target); r.addedNodes.forEach(visit); } })
      .observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['aria-label', 'title', 'placeholder', 'alt'] });
  });
  window.__exercise = async budget => {
    const wait = ms => new Promise(done => setTimeout(done, ms));
    const end = Date.now() + budget;
    const late = () => Date.now() > end;
    const open = () => document.querySelectorAll('details').forEach(d => { d.open = true; });
    const avoid = /export|download|import|(?<!nu)clear|reset|delete|print|copy|share|scan|camera|undo|remove/i;
    open();
    const clicked = new Set();
    for (let pass = 0; pass < 2; pass += 1) {
      for (const b of document.querySelectorAll('button, [role=tab]')) {
        const key = `${b.id}|${b.textContent.trim().slice(0, 60)}|${b.parentElement?.id || ''}`;
        if (late() || clicked.size > 110) break;
        if (clicked.has(key) || !b.isConnected || b.disabled || !b.offsetParent || b.id.includes('theme') || avoid.test(b.textContent + b.id)) continue;
        clicked.add(key);
        b.click();
        await wait(20);
      }
    }
    for (const s of document.querySelectorAll('select')) {
      if (!s.isConnected || s.id === 'language-select' || s.closest('.zr-field-lang')) continue;
      const first = s.selectedIndex;
      const step = Math.max(1, Math.ceil(s.options.length / 45));
      for (let i = 0; i < s.options.length && !late(); i += step) {
        s.selectedIndex = i;
        for (const type of ['input', 'change']) s.dispatchEvent(new Event(type, { bubbles: true }));
        await wait(4);
      }
      s.selectedIndex = first;
      s.dispatchEvent(new Event('change', { bubbles: true }));
      await wait(10);
    }
    for (const input of document.querySelectorAll('input[type=checkbox]')) if (!late() && input.offsetParent && document.querySelectorAll('input[type=checkbox]').length < 25) { input.click(); await wait(10); input.click(); await wait(10); }
    open();
    await wait(250);
    all();
    return [late(), [...seen]];
  };
})();
