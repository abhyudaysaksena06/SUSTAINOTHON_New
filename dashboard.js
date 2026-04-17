let appData = JSON.parse(localStorage.getItem('judgeAppDB_v2')) || {};

function showToast(msg) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2400);
}

function renderDashboard() {
  const tbody = document.getElementById('summary-tbody');
  if (!tbody) return;
  
  const teams = Object.keys(appData);
  if (teams.length === 0) {
    tbody.innerHTML = '<tr><td colspan="3" style="text-align:center; color:var(--ink-3);">No teams evaluated yet.</td></tr>';
    return;
  }
  
  tbody.innerHTML = '';
  teams.forEach(team => {
    const j1Score = appData[team]['Judge 1'] ? appData[team]['Judge 1'].total : '-';
    const j2Score = appData[team]['Judge 2'] ? appData[team]['Judge 2'].total : '-';
    
    let avg = '-';
    if (j1Score !== '-' && j2Score !== '-') {
      avg = ((parseFloat(j1Score) + parseFloat(j2Score)) / 2).toString();
    } else if (j1Score !== '-') {
      avg = j1Score;
    } else if (j2Score !== '-') {
      avg = j2Score;
    }
    
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${team}</strong></td>
      <td>${j1Score}</td>
      <td>${j2Score}</td>
      <td><strong>${avg}</strong></td>
    `;
    tbody.appendChild(tr);
  });
}

function clearAllData() {
  if (confirm('Are you sure you want to clear all saved data for all teams?')) {
    appData = {};
    localStorage.removeItem('judgeAppDB_v2');
    renderDashboard();
    showToast('All saved data cleared');
  }
}

// Initial render purely for dashboard
renderDashboard();
