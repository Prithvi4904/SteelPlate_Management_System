import React from "react";

export function HrResponsesPanel({ reviews }) {
  const respondedReviews = reviews.filter(r => r.hrResponse);

  return (
    <section className="panel">
      <div className="panel-heading">
        <p className="eyebrow">Communications</p>
        <h2>HR Feedback Responses</h2>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '20px' }}>
        {respondedReviews.length === 0 ? (
          <p style={{ gridColumn: '1/-1', textAlign: 'center', padding: '40px', color: 'var(--muted)' }}>
            No responses from HR yet.
          </p>
        ) : (
          respondedReviews.map(review => (
            <div key={review.id} style={{ padding: '20px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px' }}>
              <div style={{ marginBottom: '15px' }}>
                <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--brand)', fontWeight: 'bold' }}>YOUR FEEDBACK</p>
                <p style={{ margin: '4px 0 0 0', fontSize: '0.95rem', fontStyle: 'italic' }}>"{review.comment}"</p>
              </div>
              
              <div style={{ padding: '15px', background: 'rgba(56, 161, 232, 0.05)', borderRadius: '8px', borderLeft: '4px solid var(--brand)' }}>
                <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--brand)', fontWeight: 'bold', textTransform: 'uppercase' }}>HR Response</p>
                <p style={{ margin: '6px 0 0 0', fontSize: '1rem', lineHeight: '1.4' }}>{review.hrResponse}</p>
                {review.hrRespondedAt && (
                  <p style={{ margin: '8px 0 0 0', fontSize: '0.7rem', color: 'var(--muted)', textAlign: 'right' }}>
                    Replied on: {new Date(review.hrRespondedAt).toLocaleDateString('en-IN', { dateStyle: 'medium' })}
                  </p>
                )}
              </div>

              <div style={{ marginTop: '15px', fontSize: '0.75rem', color: 'var(--muted)', display: 'flex', justifyContent: 'space-between' }}>
                <span>Meal: {review.order?.mealLabel || "Unknown"}</span>
                <span>Date: {new Date(review.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
