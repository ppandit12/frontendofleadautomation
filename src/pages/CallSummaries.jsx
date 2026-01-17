import { useState, useEffect } from 'react';

function CallSummaries() {
  const [summaries, setSummaries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchSummaries();
  }, []);

  const fetchSummaries = async () => {
    try {
      const response = await fetch('/api/leads/call-summaries');
      const data = await response.json();
      setSummaries(data.summaries || []);
    } catch (error) {
      console.error('Failed to fetch summaries:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredSummaries = summaries.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.callSummary.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getEmailTypeLabel = (type) => {
    const types = {
      '30_off': '30% Off',
      '10_off': '10% Off',
      'free_consultation': 'Free Consultation'
    };
    return types[type] || 'N/A';
  };

  return (
    <div>
      <header className="page-header">
        <h1 className="page-title">Call Summaries</h1>
        <p className="page-subtitle">
          View call history and summaries for the sales team
        </p>
      </header>

      {/* Search Bar */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div className="card-body">
          <div className="form-group" style={{ marginBottom: 0 }}>
            <input
              type="text"
              className="form-input"
              placeholder="🔍 Search by name, email, or summary content..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      {loading ? (
        <div className="card">
          <div className="card-body" style={{ textAlign: 'center', padding: 60 }}>
            <div className="spinner" style={{ width: 40, height: 40, margin: '0 auto 16px' }}></div>
            <p>Loading summaries...</p>
          </div>
        </div>
      ) : filteredSummaries.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-icon">📞</div>
            <h3 className="empty-title">No Call Summaries Yet</h3>
            <p className="empty-text">
              {searchTerm 
                ? 'No summaries match your search criteria'
                : 'Completed calls will appear here with their summaries'}
            </p>
          </div>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 20 }}>
          {filteredSummaries.map((summary) => (
            <div key={summary._id} className="card">
              <div className="card-header">
                <div>
                  <h3 className="card-title" style={{ marginBottom: 4 }}>
                    {summary.name}
                  </h3>
                  <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                    📧 {summary.email} {summary.phone && `• 📱 ${summary.phone}`}
                  </p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span className="badge badge-completed">Completed</span>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                    {formatDate(summary.callDate)}
                  </p>
                </div>
              </div>
              <div className="card-body">
                <div style={{ display: 'flex', gap: 16, marginBottom: 16 }}>
                  <div style={{ 
                    padding: '8px 16px', 
                    background: 'var(--bg-secondary)', 
                    borderRadius: 'var(--radius-sm)',
                    fontSize: 13
                  }}>
                    <span style={{ color: 'var(--text-muted)' }}>Campaign: </span>
                    <strong>{getEmailTypeLabel(summary.emailType)}</strong>
                  </div>
                </div>
                <div style={{ 
                  background: 'var(--bg-secondary)', 
                  padding: 20, 
                  borderRadius: 'var(--radius-md)',
                  borderLeft: '3px solid var(--accent-primary)'
                }}>
                  <p style={{ color: 'var(--text-muted)', fontSize: 12, marginBottom: 8 }}>
                    CALL SUMMARY
                  </p>
                  <p style={{ whiteSpace: 'pre-wrap', lineHeight: 1.7 }}>
                    {summary.callSummary}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Stats */}
      {filteredSummaries.length > 0 && (
        <div style={{ 
          marginTop: 24, 
          textAlign: 'center', 
          color: 'var(--text-muted)',
          fontSize: 14
        }}>
          Showing {filteredSummaries.length} of {summaries.length} call summaries
        </div>
      )}
    </div>
  );
}

export default CallSummaries;
