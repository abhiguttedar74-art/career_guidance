import { loadAllData } from './api.js';
import { MAX_COMPARE_BRANCHES, toggleId } from './logic.js';
import { loadSavedState, saveState } from './storage.js';
import {
  buildBranchModalContent,
  buildCompareModalContent,
  renderBranches,
  renderColleges,
  renderCompareBar,
  renderExams,
  renderFeeTable,
  renderFeeTotal,
  renderRoadmaps,
  renderScholarships
} from './ui.js';

const VALID_TABS = new Set([
  'home',
  'branches',
  'exams',
  'colleges',
  'fees',
  'scholarships',
  'careers'
]);

const appState = {
  data: null,
  savedColleges: [],
  compareBranchIds: [],
  lastFocusedEl: null
};

function showTab(tabId, { updateHash = true } = {}) {
  const target = VALID_TABS.has(tabId) ? tabId : 'home';
  document.querySelectorAll('main > .section').forEach((sec) => {
    const active = sec.id === target;
    sec.classList.toggle('active', active);
    sec.hidden = !active;
  });

  document.querySelectorAll('#nav button[data-tab]').forEach((btn) => {
    const active = btn.dataset.tab === target;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-current', active ? 'page' : 'false');
  });

  const nav = document.getElementById('nav');
  const menuBtn = document.getElementById('menuBtn');
  nav.classList.remove('open');
  menuBtn.setAttribute('aria-expanded', 'false');

  if (updateHash && window.location.hash !== `#${target}`) {
    history.replaceState(null, '', `#${target}`);
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function openModal({ eyebrow, title, bodyHtml }) {
  appState.lastFocusedEl = document.activeElement;
  document.getElementById('modalEyebrow').textContent = eyebrow;
  document.getElementById('modalTitle').textContent = title;
  document.getElementById('modalBody').innerHTML = bodyHtml;

  const modal = document.getElementById('modal');
  modal.classList.add('show');
  modal.setAttribute('aria-hidden', 'false');
  document.getElementById('modalCloseBtn').focus();
}

function closeModal() {
  const modal = document.getElementById('modal');
  modal.classList.remove('show');
  modal.setAttribute('aria-hidden', 'true');
  if (appState.lastFocusedEl && typeof appState.lastFocusedEl.focus === 'function') {
    appState.lastFocusedEl.focus();
  }
}

function populateSelectOptions(selectEl, options, selectedValue) {
  selectEl.innerHTML = options
    .map((opt) => `<option value="${opt.id}" ${opt.id === selectedValue ? 'selected' : ''}>${opt.label}</option>`)
    .join('');
}

function updateBranchesView() {
  const query = document.getElementById('branchSearch').value;
  const category = document.getElementById('branchCategory').value;
  renderBranches(document.getElementById('branchGrid'), appState.data.branches, {
    query,
    category,
    compareIds: appState.compareBranchIds
  });
  renderCompareBar(
    document.getElementById('compareBar'),
    document.getElementById('compareSummary'),
    document.getElementById('openCompareBtn'),
    appState.data.branches,
    appState.compareBranchIds
  );
}

function updateExamsView() {
  renderExams(document.getElementById('examGrid'), appState.data.exams, {
    query: document.getElementById('examSearch').value,
    level: document.getElementById('examLevel').value
  });
}

function updateCollegesView() {
  renderColleges(
    document.getElementById('collegeList'),
    document.getElementById('savedOnlyLabel'),
    document.getElementById('collegeCount'),
    appState.data.colleges,
    {
      query: document.getElementById('collegeSearch').value,
      type: document.getElementById('collegeType').value,
      stateGroup: document.getElementById('collegeState').value,
      savedOnly: document.getElementById('savedOnlyToggle').checked,
      savedIds: appState.savedColleges
    }
  );
}

function updateFeesView(persisted) {
  const annualInput = document.getElementById('annualFee');
  const durationSelect = document.getElementById('duration');
  if (persisted) {
    annualInput.value = String(persisted.annualFee);
    durationSelect.value = String(persisted.duration);
  }
  renderFeeTotal(document.getElementById('feeTotal'), annualInput.value, durationSelect.value);
}

function updateRoadmapsView() {
  renderRoadmaps(
    document.getElementById('roadmap'),
    document.getElementById('govtExamsList'),
    appState.data.roadmaps,
    document.getElementById('stageSelect').value,
    document.getElementById('goalSelect').value
  );
}

function bindEvents() {
  // Tab navigation (header buttons and inline CTA buttons with data-go-tab)
  document.addEventListener('click', (event) => {
    const navBtn = event.target.closest('[data-tab], [data-go-tab]');
    if (navBtn) {
      const tab = navBtn.dataset.tab || navBtn.dataset.goTab;
      showTab(tab);
      return;
    }

    const detailBtn = event.target.closest('[data-branch-detail]');
    if (detailBtn) {
      const branch = appState.data.branches.find((b) => b.id === detailBtn.dataset.branchDetail);
      if (branch) openModal(buildBranchModalContent(branch));
      return;
    }

    const compareBtn = event.target.closest('[data-branch-compare]');
    if (compareBtn) {
      appState.compareBranchIds = toggleId(
        appState.compareBranchIds,
        compareBtn.dataset.branchCompare,
        MAX_COMPARE_BRANCHES
      );
      updateBranchesView();
      return;
    }

    const saveBtn = event.target.closest('[data-save-college]');
    if (saveBtn) {
      appState.savedColleges = toggleId(appState.savedColleges, saveBtn.dataset.saveCollege);
      persistUserPreferences();
      updateCollegesView();
    }
  });

  // Mobile menu toggle
  const menuBtn = document.getElementById('menuBtn');
  menuBtn.addEventListener('click', () => {
    const nav = document.getElementById('nav');
    const isOpen = nav.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', String(isOpen));
  });

  // Branch filters & compare actions
  document.getElementById('branchSearch').addEventListener('input', updateBranchesView);
  document.getElementById('branchCategory').addEventListener('change', updateBranchesView);
  document.getElementById('openCompareBtn').addEventListener('click', () => {
    const selected = appState.compareBranchIds
      .map((id) => appState.data.branches.find((b) => b.id === id))
      .filter(Boolean);
    if (selected.length >= 2) {
      openModal(buildCompareModalContent(selected));
    }
  });
  document.getElementById('clearCompareBtn').addEventListener('click', () => {
    appState.compareBranchIds = [];
    updateBranchesView();
  });

  // Exam filters
  document.getElementById('examSearch').addEventListener('input', updateExamsView);
  document.getElementById('examLevel').addEventListener('change', updateExamsView);

  // College filters
  ['collegeSearch', 'collegeType', 'collegeState', 'savedOnlyToggle'].forEach((id) => {
    const eventName = id === 'collegeSearch' ? 'input' : 'change';
    document.getElementById(id).addEventListener(eventName, updateCollegesView);
  });

  // Fee calculator
  ['annualFee', 'duration'].forEach((id) => {
    document.getElementById(id).addEventListener('input', () => {
      updateFeesView();
      persistUserPreferences();
    });
  });

  // Roadmap selectors
  ['stageSelect', 'goalSelect'].forEach((id) => {
    document.getElementById(id).addEventListener('change', updateRoadmapsView);
  });

  // Modal close handlers
  document.getElementById('modalCloseBtn').addEventListener('click', closeModal);
  document.getElementById('modal').addEventListener('click', (event) => {
    if (event.target.id === 'modal') closeModal();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && document.getElementById('modal').classList.contains('show')) {
      closeModal();
    }
  });

  // Hash navigation support
  window.addEventListener('hashchange', () => {
    const hashTab = window.location.hash.replace('#', '');
    if (VALID_TABS.has(hashTab)) showTab(hashTab, { updateHash: false });
  });
}

function persistUserPreferences() {
  saveState({
    savedColleges: appState.savedColleges,
    annualFee: Number(document.getElementById('annualFee').value) || 0,
    duration: Number(document.getElementById('duration').value) || 4
  });
}

async function init() {
  const persisted = loadSavedState();
  appState.savedColleges = persisted.savedColleges;

  try {
    appState.data = await loadAllData();
  } catch (err) {
    const banner = document.getElementById('loadError');
    banner.hidden = false;
    banner.innerHTML =
      window.location.protocol === 'file:'
        ? '<b>Local server required:</b> Modular JSON loading is blocked by browser CORS over <code>file://</code>. Run <code>python -m http.server 8000</code> in the project folder and open <code>http://localhost:8000/</code>, or open <a href="./career_guidance.html">career_guidance.html</a> for standalone viewing.'
        : `<b>Failed to load application data:</b> ${err.message}`;
    return;
  }

  // Populate dynamic category filter for branches
  const categories = [...new Set(appState.data.branches.map((b) => b.category))];
  const branchCatSelect = document.getElementById('branchCategory');
  categories.forEach((cat) => {
    const option = document.createElement('option');
    option.value = cat;
    option.textContent = cat;
    branchCatSelect.appendChild(option);
  });

  // Populate roadmap stage & goal dropdowns
  populateSelectOptions(document.getElementById('stageSelect'), appState.data.roadmaps.stages, '12th');
  populateSelectOptions(document.getElementById('goalSelect'), appState.data.roadmaps.goals, 'engineering');

  // Render initial views
  updateBranchesView();
  updateExamsView();
  updateCollegesView();
  renderFeeTable(document.getElementById('feeTableBody'), appState.data.feeRoutes);
  updateFeesView(persisted);
  renderScholarships(document.getElementById('scholarshipsGrid'), appState.data.scholarships);
  updateRoadmapsView();

  bindEvents();

  const initialTab = window.location.hash.replace('#', '');
  showTab(VALID_TABS.has(initialTab) ? initialTab : 'home', { updateHash: false });
}

init();
