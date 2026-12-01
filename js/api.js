/**
 * Data loader for JSON datasets under ./data/.
 */

async function fetchJson(path) {
  const response = await fetch(path);
  if (!response.ok) {
    throw new Error(`Failed to load ${path} (HTTP ${response.status})`);
  }
  return response.json();
}

/** Fetch all application datasets in parallel. */
export async function loadAllData() {
  const [branches, exams, colleges, feesData, roadmaps] = await Promise.all([
    fetchJson('./data/branches.json'),
    fetchJson('./data/exams.json'),
    fetchJson('./data/colleges.json'),
    fetchJson('./data/fees.json'),
    fetchJson('./data/roadmaps.json')
  ]);

  return {
    branches,
    exams,
    colleges,
    feeRoutes: feesData.routes || [],
    scholarships: feesData.scholarships || [],
    roadmaps
  };
}
