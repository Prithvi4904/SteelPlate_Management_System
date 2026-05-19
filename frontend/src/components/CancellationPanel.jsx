import React, { useState } from "react";
import { api } from "../config/api";
import { useToast } from "./Toast";

export function CancellationPanel({ onCancelled }) {
  const showToast = useToast();
  const [tokenNumber, setTokenNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [isError, setIsError] = useState(false);

  const handleCancel = async (e) => {
    e.preventDefault();
    if (!tokenNumber.trim()) return;

    setLoading(true);
    setMessage(null);
    setIsError(false);

    try {
      await api.cancelOrder({ tokenNumber: tokenNumber.trim() });
      const msg = `Success! Order ${tokenNumber} has been cancelled.`;
      showToast(msg);
      setMessage(msg);
      setTokenNumber("");
      if (onCancelled) onCancelled();
    } catch (err) {
      setIsError(true);
      const msg = err.message || "Failed to cancel order.";
      showToast(msg, "error");
      setMessage(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="cancellation-panel" style={{ maxWidth: '500px', margin: '0 auto', padding: '20px', background: 'var(--surface)', borderRadius: '12px', border: '1px solid var(--border)' }}>
      <p style={{ marginBottom: '20px', color: 'var(--muted)' }}>
        Enter your order token number below to cancel. 
        <strong> Note:</strong> Cancellation is only allowed up to 1.5 hours (90 mins) before the meal start time.
      </p>

      <form onSubmit={handleCancel} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        <div className="input-group">
          <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem' }}>Token Number</label>
          <input
            type="text"
            className="form-input"
            placeholder="Enter Token ID"
            value={tokenNumber}
            onChange={(e) => setTokenNumber(e.target.value)}
            disabled={loading}
            required
            style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--text)' }}
          />
        </div>

        <button
          type="submit"
          className="primary-button"
          disabled={loading || !tokenNumber}
          style={{ padding: '12px', background: '#e74c3c', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' }}
        >
          {loading ? "Processing..." : "Cancel Order"}
        </button>
      </form>

      {message && (
        <div style={{
          marginTop: '20px',
          padding: '12px',
          borderRadius: '8px',
          fontSize: '0.9rem',
          background: isError ? 'rgba(231, 76, 60, 0.1)' : 'rgba(46, 204, 113, 0.1)',
          color: isError ? '#e74c3c' : '#2ecc71',
          border: `1px solid ${isError ? '#e74c3c' : '#2ecc71'}`
        }}>
          {message}
        </div>
      )}
    </div>
  );
}
