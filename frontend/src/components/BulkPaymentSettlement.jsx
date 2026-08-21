import React, { useState, useEffect, useMemo } from "react";
import { api } from "../config/api";
import { useToast } from "./Toast";

export function BulkPaymentSettlement() {
  const showToast = useToast();
  const [month, setMonth] = useState("");
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [settling, setSettling] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [activeTab, setActiveTab] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [hasSettled, setHasSettled] = useState(false);
  const [settledCount, setSettledCount] = useState(0);

  const categories = useMemo(() => {
    const cats = ["All", ...new Set(data.map(item => item.category))];
    return cats.filter(Boolean);
  }, [data]);

  const fetchData = async () => {
    if (!month) {
      setData([]);
      setSelectedIds([]);
      setHasSettled(false);
      setSettledCount(0);
      return;
    }
    setLoading(true);
    try {
      const res = await api.getPendingPaymentsSummary(month);
      setData(res.pending || []);
      setHasSettled(res.hasSettled || false);
      setSettledCount(res.settledCount || 0);
      setSelectedIds((res.pending || []).map(item => item.requesterId)); // Select all by default
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [month]);

  const filteredData = useMemo(() => {
    let result = data;
    if (activeTab !== "All") {
      result = result.filter(item => item.category === activeTab);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(item => 
        item.requesterId.toLowerCase().includes(q) || 
        item.name.toLowerCase().includes(q)
      );
    }
    return result;
  }, [data, activeTab, searchQuery]);

  const toggleSelectAll = (checked) => {
    if (checked) {
      const currentFilteredIds = filteredData.map(item => item.requesterId);
      setSelectedIds(prev => [...new Set([...prev, ...currentFilteredIds])]);
    } else {
      const currentFilteredIds = filteredData.map(item => item.requesterId);
      setSelectedIds(prev => prev.filter(id => !currentFilteredIds.includes(id)));
    }
  };

  const toggleSelectOne = (id) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleSettle = async () => {
    if (selectedIds.length === 0) {
      showToast("Please select at least one employee.", "error");
      return;
    }

    if (!window.confirm(`Are you sure you want to settle payments for ${selectedIds.length} employees for ${month}? This action will mark all their pending orders as PAID.`)) {
      return;
    }

    setSettling(true);
    try {
      const res = await api.bulkSettlePayments({ month, requesterIds: selectedIds });
      showToast(res.message);
      fetchData();
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setSettling(false);
    }
  };

  const totalPending = filteredData.reduce((sum, item) => sum + item.totalPending, 0);

  return (
    <div className="settlement-container" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '20px', flexWrap: 'wrap' }}>
        <div>
          <p className="eyebrow" style={{ color: 'var(--brand)' }}>Financial Reconciliation</p>
          <h2 style={{ fontSize: '1.8rem', margin: '8px 0' }}>Bulk Payment Settlement</h2>
          <p style={{ color: 'var(--muted)', maxWidth: '600px' }}>
            Review and settle pending monthly canteen dues. You can filter by category and exclude specific employees from bulk processing.
          </p>
        </div>
        <div style={{ background: 'var(--surface)', padding: '16px', borderRadius: '12px', border: '1px solid var(--border)', display: 'flex', gap: '15px', alignItems: 'center' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <label style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--muted)', textTransform: 'uppercase' }}>Audit Month</label>
            <input 
              type="month" 
              className="form-input" 
              value={month} 
              onChange={e => setMonth(e.target.value)}
              style={{ padding: '8px 12px', width: '160px' }}
            />
          </div>
          <button 
            className="primary-button" 
            onClick={handleSettle}
            disabled={settling || selectedIds.length === 0 || data.length === 0}
            style={{ padding: '12px 24px', alignSelf: 'flex-end' }}
          >
            {settling ? "Processing..." : `Settle Selected (${selectedIds.length})`}
          </button>
        </div>
      </header>

      <div className="overview-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px' }}>
        <article className="metric-card" style={{ background: 'linear-gradient(135deg, rgba(56, 161, 232, 0.1) 0%, rgba(56, 161, 232, 0.05) 100%)' }}>
          <p>Total Pending Amount</p>
          <strong style={{ color: 'var(--brand)' }}>Rs. {totalPending.toLocaleString(undefined, { minimumFractionDigits: 2 })}</strong>
          <span>{activeTab} Category</span>
        </article>
        <article className="metric-card">
          <p>Employees with Dues</p>
          <strong>{filteredData.length}</strong>
          <span>In {activeTab}</span>
        </article>
        <article className="metric-card">
          <p>Selection Rate</p>
          <strong>{Math.round((selectedIds.filter(id => filteredData.find(f => f.requesterId === id)).length / (filteredData.length || 1)) * 100)}%</strong>
          <span>Ready for settlement</span>
        </article>
      </div>

      {hasSettled && data.length > 0 && (
        <div style={{ background: 'rgba(56, 161, 232, 0.1)', border: '1px solid rgba(56, 161, 232, 0.3)', padding: '12px 16px', borderRadius: '8px', color: 'var(--brand)', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '1.2rem' }}>ℹ️</span>
          <span><strong>Partial Settlement Detected:</strong> {settledCount} orders for this month have already been marked as PAID. Showing only the remaining employees with dues.</span>
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)', paddingBottom: '2px', flexWrap: 'wrap', gap: '10px' }}>
        <div className="tabs" style={{ display: 'flex', gap: '10px', overflowX: 'auto' }}>
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveTab(cat)}
              style={{
                padding: '10px 20px',
                background: activeTab === cat ? 'var(--brand)' : 'transparent',
                color: activeTab === cat ? 'white' : 'var(--muted)',
                border: 'none',
                borderRadius: '8px 8px 0 0',
                cursor: 'pointer',
                fontWeight: 'bold',
                whiteSpace: 'nowrap',
                transition: 'all 0.2s'
              }}
            >
              {cat}
            </button>
          ))}
        </div>
        {data.length > 0 && (
          <div style={{ paddingBottom: '4px' }}>
            <input
              type="text"
              placeholder="Search by Emp ID or Name..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              style={{ 
                padding: '8px 12px', 
                width: '260px', 
                borderRadius: '6px', 
                border: '1px solid var(--border)', 
                background: 'rgba(255,255,255,0.05)', 
                color: 'inherit',
                outline: 'none'
              }}
            />
          </div>
        )}
      </div>

      <div className="table-shell" style={{ background: 'var(--surface)', borderRadius: '12px', border: '1px solid var(--border)', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead style={{ background: 'rgba(255,255,255,0.02)' }}>
            <tr>
              <th style={{ width: '50px', textAlign: 'center' }}>
                <input 
                  type="checkbox" 
                  checked={filteredData.length > 0 && filteredData.every(item => selectedIds.includes(item.requesterId))}
                  onChange={e => toggleSelectAll(e.target.checked)}
                  style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                />
              </th>
              <th>Employee Details</th>
              <th>Category</th>
              <th>Dept / Designation</th>
              <th style={{ textAlign: 'right' }}>Order Count</th>
              <th style={{ textAlign: 'right' }}>Total Due</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="6" style={{ textAlign: 'center', padding: '60px', color: 'var(--muted)' }}>Fetching pending data...</td></tr>
            ) : !month ? (
              <tr><td colSpan="6" style={{ textAlign: 'center', padding: '60px', color: 'var(--muted)' }}>Please select an Audit Month to view pending payments.</td></tr>
            ) : filteredData.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '60px', color: 'var(--muted)' }}>
                  {hasSettled ? (
                    <div>
                      <div style={{ fontSize: '1.2rem', color: 'var(--brand)', marginBottom: '8px', fontWeight: 'bold' }}>
                        ✓ All Payments Settled
                      </div>
                      <div>{settledCount} orders have already been paid and settled for {month}.</div>
                    </div>
                  ) : (
                    `No pending payments found for ${month} in this category.`
                  )}
                </td>
              </tr>
            ) : (
              filteredData.map(item => {
                const isSelected = selectedIds.includes(item.requesterId);
                return (
                  <tr 
                    key={item.requesterId} 
                    onClick={() => toggleSelectOne(item.requesterId)}
                    style={{ 
                      cursor: 'pointer', 
                      background: isSelected ? 'rgba(56, 161, 232, 0.03)' : 'transparent',
                      transition: 'background 0.2s'
                    }}
                  >
                    <td style={{ textAlign: 'center' }} onClick={e => e.stopPropagation()}>
                      <input 
                        type="checkbox" 
                        checked={isSelected}
                        onChange={() => toggleSelectOne(item.requesterId)}
                        style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                      />
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'var(--brand)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '0.9rem', color: 'white' }}>
                          {item.name.charAt(0)}
                        </div>
                        <div>
                          <div style={{ fontWeight: 'bold' }}>{item.name}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>{item.requesterId}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span style={{ fontSize: '0.8rem', padding: '4px 10px', borderRadius: '20px', background: 'rgba(255,255,255,0.05)', color: 'var(--brand)', fontWeight: '600', border: '1px solid rgba(56, 161, 232, 0.2)' }}>
                        {item.category}
                      </span>
                    </td>
                    <td>
                      <div style={{ fontSize: '0.85rem' }}>{item.department}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>{item.designation}</div>
                    </td>
                    <td style={{ textAlign: 'right', fontWeight: '600' }}>{item.orderCount} meals</td>
                    <td style={{ textAlign: 'right' }}>
                      <strong style={{ color: 'var(--brand)', fontSize: '1.1rem' }}>Rs. {item.totalPending.toFixed(2)}</strong>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0' }}>
        <p style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>
          Tip: Use the checkbox in the header to select/deselect all employees in the current tab.
        </p>
        <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>Selected Total</div>
            <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--brand)' }}>
              Rs. {filteredData.filter(i => selectedIds.includes(i.requesterId)).reduce((sum, i) => sum + i.totalPending, 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </div>
          </div>
          <button 
            className="primary-button" 
            onClick={handleSettle}
            disabled={settling || selectedIds.length === 0 || data.length === 0}
            style={{ padding: '12px 30px' }}
          >
            {settling ? "Settling..." : "Mark Selected as Paid"}
          </button>
        </div>
      </div>
    </div>
  );
}
