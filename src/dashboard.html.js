/**
 * Dashboard HTML for Daily Support View.
 */
export const DASHBOARD_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Daily Support View</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
  <style>
    :root {
      --bg: #0d0f12;
      --surface: #161a1f;
      --surface-hover: #1c2128;
      --border: #2d333b;
      --text: #e6edf3;
      --text-muted: #8b949e;
      --accent: #58a6ff;
      --accent-dim: #388bfd66;
      --positive: #3fb950;
      --negative: #f85149;
      --neutral: #8b949e;
      --warning: #d29922;
      --radius: 8px;
      --font: 'DM Sans', system-ui, sans-serif;
      --font-mono: 'JetBrains Mono', monospace;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: var(--font);
      background: var(--bg);
      color: var(--text);
      min-height: 100vh;
      line-height: 1.5;
    }
    .container { max-width: 1200px; margin: 0 auto; padding: 1.5rem; }
    header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 1rem;
      margin-bottom: 1.5rem;
      padding-bottom: 1rem;
      border-bottom: 1px solid var(--border);
    }
    h1 {
      font-size: 1.5rem;
      font-weight: 700;
      letter-spacing: -0.02em;
    }
    .subtitle { color: var(--text-muted); font-size: 0.9rem; margin-top: 0.25rem; }
    .summary-cards {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
      gap: 0.75rem;
      margin-bottom: 1.5rem;
    }
    .card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 1rem;
    }
    .card .value { font-size: 1.5rem; font-weight: 700; font-family: var(--font-mono); }
    .card .label { font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.05em; margin-top: 0.25rem; }
    .filters {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      align-items: center;
      margin-bottom: 1rem;
    }
    .filters label { font-size: 0.85rem; color: var(--text-muted); margin-right: 0.25rem; }
    select {
      background: var(--surface);
      border: 1px solid var(--border);
      color: var(--text);
      padding: 0.4rem 0.75rem;
      border-radius: var(--radius);
      font-family: var(--font);
      font-size: 0.9rem;
      cursor: pointer;
    }
    select:focus { outline: none; border-color: var(--accent); }
    .pill {
      display: inline-block;
      padding: 0.2rem 0.5rem;
      border-radius: 999px;
      font-size: 0.75rem;
      font-weight: 500;
    }
    .pill.positive { background: #3fb95022; color: var(--positive); }
    .pill.negative { background: #f8514922; color: var(--negative); }
    .pill.neutral { background: #8b949e22; color: var(--neutral); }
    .pill.high { background: #f8514922; color: var(--negative); }
    .pill.normal { background: var(--surface-hover); color: var(--text-muted); }
    .pill.value-high { background: #58a6ff22; color: var(--accent); }
    .pill.value-medium { background: #d2992222; color: var(--warning); }
    .pill.value-low { background: var(--surface-hover); color: var(--text-muted); }
    .feedback-list { display: flex; flex-direction: column; gap: 0.75rem; }
    .feedback-item {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 1rem 1.25rem;
      transition: border-color 0.15s, background 0.15s;
    }
    .feedback-item:hover { border-color: var(--accent-dim); background: var(--surface-hover); }
    .feedback-meta {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.5rem;
      margin-bottom: 0.5rem;
      font-size: 0.8rem;
      color: var(--text-muted);
    }
    .feedback-meta .source { font-weight: 600; color: var(--accent); }
    .feedback-meta .date { font-family: var(--font-mono); }
    .feedback-text { font-size: 0.95rem; margin-bottom: 0.5rem; }
    .feedback-tags { display: flex; flex-wrap: wrap; gap: 0.35rem; }
    .feedback-tags .pill { margin-right: 0; }
    .empty { text-align: center; padding: 3rem; color: var(--text-muted); }
    .loading { text-align: center; padding: 2rem; color: var(--text-muted); }
    .error { color: var(--negative); padding: 1rem; background: #f8514922; border-radius: var(--radius); margin-bottom: 1rem; }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <div>
        <h1>Daily Support View</h1>
        <p class="subtitle">Aggregated feedback from Support, Discord, GitHub, X, and community forums</p>
      </div>
    </header>
    <div id="summary" class="summary-cards"></div>
    <div class="filters">
      <label>Source</label>
      <select id="filterSource"><option value="">All sources</option></select>
      <label>Sentiment</label>
      <select id="filterSentiment">
        <option value="">All</option>
        <option value="Positive">Positive</option>
        <option value="Neutral">Neutral</option>
        <option value="Negative">Negative</option>
      </select>
      <label>Urgency</label>
      <select id="filterUrgency">
        <option value="">All</option>
        <option value="High">High</option>
        <option value="Normal">Normal</option>
      </select>
      <label>Theme</label>
      <select id="filterTheme"><option value="">All themes</option></select>
    </div>
    <div id="error" class="error" style="display:none"></div>
    <div id="list" class="feedback-list">
      <div class="loading">Loading feedback…</div>
    </div>
  </div>
  <script>
    let allFeedback = [];
    let summary = null;
    function renderSummary() {
      if (!summary) return;
      const el = document.getElementById('summary');
      const total = allFeedback.length;
      const highUrgency = summary.byUrgency?.High ?? 0;
      const negative = summary.bySentiment?.Negative ?? 0;
      const themes = Object.keys(summary.themeCounts || {}).length;
      el.innerHTML = \`
        <div class="card"><div class="value">\${total}</div><div class="label">Total items</div></div>
        <div class="card"><div class="value">\${highUrgency}</div><div class="label">High urgency</div></div>
        <div class="card"><div class="value">\${negative}</div><div class="label">Negative sentiment</div></div>
        <div class="card"><div class="value">\${themes}</div><div class="label">Themes</div></div>
      \`;
    }
    function populateFilters() {
      const sources = [...new Set(allFeedback.map(f => f.sourceLabel))].sort();
      const themes = [...new Set(allFeedback.flatMap(f => f.themes))].sort();
      const sourceSelect = document.getElementById('filterSource');
      const themeSelect = document.getElementById('filterTheme');
      sources.forEach(s => { const o = document.createElement('option'); o.value = s; o.textContent = s; sourceSelect.appendChild(o); });
      themes.forEach(t => { const o = document.createElement('option'); o.value = t; o.textContent = t; themeSelect.appendChild(o); });
    }
    function applyFilters() {
      const source = document.getElementById('filterSource').value;
      const sentiment = document.getElementById('filterSentiment').value;
      const urgency = document.getElementById('filterUrgency').value;
      const theme = document.getElementById('filterTheme').value;
      return allFeedback.filter(f => {
        if (source && f.sourceLabel !== source) return false;
        if (sentiment && f.sentiment.label !== sentiment) return false;
        if (urgency && f.urgency.label !== urgency) return false;
        if (theme && !f.themes.includes(theme)) return false;
        return true;
      });
    }
    function formatDate(iso) {
      const d = new Date(iso);
      const now = new Date();
      const diff = now - d;
      if (diff < 86400000) return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      if (diff < 604800000) return d.toLocaleDateString([], { weekday: 'short' });
      return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }
    function renderList() {
      const list = applyFilters();
      const el = document.getElementById('list');
      if (list.length === 0) {
        el.innerHTML = '<div class="empty">No feedback matches the current filters.</div>';
        return;
      }
      el.innerHTML = list.map(f => \`
        <article class="feedback-item" data-id="\${f.id}">
          <div class="feedback-meta">
            <span class="source">\${f.sourceLabel}</span>
            <span class="date">\${formatDate(f.createdAt)}</span>
            <span>·</span>
            <span>\${f.author || 'Anonymous'}</span>
          </div>
          <div class="feedback-text">\${escapeHtml(f.text)}</div>
          <div class="feedback-tags">
            <span class="pill \${f.sentiment.label.toLowerCase()}">\${f.sentiment.label}</span>
            <span class="pill \${f.urgency.label.toLowerCase()}">\${f.urgency.label} urgency</span>
            <span class="pill value-\${f.value.label.toLowerCase()}">\${f.value.label} value</span>
            \${f.themes.map(t => '<span class="pill">' + escapeHtml(t) + '</span>').join('')}
          </div>
        </article>
      \`).join('');
    }
    function escapeHtml(s) {
      const div = document.createElement('div');
      div.textContent = s;
      return div.innerHTML;
    }
    document.getElementById('filterSource').addEventListener('change', renderList);
    document.getElementById('filterSentiment').addEventListener('change', renderList);
    document.getElementById('filterUrgency').addEventListener('change', renderList);
    document.getElementById('filterTheme').addEventListener('change', renderList);
    async function load() {
      try {
        const base = new URL('/', location.href).origin;
        const res = await fetch(base + '/api/feedback');
        if (!res.ok) throw new Error(res.statusText);
        const data = await res.json();
        allFeedback = data.feedback || [];
        summary = data.summary || null;
        document.getElementById('error').style.display = 'none';
        renderSummary();
        populateFilters();
        renderList();
      } catch (e) {
        document.getElementById('error').textContent = 'Failed to load feedback: ' + e.message;
        document.getElementById('error').style.display = 'block';
        document.getElementById('list').innerHTML = '<div class="empty">Could not load data.</div>';
      }
    }
    load();
  </script>
</body>
</html>`;
