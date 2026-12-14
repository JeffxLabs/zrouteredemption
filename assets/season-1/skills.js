(() => {
  const form = document.getElementById('skill-filter');
  const query = document.getElementById('skill-query');
  const tree = document.getElementById('skill-scope');
  const level = document.getElementById('skill-level');
  const count = document.getElementById('skill-count');
  const CAREER_KEY = 'zr_career_skills_v1';

  const sections = Array.from(document.querySelectorAll('.skill-class'), section => ({
    section,
    tiers: Array.from(section.querySelectorAll('.skill-tier'), tier => ({
      tier,
      level: Number(tier.dataset.level),
      cards: Array.from(tier.querySelectorAll('.skill-card'), card => ({
        card,
      })),
    })),
  }));

  function loadCareer() {
    try {
      const raw = JSON.parse(localStorage.getItem(CAREER_KEY) || '{}');
      return {
        activeClass: ['engineer', 'war-leader'].includes(raw.activeClass) ? raw.activeClass : 'engineer',
        classLevel: Math.max(1, Math.min(70, Number(raw.classLevel) || 1)),
        season: ['S1', 'S2'].includes(raw.season) ? raw.season : 'S1',
        skills: raw.skills && typeof raw.skills === 'object' ? { ...raw.skills } : {},
      };
    } catch (_) {
      return { activeClass: 'engineer', classLevel: 1, season: 'S1', skills: {} };
    }
  }

  let career = loadCareer();
  function saveCareer() {
    try { localStorage.setItem(CAREER_KEY, JSON.stringify(career)); } catch (_) {}
  }

  const syncBar = document.createElement('div');
  syncBar.id = 'career-sync-bar';
  syncBar.setAttribute('data-no-i18n', '1');
  syncBar.style.cssText = 'display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding:10px 12px;margin:0 0 14px;border-radius:12px;border:1px solid var(--line2);background:var(--s2);font-size:.86rem;';
  form.parentNode.insertBefore(syncBar, form.nextSibling);

  function renderCareerControls() {
    const clsName = career.activeClass === 'war-leader' ? 'War Leader' : 'Engineer';
    const pts = Object.values(career.skills).reduce((n, v) => n + Number(v || 0), 0);
    syncBar.innerHTML = `
      <span>Synced build: <strong>${clsName}</strong> · Class Lv.${career.classLevel} (${career.season}) · <strong>${pts}</strong> skill rank(s)</span>
      <span style="display:flex;flex-wrap:wrap;gap:8px;align-items:center">
        <a href="../../sync/#career" style="text-decoration:none;padding:4px 10px;border-radius:8px;border:1px solid var(--line2);background:var(--s1);color:var(--text);font-weight:650">Sync / Edit in Account Hub →</a>
      </span>
    `;

    for (const card of document.querySelectorAll('.skill-card')) {
      const idM = card.id.match(/^skill-(\d+)$/);
      if (!idM) continue;
      const sid = idM[1];
      const maxRank = card.querySelectorAll('tbody tr').length || 1;
      const curRank = Math.max(0, Math.min(maxRank, Number(career.skills[sid]) || 0));

      let badge = card.querySelector('.career-rank-badge');
      if (!badge) {
        badge = document.createElement('span');
        badge.className = 'career-rank-badge';
        badge.setAttribute('data-no-i18n', '1');
        badge.style.cssText = 'font-size:.76rem;font-weight:750;padding:2px 8px;border-radius:999px;border:1px solid var(--line2);background:var(--s2);color:var(--text);margin-right:6px;';
        const chev = card.querySelector('.skill-chevron');
        if (chev) chev.parentNode.insertBefore(badge, chev);
      }
      badge.textContent = curRank ? `${curRank}/${maxRank}` : `0/${maxRank}`;
      badge.style.borderColor = curRank ? '#45c176' : 'var(--line2)';

      let stepper = card.querySelector('.career-rank-stepper');
      if (!stepper) {
        stepper = document.createElement('div');
        stepper.className = 'career-rank-stepper';
        stepper.setAttribute('data-no-i18n', '1');
        stepper.style.cssText = 'display:flex;align-items:center;gap:8px;margin-bottom:8px;';
        stepper.innerHTML = `
          <span style="font-size:.82rem;color:var(--muted)">My Rank:</span>
          <button type="button" data-step="-1" style="height:28px;min-width:28px;border-radius:7px;border:1px solid var(--line2);background:var(--s2);color:var(--text);cursor:pointer">−</button>
          <strong class="career-step-val" style="min-width:44px;text-align:center"></strong>
          <button type="button" data-step="1" style="height:28px;min-width:28px;border-radius:7px;border:1px solid var(--line2);background:var(--s2);color:var(--text);cursor:pointer">+</button>
        `;
        stepper.addEventListener('click', ev => {
          const btn = ev.target.closest('[data-step]');
          if (!btn) return;
          const next = Math.max(0, Math.min(maxRank, (Number(career.skills[sid]) || 0) + Number(btn.dataset.step)));
          if (next > 0) career.skills[sid] = next;
          else delete career.skills[sid];
          saveCareer();
          renderCareerControls();
        });
        const body = card.querySelector(':scope > div');
        if (body) body.prepend(stepper);
      }
      const valEl = stepper.querySelector('.career-step-val');
      if (valEl) valEl.textContent = `${curRank} / ${maxRank}`;
    }
  }

  function update() {
    const locale = window.I18N?.locale || 'en';
    const normalize = value => value.normalize('NFC').toLocaleLowerCase(locale);
    const words = normalize(query.value.trim()).split(/\s+/).filter(Boolean);
    let visible = 0;
    for (const { section, tiers } of sections) {
      let treeCount = 0;
      for (const entry of tiers) {
        let tierCount = 0;
        const eligible = (tree.value === 'all' || tree.value === section.id) && entry.level <= Number(level.value);
        for (const { card } of entry.cards) {
          const text = normalize(card.textContent);
          const matches = eligible && words.every(word => text.includes(word));
          card.hidden = !matches;
          if (matches) tierCount++;
        }
        entry.tier.hidden = !tierCount;
        treeCount += tierCount;
      }
      section.hidden = !treeCount;
      visible += treeCount;
    }
    const message = visible ? (visible === 1 ? '{0} skill shown' : '{0} skills shown') : 'No skills match these filters.';
    const values = [new Intl.NumberFormat(locale).format(visible)];
    count.textContent = window.I18N ? I18N.t(message, values) : message.replace('{0}', values[0]);
  }

  function openTarget(hash) {
    if (!/^#[\w-]+$/.test(hash)) return;
    const target = document.getElementById(hash.slice(1));
    const section = target?.closest('.skill-class');
    if (!section) return;
    if (target.closest('[hidden]')) {
      form.reset();
      update();
    }
    if (target.matches('.skill-card')) target.open = true;
    target.scrollIntoView({ block: 'start' });
  }

  form.addEventListener('submit', event => event.preventDefault());
  form.addEventListener('input', update);
  document.addEventListener('languagechange', update);
  form.addEventListener('reset', event => {
    event.preventDefault();
    query.value = '';
    tree.selectedIndex = 0;
    level.selectedIndex = 0;
    update();
  });
  window.addEventListener('hashchange', () => openTarget(location.hash));
  window.addEventListener('storage', ev => {
    if (ev.key === CAREER_KEY) { career = loadCareer(); renderCareerControls(); }
  });
  document.querySelector('.skill-index').addEventListener('click', event => {
    const link = event.target.closest('a');
    if (link?.hash === location.hash) openTarget(link.hash);
  });
  form.hidden = false;
  renderCareerControls();
  update();
  openTarget(location.hash);
})();
