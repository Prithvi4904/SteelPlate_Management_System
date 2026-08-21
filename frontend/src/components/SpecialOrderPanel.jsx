import React, { useState, useEffect } from "react";
import { api } from "../config/api";
import { useToast } from "./Toast";
import { LedgerPanel } from "./LedgerPanel";

export function SpecialOrderPanel({ onCreated }) {
  const showToast = useToast();
  const [employeeId, setEmployeeId] = useState("");
  const [guestName, setGuestName] = useState("");
  const [hostName, setHostName] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [mealType, setMealType] = useState("lunch");
  const [loading, setLoading] = useState(false);
  const [recentOrders, setRecentOrders] = useState([]);

  const fetchRecent = async () => {
    try {
      const data = await api.getSpecialOrders();
      setRecentOrders(data);
    } catch (err) {
      console.error("Failed to fetch special orders", err);
    }
  };

  useEffect(() => {
    fetchRecent();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload = {
        date: new Date().toISOString().split('T')[0],
        mealType,
        employeeId: employeeId.trim() || "GUEST",
        guestName: guestName.trim(),
        hostName: hostName.trim(),
        quantity: Number(quantity),
        isSpecial: true
      };

      await api.placeSpecialOrder(payload);
      showToast(`Successfully placed special ${mealType} order!`);
      setEmployeeId("");
      setGuestName("");
      setHostName("");
      setQuantity(1);
      fetchRecent();
      if (onCreated) onCreated();
    } catch (err) {
      showToast(err.message || "Failed to place special order.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
      <div className="panel" style={{ maxWidth: '600px', width: '100%', margin: '0 auto' }}>
        <div className="panel-heading">
          <p className="eyebrow">Hospitality & Emergency</p>
          <h2>Place Special Order (HR Override)</h2>
        </div>
        <p className="hero-copy">Use this form to authorize Guest meals or Employee meals beyond the standard deadline. These orders are 100% company-borne.</p>

        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '20px', marginTop: '20px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem' }}>Employee ID (Optional)</label>
              <input
                type="text"
                className="form-input"
                placeholder="Enter Employee ID"
                value={employeeId}
                onChange={e => setEmployeeId(e.target.value)}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem' }}>Guest/Person Name</label>
              <input
                type="text"
                className="form-input"
                placeholder="Enter Full Name"
                value={guestName}
                onChange={e => setGuestName(e.target.value)}
                required
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem' }}>Whose Guest? (Company Host)</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Guest of Mr. Sharma"
                value={hostName}
                onChange={e => setHostName(e.target.value)}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem' }}>Quantity</label>
              <input
                type="number"
                className="form-input"
                min="1"
                value={quantity}
                onChange={e => setQuantity(e.target.value)}
                required
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem' }}>Meal Selection</label>
            <select 
              className="form-input" 
              value={mealType} 
              onChange={e => setMealType(e.target.value)}
              style={{ width: '100%' }}
            >
              <option value="breakfast">Breakfast</option>
              <option value="lunch">Lunch</option>
              <option value="snacks">Evening Snacks</option>
            </select>
          </div>

          <button 
            type="submit" 
            className="primary-button" 
            disabled={loading}
            style={{ padding: '15px', fontSize: '1rem' }}
          >
            {loading ? "Authorizing..." : "Authorize & Place Order (100% Subsidy)"}
          </button>
        </form>
      </div>

      {recentOrders.length > 0 && (
        <LedgerPanel 
          title="Recent Special Orders Audit" 
          orders={recentOrders} 
          onRefresh={fetchRecent}
          showAuth={true}
          requireMonth={true}
          user={{ role: 'hr' }}
          allowEdit={true}
        />
      )}
    </div>
  );
}
