/* ─── State ──────────────────────────────────────────────── */
const state = {
  profession: null,
  slots: [null, null, null, null, null],   // 5 skill slots
  traits: [],                               // up to 3 traitlines
  buildName: 'My Build',
  data: null
};

const MAX_TRAITS = 3;
const SLOT_COUNT = 5;

/* ─── Data ───────────────────────────────────────────────── */
async function loadData() {
  const res = await fetch('data/skills.json');
  state.data = await res.json();
  init();
}

/* ─── Init ───────────────────────────────────────────────── */
function init() {
  buildProfessionGrid();
  buildSkillBar();
  loadFromURL();
  renderSavedBuilds();
  setupTooltip();
  setupBuildName();
  updateShareURL();
}

/* ─── Profession Grid ────────────────────────────────────── */
function buildProfessionGrid() {
  const grid = document.getElementById('profession-grid');
  grid.innerHTML = '';
  state.data.professions.forEach(prof => {
    const card = document.createElement('div');
    card.className = 'profession-card';
    card.dataset.id = prof.id;
    card.innerHTML = `<span class="prof-icon">${prof.icon}</span><span class="prof-name">${prof.name}</span>`;
    card.style.setProperty('--prof-color', prof.color);
    card.addEventListener('click', () => selectProfession(prof.id));
    grid.appendChild(card);
  });
}

function selectProfession(id) {
  if (state.profession === id) return;
  state.profession = id;
  state.slots = [null, null, null, null, null];
  state.traits = [];
  renderAll();
}

/* ─── Skill Bar ──────────────────────────────────────────── */
function buildSkillBar() {
  const bar = document.getElementById('skill-bar');
  bar.innerHTML = '';
  for (let i = 0; i < SLOT_COUNT; i++) {
    const slot = document.createElement('div');
    slot.className = 'skill-slot empty';
    slot.dataset.index = i;
    slot.innerHTML = `<span class="slot-number">${i + 1}</span><span class="slot-icon">+</span>`;
    slot.addEventListener('click', () => handleSlotClick(i));
    bar.appendChild(slot);
  }
}

function handleSlotClick(index) {
  if (!state.profession) return;
  // If slot is filled, remove it
  if (state.slots[index]) {
    state.slots[index] = null;
    renderAll();
    return;
  }
  // Otherwise, highlight as selected target for next skill pick
  document.querySelectorAll('.skill-slot').forEach(s => s.classList.remove('selected'));
  const slot = document.querySelector(`.skill-slot[data-index="${index}"]`);
  if (slot) slot.classList.add('selected');
}

function getSelectedSlot() {
  const el = document.querySelector('.skill-slot.selected');
  return el ? parseInt(el.dataset.index) : -1;
}

function assignSkillToSelectedSlot(skillId) {
  const idx = getSelectedSlot();
  if (idx === -1) {
    // Auto-assign to first empty slot
    const empty = state.slots.indexOf(null);
    if (empty === -1) return;
    state.slots[empty] = skillId;
  } else {
    state.slots[idx] = skillId;
  }
  document.querySelectorAll('.skill-slot').forEach(s => s.classList.remove('selected'));
  renderAll();
}

/* ─── Render All ─────────────────────────────────────────── */
function renderAll() {
  renderProfessionCards();
  renderSkillBar();
  renderSkillList();
  renderTraitlines();
  renderStats();
  updateShareURL();
}

function renderProfessionCards() {
  document.querySelectorAll('.profession-card').forEach(card => {
    const prof = state.data.professions.find(p => p.id === card.dataset.id);
    card.classList.toggle('active', card.dataset.id === state.profession);
    if (prof) card.style.setProperty('--prof-color', prof.color);
  });
}

function renderSkillBar() {
  const skills = state.profession ? state.data.skills[state.profession] : [];
  document.querySelectorAll('.skill-slot').forEach((slot, i) => {
    const skillId = state.slots[i];
    const skill = skills.find(s => s.id === skillId);
    if (skill) {
      slot.className = 'skill-slot filled';
      slot.innerHTML = `
        <span class="slot-number">${i + 1}</span>
        <span class="slot-icon">${getSkillIcon(skill)}</span>
        <span class="slot-cd">${skill.cooldown > 0 ? skill.cooldown + 's' : '—'}</span>
      `;
      addSlotTooltip(slot, skill);
    } else {
      slot.className = 'skill-slot empty';
      slot.innerHTML = `<span class="slot-number">${i + 1}</span><span class="slot-icon">+</span>`;
      slot.removeAttribute('data-tip');
    }
  });
}

function getSkillIcon(skill) {
  const icons = { auto: '⚡', active: '✦', utility: '◈', elite: '★' };
  return icons[skill.type] || '✦';
}

