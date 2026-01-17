import { useState, useEffect } from 'react';
import LeadTable from '../components/LeadTable';
import CallSummaryModal from '../components/CallSummaryModal';

function Dashboard() {
  const [stats, setStats] = useState({
    totalLeads: 0,
    withEmail: 0,
    withPhone: 0,
    emailsPending: 0,
    emailsSent: 0,
    emailsReplied: 0,
    callsPending: 0,
    callsCompleted: 0,
    currentEmailDay: 'Loading...'
  });
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');
  const [emailStatusFilter, setEmailStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [sendingEmails, setSendingEmails] = useState(false);
  const [sendingSms, setSendingSms] = useState(false);
  const [selectedLead, setSelectedLead] = useState(null);
  const [toast, setToast] = useState(null);

  // Fetch stats
  const fetchStats = async () => {
    try {
      const response = await fetch('/api/leads/stats');
      if (response.ok) {
        const data = await response.json();
        setStats(data);
        setError(null);
      } else {
        const errorData = await response.json();
        console.error('Stats fetch error:', errorData);
        setError('Failed to connect to database. Please check MongoDB connection.');
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error);
      setError('Failed to connect to server. Make sure both backend and MongoDB are running.');
    }
  };

  // Fetch leads
  const fetchLeads = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '20'
      });
      
      if (filter !== 'all') {
        params.append('filter', filter);
      }
      if (emailStatusFilter) {
        params.append('emailStatus', emailStatusFilter);
      }

      const response = await fetch(`/api/leads?${params}`);
      if (response.ok) {
        const data = await response.json();
        setLeads(data.leads || []);
        setTotalPages(data.totalPages || 1);
      } else {
        console.error('Leads fetch error');
        setLeads([]);
      }
    } catch (error) {
      console.error('Failed to fetch leads:', error);
      setLeads([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
    fetchLeads();
  }, [page, filter, emailStatusFilter]);

  // Show toast
  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // Send emails
  const handleSendEmails = async () => {
    setSendingEmails(true);
    try {
      const response = await fetch('/api/leads/send-emails', {
        method: 'POST'
      });
      const data = await response.json();
      
      if (response.ok) {
        showToast(`${data.message}`, 'success');
        fetchStats();
        fetchLeads();
      } else {
        showToast(data.error || 'Failed to send emails', 'error');
      }
    } catch (error) {
      showToast('Failed to connect to server', 'error');
    } finally {
      setSendingEmails(false);
    }
  };

  // Send bulk SMS
  const handleBulkSendSms = async () => {
    setSendingSms(true);
    try {
      const response = await fetch('/api/leads/send-sms', {
        method: 'POST'
      });
      const data = await response.json();
      
      if (response.ok) {
        showToast(`${data.message}`, 'success');
        fetchStats();
        fetchLeads();
      } else {
        showToast(data.error || 'Failed to send SMS', 'error');
      }
    } catch (error) {
      showToast('Failed to connect to server', 'error');
    } finally {
      setSendingSms(false);
    }
  };

  // Mark as replied
  const handleMarkReplied = async (leadId) => {
    try {
      const response = await fetch(`/api/leads/${leadId}/replied`, {
        method: 'PUT'
      });
      
      if (response.ok) {
        showToast('Lead marked as replied', 'success');
        fetchStats();
        fetchLeads();
      }
    } catch (error) {
      showToast('Failed to update lead', 'error');
    }
  };

  // Open call summary modal
  const handleAddCallSummary = (lead) => {
    setSelectedLead(lead);
  };

  // Save call summary
  const handleSaveCallSummary = async (summary) => {
    try {
      const response = await fetch(`/api/leads/${selectedLead._id}/call-summary`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ summary, status: 'completed' })
      });
      
      if (response.ok) {
        showToast('Call summary saved and sales team notified', 'success');
        setSelectedLead(null);
        fetchStats();
        fetchLeads();
      }
    } catch (error) {
      showToast('Failed to save call summary', 'error');
    }
  };

  // Delete lead
  const handleDeleteLead = async (leadId) => {
    if (!confirm('Are you sure you want to delete this lead?')) return;
    
    try {
      const response = await fetch(`/api/leads/${leadId}`, {
        method: 'DELETE'
      });
      
      if (response.ok) {
        showToast('Lead deleted', 'info');
        fetchStats();
        fetchLeads();
      }
    } catch (error) {
      showToast('Failed to delete lead', 'error');
    }
  };

  // Send SMS to a single lead
  const handleSendSms = async (leadId) => {
    try {
      const response = await fetch(`/api/leads/${leadId}/send-sms`, {
        method: 'POST'
      });
      const data = await response.json();
      
      if (response.ok) {
        showToast('SMS sent successfully!', 'success');
        fetchStats();
        fetchLeads();
      } else {
        showToast(data.error || 'Failed to send SMS', 'error');
      }
    } catch (error) {
      showToast('Failed to send SMS', 'error');
    }
  };

  return (
    <div>
      <header className="page-header">
        <h1 className="page-title">Dashboard</h1>
        <p className="page-subtitle">
          Monitor your leads, email campaigns, and call activities
        </p>
      </header>

      {/* Error Alert */}
      {error && (
        <div style={{ 
          background: 'rgba(239, 68, 68, 0.1)', 
          border: '1px solid rgba(239, 68, 68, 0.3)',
          borderRadius: 'var(--radius-md)',
          padding: '16px 20px',
          marginBottom: 24,
          display: 'flex',
          alignItems: 'center',
          gap: 12
        }}>
          <span style={{ fontSize: 24 }}>⚠️</span>
          <div>
            <p style={{ fontWeight: 600, color: 'var(--error)', marginBottom: 4 }}>
              Database Connection Error
            </p>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
              {error}. Check your MongoDB connection string in the .env file.
            </p>
          </div>
        </div>
      )}

      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">👥</div>
          <p className="stat-label">Total Leads</p>
          <p className="stat-value">{stats?.totalLeads || 0}</p>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📧</div>
          <p className="stat-label">With Email</p>
          <p className="stat-value">{stats?.withEmail || 0}</p>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📱</div>
          <p className="stat-label">With Phone</p>
          <p className="stat-value">{stats?.withPhone || 0}</p>
        </div>
        <div className="stat-card">
          <div className="stat-icon">✉️</div>
          <p className="stat-label">Emails Sent</p>
          <p className="stat-value">{stats?.emailsSent || 0}</p>
        </div>
        <div className="stat-card">
          <div className="stat-icon">💬</div>
          <p className="stat-label">Replies</p>
          <p className="stat-value">{stats?.emailsReplied || 0}</p>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📞</div>
          <p className="stat-label">Calls Completed</p>
          <p className="stat-value">{stats?.callsCompleted || 0}</p>
        </div>
      </div>

      {/* Actions Bar */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div className="card-body" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <span style={{ color: 'var(--text-secondary)' }}>Today's Campaign:</span>
            <span className="day-badge">
              📅 {stats?.currentEmailDay || 'Loading...'}
            </span>
          </div>
          <div style={{ display: 'flex', gap: 12 }}>
            <button 
              className="btn btn-primary"
              onClick={handleSendEmails}
              disabled={sendingEmails || stats?.emailsPending === 0}
            >
              {sendingEmails && <span className="spinner"></span>}
              {sendingEmails ? 'Sending...' : `Send Emails (${stats?.emailsPending || 0} pending)`}
            </button>
            <button 
              className="btn btn-primary"
              onClick={handleBulkSendSms}
              disabled={sendingSms || stats?.withPhone === 0}
              style={{ background: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)' }}
            >
              {sendingSms && <span className="spinner"></span>}
              {sendingSms ? 'Sending...' : `Send SMS (${stats?.withPhone || 0})`}
            </button>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-bar">
        <button 
          className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          All Leads
        </button>
        <button 
          className={`filter-btn ${filter === 'email' ? 'active' : ''}`}
          onClick={() => setFilter('email')}
        >
          📧 With Email
        </button>
        <button 
          className={`filter-btn ${filter === 'phone' ? 'active' : ''}`}
          onClick={() => setFilter('phone')}
        >
          📱 With Phone
        </button>
        <span style={{ margin: '0 8px', color: 'var(--text-muted)' }}>|</span>
        <button 
          className={`filter-btn ${emailStatusFilter === '' ? 'active' : ''}`}
          onClick={() => setEmailStatusFilter('')}
        >
          Any Status
        </button>
        <button 
          className={`filter-btn ${emailStatusFilter === 'pending' ? 'active' : ''}`}
          onClick={() => setEmailStatusFilter('pending')}
        >
          ⏳ Pending
        </button>
        <button 
          className={`filter-btn ${emailStatusFilter === 'sent' ? 'active' : ''}`}
          onClick={() => setEmailStatusFilter('sent')}
        >
          ✅ Sent
        </button>
        <button 
          className={`filter-btn ${emailStatusFilter === 'replied' ? 'active' : ''}`}
          onClick={() => setEmailStatusFilter('replied')}
        >
          💬 Replied
        </button>
      </div>

      {/* Leads Table */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Leads ({stats?.totalLeads || 0})</h3>
        </div>
        <LeadTable 
          leads={leads}
          loading={loading}
          onMarkReplied={handleMarkReplied}
          onAddCallSummary={handleAddCallSummary}
          onDelete={handleDeleteLead}
          onSendSms={handleSendSms}
        />
        
        {/* Pagination */}
        {totalPages > 1 && (
          <div className="pagination">
            <button 
              className="page-btn"
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
            >
              ← Prev
            </button>
            <span style={{ color: 'var(--text-secondary)', padding: '0 16px' }}>
              Page {page} of {totalPages}
            </span>
            <button 
              className="page-btn"
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
            >
              Next →
            </button>
          </div>
        )}
      </div>

      {/* Call Summary Modal */}
      {selectedLead && (
        <CallSummaryModal
          lead={selectedLead}
          onClose={() => setSelectedLead(null)}
          onSave={handleSaveCallSummary}
        />
      )}

      {/* Toast */}
      {toast && (
        <div className={`toast toast-${toast.type}`}>
          <span style={{ fontSize: 20 }}>
            {toast.type === 'success' ? '✅' : toast.type === 'error' ? '❌' : 'ℹ️'}
          </span>
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
