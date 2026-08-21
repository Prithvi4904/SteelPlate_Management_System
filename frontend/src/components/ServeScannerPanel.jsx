import React, { useCallback, useState } from "react";
import { CameraQrScanner } from "./CameraQrScanner";
import { api } from "../config/api";
import { extractTokenFromQr } from "../utils/qr";
import { useToast } from "./Toast";

export function ServeScannerPanel({ title, description, onServed, requireLocationScan = false }) {
  const showToast = useToast();
  const [result, setResult] = useState("");
  const [manualToken, setManualToken] = useState("");
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showScanner, setShowScanner] = useState(requireLocationScan);
  const [canteenVerified, setCanteenVerified] = useState(!requireLocationScan);

  const processToken = async (token) => {
    if (!token) {
      setResult("Invalid token number.");
      setError(true);
      return;
    }

    setLoading(true);
    setError(false);
    setResult("");

    try {
      const order = await api.verifyToken({ tokenNumber: token });
      const msg = `Success! Token ${order.tokenNumber} marked as served.`;
      showToast(msg);
      setResult(msg);
      setManualToken("");
      setError(false);
      if (onServed) {
        await onServed(order);
      }
    } catch (err) {
      const msg = err.message || "Verification failed.";
      showToast(msg, "error");
      setResult(msg);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  const handleDetected = useCallback(async (rawValue) => {
    if (loading) return;

    if (requireLocationScan && !canteenVerified) {
      setCanteenVerified(true);
      setShowScanner(false);
      setResult("Location verified! You can now enter your token.");
      setError(false);
      return;
    }

    const { token } = extractTokenFromQr(rawValue);
    if (!token) {
      setResult("Could not find a valid token in the scanned QR.");
      setError(true);
      return;
    }
    await processToken(token);
    setShowScanner(false); // Close scanner on success
  }, [onServed, loading, requireLocationScan, canteenVerified]);

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (!manualToken.trim()) return;
    processToken(manualToken.trim());
  };

  return (
    <div className="serve-scanner-container" style={{ maxWidth: '600px', margin: '0 auto' }}>
      
      {/* Manual Entry is now the PRIMARY focus */}
      <div className="manual-serve-box" style={{ 
        padding: '30px', 
        background: 'var(--surface)', 
        borderRadius: '24px', 
        border: '1px solid var(--line)',
        boxShadow: 'var(--shadow)'
      }}>
        <h2 style={{ marginBottom: '10px' }}>{title || "Serve Meal"}</h2>
        <p style={{ marginBottom: '25px', color: 'var(--muted)', fontSize: '0.95rem' }}>
          {!canteenVerified 
            ? "Please scan the canteen QR code to verify your location."
            : "Enter the token number to mark as served:"}
        </p>
        
        <form onSubmit={handleManualSubmit} style={{ display: 'flex', gap: '12px' }}>
          <input 
            type="text" 
            placeholder={!canteenVerified ? "Scan location QR to unlock..." : "Enter Token ID"} 
            value={manualToken}
            onChange={(e) => setManualToken(e.target.value)}
            disabled={loading || !canteenVerified}
            style={{ 
              flex: 1, 
              padding: '14px 20px', 
              borderRadius: '12px', 
              border: '1px solid var(--line)', 
              background: 'rgba(0,0,0,0.2)', 
              color: 'white',
              fontSize: '1.1rem'
            }}
          />
          <button 
            type="submit" 
            className="primary-button" 
            disabled={loading || !manualToken.trim()}
            style={{ padding: '0 30px' }}
          >
            {loading ? "..." : "Serve Now"}
          </button>
        </form>

        <div style={{ marginTop: '25px', paddingTop: '20px', borderTop: '1px solid var(--line)', textAlign: 'center' }}>
          <button 
            type="button" 
            className="ghost-button" 
            onClick={() => setShowScanner(!showScanner)}
            style={{ color: 'var(--brand)', fontWeight: '600' }}
          >
            {showScanner ? "✕ Close Scanner" : "📷 Use Camera Scanner"}
          </button>
        </div>
      </div>

      {/* Camera Scanner is now OPTIONAL and TOGGLEABLE */}
      {showScanner && (
        <div style={{ marginTop: '20px', animation: 'fadeIn 0.3s ease' }}>
          <CameraQrScanner onDetected={handleDetected} loading={loading} />
        </div>
      )}

      {result && (
        <div style={{
          marginTop: '25px',
          padding: '20px',
          borderRadius: '16px',
          textAlign: 'center',
          fontWeight: '700',
          fontSize: '1.1rem',
          background: error ? 'rgba(231, 76, 60, 0.15)' : 'rgba(46, 204, 113, 0.15)',
          color: error ? '#ff7675' : '#55efc4',
          border: `1px solid ${error ? '#d63031' : '#00b894'}`
        }}>
          {result}
        </div>
      )}
    </div>
  );
}