function renderSkillList() {
  const container = document.getElementById('skill-list');
  const placeholder = document.getElementById('skill-list-placeholder');
  if (!state.profession) {
    container.innerHTML = '';
    placeholder.style.display = 'block';
    return;
  }
  placeholder.style.display = 'none';
  const skills = state.data.skills[state.profession] || [];
  container.innerHTML = '';
  skills.forEach(skill => {
    const inBuild = state.slots.includes(skill.id);
    const item = document.createElement('div');
    item.className = `skill-item${inBuild ? ' in-build' : ''}`;
    item.innerHTML = `
      <span class="skill-type-tag tag-${skill.type}">${skill.type}</span>
      <div class="skill-item-info">
        <div class="skill-item-name">${skill.name}</div>
        <div class="skill-item-desc">${skill.desc}</div>
      </div>
    `;
    if (!inBuild) {
      item.addEventListener('click', () => assignSkillToSelectedSlot(skill.id));
    }
    addItemTooltip(item, skill);
    container.appendChild(item);
  });
}

function renderTraitlines() {
  const container = document.getElementById('traitlines');
  const placeholder = document.getElementById('traitlines-placeholder');
  if (!state.profession) {
    container.innerHTML = '';
    placeholder.style.display = 'block';
    return;
  }
  placeholder.style.display = 'none';
  const lines = state.data.traitlines[state.profession] || [];
  container.innerHTML = '';
  lines.forEach(line => {
    const selected = state.traits.includes(line.id);
    const item = document.createElement('div');
    item.className = `traitline${selected ? ' selected' : ''}`;
    item.innerHTML = `
      <div class="traitline-check">${selected ? '✓' : ''}</div>
      <div class="traitline-info">
        <div class="traitline-name">${line.name}</div>
        <div class="traitline-desc">${line.desc}</div>
      </div>
    `;
    item.addEventListener('click', () => toggleTrait(line.id));
    container.appendChild(item);
  });

  const limit = document.getElementById('trait-limit');
  if (limit) limit.textContent = `${state.traits.length} / ${MAX_TRAITS} selected`;
}

function toggleTrait(id) {
  if (state.traits.includes(id)) {
    state.traits = state.traits.filter(t => t !== id);
  } else {
    if (state.traits.length >= MAX_TRAITS) return;
    state.traits.push(id);
  }
  renderAll();
}

function renderStats() {
  if (!state.profession) {
    document.getElementById('stat-power').textContent = '—';
    document.getElementById('stat-toughness').textContent = '—';
    document.getElementById('stat-vitality').textContent = '—';
    document.getElementById('stat-skills').textContent = '—';
    return;
  }
  const prof = state.data.professions.find(p => p.id === state.profession);
  const base = prof.stats;
  const traitBonus = state.traits.length * 10;
  const filledSlots = state.slots.filter(Boolean).length;

  document.getElementById('stat-power').textContent    = base.power + traitBonus;
  document.getElementById('stat-toughness').textContent = base.toughness + Math.floor(traitBonus / 2);
  document.getElementById('stat-vitality').textContent  = base.vitality + traitBonus;
  document.getElementById('stat-skills').textContent    = `${filledSlots} / ${SLOT_COUNT}`;
}

/* ─── Build Name ─────────────────────────────────────────── */
function setupBuildName() {
  const input = document.getElementById('build-name');
  input.value = state.buildName;
  input.addEventListener('input', () => {
    state.buildName = input.value || 'My Build';
    updateShareURL();
  });
}

/* ─── Share URL ──────────────────────────────────────────── */
function updateShareURL() {
  const params = new URLSearchParams({
    p: state.profession || '',
    s: state.slots.map(s => s || '').join(','),
    t: state.traits.join(','),
    n: state.buildName
  });
  const url = `${location.origin}${location.pathname}#${params.toString()}`;
  const input = document.getElementById('share-url');
  if (input) input.value = url;
}

function copyShareURL() {
  const input = document.getElementById('share-url');
  if (!input) return;
  navigator.clipboard.writeText(input.value).then(() => {
    const fb = document.getElementById('copy-feedback');
    if (fb) {
      fb.textContent = 'Link copied!';
      setTimeout(() => fb.textContent = '', 2000);
    }
  });
}

