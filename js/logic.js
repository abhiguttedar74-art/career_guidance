/**
 * Pure filtering, calculation, and formatting logic shared across UI and tests.
 */

export const MAX_COMPARE_BRANCHES = 3;

/** Escape special HTML characters to prevent unintended markup injection. */
export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Filter engineering branches by text query and optional category. */
export function filterBranches(branches, { query = '', category = 'all' } = {}) {
  const q = query.trim().toLowerCase();
  return branches.filter((branch) => {
    const matchesCategory = category === 'all' || branch.category === category;
    if (!matchesCategory) return false;
    if (!q) return true;
    const haystack = [
      branch.name,
      branch.code,
      branch.category,
      branch.subjects,
      branch.careers,
      branch.skills
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });
}

/** Filter entrance exams by text query and optional level. */
export function filterExams(exams, { query = '', level = 'all' } = {}) {
  const q = query.trim().toLowerCase();
  return exams.filter((exam) => {
    const matchesLevel = level === 'all' || exam.level === level;
    if (!matchesLevel) return false;
    if (!q) return true;
    const haystack = [exam.name, exam.scope, exam.level, exam.description]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });
}

/** Filter colleges by query, type, stateGroup, and optional saved-only shortlist. */
export function filterColleges(
  colleges,
  { query = '', type = 'all', stateGroup = 'all', savedOnly = false, savedIds = [] } = {}
) {
  const q = query.trim().toLowerCase();
  const savedSet = new Set(savedIds);
  return colleges.filter((college) => {
    if (type !== 'all' && college.type !== type) return false;
    if (stateGroup !== 'all' && college.stateGroup !== stateGroup) return false;
    if (savedOnly && !savedSet.has(college.id)) return false;
    if (!q) return true;
    const haystack = [
      college.name,
      college.type,
      college.stateGroup,
      college.location,
      college.admissionRoute,
      college.tier || ''
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });
}

/** Calculate total estimated tuition for a given annual fee and duration. */
export function calculateTotalFee(annualFee, durationYears) {
  const annual = Math.max(0, Number(annualFee) || 0);
  const duration = Math.max(1, Number(durationYears) || 4);
  const total = annual * duration;
  return {
    annual,
    duration,
    total,
    formattedTotal: total.toLocaleString('en-IN')
  };
}

/** Resolve the 4-step roadmap for the selected academic stage and career goal. */
export function resolveRoadmap(roadmapsData, stage, goal) {
  const { byStage = {}, goalOverrides = {} } = roadmapsData || {};
  const combinedKey = `${stage}:${goal}`;
  if (goalOverrides[combinedKey]) {
    return goalOverrides[combinedKey];
  }
  if (goal !== 'engineering' && goalOverrides[goal]) {
    return goalOverrides[goal];
  }
  return byStage[stage] || byStage['12th'] || [];
}

/** Toggle an ID inside an array immutably, optionally capping maximum selections. */
export function toggleId(list, id, maxItems = Infinity) {
  if (list.includes(id)) {
    return list.filter((item) => item !== id);
  }
  if (list.length >= maxItems) {
    return list;
  }
  return [...list, id];
}
