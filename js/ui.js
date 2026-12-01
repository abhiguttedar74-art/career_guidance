import {
  MAX_COMPARE_BRANCHES,
  calculateTotalFee,
  escapeHtml,
  filterBranches,
  filterColleges,
  filterExams,
  resolveRoadmap
} from './logic.js';

/** Render engineering branch cards and update compare toolbar state. */
export function renderBranches(container, branches, { query, category, compareIds }) {
  const found = filterBranches(branches, { query, category });
  if (!found.length) {
    container.innerHTML = '<div class="empty">No matching branches found.</div>';
    return;
  }

  container.innerHTML = found
    .map((b) => {
      const isCompared = compareIds.includes(b.id);
      const compareDisabled = !isCompared && compareIds.length >= MAX_COMPARE_BRANCHES;
      return `
        <article class="card">
          <div class="card-top">
            <div class="icon" aria-hidden="true">${escapeHtml(b.icon)}</div>
            <span class="tag">${escapeHtml(b.code)}</span>
          </div>
          <h3>${escapeHtml(b.name)}</h3>
          <p>${escapeHtml(b.subjects)}</p>
          <div class="card-actions">
            <button class="btn sm" type="button" data-branch-detail="${escapeHtml(b.id)}">Explore →</button>
            <button
              class="btn sm outline ${isCompared ? 'active' : ''}"
              type="button"
              data-branch-compare="${escapeHtml(b.id)}"
              aria-pressed="${isCompared}"
              ${compareDisabled ? 'disabled title="You can compare up to 3 branches"' : ''}
            >${isCompared ? '✓ Comparing' : '+ Compare'}</button>
          </div>
        </article>
      `;
    })
    .join('');
}

/** Update the floating comparison bar above the branch grid. */
export function renderCompareBar(barEl, textEl, compareBtn, branches, compareIds) {
  if (!compareIds.length) {
    barEl.classList.add('hidden');
    return;
  }
  const names = compareIds
    .map((id) => branches.find((b) => b.id === id)?.code)
    .filter(Boolean)
    .join(', ');
  textEl.textContent = `Selected for comparison (${compareIds.length}/${MAX_COMPARE_BRANCHES}): ${names}`;
  compareBtn.disabled = compareIds.length < 2;
  barEl.classList.remove('hidden');
}

/** Render entrance and competitive exam cards. */
export function renderExams(container, exams, { query, level }) {
  const found = filterExams(exams, { query, level });
  if (!found.length) {
    container.innerHTML = '<div class="empty">No matching exams found.</div>';
    return;
  }

  container.innerHTML = found
    .map(
      (e) => `
        <article class="card">
          <div class="card-top">
            <span class="tag">${escapeHtml(e.scope)}</span>
            <span class="small">${escapeHtml(e.level)}</span>
          </div>
          <h3>${escapeHtml(e.name)}</h3>
          <p>${escapeHtml(e.description)}</p>
          <div class="card-actions">
            <a href="${escapeHtml(e.url)}" target="_blank" rel="noopener noreferrer">Official website ↗</a>
          </div>
        </article>
      `
    )
    .join('');
}

/** Render the college explorer list with saved-shortlist buttons. */
export function renderColleges(container, countEl, resultSummaryEl, colleges, filters) {
  const rows = filterColleges(colleges, filters);
  if (countEl) {
    countEl.textContent = `Saved (${filters.savedIds.length})`;
  }
  if (resultSummaryEl) {
    resultSummaryEl.textContent = `Showing ${rows.length} of ${colleges.length} institutions`;
  }

  if (!rows.length) {
    container.innerHTML = '<div class="empty">No colleges match your filters.</div>';
    return;
  }

  const savedSet = new Set(filters.savedIds);
  container.innerHTML = rows
    .map((c) => {
      const isSaved = savedSet.has(c.id);
      const preferredBadge = c.preferred ? ' <span class="tag green">★ Preferred</span>' : '';
      const tierBadge = c.tier ? ` · ${escapeHtml(c.tier)}` : '';
      return `
        <div class="rowcard">
          <div>
            <h3>${escapeHtml(c.name)} <span class="tag">${escapeHtml(c.type)}</span>${preferredBadge}</h3>
            <p>${escapeHtml(c.location)} · ${escapeHtml(c.admissionRoute)}${tierBadge}</p>
          </div>
          <div class="right">
            <button
              class="btn sm outline ${isSaved ? 'active' : ''}"
              type="button"
              data-save-college="${escapeHtml(c.id)}"
              aria-pressed="${isSaved}"
            >${isSaved ? '★ Saved' : '☆ Save'}</button>
            <a href="${escapeHtml(c.url)}" target="_blank" rel="noopener noreferrer">Official site ↗</a>
          </div>
        </div>
      `;
    })
    .join('');
}

