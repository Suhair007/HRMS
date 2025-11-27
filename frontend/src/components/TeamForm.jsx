import { useState, useEffect } from 'react';
import api from '../services/api';

function TeamForm({ team, onClose, onSuccess }) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
  });
  const [employees, setEmployees] = useState([]);
  const [selectedEmployees, setSelectedEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchEmployees();
    if (team) {
      setFormData({
        name: team.name || '',
        description: team.description || '',
      });
      setSelectedEmployees(team.employees?.map((e) => e.id) || []);
    }
  }, [team]);

  const fetchEmployees = async () => {
    try {
      const response = await api.get('/employees');
      setEmployees(response.data);
    } catch (error) {
      console.error('Failed to fetch employees:', error);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleEmployeeToggle = (employeeId) => {
    setSelectedEmployees((prev) =>
      prev.includes(employeeId)
        ? prev.filter((id) => id !== employeeId)
        : [...prev, employeeId]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (team) {
        await api.put(`/teams/${team.id}`, formData);
      } else {
        const response = await api.post('/teams', formData);
        const newTeam = response.data;

        if (selectedEmployees.length > 0) {
          await api.post(`/teams/${newTeam.id}/assign`, {
            employeeIds: selectedEmployees,
          });
        }
      }

      if (team) {
        const currentEmployeeIds = team.employees?.map((e) => e.id) || [];
        const toAdd = selectedEmployees.filter(
          (id) => !currentEmployeeIds.includes(id)
        );
        const toRemove = currentEmployeeIds.filter(
          (id) => !selectedEmployees.includes(id)
        );

        for (const empId of toRemove) {
          try {
            await api.delete(`/teams/${team.id}/unassign`, {
              data: { employeeId: empId },
            });
          } catch (err) {
            console.error('Failed to unassign employee:', err);
          }
        }

        if (toAdd.length > 0) {
          try {
            await api.post(`/teams/${team.id}/assign`, {
              employeeIds: toAdd,
            });
          } catch (err) {
            console.error('Failed to assign employees:', err);
          }
        }
      }

      onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save team');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">{team ? 'Edit Team' : 'Add Team'}</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        
        {error && <div className="alert alert-error">{error}</div>}
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Team Name *</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              className="form-input"
              placeholder="Enter team name"
            />
          </div>
          
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              className="form-textarea"
              placeholder="Enter team description"
              rows="4"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Team Members</label>
            <div className="checkbox-group">
              {employees.map((employee) => (
                <label key={employee.id} className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={selectedEmployees.includes(employee.id)}
                    onChange={() => handleEmployeeToggle(employee.id)}
                  />
                  {employee.first_name} {employee.last_name}
                </label>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
            <button type="submit" disabled={loading} className="btn btn-primary" style={{ flex: 1 }}>
              {loading ? 'Saving...' : team ? 'Update' : 'Create'}
            </button>
            <button type="button" onClick={onClose} className="btn btn-secondary" style={{ flex: 1 }}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default TeamForm;
