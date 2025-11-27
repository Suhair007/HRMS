import { useState, useEffect } from 'react';
import api from '../services/api';
import Navigation from '../components/Navigation';

function Logs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    action: '',
    startDate: '',
    endDate: '',
  });

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      const params = new URLSearchParams();
      if (filters.action) params.append('action', filters.action);
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.endDate) params.append('endDate', filters.endDate);

      const response = await api.get(`/logs?${params.toString()}`);
      setLogs(response.data);
    } catch (error) {
      console.error('Failed to fetch logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value,
    });
  };

  const handleApplyFilters = () => {
    setLoading(true);
    fetchLogs();
  };

  const handleClearFilters = () => {
    setFilters({
      action: '',
      startDate: '',
      endDate: '',
    });
    setLoading(true);
    setTimeout(() => {
      fetchLogs();
    }, 100);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  const getActionColor = (action) => {
    if (action.includes('created')) return 'var(--success)';
    if (action.includes('updated')) return 'var(--info)';
    if (action.includes('deleted')) return 'var(--danger)';
    if (action.includes('login') || action.includes('logout')) return 'var(--primary)';
    return 'var(--secondary)';
  };

  return (
    <div>
      <Navigation />
      <div className="container">
        <div className="page-header">
          <div>
            <h1 className="page-title">Audit Logs</h1>
            <p className="page-subtitle">View system activity and audit trail</p>
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'flex-end' }}>
            <div className="form-group" style={{ flex: '1', minWidth: '150px' }}>
              <label className="form-label">Action</label>
              <input
                type="text"
                name="action"
                value={filters.action}
                onChange={handleFilterChange}
                placeholder="Filter by action"
                className="form-input"
              />
            </div>
            <div className="form-group" style={{ flex: '1', minWidth: '150px' }}>
              <label className="form-label">Start Date</label>
              <input
                type="date"
                name="startDate"
                value={filters.startDate}
                onChange={handleFilterChange}
                className="form-input"
              />
            </div>
            <div className="form-group" style={{ flex: '1', minWidth: '150px' }}>
              <label className="form-label">End Date</label>
              <input
                type="date"
                name="endDate"
                value={filters.endDate}
                onChange={handleFilterChange}
                className="form-input"
              />
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button onClick={handleApplyFilters} className="btn btn-primary">
                Apply Filters
              </button>
              <button onClick={handleClearFilters} className="btn btn-secondary">
                Clear
              </button>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="loading">Loading logs...</div>
        ) : logs.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📋</div>
            <p>No logs found.</p>
          </div>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Action</th>
                  <th>User</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.id}>
                    <td style={{ fontSize: 'var(--font-size-xs)', color: 'var(--gray-500)' }}>
                      {formatDate(log.timestamp)}
                    </td>
                    <td>
                      <span style={{
                        background: getActionColor(log.action),
                        color: 'white',
                        padding: '0.25rem 0.75rem',
                        borderRadius: 'var(--radius-md)',
                        fontSize: 'var(--font-size-xs)',
                        fontWeight: 500,
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px'
                      }}>
                        {log.action}
                      </span>
                    </td>
                    <td>
                      {log.user
                        ? `${log.user.name || log.user.email}`
                        : <span style={{ color: 'var(--gray-400)' }}>System</span>}
                    </td>
                    <td>
                      <details style={{ cursor: 'pointer' }}>
                        <summary style={{ fontSize: 'var(--font-size-xs)', color: 'var(--gray-500)' }}>
                          View details
                        </summary>
                        <pre style={{
                          marginTop: '0.5rem',
                          padding: '0.5rem',
                          background: 'var(--gray-50)',
                          borderRadius: 'var(--radius-md)',
                          fontSize: 'var(--font-size-xs)',
                          overflow: 'auto',
                          whiteSpace: 'pre-wrap',
                          wordBreak: 'break-word'
                        }}>
                          {JSON.stringify(log.meta, null, 2)}
                        </pre>
                      </details>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Logs;
