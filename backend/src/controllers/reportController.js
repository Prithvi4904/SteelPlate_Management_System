import { generateReport } from "../services/reportService.js";

/* ── helpers ──────────────────────────────────────────────────────────── */
function rs(value) {
  return `Rs.&nbsp;${Number(value).toFixed(2)}`;
}

function pct(contribution, total) {
  if (!total) return "0%";
  return `${((contribution / total) * 100).toFixed(1)}%`;
}

/* ── HTML builder ─────────────────────────────────────────────────────── */
function buildHtmlReport(report) {
  const periodText =
    report.period.fromDate || report.period.toDate
      ? `${report.period.fromDate || "Beginning"} &ndash; ${report.period.toDate || "Present"}`
      : "All Time";

  const generatedOn = new Date().toLocaleString("en-IN", {
    day: "2-digit", month: "long", year: "numeric",
    hour: "2-digit", minute: "2-digit", hour12: true
  });

  const totalMeals = report.data.reduce((sum, cat) => sum + (cat.totalOrders || 0), 0);
  const totalSubsidy = report.data.reduce((sum, cat) => sum + (cat.financials.totalCompanyContribution || 0), 0);
  const totalPayable = report.data.reduce((sum, cat) => sum + (cat.financials.totalPayableAmount || 0), 0);
  const grandTotal = report.totalOverallCost;

  /* ── per-category blocks ── */
  const categorySections = report.data.map((cat) => {
    const coSharePct = pct(cat.financials.totalCompanyContribution, cat.financials.totalActualCost);
    let mainContent = "";

    if (cat.entries) {
      /* Entries (Visitor/Guest/HR Override) */
      const entriesRows = (cat.entries || []).map((entry) => `
        <tr>
          <td>${entry.date}</td>
          <td>${entry.name}</td>
          <td>${entry.designation}</td>
          <td>${entry.meal}</td>
          <td class="num">${entry.qty}</td>
          <td class="num">${rs(entry.price)}</td>
          <td class="num total-col">${rs(entry.total)}</td>
          <td style="font-weight: bold; color: var(--primary);">${entry.approvedBy}</td>
          <td>${entry.paidAt || 'N/A'}</td>
          <td style="text-transform: capitalize;">${entry.method?.replace(/_/g, ' ') || 'N/A'}</td>
          <td class="audit-note">${entry.note}</td>
        </tr>`).join("");

      mainContent = `
        <table class="data-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Name</th>
              <th>Designation</th>
              <th>Meal</th>
              <th class="num">Qty</th>
              <th class="num">Unit Price</th>
              <th class="num">Total</th>
              <th>Approved By</th>
              <th>Time</th>
              <th>Method</th>
              <th>Remarks</th>
            </tr>
          </thead>
          <tbody>${entriesRows}</tbody>
        </table>`;
    } else {
      /* Standard employee detail rows */
      const empRows = (cat.employees || []).map((emp) => `
        <tr>
          <td class="mono">${emp.id}</td>
          <td>${emp.name}</td>
          <td>${emp.category || "Employee"}</td>
          <td class="num" style="white-space: nowrap;">${emp.offlineOrders || 0} <br/><small style="color: var(--text-muted); font-weight: normal; font-size: 9px;">(BF:${emp.offlineBreakdown?.bf || 0} LN:${emp.offlineBreakdown?.ln || 0} SN:${emp.offlineBreakdown?.sn || 0})</small></td>
          <td class="num">${rs(emp.offlineCost || 0)}</td>
          <td class="num" style="white-space: nowrap;">${emp.onlineOrders || 0} <br/><small style="color: var(--text-muted); font-weight: normal; font-size: 9px;">(BF:${emp.onlineBreakdown?.bf || 0} LN:${emp.onlineBreakdown?.ln || 0} SN:${emp.onlineBreakdown?.sn || 0})</small></td>
          <td class="num">${rs(emp.onlineCost || 0)}</td>
          <td class="num" style="font-weight: bold;">${emp.totalOrders || 0}</td>
          <td class="num">${rs(emp.totalActualCost)}</td>
          <td class="num">${rs(emp.totalCompanyContribution)}</td>
          <td class="num" style="color: var(--primary); font-weight: bold;">${rs(emp.totalPayableAmount)}</td>
        </tr>`).join("");

      mainContent = empRows ? `
        <table class="data-table">
          <thead>
            <tr>
              <th width="8%">Emp ID</th>
              <th width="12%">Name</th>
              <th width="10%">Role/Cat</th>
              <th class="num">Off. Meals</th>
              <th class="num">Off. Cost</th>
              <th class="num">On. Meals</th>
              <th class="num">On. Cost</th>
              <th class="num">Total Meals</th>
              <th class="num">Gross Cost</th>
              <th class="num">Co. Subsidy</th>
              <th class="num">Payable</th>
            </tr>
          </thead>
          <tbody>${empRows}</tbody>
        </table>` : `<div class="empty-msg">No transactional records found for this category.</div>`;
    }

    return `
    <div class="report-section">
      <div class="section-header">
        <div class="section-badge">${cat.label}</div>
        <div class="section-stat">Subtotal: ${cat.totalOrders || 0} Units | ${rs(cat.financials.totalActualCost)}</div>
      </div>

      <div class="sub-financial-grid" style="grid-template-columns: repeat(6, 1fr);">
         <div class="sub-fin-card">
            <span class="sub-fin-label">Category Expenditure</span>
            <span class="sub-fin-val">${rs(cat.financials.totalActualCost)}</span>
         </div>
         <div class="sub-fin-card">
            <span class="sub-fin-label">Offline Cost</span>
            <span class="sub-fin-val" style="color: var(--secondary);">${rs(cat.financials.offlineCost)}</span>
         </div>
         <div class="sub-fin-card">
            <span class="sub-fin-label">Online Cost</span>
            <span class="sub-fin-val" style="color: var(--primary);">${rs(cat.financials.onlineCost)}</span>
         </div>
         <div class="sub-fin-card">
            <span class="sub-fin-label">Company Contribution</span>
            <span class="sub-fin-val">${rs(cat.financials.totalCompanyContribution)}</span>
         </div>
         <div class="sub-fin-card">
            <span class="sub-fin-label">Employee Recovery</span>
            <span class="sub-fin-val">${rs(cat.financials.totalPayableAmount)}</span>
         </div>
         <div class="sub-fin-card">
            <span class="sub-fin-label">Subsidy %</span>
            <span class="sub-fin-val">${coSharePct}</span>
         </div>
      </div>

      <div class="table-container">
        ${mainContent}
      </div>
    </div>`;
  }).join("");

  const grandRows = report.data.map((cat) => {
    const coSharePct = pct(cat.financials.totalCompanyContribution, cat.financials.totalActualCost);
    const br = cat.mealBreakdown || { breakfast: 0, lunch: 0, snacks: 0 };
    const breakdownText = `<br/><small style="color: var(--text-muted); font-weight: normal;">(BF:${br.breakfast} LN:${br.lunch} SN:${br.snacks})</small>`;
    return `
      <tr>
        <td>${cat.label}</td>
        <td class="num">${cat.totalOrders || 0}${breakdownText}</td>
        <td class="num">${rs(cat.financials.totalActualCost)}</td>
        <td class="num">${rs(cat.financials.totalCompanyContribution)}</td>
        <td class="num">${rs(cat.financials.totalPayableAmount)}</td>
        <td class="num font-bold">${coSharePct}</td>
      </tr>`;
  }).join("");

  const wastageRows = Object.entries(report.wastage.byCategory).map(([cat, stats]) => `
    <tr>
      <td>${cat}</td>
      <td class="num">${stats.breakfast}</td>
      <td class="num">${stats.lunch}</td>
      <td class="num">${stats.snacks}</td>
      <td class="num total-col">${stats.total}</td>
    </tr>`).join("");

  const wastageSection = `
  <div class="section-title">Efficiency & Loss Audit (Food Wastage)</div>
  <div style="background: #fff5f5; border: 1px solid #feb2b2; border-radius: 8px; padding: 20px; margin-bottom: 20px;">
    <div class="summary-grid" style="margin-bottom: 20px; grid-template-columns: repeat(5, 1fr);">
      <div class="stat-card" style="border-left-color: #3b82f6; background: white;">
        <span class="stat-label">Confirmed Orders</span>
        <span class="stat-val">${report.wastage.confirmedCount}</span>
        <span class="stat-sub">Active/Pending meals</span>
      </div>
      <div class="stat-card" style="border-left-color: #64748b; background: white;">
        <span class="stat-label">Cancelled Orders</span>
        <span class="stat-val">${report.wastage.cancelledCount}</span>
        <span class="stat-sub">Released on time</span>
      </div>
      <div class="stat-card" style="border-left-color: #10b981; background: white;">
        <span class="stat-label">Meals Served</span>
        <span class="stat-val">${report.wastage.servedCount}</span>
        <span class="stat-sub">Successfully scanned</span>
      </div>
      <div class="stat-card" style="border-left-color: #ef4444; background: white;">
        <span class="stat-label">Meals Wasted</span>
        <span class="stat-val">${report.wastage.notTakenCount}</span>
        <span class="stat-sub">Prepared but not taken</span>
      </div>
      <div class="stat-card" style="border-left-color: #1a1a1a; background: white;">
        <span class="stat-label">Wastage Rate</span>
        <span class="stat-val">${report.wastage.wastagePercentage}%</span>
        <span class="stat-sub">Loss ratio</span>
      </div>
    </div>
    
    <table class="data-table" style="background: white;">
      <thead>
        <tr>
          <th>Category of People</th>
          <th class="num">BF Wasted</th>
          <th class="num">LN Wasted</th>
          <th class="num">SN Wasted</th>
          <th class="num">Total Wasted</th>
        </tr>
      </thead>
      <tbody>
        ${wastageRows || '<tr><td colspan="5" style="text-align: center; padding: 20px;">No wastage recorded for this period.</td></tr>'}
      </tbody>
    </table>
  </div>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1"/>
  <title>TSC Canteen Management System Report</title>
  <style>
    :root {
      --primary: #003366;
      --secondary: #d42027;
      --border: #e0e4e8;
      --bg-soft: #f8fafc;
      --text: #1a1a1a;
      --text-muted: #64748b;
    }
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body { 
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
      background: #e2e8f0; 
      color: var(--text); 
      font-size: 12px; 
      line-height: 1.4; 
    }
    .paper { 
      max-width: 1200px; 
      margin: 30px auto; 
      background: #fff; 
      padding: 50px; 
      box-shadow: 0 10px 25px rgba(0,0,0,0.1); 
      position: relative;
      overflow: hidden;
    }
    /* Watermark */
    .paper::before {
      content: "OFFICIAL AUDIT REPORT";
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%) rotate(-35deg);
      font-size: 80px;
      font-weight: 900;
      color: rgba(0,0,0,0.03);
      white-space: nowrap;
      pointer-events: none;
      z-index: 0;
    }

    header { border-bottom: 3px solid var(--primary); padding-bottom: 20px; margin-bottom: 30px; display: flex; justify-content: space-between; align-items: flex-end; position: relative; z-index: 1; }
    .logo-box { display: flex; align-items: center; gap: 15px; }
    .logo-circle { width: 60px; height: 60px; background: var(--primary); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 24px; }
    .co-info h1 { font-size: 26px; font-weight: 800; color: var(--primary); letter-spacing: -0.5px; }
    .co-info p { color: var(--text-muted); font-size: 11px; max-width: 300px; }
    
    .report-meta { text-align: right; }
    .report-meta h2 { font-size: 18px; color: var(--secondary); margin-bottom: 5px; }
    .meta-grid { display: grid; grid-template-columns: auto auto; gap: 5px 15px; font-size: 11px; }
    .meta-label { color: var(--text-muted); font-weight: 600; }
    .meta-val { color: var(--text); font-weight: 700; }

    /* Summary Dashboard */
    .summary-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; margin-bottom: 40px; position: relative; z-index: 1; }
    .stat-card { background: var(--bg-soft); border: 1px solid var(--border); padding: 20px; border-radius: 8px; border-left: 4px solid var(--primary); }
    .stat-card.accent { border-left-color: var(--secondary); }
    .stat-label { font-size: 10px; text-transform: uppercase; letter-spacing: 1px; color: var(--text-muted); margin-bottom: 5px; display: block; }
    .stat-val { font-size: 22px; font-weight: 800; color: var(--primary); }
    .stat-sub { font-size: 10px; color: var(--text-muted); margin-top: 5px; }

    .section-title { font-size: 14px; font-weight: 800; text-transform: uppercase; color: var(--primary); margin: 30px 0 15px; display: flex; align-items: center; gap: 10px; }
    .section-title::after { content: ""; flex: 1; height: 1px; background: var(--border); }

    .data-table { width: 100%; border-collapse: collapse; margin-bottom: 15px; font-size: 11.5px; position: relative; z-index: 1; }
    .data-table th { background: #f1f5f9; padding: 12px 10px; text-align: left; border-bottom: 2px solid var(--primary); color: var(--primary); font-weight: 700; }
    .data-table td { padding: 10px; border-bottom: 1px solid var(--border); vertical-align: middle; }
    .data-table tr:nth-child(even) { background: #fafbfc; }
    .data-table tr:hover { background: #f1f5f9; }

    .num { text-align: right; font-family: 'Roboto Mono', 'Courier New', monospace; font-weight: 600; }
    .mono { font-family: 'Roboto Mono', monospace; font-size: 11px; color: var(--text-muted); }
    .font-bold { font-weight: 700; }
    .total-col { color: var(--primary); font-weight: 700; }
    
    .report-section { margin-bottom: 40px; border: 1px solid var(--border); border-radius: 10px; overflow: hidden; page-break-inside: avoid; }
    .section-header { background: #f8fafc; padding: 15px 20px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--border); }
    .section-badge { background: var(--primary); color: white; padding: 4px 12px; border-radius: 20px; font-weight: 700; font-size: 11px; }
    .section-stat { font-size: 12px; font-weight: 600; color: var(--text-muted); }

    .sub-financial-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1px; background: var(--border); border-bottom: 1px solid var(--border); }
    .sub-fin-card { background: white; padding: 12px 20px; }
    .sub-fin-label { font-size: 9px; text-transform: uppercase; color: var(--text-muted); display: block; }
    .sub-fin-val { font-size: 14px; font-weight: 700; color: var(--text); }

    .table-container { padding: 15px; }
    .audit-note { color: #059669; font-weight: 700; font-style: italic; }
    .empty-msg { padding: 30px; text-align: center; color: var(--text-muted); font-style: italic; }

    .audit-history { margin-top: 30px; background: #fffbeb; border: 1px solid #fef3c7; padding: 20px; border-radius: 8px; }
    .history-item { margin-bottom: 8px; color: #92400e; font-weight: 600; display: flex; align-items: flex-start; gap: 8px; }
    .history-item::before { content: "•"; color: #f59e0b; font-size: 18px; line-height: 1; }

    footer { margin-top: 60px; padding-top: 30px; border-top: 1px solid var(--border); display: flex; justify-content: space-between; align-items: flex-start; position: relative; z-index: 1; }
    .sig-box { text-align: center; width: 220px; }
    .sig-line { border-bottom: 1px solid var(--text); margin-bottom: 10px; height: 50px; }
    .sig-label { font-weight: 700; font-size: 12px; }
    .sig-sub { font-size: 10px; color: var(--text-muted); }

    .footer-bottom { text-align: center; margin-top: 40px; font-size: 10px; color: var(--text-muted); }

    @media print {
      body { background: white; }
      .paper { margin: 0; box-shadow: none; width: 100%; max-width: 100%; padding: 20mm; }
      .paper::before { color: rgba(0,0,0,0.02); }
      button { display: none; }
    }
  </style>
</head>
<body>
<div class="paper">
  <header>
    <div class="logo-box">
      <div class="logo-circle">T</div>
      <div class="co-info">
        <h1>TSC CANTEEN MANAGEMENT SYSTEM REPORT</h1>
        <p><strong>Tata Steel Colors</strong> | CRM BARA, JAMSHEDPUR, JHARKHAND</p>
      </div>
    </div>
    <div class="report-meta">
      <h2>AUDIT STATEMENT</h2>
      <div class="meta-grid">
        <span class="meta-label">Report ID:</span> <span class="meta-val">TS/CAN/${new Date().getTime().toString().slice(-6)}</span>
        <span class="meta-label">Period:</span> <span class="meta-val">${periodText}</span>
        <span class="meta-label">Generated:</span> <span class="meta-val">${generatedOn}</span>
      </div>
    </div>
  </header>

  <div class="summary-grid">
     <div class="stat-card">
      <span class="stat-label">Gross Expenditure</span>
      <span class="stat-val">${rs(grandTotal)}</span>
      <span class="stat-sub">Actual Procurement Cost</span>
    </div>
    <div class="stat-card">
      <span class="stat-label">Company Subsidy</span>
      <span class="stat-val">${rs(totalSubsidy)}</span>
      <span class="stat-sub">${pct(totalSubsidy, grandTotal)} of Total Cost</span>
    </div>
    <div class="stat-card accent">
      <span class="stat-label">Employee Recovery</span>
      <span class="stat-val">${rs(totalPayable)}</span>
      <span class="stat-sub">To be deducted from payroll</span>
    </div>
    <div class="stat-card">
      <span class="stat-label">Volume Served</span>
      <span class="stat-val">${totalMeals}</span>
      <span class="stat-sub">Total Cumulative Meals</span>
    </div>
  </div>

  <div class="section-title">Consolidated Financial Summary</div>
  <table class="data-table">
    <thead>
      <tr>
        <th>Expense Category</th>
        <th class="num">Units</th>
        <th class="num">Gross Cost</th>
        <th class="num">Co. Subsidy</th>
        <th class="num">Emp. Payable</th>
        <th class="num">Subsidy %</th>
      </tr>
    </thead>
    <tbody>
      ${grandRows}
      <tr style="background: var(--primary); color: white; font-weight: 800;">
        <td>GRAND TOTAL</td>
        <td class="num">${totalMeals}</td>
        <td class="num">${rs(grandTotal)}</td>
        <td class="num">${rs(totalSubsidy)}</td>
        <td class="num">${rs(totalPayable)}</td>
        <td class="num">${pct(totalSubsidy, grandTotal)}</td>
      </tr>
    </tbody>
  </table>

  ${wastageSection}

  <div class="section-title">Categorical Transaction Audit</div>
  ${categorySections}

  ${report.priceHistoryNotes && report.priceHistoryNotes.length > 0 ? `
  <div class="section-title">Price Variance & Audit Exceptions</div>
  <div class="audit-history">
    ${report.priceHistoryNotes.map(note => `<div class="history-item">${note}</div>`).join("")}
  </div>
  ` : ''}

  <footer>
    <div class="sig-box">
      <div class="sig-line"></div>
      <div class="sig-label">Canteen Manager</div>
      <div class="sig-sub">Prepared By</div>
    </div>
    <div class="sig-box">
      <div class="sig-line"></div>
      <div class="sig-label">HR & Admin Dept</div>
      <div class="sig-sub">Verified By</div>
    </div>
    <div class="sig-box">
      <div class="sig-line"></div>
      <div class="sig-label">Authorized Signatory</div>
      <div class="sig-sub">Approved For Settlement</div>
    </div>
  </footer>

  <div class="footer-bottom">
    <div style="margin-bottom: 5px; font-weight: 700; color: var(--primary);">
      Audit Period: ${report.period.fromDate || 'Start'} to ${report.period.toDate || 'End'}
    </div>
    <div style="margin-bottom: 10px; font-size: 10px; color: #d42027; font-weight: 600;">
      Policy: 'Not Taken' (missed) meals are included in recoveries. Cancelled orders are excluded.
    </div>
    &copy; ${new Date().getFullYear()} Tata Steel Colors. This is a computer-generated document and does not require a physical signature if electronically verified.
    <br/>Confidential Document - Internal Circulation Only.
  </div>
</div>
</body>
</html>`;
}

export async function handleHrReportExport(req, res, next) {
  try {
    const { fromDate, toDate } = req.query;
    const report = await generateReport({ fromDate, toDate });
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="TataSteel-Canteen-Audit-${fromDate || "start"}-to-${toDate || "end"}.html"`
    );
    res.send(buildHtmlReport(report));
  } catch (error) {
    next(error);
  }
}
