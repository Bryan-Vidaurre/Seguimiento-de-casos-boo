import React, { useState, useMemo } from 'react';
import { ESTADOS_LIST, PRIORIDADES_LIST } from '../../shared/constants';
import { formatDate, getPriorityColor } from '../../shared/utils';

export default function CaseTable({ cases, loading, onSelectCase, onCreateNew }) {
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterPriority, setFilterPriority] = useState('');
  const [sortField, setSortField] = useState('actualizadoEn');
  const [sortAsc, setSortAsc] = useState(false);

  const filteredCases = useMemo(() => {
    let result = [...cases];

    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (c) =>
          (c.clienteId || '').toLowerCase().includes(q) ||
          (c.id || '').toLowerCase().includes(q) ||
          (c.descripcion || '').toLowerCase().includes(q)
      );
    }

    if (filterStatus) {
      result = result.filter((c) => c.estado === filterStatus);
    }

    if (filterPriority) {
      result = result.filter((c) => c.prioridad === filterPriority);
    }

    result.sort((a, b) => {
      let valA = a[sortField] || '';
      let valB = b[sortField] || '';
      if (sortField.includes('En') || sortField === 'ultimoContacto') {
        valA = new Date(valA).getTime() || 0;
        valB = new Date(valB).getTime() || 0;
      }
      if (valA < valB) return sortAsc ? -1 : 1;
      if (valA > valB) return sortAsc ? 1 : -1;
      return 0;
    });

    return result;
  }, [cases, search, filterStatus, filterPriority, sortField, sortAsc]);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  const SortIcon = ({ field }) => {
    if (sortField !== field) return <span className="sort-icon">↕</span>;
    return <span className="sort-icon active">{sortAsc ? '↑' : '↓'}</span>;
  };

  const statusClasses = {
    Abierto: 'status-abierto',
    'En Progreso': 'status-en-progreso',
    Resuelto: 'status-resuelto',
    Cerrado: 'status-cerrado',
  };

  return (
    <div className="case-table-container">
      <div className="table-header">
        <h2 className="page-title">Casos ({filteredCases.length})</h2>
        <button className="btn btn-primary" onClick={onCreateNew}>
          + Nuevo Caso
        </button>
      </div>

      <div className="table-filters">
        <input
          type="text"
          className="filter-search"
          placeholder="Buscar por cliente, ID o descripción..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="filter-select"
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="">Todos los estados</option>
          {ESTADOS_LIST.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <select
          className="filter-select"
          value={filterPriority}
          onChange={(e) => setFilterPriority(e.target.value)}
        >
          <option value="">Todas las prioridades</option>
          {PRIORIDADES_LIST.map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="loading-state">Cargando casos...</div>
      ) : filteredCases.length === 0 ? (
        <div className="empty-state-box">
          <p>{search || filterStatus || filterPriority ? 'No se encontraron casos con esos filtros' : 'No hay casos registrados'}</p>
          {!search && !filterStatus && !filterPriority && (
            <button className="btn btn-primary" onClick={onCreateNew}>Crear primer caso</button>
          )}
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="cases-table">
            <thead>
              <tr>
                <th onClick={() => handleSort('clienteId')}>Cliente <SortIcon field="clienteId" /></th>
                <th onClick={() => handleSort('estado')}>Estado <SortIcon field="estado" /></th>
                <th onClick={() => handleSort('prioridad')}>Prioridad <SortIcon field="prioridad" /></th>
                <th onClick={() => handleSort('ultimoContacto')}>Último Contacto <SortIcon field="ultimoContacto" /></th>
                <th onClick={() => handleSort('actualizadoEn')}>Actualizado <SortIcon field="actualizadoEn" /></th>
              </tr>
            </thead>
            <tbody>
              {filteredCases.map((c) => (
                <tr key={c.id} onClick={() => onSelectCase(c.id)} className="table-row">
                  <td>
                    <div className="cell-client">
                      <strong>{c.clienteId || 'Sin cliente'}</strong>
                      <span className="cell-id">{c.id}</span>
                    </div>
                  </td>
                  <td>
                    <span className={`status-badge ${statusClasses[c.estado] || ''}`}>{c.estado}</span>
                  </td>
                  <td>
                    <span className="priority-indicator">
                      <span className="priority-dot" style={{ background: getPriorityColor(c.prioridad) }} />
                      {c.prioridad}
                    </span>
                  </td>
                  <td className="cell-date">{formatDate(c.ultimoContacto)}</td>
                  <td className="cell-date">{formatDate(c.actualizadoEn)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
