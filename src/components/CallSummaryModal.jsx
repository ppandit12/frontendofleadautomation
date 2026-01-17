import { useState } from 'react';

function CallSummaryModal({ lead, onClose, onSave }) {
  const [summary, setSummary] = useState(lead.callSummary || '');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!summary.trim()) return;
    
    setSaving(true);
    await onSave(summary);
    setSaving(false);
  };

  const isViewOnly = lead.callStatus === 'completed' && lead.callSummary;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">
            {isViewOnly ? '📞 Call Summary' : '📝 Add Call Summary'}
          </h3>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        
        <div className="modal-body">
          <div style={{ 
            background: 'var(--bg-secondary)', 
            padding: 16, 
            borderRadius: 'var(--radius-md)',
            marginBottom: 20
          }}>
            <p style={{ fontWeight: 600, marginBottom: 4 }}>{lead.name}</p>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
              📧 {lead.email}
              {lead.phone && ` • 📱 ${lead.phone}`}
            </p>
          </div>

          {lead.emailType && (
            <div style={{ 
              marginBottom: 20,
              padding: '12px 16px',
              background: 'rgba(102, 126, 234, 0.1)',
              borderRadius: 'var(--radius-sm)',
              fontSize: 13
            }}>
              <span style={{ color: 'var(--text-muted)' }}>Responded to campaign: </span>
              <strong style={{ color: 'var(--accent-primary)' }}>
                {lead.emailType === '30_off' && '30% Off (Monday)'}
                {lead.emailType === '10_off' && '10% Off (Wednesday)'}
                {lead.emailType === 'free_consultation' && 'Free Consultation (Friday)'}
              </strong>
            </div>
          )}

          <div className="form-group">
            <label className="form-label">
              {isViewOnly ? 'Summary' : 'Enter call summary'}
            </label>
            <textarea
              className="form-textarea"
              placeholder="Describe the conversation, customer needs, follow-up actions, etc..."
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              readOnly={isViewOnly}
              style={{ 
                minHeight: 150,
                opacity: isViewOnly ? 0.8 : 1
              }}
            />
          </div>

          {!isViewOnly && (
            <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              💡 This summary will be automatically shared with the sales team
            </p>
          )}
        </div>
        
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>
            {isViewOnly ? 'Close' : 'Cancel'}
          </button>
          {!isViewOnly && (
            <button 
              className="btn btn-primary" 
              onClick={handleSave}
              disabled={!summary.trim() || saving}
            >
              {saving && <span className="spinner"></span>}
              {saving ? 'Saving...' : 'Save & Notify Sales Team'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default CallSummaryModal;
