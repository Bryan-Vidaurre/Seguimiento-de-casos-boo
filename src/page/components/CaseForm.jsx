import React, { useState, useEffect } from 'react';
import { ESTADOS_LIST, PRIORIDADES_LIST } from '../../shared/constants';

export default function CaseForm({ initialData, onSubmit, onCancel }) {
  const isEditing = !!initialData;

  const [form, setForm] = useState({
    clienteId: '',
    estado: 'Abierto',
    prioridad: 'Media',
    descripcion: '',
    notas: '',
    ultimoContacto: new Date().toISOString().slice(0, 16),
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (initialData) {
      setForm({
        clienteId: initialData.clienteId || '',
        estado: initialData.estado || 'Abierto',
        prioridad: initialData.prioridad || 'Media',
        descripcion: initialData.descripcion || '',
        notas: initialData.notas || '',
        ultimoContacto: initialData.ultimoContacto
          ? new Date(initialData.ultimoContacto).toISOString().slice(0, 16)
          : new Date().toISOString().slice(0, 16),
      });
    }
  }, [initialData]);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.clienteId.trim()) {
      setError('El ID del cliente es requerido');
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const data = {
        ...form,
        ultimoContacto: new Date(form.ultimoContacto).toISOString(),
      };

      if (isEditing) {
        await onSubmit(initialData.id, data);
      } else {
        await onSubmit(data);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="case-form-container">
      <div className="form-header">
        <h2>{isEditing ? 'Editar Caso' : 'Nuevo Caso'}</h2>
        <button className="btn btn-back" onClick={onCancel}>&times; Cerrar</button>
      </div>

      {error && <div className="form-error">{error}</div>}

      <form onSubmit={handleSubmit} className="case-form">
        <div className="form-group">
          <label htmlFor="clienteId">ID Cliente *</label>
          <input
            id="clienteId"
            type="text"
            value={form.clienteId}
            onChange={handleChange('clienteId')}
            placeholder="Ej: CLI-001"
            required
          />
        </div>

        <div className="form-row-2">
          <div className="form-group">
            <label htmlFor="estado">Estado</label>
            <select id="estado" value={form.estado} onChange={handleChange('estado')}>
              {ESTADOS_LIST.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="prioridad">Prioridad</label>
            <select id="prioridad" value={form.prioridad} onChange={handleChange('prioridad')}>
              {PRIORIDADES_LIST.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="ultimoContacto">Último Contacto</label>
          <input
            id="ultimoContacto"
            type="datetime-local"
            value={form.ultimoContacto}
            onChange={handleChange('ultimoContacto')}
          />
        </div>

        <div className="form-group">
          <label htmlFor="descripcion">Descripción</label>
          <textarea
            id="descripcion"
            rows="3"
            value={form.descripcion}
            onChange={handleChange('descripcion')}
            placeholder="Describe el caso de soporte..."
          />
        </div>

        <div className="form-group">
          <label htmlFor="notas">Notas adicionales</label>
          <textarea
            id="notas"
            rows="2"
            value={form.notas}
            onChange={handleChange('notas')}
            placeholder="Notas internas..."
          />
        </div>

        <div className="form-actions">
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            Cancelar
          </button>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Guardando...' : isEditing ? 'Actualizar Caso' : 'Crear Caso'}
          </button>
        </div>
      </form>
    </div>
  );
}
