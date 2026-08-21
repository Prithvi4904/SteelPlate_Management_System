import React, { useState } from "react";
import { api, API_BASE_URL } from "../config/api";
import { useToast } from "./Toast";

export function OfflineUploadPanel({ onUploadSuccess }) {
  const showToast = useToast();
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState("");
  const [results, setResults] = useState(null);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setResults(null);
    setStatus("");
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      setStatus("Please select a file first.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      showToast("Processing Excel upload...", "info");
      const response = await api.uploadOfflineOrders(formData);
      setResults(response.results);

      const { success, skipped, errors } = response.results;

      if (success > 0 && errors.length === 0 && skipped === 0) {
        showToast(`Success: ${success} meals processed perfectly!`, "success");
      } else if (success > 0 || skipped > 0) {
        showToast(`Processed: ${success} added, ${skipped} skipped (duplicates).`, "warning");
      } else {
        showToast("No new meals were added from this file.", "info");
      }

      if (onUploadSuccess) onUploadSuccess();
    } catch (error) {
      setResults(null);
      setStatus(error.message);
      showToast("Processing Blocked: " + error.message, "error");
    }
  };

  const downloadTemplate = () => {
    showToast("Downloading Excel template...", "info");
    window.open(`${API_BASE_URL}/public/templates/Offline_Recovery_Template.xlsx`, "_blank");
  };

  return (
    <section className="panel">
      <div className="panel-heading">
        <p className="eyebrow">System Recovery</p>
        <h2>Offline Order Upload (Excel)</h2>
      </div>

      {status && (
        <div style={{
          background: '#fff5f5',
          border: '1px solid #feb2b2',
          padding: '16px',
          borderRadius: '8px',
          marginBottom: '20px',
          color: '#c53030',
          fontWeight: 'bold'
        }}>
          ⚠️ {status}
        </div>
      )}

      <div style={{ display: 'flex', gap: '16px', marginBottom: '30px' }}>
        <div style={{ flex: 1, padding: '20px', background: 'var(--surface-alt)', borderRadius: '8px', border: '1px dashed var(--border)' }}>
          <h4>Step 1: Get Template</h4>
          <p style={{ fontSize: '0.9rem', color: 'var(--muted)', marginBottom: '12px' }}>
            Download the official Excel template and keep it on your Desktop for emergency use.
          </p>
          <button onClick={downloadTemplate} className="ghost-button">Download Template (.xlsx)</button>
        </div>

        <div style={{ flex: 1, padding: '20px', background: 'var(--surface-alt)', borderRadius: '8px', border: '1px dashed var(--border)' }}>
          <h4>Step 2: Upload Data</h4>
          <form onSubmit={handleUpload}>
            <input
              type="file"
              accept=".xlsx, .xls"
              onChange={handleFileChange}
              style={{ marginBottom: '12px', display: 'block' }}
            />
            <button type="submit" className="primary-button" disabled={!file}>Start Processing</button>
          </form>
        </div>
      </div>

      {results && (
        <div style={{ marginTop: '20px', padding: '16px', border: '1px solid var(--border)', borderRadius: '8px' }}>
          <h4>Upload Results:</h4>
          <ul>
            <li>Total Rows: {results.totalRows}</li>
            <li>Successfully Processed: <span style={{ color: 'green' }}>{results.success}</span></li>
            <li>Skipped (Already in DB): <span style={{ color: 'orange' }}>{results.skipped}</span></li>
          </ul>

          {results.errors.length > 0 && (
            <div style={{ marginTop: '12px' }}>
              <p style={{ color: 'red', fontWeight: 'bold' }}>Warnings/Errors ({results.errors.length}):</p>
              <div style={{ maxHeight: '200px', overflowY: 'auto', background: '#fff5f5', padding: '10px', borderRadius: '4px', fontSize: '0.85rem' }}>
                {results.errors.map((err, idx) => (
                  <div key={idx} style={{ color: '#c53030', marginBottom: '4px' }}>• {err}</div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}



