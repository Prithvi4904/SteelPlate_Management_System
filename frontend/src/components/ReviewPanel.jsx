import React, { useState } from "react";
import { api } from "../config/api";
import { useToast } from "./Toast";

export function ReviewPanel({ onReviewAdded }) {
  const showToast = useToast();
  const [tokenNumber, setTokenNumber] = useState("");
  const [mealType, setMealType] = useState("lunch");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!tokenNumber.trim()) {
      return showToast("Please enter a valid Token Number.", "error");
    }
    setSubmitting(true);
    try {
      await api.addReview({
        tokenNumber: tokenNumber.trim(),
        rating,
        comment: comment.trim() || "No comments."
      });
      showToast(`Review for ${mealType.toUpperCase()} Submitted Successfully!`);
      setTokenNumber("");
      setComment("");
      if (onReviewAdded) onReviewAdded();
    } catch (err) {
      showToast(err.message || "Failed to submit feedback.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="panel" style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      <div className="panel-heading" style={{ marginBottom: '15px' }}>
        <p className="eyebrow">Verified Feedback</p>
        <h2 style={{ fontSize: '1.4rem' }}>Rate your meal experience</h2>
        <p style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>Select the meal type and enter your token number.</p>
        <div style={{ marginTop: '8px', padding: '8px 12px', background: 'rgba(56, 161, 232, 0.1)', border: '1px solid rgba(56, 161, 232, 0.2)', borderRadius: '6px', color: 'var(--brand)', fontSize: '0.75rem', fontWeight: '500' }}>
          ℹ️ Feedback can only be submitted for the **current day's** meals using a valid token **after it has been served**.
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px', marginBottom: '20px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <label>
              Which meal did you have?
              <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                {["breakfast", "lunch", "snacks"].map(m => (
                  <button
                    key={m}
                    type="button"
                    className={mealType === m ? "primary-button" : "ghost-button"}
                    onClick={() => setMealType(m)}
                    style={{ flex: 1, padding: '10px', fontSize: '0.85rem', textTransform: 'capitalize' }}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </label>

            <label>
              Token Number
              <input 
                type="text" 
                className="form-input"
                value={tokenNumber} 
                placeholder="Enter Token ID" 
                onChange={(e) => setTokenNumber(e.target.value)} 
                required 
                style={{ width: '100%', marginTop: '5px', fontFamily: 'monospace' }}
              />
            </label>
          </div>

          <label>
            Rating (1 to 5 Stars)
            <div style={{ display: 'flex', gap: '10px', marginTop: '5px' }}>
              {[1, 2, 3, 4, 5].map(star => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  style={{ 
                    fontSize: '2rem', 
                    background: 'none', 
                    border: 'none', 
                    cursor: 'pointer',
                    color: rating >= star ? '#f1c40f' : 'var(--muted)',
                    padding: 0
                  }}
                >
                  ★
                </button>
              ))}
            </div>
          </label>

          <label>
            Your Comments / Concern
            <textarea
              className="form-input"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Enter Comments"
              rows="3"
              style={{ width: '100%', marginTop: '5px', resize: 'none' }}
            />
          </label>
        </div>

        <button 
          type="submit" 
          className="primary-button" 
          disabled={submitting}
          style={{ width: '100%', padding: '14px', fontWeight: 'bold' }}
        >
          {submitting ? "Verifying & Submitting..." : "Submit Verified Review"}
        </button>
      </form>
    </section>
  );
}