/** Render fee structure comparison table rows. */
export function renderFeeTable(tbodyEl, routes) {
  tbodyEl.innerHTML = routes
    .map(
      (r) => `
        <tr>
          <td>${escapeHtml(r.route)}</td>
          <td>${escapeHtml(r.range)}</td>
          <td>${escapeHtml(r.verify)}</td>
        </tr>
      `
    )
    .join('');
}

/** Render calculated tuition total into the budget calculator output box. */
export function renderFeeTotal(outputEl, annualFee, durationYears) {
  const result = calculateTotalFee(annualFee, durationYears);
  outputEl.innerHTML = `Estimated tuition total: <b>₹${escapeHtml(result.formattedTotal)}</b> over ${escapeHtml(
    result.duration
  )} years <span class="small">(assuming no annual increase; excludes other costs)</span>`;
}

/** Render scholarship and financial-aid portal cards. */
export function renderScholarships(container, scholarships) {
  container.innerHTML = scholarships
    .map((s) => {
      const tagClass = s.tagStyle === 'green' ? 'tag green' : s.tagStyle === 'amber' ? 'tag amber' : 'tag';
      const actionHtml = s.url
        ? `<a href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(
            s.linkText || 'Open portal ↗'
          )}</a>`
        : `<p class="small">${escapeHtml(s.note || '')}</p>`;

      return `
        <div class="card">
          <div><span class="${tagClass}">${escapeHtml(s.tag)}</span></div>
          <h3>${escapeHtml(s.title)}</h3>
          <p>${escapeHtml(s.description)}</p>
          <div class="card-actions">${actionHtml}</div>
        </div>
      `;
    })
    .join('');
}

/** Render the 4-step roadmap and government exam pills. */
export function renderRoadmaps(roadEl, govtEl, roadmapsData, stage, goal) {
  const steps = resolveRoadmap(roadmapsData, stage, goal);
  roadEl.innerHTML = steps
    .map(
      ([num, title, desc]) => `
        <div class="step">
          <b>${escapeHtml(num)}</b>
          <h3>${escapeHtml(title)}</h3>
          <p>${escapeHtml(desc)}</p>
        </div>
      `
    )
    .join('');

  if (govtEl && !govtEl.dataset.populated) {
    govtEl.innerHTML = (roadmapsData.govtExams || [])
      .map((exam) => `<span class="pill">${escapeHtml(exam)}</span>`)
      .join('');
    govtEl.dataset.populated = 'true';
  }
}

/** Build modal HTML for a single branch detail view. */
export function buildBranchModalContent(branch) {
  return {
    eyebrow: `${branch.category} · ${branch.code}`,
    title: branch.name,
    bodyHtml: `
      <p><b>What you study</b><br>${escapeHtml(branch.subjects)}</p>
      <p><b>Career directions</b><br>${escapeHtml(branch.careers)}</p>
      <p><b>Useful skills to build</b><br>${escapeHtml(branch.skills)}</p>
      <div class="info">
        A branch does not lock you into one job. Build fundamentals, projects, internships and communication skills; check eligibility before applying to specialized roles.
      </div>
    `
  };
}

/** Build modal HTML for side-by-side branch comparison. */
export function buildCompareModalContent(selectedBranches) {
  const headers = selectedBranches
    .map((b) => `<th>${escapeHtml(b.icon)} ${escapeHtml(b.name)} <span class="tag">${escapeHtml(b.code)}</span></th>`)
    .join('');

  const buildRow = (label, field) =>
    `<tr><th>${escapeHtml(label)}</th>${selectedBranches.map((b) => `<td>${escapeHtml(b[field])}</td>`).join('')}</tr>`;

  return {
    eyebrow: 'Side-by-side comparison',
    title: `Comparing ${selectedBranches.length} Branches`,
    bodyHtml: `
      <div class="tablewrap">
        <table>
          <thead><tr><th>Aspect</th>${headers}</tr></thead>
          <tbody>
            ${buildRow('Category', 'category')}
            ${buildRow('What you study', 'subjects')}
            ${buildRow('Career directions', 'careers')}
            ${buildRow('Useful skills', 'skills')}
          </tbody>
        </table>
      </div>
    `
  };
}