function loadFromURL() {
  const hash = location.hash.slice(1);
  if (!hash) return;
  try {
    const params = new URLSearchParams(hash);
    const prof = params.get('p');
    const skills = params.get('s');
    const traits = params.get('t');
    const name = params.get('n');
    if (prof && state.data.professions.find(p => p.id === prof)) {
      state.profession = prof;
    }
    if (skills) {
      state.slots = skills.split(',').map(s => s || null).slice(0, SLOT_COUNT);
      while (state.slots.length < SLOT_COUNT) state.slots.push(null);
    }
    if (traits) {
      state.traits = traits.split(',').filter(Boolean);
    }
    if (name) {
      state.buildName = name;
      const input = document.getElementById('build-name');
      if (input) input.value = name;
    }
    renderAll();
  } catch (e) {
    console.warn('Could not load build from URL', e);
  }
}

/* ─── Save / Load Builds ─────────────────────────────────── */
function saveBuild() {
  const name = state.buildName.trim() || 'My Build';
  if (!state.profession) {
    alert('Select a profession first!');
    return;
  }
  const builds = getSavedBuilds();
  const build = {
    id: Date.now(),
    name,
    profession: state.profession,
    slots: [...state.slots],
    traits: [...state.traits],
    savedAt: new Date().toLocaleDateString()
  };
  builds.unshift(build);
  localStorage.setItem('gw3builds', JSON.stringify(builds.slice(0, 20)));
  renderSavedBuilds();
}

function getSavedBuilds() {
  try {
    return JSON.parse(localStorage.getItem('gw3builds') || '[]');
  } catch { return []; }
}

function loadBuild(build) {
  state.profession = build.profession;
  state.slots = [...build.slots];
  state.traits = [...build.traits];
  state.buildName = build.name;
  const input = document.getElementById('build-name');
  if (input) input.value = build.name;
  renderAll();
}

function deleteBuild(id) {
  const builds = getSavedBuilds().filter(b => b.id !== id);
  localStorage.setItem('gw3builds', JSON.stringify(builds));
  renderSavedBuilds();
}

function renderSavedBuilds() {
  const list = document.getElementById('saved-builds-list');
  const builds = getSavedBuilds();
  if (builds.length === 0) {
    list.innerHTML = '<div class="empty-state">No saved builds yet.</div>';
    return;
  }
  list.innerHTML = '';
  builds.forEach(b => {
    const prof = state.data ? state.data.professions.find(p => p.id === b.profession) : null;
    const item = document.createElement('div');
    item.className = 'saved-build-item';
    item.innerHTML = `
      <span class="saved-build-name">${prof ? prof.icon + ' ' : ''}${b.name}</span>
      <span class="saved-build-meta">${b.savedAt}</span>
      <button class="saved-build-del" title="Delete">✕</button>
    `;
    item.querySelector('.saved-build-del').addEventListener('click', e => {
      e.stopPropagation();
      deleteBuild(b.id);
    });
    item.addEventListener('click', () => loadBuild(b));
    list.appendChild(item);
  });
}

function clearBuild() {
  state.slots = [null, null, null, null, null];
  state.traits = [];
  state.buildName = 'My Build';
  const input = document.getElementById('build-name');
  if (input) input.value = state.buildName;
  renderAll();
}

/* ─── Tooltip ────────────────────────────────────────────── */
let tooltip;

function setupTooltip() {
  tooltip = document.getElementById('tooltip');
  document.addEventListener('mousemove', e => {
    if (!tooltip.classList.contains('visible')) return;
    positionTooltip(e.clientX, e.clientY);
  });
}

function positionTooltip(x, y) {
  const pad = 16;
  const tw = tooltip.offsetWidth;
  const th = tooltip.offsetHeight;
  let left = x + pad;
  let top  = y + pad;
  if (left + tw > window.innerWidth  - pad) left = x - tw - pad;
  if (top  + th > window.innerHeight - pad) top  = y - th - pad;
  tooltip.style.left = left + 'px';
  tooltip.style.top  = top  + 'px';
}

function showTooltip(e, skill) {
  tooltip.innerHTML = `
    <div class="tooltip-name">${skill.name}</div>
    <div class="tooltip-desc">${skill.desc}</div>
    ${skill.cooldown > 0 ? `<div class="tooltip-cd">Cooldown: ${skill.cooldown}s</div>` : ''}
    ${skill.cost > 0 ? `<div class="tooltip-cd">Energy: ${skill.cost}</div>` : ''}
  `;
  tooltip.classList.add('visible');
  positionTooltip(e.clientX, e.clientY);
}

function hideTooltip() {
  tooltip.classList.remove('visible');
}

function addSlotTooltip(el, skill) {
  el.addEventListener('mouseenter', e => showTooltip(e, skill));
  el.addEventListener('mouseleave', hideTooltip);
}

function addItemTooltip(el, skill) {
  el.addEventListener('mouseenter', e => showTooltip(e, skill));
  el.addEventListener('mouseleave', hideTooltip);
}

/* ─── Boot ───────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', loadData);
