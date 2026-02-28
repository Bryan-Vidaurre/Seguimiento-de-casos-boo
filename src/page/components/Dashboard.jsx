import React from 'react';
import { ESTADOS, PRIORIDADES } from '../../shared/constants';

export default function Dashboard({ cases, onNavigate }) {
  const totalCases = cases.length;
  const byStatus = {};
  const byPriority = {};

  for (const estado of Object.values(ESTADOS)) byStatus[estado] = 0;
  for (const prioridad of Object.values(PRIORIDADES)) byPriority[prioridad] = 0;

  cases.forEach((c) => {
    if (byStatus[c.estado] !== undefined) byStatus[c.estado]++;
    if (byPriority[c.prioridad] !== undefined) byPriority[c.prioridad]++;
  });

  const statusColors = {
    Abierto: '#3b82f6',
    'En Progreso': '#f59e0b',
    Resuelto: '#10b981',
    Cerrado: '#6b7280',
  };

  const priorityColors = {
    Alta: '#ef4444',
    Media: '#f59e0b',
    Baja: '#10b981',
  };

  const recentCases = [...cases]
    .sort((a, b) => new Date(b.actualizadoEn || b.creadoEn) - new Date(a.actualizadoEn || a.creadoEn))
    .slice(0, 5);

  return (
    <div className="dashboard">
      <h2 className="page-title">Dashboard</h2>

      <div className="stats-grid">
        <div className="stat-card stat-total">
          <div className="stat-number">{totalCases}</div>
          <div className="stat-label">Total de Casos</div>
        </div>
        {Object.entries(byStatus).map(([status, count]) => (
          <div key={status} className="stat-card" style={{ borderLeftColor: statusColors[status] }}>
            <div className="stat-number">{count}</div>
            <div className="stat-label">{status}</div>
          </div>
        ))}
      </div>

      <div className="dashboard-sections">
        <div className="dashboard-section">
          <h3>Por Prioridad</h3>
          <div className="priority-bars">
            {Object.entries(byPriority).map(([priority, count]) => (
              <div key={priority} className="priority-bar-row">
                <span className="priority-label">{priority}</span>
                <div className="priority-bar-track">
                  <div
                    className="priority-bar-fill"
                    style={{
                      width: totalCases > 0 ? `${(count / totalCases) * 100}%` : '0%',
                      background: priorityColors[priority],
                    }}
                  />
                </div>
                <span className="priority-count">{count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="dashboard-section">
          <h3>
            Actividad Reciente
            <button className="btn-text" onClick={() => onNavigate('cases')}>
              Ver todos →
            </button>
          </h3>
          {recentCases.length === 0 ? (
            <p className="empty-text">No hay casos registrados</p>
          ) : (
            <div className="recent-list">
              {recentCases.map((c) => (
                <div key={c.id} className="recent-item" onClick={() => onNavigate('detail', c.id)}>
                  <span
                    className="priority-dot"
                    style={{ background: priorityColors[c.prioridad] || '#6b7280' }}
                  />
                  <div className="recent-info">
                    <span className="recent-client">{c.clienteId || 'Sin cliente'}</span>
                    <span className="recent-meta">{c.id}</span>
                  </div>
                  <span className={`status-badge status-${c.estado?.toLowerCase().replace(' ', '-')}`}>
                    {c.estado}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
