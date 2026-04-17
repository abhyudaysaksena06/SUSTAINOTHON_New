const MAXES = {
  a: 6,
  b: 6,
  c: 4,
  d: 4
};
const SECTIONS = {
  main: ['a', 'b', 'c', 'd']
};
const SEC_MAX = { main: 20 };
const scores = {};
for (const k in MAXES) scores[k] = 0;

function adj(id, delta) {
  const newVal = Math.max(0, Math.min(MAXES[id], scores[id] + delta));
  scores[id] = newVal;
  const el = document.getElementById('disp-' + id);
  if (el) {
    el.textContent = newVal;
    el.className = 'score-display ' + (newVal === 0 ? 'zero' : newVal === MAXES[id] ? 'full' : 'partial');
  }
  updateTotals();
}

function updateTotals() {
  let grand = 0;
  for (const sec in SECTIONS) {
    const keys = SECTIONS[sec];
    const total = keys.reduce((s, k) => s + scores[k], 0);
    const max = SEC_MAX[sec];
    const pct = (total / max * 100).toFixed(0);
    
    const scEl = document.getElementById('score-' + sec);
    if(scEl) scEl.textContent = total;
    
    const barEl = document.getElementById('bar-' + sec);
    if(barEl) barEl.style.width = pct + '%';
    
    const stEl = document.getElementById('sec-total-' + sec);
    if(stEl) stEl.textContent = total;
    
    const progEl = document.getElementById('prog-' + sec);
    if(progEl) progEl.style.width = pct + '%';
    
    const bdEl = document.getElementById('bd-' + sec);
    if(bdEl) bdEl.textContent = total;
    
    const bdbEl = document.getElementById('bdb-' + sec);
    if(bdbEl) bdbEl.style.width = pct + '%';
    
    grand += total;
  }
  
  const gcTotal = document.getElementById('gc-total');
  if(gcTotal) gcTotal.textContent = grand;
  
  const htEl = document.getElementById('header-total');
  if(htEl) htEl.textContent = grand;
  
  // Grade logic for 20 pt scale
  const grade = grand >= 18 ? 'Distinction' : grand >= 14 ? 'Merit' : grand >= 10 ? 'Pass' : grand >= 7 ? 'Partial' : 'Needs Review';
  const gradeEl = document.getElementById('gc-grade');
  if(gradeEl) {
    gradeEl.textContent = grade;
    gradeEl.style.background = grand >= 14 ? 'rgba(26,107,60,0.15)' : grand >= 10 ? 'rgba(200,146,42,0.15)' : 'rgba(192,57,43,0.15)';
    gradeEl.style.color = grand >= 14 ? '#1A6B3C' : grand >= 10 ? '#C8922A' : '#C0392B';
    gradeEl.style.borderColor = grand >= 14 ? 'rgba(26,107,60,0.3)' : grand >= 10 ? 'rgba(200,146,42,0.3)' : 'rgba(192,57,43,0.3)';
  }
}

function resetAll() {
  if (!confirm('Reset all scores to zero?')) return;
  for (const k in scores) {
    scores[k] = 0;
    const el = document.getElementById('disp-' + k);
    if (el) { el.textContent = 0; el.className = 'score-display zero'; }
  }
  document.querySelectorAll('textarea').forEach(ta => ta.value = '');
  updateTotals();
  showToast('All scores reset');
}

function copyToClipboard() {
  const team = document.getElementById('team-name').value || '(unnamed)';
  const judge = document.getElementById('judge-name').value || '(unnamed)';
  const date = new Date().toLocaleDateString() || '—';
  const grand = document.getElementById('gc-total').textContent;
  const grade = document.getElementById('gc-grade').textContent;
  
  let lines = [
    `Frostline Logistics — Judge Marking Summary`,
    `Team: ${team} | Judge: ${judge} | Date: ${date}`,
    ``,
    `A — Problem Reading:             ${scores.a} / 6`,
    `B — Recommendation Quality:      ${scores.b} / 6`,
    `C — Prioritisation:              ${scores.c} / 4`,
    `D — Coherence & Self-Awareness:  ${scores.d} / 4`,
    ``,
    `TOTAL:  ${grand} / 20  (${grade})`,
  ];
  navigator.clipboard.writeText(lines.join('\n')).then(() => showToast('Summary copied to clipboard'));
}

function showToast(msg) {
  const t = document.getElementById('toast');
  if(!t) return;
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2400);
}

document.getElementById('team-name')?.addEventListener('input', function() {
  const val = this.value.trim();
  const echo = document.getElementById('gc-team-echo');
  if(echo) echo.textContent = val || '— Team not entered —';
});

let previousJudge = 'Judge 1';
document.getElementById('judge-name')?.addEventListener('change', function(e) {
  if (!confirm('Are you certain you want to switch judges? Any currently unsaved marks will be lost.')) {
    e.target.value = previousJudge;
    return;
  }
  previousJudge = e.target.value;
  loadTeamData();
});
document.getElementById('team-name')?.addEventListener('change', loadTeamData);

let appData = JSON.parse(localStorage.getItem('judgeAppDB_v2')) || {};

function saveTeamData() {
  const teamEl = document.getElementById('team-name');
  if(!teamEl) return;
  
  const team = teamEl.value.trim();
  const judge = document.getElementById('judge-name').value;
  
  if (!team) {
    showToast('Please enter a team name before saving.');
    return;
  }
  
  if (!appData[team]) {
    appData[team] = {};
  }
  

  const gcTotal = document.getElementById('gc-total');
  appData[team][judge] = {
    total: gcTotal ? gcTotal.textContent : "0"
  };
  
  localStorage.setItem('judgeAppDB_v2', JSON.stringify(appData));
  showToast('Marks saved for ' + team + ' (' + judge + ')');
  
  // Clear visually after save
  for (const k in scores) {
    scores[k] = 0;
    const el = document.getElementById('disp-' + k);
    if (el) { el.textContent = 0; el.className = 'score-display zero'; }
  }
  document.querySelectorAll('textarea').forEach(ta => ta.value = '');
  teamEl.value = '';
  const echo = document.getElementById('gc-team-echo');
  if(echo) echo.textContent = '— Team not entered —';
  updateTotals();
}

function loadTeamData() {
  const teamEl = document.getElementById('team-name');
  if(!teamEl) return;
  
  const team = teamEl.value.trim();
  
  // Always reset fields to 0 rather than keeping old traces, since we are only saving totals for the dashboard
  for (const k in scores) {
    scores[k] = 0;
    const el = document.getElementById('disp-' + k);
    if (el) { el.textContent = 0; el.className = 'score-display zero'; }
  }
  document.querySelectorAll('textarea').forEach(ta => ta.value = '');
  
  if (team && appData[team] && appData[team][document.getElementById('judge-name').value]) {
     showToast('Switched to team: ' + team + ' (Dashboard already records their previous total: ' + appData[team][document.getElementById('judge-name').value].total + ')');
  }
  
  updateTotals();
}

updateTotals();