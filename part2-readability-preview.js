// Local preview only: present the existing computed answers as scannable findings.
const answerName = name => escapeHtml(shortName(name));
const answerGroup = (label, value, detail) => `
  <section class="answer-group">
    <span class="answer-label">${label}</span>
    <strong class="answer-value">${value}</strong>
    ${detail ? `<span class="answer-detail">${detail}</span>` : ''}
  </section>`;
const setAnswer = (number, html) => {
  const node = document.querySelector(`#fixed-questions #q${number} .q-answer`);
  if (node) node.innerHTML = html;
};

const findings = source.fixed;
const topPrice = findings.q1[0];
setAnswer(1, answerGroup('Highest city median', money(topPrice.median), `${answerName(topPrice.name)} · ${count(topPrice.n)} qualifying sales`));

const largestGap = findings.q2[0];
setAnswer(2, answerGroup('Largest mean–median gap', `${dec(largestGap.gap)}%`, answerName(largestGap.name)) +
  `<p class="answer-note">Mean ${money(largestGap.mean)} · median ${money(largestGap.median)}. The high-price tail raises the mean.</p>`);

const movedRanks = findings.q3.filter(row => row.change);
setAnswer(3, answerGroup('Rankings that changed', `${movedRanks.length} cities`, '') +
  `<ul class="answer-list">${movedRanks.map(row => `<li><span>${answerName(row.name)}</span><b>#${row.allRank} → #${row.validRank}</b></li>`).join('')}</ul>`);

const largestRise = findings.q4[0];
const declines = findings.q4.filter(row => row.pct < 0);
setAnswer(4, answerGroup('Largest increase', pct(largestRise.pct), `${answerName(largestRise.name)} · ${money(largestRise.p2024)} → ${money(largestRise.p2025)}`) +
  `<p class="answer-note"><b>Declines:</b> ${declines.map(row => `${answerName(row.name)} (${pct(row.pct)})`).join('; ')}.</p>`);

const days = findings.q5;
const slowest = days.filter(row => row.median === days[0].median);
const fastest = days.filter(row => row.median === days.at(-1).median);
setAnswer(5,
  answerGroup('Longest median time', `${dec(days[0].median, 0)} days`, slowest.map(row => `${answerName(row.name)} · n=${count(row.n)}`).join('; ')) +
  answerGroup('Shortest median time · tie', `${dec(days.at(-1).median, 0)} days`, '') +
  `<ul class="answer-list">${fastest.map(row => `<li><span>${answerName(row.name)}</span><span>n=${count(row.n)}</span></li>`).join('')}</ul>`);

const tax = findings.q6;
setAnswer(6,
  answerGroup('Highest tax share', `${dec(tax[0].ratio, 2)}%`, `${answerName(tax[0].name)} · n=${count(tax[0].n)}`) +
  answerGroup('Lowest tax share', `${dec(tax.at(-1).ratio, 2)}%`, `${answerName(tax.at(-1).name)} · n=${count(tax.at(-1).n)}`));

// When a city is selected, other cities are outside the filter, not missing data.
const originalRenderTable = renderTable;
const tableStatus = document.createElement('p');
tableStatus.id = 'table-status';
tableStatus.className = 'table-status';
tableStatus.setAttribute('role', 'status');
tableStatus.setAttribute('aria-live', 'polite');
document.querySelector('.table-surface .surface-head').append(tableStatus);
renderTable = function (overview) {
  originalRenderTable(overview);
  const selected = document.getElementById('filter-city').value;
  const body = document.getElementById('results-body');
  const rows = [...body.querySelectorAll('tr')];
  let visible = 0;
  for (const row of rows) {
    const city = row.cells[0]?.textContent;
    const sales = Number((row.cells[1]?.textContent || '0').replaceAll(',', ''));
    if ((selected !== 'all' && city !== selected) || sales === 0) row.remove();
    else visible++;
  }
  if (!visible) {
    const row = body.insertRow();
    const cell = row.insertCell();
    cell.colSpan = 4;
    cell.className = 'table-empty';
    cell.textContent = 'No sales match the current filters. Widen the range or use Reset above.';
  }
  tableStatus.textContent = selected === 'all'
    ? `Showing ${visible} of ${rows.length} cities with matching sales.`
    : `City filter: ${selected}. Other cities are excluded from this table.`;
};
renderTable();
