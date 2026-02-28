import React, { useState, useEffect } from 'react';
import { formatDate, getPriorityColor } from '../../shared/utils';

export default function CaseDetail({ caseId, getCaseDetail, getHistory, onEdit, onBack, onDelete }) {
  const [caso, setCaso] = useState(null);
  const [historial, setHistorial] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const detail = await getCaseDetail(caseId);
        setCaso(detail.caso);
        setHistorial(detail.historial || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    if (caseId) load();
  }, [caseId, getCaseDetail]);

  if (loading) return <div className="loading-state">Cargando detalle...</div>;
  if (error) return <div className="error-state">Error: {error}</div>;
  if (!caso) return <div className="empty-state-box">Caso no encontrado</div>;

  const statusClasses = {
    Abierto: 'status-abierto',
    'En Progreso': 'status-en-progreso',
    Resuelto: 'status-resuelto',
    Cerrado: 'status-cerrado',
  };

  return (
    <div className="case-detail">
      <div className="detail-header">
        <button className="btn btn-back" onClick={onBack}>&larr; Volver</button>
        <div className="detail-actions">
          <button className="btn btn-secondary" onClick={() => onEdit(caso)}>Editar</button>
          <button
            className="btn btn-danger"
            onClick={() => {
              if (window.confirm('¿Eliminar este caso permanentemente?')) {
                onDelete(caso.id);
              }
            }}
          >
            Eliminar
          </button>
        </div>
      </div>

      <div className="detail-card">
        <div className="detail-title-row">
          <h2>Cliente: {caso.clienteId || 'Sin ID'}</h2>
          <span className={`status-badge ${statusClasses[caso.estado] || ''}`}>{caso.estado}</span>
        </div>

        <div className="detail-meta">
          <span className="detail-id">{caso.id}</span>
          <span className="priority-indicator">
            <span className="priority-dot" style={{ background: getPriorityColor(caso.prioridad) }} />
            Prioridad: {caso.prioridad}
          </span>
        </div>

        <div className="detail-fields">
          <div className="detail-field">
            <label>Descripción</label>
            <p>{caso.descripcion || 'Sin descripción'}</p>
          </div>
          <div className="detail-field">
            <label>Notas</label>
            <p>{caso.notas || 'Sin notas'}</p>
          </div>
          <div className="detail-field-row">
            <div className="detail-field">
              <label>Último Contacto</label>
              <p>{formatDate(caso.ultimoContacto)}</p>
            </div>
            <div className="detail-field">
              <label>Creado</label>
              <p>{formatDate(caso.creadoEn)}</p>
            </div>
            <div className="detail-field">
              <label>Actualizado</label>
              <p>{formatDate(caso.actualizadoEn)}</p>
            </div>
          </div>
          {caso.urlOrigen && (
            <div className="detail-field">
              <label>URL de Origen</label>
              <p className="url-text">{caso.urlOrigen}</p>
            </div>
          )}
        </div>
      </div>

      <div className="history-section">
        <h3>Historial de Cambios</h3>
        {historial.length === 0 ? (
          <p className="empty-text">Sin historial registrado</p>
        ) : (
          <div className="history-list">
            {historial.map((h, i) => (
              <div key={i} className="history-item">
                <div className="history-dot" />
                <div className="history-content">
                  <span className="history-action">{h.accion}</span>
                  {h.detalle && <span className="history-detail">{h.detalle}</span>}
                  <span className="history-date">{formatDate(h.fecha)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
