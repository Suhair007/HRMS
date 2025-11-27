import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import Navigation from '../components/Navigation';

function Dashboard() {
  const [stats, setStats] = useState({
    employeeCount: 0,
    teamCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [employees, teams] = await Promise.all([
        api.get('/employees'),
        api.get('/teams'),
      ]);
      setStats({
        employeeCount: employees.data.length,
        teamCount: teams.data.length,
      });
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  return (
    <div>
      <Navigation />
      <div className="container">
        <div className="page-header">
          <div>
            <h1 className="page-title">Dashboard</h1>
            {user.name && (
              <p className="page-subtitle">Welcome back, {user.name}!</p>
            )}
          </div>
        </div>

        {loading ? (
          <div className="loading">Loading...</div>
        ) : (
          <div className="stats-grid">
            <div className="stat-card" onClick={() => navigate('/employees')} style={{ cursor: 'pointer' }}>
              <div className="stat-label">Total Employees</div>
              <div className="stat-value">{stats.employeeCount}</div>
              <button className="btn btn-primary btn-sm" onClick={(e) => { e.stopPropagation(); navigate('/employees'); }}>
                View All
              </button>
            </div>
            <div className="stat-card" onClick={() => navigate('/teams')} style={{ cursor: 'pointer' }}>
              <div className="stat-label">Total Teams</div>
              <div className="stat-value">{stats.teamCount}</div>
              <button className="btn btn-primary btn-sm" onClick={(e) => { e.stopPropagation(); navigate('/teams'); }}>
                View All
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
