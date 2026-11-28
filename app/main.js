/* Ledgerly app: hash-routed pages, SVG charts drawn from data.js, and
   controls that work — an editable budget, an add-transaction form, a
   filterable ledger, savings buttons and a monthly report. No network
   requests: all figures are local, and edits live in this page only. */

(function () {
  'use strict';
  var D = window.LEDGERLY;
  var app = document.getElementById('app');

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function money(n) { return '$' + n.toLocaleString('en-US'); }
  function totalSpent() {
    return D.categories.reduce(function (s, c) { return s + c.spent; }, 0);
  }
  function totalPlanned() {
    return D.categories.reduce(function (s, c) { return s + c.planned; }, 0);
  }

  /* ---- SVG charts ---- */

  function barChart(items, opts) {
    var w = 640, h = Math.max(180, items.length * 34 + 40);
    var padL = 170, padR = 70, rowH = 34;
    var max = Math.max.apply(null, items.map(function (d) { return d.v; }));
    var rows = items.map(function (d, i) {
      var y = 14 + i * rowH;
      var bw = (d.v / max) * (w - padL - padR);
      return '<text class="tick" x="' + (padL - 8) + '" y="' + (y + 15) + '" text-anchor="end">' +
        esc(d.label) + '</text>' +
        '<rect class="bar' + (i % 2 ? ' alt' : '') + '" x="' + padL + '" y="' + y +
        '" width="' + bw.toFixed(1) + '" height="20" rx="3"><title>' + esc(d.label) +
        ': ' + opts.format(d.v) + '</title></rect>' +
        '<text class="vlabel" x="' + (padL + bw + 8) + '" y="' + (y + 15) + '">' +
        opts.format(d.v) + '</text>';
    }).join('');
    return '<svg class="chart" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' +
      esc(opts.label) + '">' + rows + '</svg>';
  }

  function lineChart(seriesA, seriesB, opts) {
    var w = 640, h = 260, padL = 52, padB = 28, padT = 14, padR = 12;
    var all = seriesA.concat(seriesB).map(function (p) { return p.v; });
    var minY = Math.min.apply(null, all), maxY = Math.max.apply(null, all);
    var span = (maxY - minY) || 1;
    minY = Math.max(0, minY - span * 0.15); maxY += span * 0.12;
    var n = seriesA.length;
    function X(i) { return padL + (i * (w - padL - padR)) / Math.max(n - 1, 1); }
    function Y(v) { return padT + (1 - (v - minY) / (maxY - minY)) * (h - padT - padB); }
    function path(series, cls) {
      var pts = series.map(function (p, i) { return X(i).toFixed(1) + ',' + Y(p.v).toFixed(1); }).join(' ');
      var dots = series.map(function (p, i) {
        return '<circle class="dot" cx="' + X(i) + '" cy="' + Y(p.v) + '" r="3.5"><title>' +
          p.m + ': ' + opts.format(p.v) + '</title></circle>';
      }).join('');
      return '<polyline class="' + cls + '" points="' + pts + '"/>' + dots;
    }
    var grid = '';
    for (var g = 0; g <= 4; g++) {
      var gy = padT + (g * (h - padT - padB)) / 4;
      var gv = maxY - (g * (maxY - minY)) / 4;
      grid += '<line class="grid" x1="' + padL + '" y1="' + gy + '" x2="' + (w - padR) + '" y2="' + gy + '"/>' +
        '<text class="tick" x="' + (padL - 6) + '" y="' + (gy + 4) + '" text-anchor="end">' +
        opts.format(gv) + '</text>';
    }
    var labels = seriesA.map(function (p, i) {
      return '<text class="tick" x="' + X(i) + '" y="' + (h - 8) + '" text-anchor="middle">' + p.m + '</text>';
    }).join('');
    return '<svg class="chart" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' +
      esc(opts.label) + '">' + grid + path(seriesA, 'line') + path(seriesB, 'line2') + labels + '</svg>';
  }

  /* ---- Shared pieces ---- */

  function kpis(list) {
    return '<div class="kpis">' + list.map(function (k) {
      return '<div class="kpi' + (k.good ? ' good' : '') + '"><div class="label">' + esc(k.label) + '</div>' +
        '<div class="value">' + esc(k.value) + '</div><p class="note">' + esc(k.note) + '</p></div>';
    }).join('') + '</div>';
  }
  function sourceLine(text) { return '<p class="source">' + esc(text) + '</p>'; }
  function setNav(route) {
    var links = document.querySelectorAll('[data-nav]');
    for (var i = 0; i < links.length; i++) {
      links[i].classList.toggle('active', links[i].getAttribute('data-nav') === route);
    }
  }
  function monthSummary() {
    var spent = totalSpent();
    return {
      income: D.income, spent: spent,
      saved: D.savingsPlanned, left: D.income - spent - D.savingsPlanned,
    };
  }

  /* ---- Pages ---- */

  function overview() {
    var s = monthSummary();
    var cats = D.categories.slice().sort(function (a, b) { return b.spent - a.spent; });
    return '<h1>November, at a glance</h1>' +
      '<p class="lede">The Alvarez household brings home ' + money(D.income) + ' a month. ' +
      'So far in November they have spent ' + money(s.spent) + ', set aside ' +
      money(s.saved) + ' for savings, and have ' + money(s.left) + ' left unassigned.</p>' +
      kpis([
        { label: 'Income', value: money(D.income), note: 'Take-home pay + market stall' },
        { label: 'Spent so far', value: money(s.spent), note: 'Of ' + money(totalPlanned()) + ' planned' },
        { label: 'To savings', value: money(s.saved), note: '20.9% savings rate', good: true },
        { label: 'Left over', value: money(s.left), note: 'Unassigned, for now' },
      ]) +
      '<div class="cols"><div class="card"><h3>Where the money went</h3>' +
      barChart(cats.map(function (c) { return { label: c.name, v: c.spent }; }),
        { label: 'Spent by category in November', format: money }) +
      '<p class="small">Spent so far in November, by category. Housing is the biggest slice, as usual. See the <a href="#/budget">Budget</a> page to change a plan.</p></div>' +
      '<div class="card"><h3>Income this month</h3><table><thead><tr><th>Source</th><th class="num">Amount</th></tr></thead><tbody>' +
      D.incomeSources.map(function (i) {
        return '<tr><td>' + esc(i.source) + '</td><td class="num">' + money(i.amount) + '</td></tr>';
      }).join('') +
      '<tr><td><strong>Total</strong></td><td class="num"><strong>' + money(D.income) + '</strong></td></tr>' +
      '</tbody></table><h3>Savings goals</h3>' +
      D.goals.map(function (g) {
        var pc = Math.round(g.saved / g.target * 100);
        return '<div class="goal"><div class="goal-head"><b>' + esc(g.name) + '</b><span>' +
          money(g.saved) + ' of ' + money(g.target) + ' · ' + pc + '%</span></div>' +
          '<div class="progress"><i style="width:' + pc + '%"></i></div></div>';
      }).join('') +
      '<p><a href="#/goals">Open the savings goals →</a></p></div></div>' +
      '<div class="callout"><p><strong>Two categories are over plan:</strong> dining out is ' +
      money(412 - 380) + ' over and health is ' + money(341 - 290) + ' over, but groceries, ' +
      'transport and entertainment are under — the month is still ' + money(s.left) +
      ' to the good.</p></div>' +
      sourceLine('All figures are the Alvarez household’s November 2026 budget. Edits you make on this site stay in your browser and change nothing else.');
  }

  function budget() {
    var rows = D.categories.map(function (c, i) {
      var diff = c.spent - c.planned;
      var cls = diff > 0 ? 'over' : 'under';
      var tag = diff > 0 ? '+' + money(diff) + ' over' : money(-diff) + ' under';
      var pc = Math.min(100, Math.round(c.spent / c.planned * 100));
      return '<tr><td>' + esc(c.name) + '</td>' +
        '<td class="num"><input type="number" min="0" step="10" value="' + c.planned +
        '" data-plan="' + i + '" aria-label="Planned amount for ' + esc(c.name) + '" style="width:96px;text-align:right"></td>' +
        '<td class="num">' + money(c.spent) + '</td>' +
        '<td class="num ' + cls + '">' + tag + '</td>' +
        '<td><div class="progress"><i style="width:' + pc + '%"></i></div></td></tr>';
    }).join('');
    return '<h1>The November budget</h1>' +
      '<p class="lede">Every dollar has a job before the month begins. Change any ' +
      'planned amount below and the totals update at once — the plan is yours to tune.</p>' +
      '<div class="card"><table><thead><tr><th>Category</th><th class="num">Planned</th>' +
      '<th class="num">Spent</th><th class="num">Difference</th><th>Used</th></tr></thead>' +
      '<tbody id="budget-tbody">' + rows + '</tbody>' +
      '<tfoot><tr><td><strong>Total</strong></td><td class="num" id="plan-total"><strong>' +
      money(totalPlanned()) + '</strong></td><td class="num" id="spent-total"><strong>' +
      money(totalSpent()) + '</strong></td><td class="num" id="diff-total"></td><td></td></tr></tfoot></table>' +
      '<p class="small">Planned amounts are editable — type a new number and press Enter or click away. ' +
      'Savings of ' + money(D.savingsPlanned) + ' a month sit outside this table.</p></div>' +
      '<p id="budget-note" class="small"></p>' +
      sourceLine('Planned amounts are the Alvarez household’s November 2026 plan; spent figures are their spending so far this month.');
  }

  function refreshBudgetTotals() {
    var pt = document.getElementById('plan-total');
    if (pt) pt.innerHTML = '<strong>' + money(totalPlanned()) + '</strong>';
    var st = document.getElementById('spent-total');
    if (st) st.innerHTML = '<strong>' + money(totalSpent()) + '</strong>';
    var dt = document.getElementById('diff-total');
    if (dt) {
      var d = totalSpent() - totalPlanned();
      dt.textContent = d > 0 ? '+' + money(d) : money(-d) + ' under';
      dt.className = 'num ' + (d > 0 ? 'over' : 'under');
    }
    var note = document.getElementById('budget-note');
    if (note) {
      var left = D.income - totalSpent() - D.savingsPlanned;
      note.textContent = 'With this plan, ' + money(left) + ' of the month’s income is left after spending and savings.';
    }
  }

  function bindBudget() {
    refreshBudgetTotals();
    var inputs = document.querySelectorAll('[data-plan]');
    for (var i = 0; i < inputs.length; i++) {
      inputs[i].addEventListener('change', function (ev) {
        var idx = parseInt(ev.target.getAttribute('data-plan'), 10);
        var v = parseInt(ev.target.value, 10);
        if (!isNaN(v) && v >= 0) { D.categories[idx].planned = v; }
        ev.target.value = D.categories[idx].planned;
        refreshBudgetTotals();
        // Re-render the difference cells without losing the input focus.
        var rows = document.querySelectorAll('#budget-tbody tr');
        for (var r = 0; r < rows.length; r++) {
          var c = D.categories[r];
          var diff = c.spent - c.planned;
          var cell = rows[r].children[3];
          cell.textContent = diff > 0 ? '+' + money(diff) + ' over' : money(-diff) + ' under';
          cell.className = 'num ' + (diff > 0 ? 'over' : 'under');
          var bar = rows[r].querySelector('.progress i');
          if (bar) bar.style.width = Math.min(100, Math.round(c.spent / c.planned * 100)) + '%';
        }
      });
    }
  }

  var txFilter = 'all';
  var txQuery = '';

  function renderTxTable() {
    var rows = D.transactions.filter(function (t) {
      var okCat = txFilter === 'all' || t.cat === txFilter;
      var okQ = !txQuery || t.desc.toLowerCase().indexOf(txQuery.toLowerCase()) !== -1;
      return okCat && okQ;
    });
    var body = rows.map(function (t) {
      return '<tr><td>' + esc(t.date) + '</td><td>' + esc(t.desc) + '</td><td>' +
        esc(t.cat) + '</td><td class="num">' + money(t.amount) + '</td></tr>';
    }).join('');
    var tb = document.getElementById('tx-tbody');
    if (tb) tb.innerHTML = body || '<tr><td colspan="4">No transaction matches that filter.</td></tr>';
    var c = document.getElementById('tx-count');
    if (c) c.textContent = rows.length + ' of ' + D.transactions.length + ' transactions';
    var tot = document.getElementById('tx-total');
    if (tot) {
      var sum = rows.reduce(function (s, t) { return s + t.amount; }, 0);
      tot.textContent = 'Shown: ' + money(sum);
    }
  }

  function transactions() {
    var cats = ['all'].concat(D.categories.map(function (c) { return c.name; }));
    var opts = cats.map(function (c) {
      return '<option value="' + esc(c) + '"' + (txFilter === c ? ' selected' : '') + '>' +
        (c === 'all' ? 'All categories' : esc(c)) + '</option>';
    }).join('');
    return '<h1>Transactions</h1>' +
      '<p class="lede">Every dollar the Alvarez household spent in November, ' +
      'newest first. Add one below and the list, the totals and the budget update.</p>' +
      '<div class="card"><h3>Add a transaction</h3>' +
      '<form class="inline" id="tx-form">' +
      '<label>Date <input type="text" id="tx-date" value="Nov 27" required></label>' +
      '<label>What was it? <input type="text" id="tx-desc" placeholder="e.g. GreenMart weekly shop" required style="width:220px"></label>' +
      '<label>Category <select id="tx-cat">' +
      D.categories.map(function (c) { return '<option>' + esc(c.name) + '</option>'; }).join('') +
      '</select></label>' +
      '<label>Amount ($) <input type="number" id="tx-amount" min="1" step="1" placeholder="50" required style="width:100px"></label>' +
      '<button type="submit">Add it</button></form>' +
      '<p class="small" id="tx-added"></p></div>' +
      '<div class="controls"><label>Category <select id="tx-filter">' + opts + '</select></label>' +
      '<label>Search <input type="search" id="tx-search" placeholder="e.g. GreenMart" value="' + esc(txQuery) + '"></label>' +
      '<span class="small" id="tx-count"></span><span class="small" id="tx-total"></span></div>' +
      '<div class="card"><table><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th></tr></thead>' +
      '<tbody id="tx-tbody"></tbody></table></div>' +
      sourceLine('Transactions are the Alvarez household’s November 2026 ledger. Anything you add here lives only in this browser tab.');
  }

  function bindTransactions() {
    renderTxTable();
    var f = document.getElementById('tx-filter');
    if (f) f.addEventListener('change', function () { txFilter = f.value; renderTxTable(); });
    var s = document.getElementById('tx-search');
    if (s) s.addEventListener('input', function () { txQuery = s.value; renderTxTable(); });
    var form = document.getElementById('tx-form');
    if (form) form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var desc = document.getElementById('tx-desc').value.trim();
      var cat = document.getElementById('tx-cat').value;
      var amount = parseInt(document.getElementById('tx-amount').value, 10);
      var date = document.getElementById('tx-date').value.trim() || 'Nov 27';
      if (!desc || isNaN(amount) || amount <= 0) return;
      D.transactions.unshift({ date: date, desc: desc, cat: cat, amount: amount });
      var c = D.categories.filter(function (x) { return x.name === cat; })[0];
      if (c) c.spent += amount;
      var note = document.getElementById('tx-added');
      if (note) note.textContent = 'Added: ' + desc + ' — ' + money(amount) + ' to ' + cat + '.';
      document.getElementById('tx-desc').value = '';
      document.getElementById('tx-amount').value = '';
      renderTxTable();
    });
  }

  function goals() {
    return '<h1>Savings goals</h1>' +
      '<p class="lede">Three things the Alvarez household is saving for. Every ' +
      'month ' + money(D.savingsPlanned) + ' moves into savings automatically; ' +
      'tap a button to put an extra $100 into a goal and watch it move.</p>' +
      D.goals.map(function (g, i) {
        var pc = Math.round(g.saved / g.target * 100);
        return '<div class="card"><div class="goal"><div class="goal-head"><b>' + esc(g.name) +
          '</b><span>' + money(g.saved) + ' of ' + money(g.target) + ' · ' + pc + '%</span></div>' +
          '<div class="progress' + (pc >= 75 ? ' amber' : '') + '"><i style="width:' + pc + '%"></i></div>' +
          '<p class="small">' + esc(g.note) + ' ' + money(g.target - g.saved) + ' to go.</p>' +
          '<button class="small" data-goal="' + i + '">Add $100</button> ' +
          '<span class="small" id="goal-msg-' + i + '"></span></div></div>';
      }).join('') +
      '<div class="callout"><p><strong>At the current pace</strong> the emergency fund ' +
      'reaches its goal in about 3 months, the holiday in 2, and the car in about 6 — ' +
      'if nothing breaks first. That is the point of the emergency fund.</p></div>' +
      sourceLine('Goals and balances are the Alvarez household’s November 2026 plan. Buttons change the figures in this browser tab only.');
  }

  function bindGoals() {
    var btns = document.querySelectorAll('[data-goal]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].addEventListener('click', function (ev) {
        var idx = parseInt(ev.currentTarget.getAttribute('data-goal'), 10);
        var g = D.goals[idx];
        if (g.saved >= g.target) return;
        g.saved = Math.min(g.target, g.saved + 100);
        var msg = document.getElementById('goal-msg-' + idx);
        if (msg) msg.textContent = g.saved >= g.target
          ? 'Goal reached — nicely done.'
          : 'Added $100. ' + money(g.target - g.saved) + ' to go.';
        route();
        var m2 = document.getElementById('goal-msg-' + idx);
        if (m2) m2.textContent = msg ? msg.textContent : '';
      });
    }
  }

  var reportFrom = 0; // index into D.months

  function renderReportChart() {
    var el = document.getElementById('report-chart');
    if (!el) return;
    var months = D.months.slice(reportFrom);
    el.innerHTML = lineChart(
      months.map(function (m) { return { m: m.m, v: m.income }; }),
      months.map(function (m) { return { m: m.m, v: m.spent }; }),
      { label: 'Monthly income and spending in dollars', format: money });
    var out = document.getElementById('report-range-out');
    if (out) out.textContent = D.months[reportFrom].m + '–Nov';
    var saved = months.reduce(function (s, m) { return s + (m.income - m.spent); }, 0);
    var sEl = document.getElementById('report-saved');
    if (sEl) sEl.textContent = 'Saved in this stretch: ' + money(saved) +
      ' (' + Math.round(saved / months.reduce(function (s, m) { return s + m.income; }, 0) * 100) + '% of income).';
  }

  function reports() {
    return '<h1>Reports</h1>' +
      '<p class="lede">Eleven months of income against spending. The green line is ' +
      'money in, the amber line money out; the gap between them is what the ' +
      'household kept.</p>' +
      '<div class="card"><h3>Income vs spending, 2026</h3>' +
      '<div class="controls"><label>From month <input type="range" id="report-range" min="0" max="8" step="1" value="' +
      reportFrom + '"></label><span class="range-out" id="report-range-out"></span>' +
      '<span class="small">Drag to start the chart later in the year.</span></div>' +
      '<div id="report-chart"></div>' +
      '<p class="legend"><span><span class="sw" style="background:#1e6b3a"></span>Income</span>' +
      '<span><span class="sw" style="background:#c07f1a"></span>Spending</span></p>' +
      '<p class="small" id="report-saved"></p></div>' +
      '<div class="card"><h3>Month by month</h3><table><thead><tr><th>Month</th>' +
      '<th class="num">Income</th><th class="num">Spent</th><th class="num">Kept</th></tr></thead><tbody>' +
      D.months.map(function (m) {
        return '<tr><td>' + m.m + '</td><td class="num">' + money(m.income) + '</td><td class="num">' +
          money(m.spent) + '</td><td class="num">' + money(m.income - m.spent) + '</td></tr>';
      }).join('') + '</tbody></table>' +
      '<p class="small">June was the tightest month (a holiday and a car repair); September the kindest. ' +
      'Every month ended in the black.</p></div>' +
      sourceLine('Monthly figures are the Alvarez household’s January–November 2026 record.');
  }

  function bindReports() {
    renderReportChart();
    var r = document.getElementById('report-range');
    if (r) r.addEventListener('input', function () { reportFrom = parseInt(r.value, 10); renderReportChart(); });
  }

  /* ---- Router ---- */

  var pages = {
    overview: overview, budget: budget, transactions: transactions,
    goals: goals, reports: reports,
  };
  var binders = {
    budget: bindBudget, transactions: bindTransactions,
    goals: bindGoals, reports: bindReports,
  };

  function route() {
    var hash = window.location.hash || '#/overview';
    var name = hash.replace(/^#\/?/, '').split('/')[0] || 'overview';
    if (!pages[name]) name = 'overview';
    setNav(name);
    app.innerHTML = pages[name]();
    if (binders[name]) setTimeout(binders[name], 0);
    window.scrollTo(0, 0);
  }

  window.addEventListener('hashchange', route);
  route();
})();
