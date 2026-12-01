/**
 * Safe localStorage persistence for saved colleges and calculator preferences.
 */

const STORAGE_KEY = 'career_guidance_state_v1';

const DEFAULT_STATE = {
  savedColleges: [],
  annualFee: 130000,
  duration: 4
};

/** Read persisted state from localStorage, falling back to defaults. */
export function loadSavedState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATE };
    const parsed = JSON.parse(raw);
    return {
      savedColleges: Array.isArray(parsed.savedColleges) ? parsed.savedColleges : [],
      annualFee: Number.isFinite(Number(parsed.annualFee)) ? Number(parsed.annualFee) : DEFAULT_STATE.annualFee,
      duration: Number.isFinite(Number(parsed.duration)) ? Number(parsed.duration) : DEFAULT_STATE.duration
    };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

/** Persist partial or full user state safely to localStorage. */
export function saveState(nextState) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
  } catch {
    // Ignore storage errors in private browsing or restricted contexts.
  }
}
