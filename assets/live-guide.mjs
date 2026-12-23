/**
 * Renders client-sourced guide content (Season 2 rules, New Year events) in the reader's language.
 * Structure is in data/live_guide.json; the client's own wording is in data/live_guide_text/<lang>.json.
 */
import { esc, fmtNum, loadItemIcons, rewardChipsHtml } from './tool-kit.mjs';
import { getLang } from './field-i18n.mjs';

const BASE = new URL('../', import.meta.url).href;
const load = async path => {
  const res = await fetch(BASE + path);
  if (!res.ok) throw new Error(`${path}: ${res.status}`);
  return res.json();
};

/** Splits numbered client instructions ("1. …\n2. …") into list items; other lines stay with their step. */
export function splitSteps(text) {
  const steps = [];
  for (const line of String(text || '').split('\n')) {
    const step = line.match(/^\s*\d+\s*[.．、)]\s*(.*)$/);
    if (step) steps.push(step[1]);
    else if (line.trim()) steps.length ? (steps[steps.length - 1] += ` ${line.trim()}`) : steps.push(line.trim());
  }
  return steps;
}

/** Loads the guide and calls render() now and again whenever the reader switches language. */
export async function mountGuide(render) {
  const [guide, english, icons] = await Promise.all([load('data/live_guide.json'), load('data/live_guide_text/en.json'), loadItemIcons('../')]);
  let turn = 0;
  const draw = async () => {
    const mine = ++turn;
    const lang = getLang();
    // The client has no Simplified Chinese for these rows, so zh keeps the English text.
    const own = lang === 'en' || lang === 'zh' ? {} : await load(`data/live_guide_text/${lang}.json`).catch(() => ({}));
    if (mine !== turn) return;
    const raw = key => own[key] || english[key] || '';
    const tx = key => esc(raw(key)).replace(/\n/g, '<br>');
    const chips = list => rewardChipsHtml(list.map(r => ({ ...r, name: r.t ? raw(r.t) : r.name })), icons, '../');
    render(guide, { raw, tx, chips, fmtNum, esc });
  };
  window.addEventListener('zr:lang-change', draw);
  await draw();
}
