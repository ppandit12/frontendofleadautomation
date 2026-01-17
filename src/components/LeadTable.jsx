function LeadTable({ leads, loading, onMarkReplied, onAddCallSummary, onDelete, onSendSms }) {
  if (loading) {
    return (
      <div className="card-body" style={{ textAlign: 'center', padding: 60 }}>
        <div className="spinner" style={{ width: 40, height: 40, margin: '0 auto 16px' }}></div>
        <p>Loading leads...</p>
      </div>
    );
  }

  if (leads.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon">📋</div>
        <h3 className="empty-title">No Leads Found</h3>
        <p className="empty-text">
          Upload a CSV or Excel file to get started
        </p>
      </div>
    );
  }

  const formatDate = (date) => {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getEmailStatusBadge = (status) => {
    const badges = {
      pending: <span className="badge badge-pending">⏳ Pending</span>,
      sent: <span className="badge badge-sent">✅ Sent</span>,
      replied: <span className="badge badge-replied">💬 Replied</span>,
      failed: <span className="badge badge-failed">❌ Failed</span>
    };
    return badges[status] || badges.pending;
  };

  const getSmsStatusBadge = (status) => {
    const badges = {
      pending: <span className="badge badge-pending">⏳ Pending</span>,
      sent: <span className="badge badge-sent">📱 Sent</span>,
      failed: <span className="badge badge-failed">❌ Failed</span>
    };
    return badges[status] || badges.pending;
  };

  const getCallStatusBadge = (status) => {
    const badges = {
      pending: <span className="badge badge-pending">📞 Pending</span>,
      scheduled: <span className="badge badge-sent">📅 Scheduled</span>,
      completed: <span className="badge badge-completed">✅ Completed</span>,
      no_answer: <span className="badge badge-failed">❌ No Answer</span>
    };
    return badges[status] || badges.pending;
  };

  return (
    <div className="table-container">
      <table className="data-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Email Status</th>
            <th>SMS Status</th>
            <th>Call Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {leads.map((lead) => (
            <tr key={lead._id}>
              <td>
                <strong>{lead.name}</strong>
                <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                  {lead.source?.toUpperCase() || 'CSV'} import
                </p>
              </td>
              <td>
                {lead.email || <span style={{ color: 'var(--text-muted)' }}>-</span>}
              </td>
              <td>
                {lead.phone || <span style={{ color: 'var(--text-muted)' }}>-</span>}
              </td>
              <td>{getEmailStatusBadge(lead.emailStatus)}</td>
              <td>
                {lead.hasPhone ? getSmsStatusBadge(lead.smsStatus) : <span style={{ color: 'var(--text-muted)' }}>-</span>}
              </td>
              <td>{getCallStatusBadge(lead.callStatus)}</td>
              <td>
                <div className="actions">
                  {/* Send SMS button - only show if has phone and SMS not sent */}
                  {lead.hasPhone && lead.smsStatus !== 'sent' && (
                    <button
                      className="action-btn"
                      title="Send SMS"
                      onClick={() => onSendSms(lead._id)}
                      style={{ background: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)', borderColor: 'transparent' }}
                    >
                      📱
                    </button>
                  )}
                  {lead.emailStatus === 'sent' && (
                    <button
                      className="action-btn"
                      title="Mark as Replied"
                      onClick={() => onMarkReplied(lead._id)}
                    >
                      💬
                    </button>
                  )}
                  {lead.emailStatus === 'replied' && lead.callStatus !== 'completed' && (
                    <button
                      className="action-btn"
                      title="Add Call Summary"
                      onClick={() => onAddCallSummary(lead)}
                    >
                      📝
                    </button>
                  )}
                  {lead.callStatus === 'completed' && (
                    <button
                      className="action-btn"
                      title="View Summary"
                      onClick={() => onAddCallSummary(lead)}
                    >
                      👁️
                    </button>
                  )}
                  <button
                    className="action-btn danger"
                    title="Delete"
                    onClick={() => onDelete(lead._id)}
                  >
                    🗑️
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default LeadTable;
