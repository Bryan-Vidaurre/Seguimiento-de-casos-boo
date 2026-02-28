import React, { useState } from 'react';

export default function Settings({ settings, onSave }) {
  const [form, setForm] = useState({
    webAppUrl: settings.webAppUrl || '',
    notificationsEnabled: settings.notificationsEnabled ?? true,
    reminderIntervalHours: settings.reminderIntervalHours || 24,
  });
  const [saved, setSaved] = useState(false);

  const handleSave = async () => {
    await onSave(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="settings-page">
      <h2 className="page-title">Configuración</h2>

      <div className="settings-card">
        <h3>Conexión Google Sheets</h3>
        <div className="form-group">
          <label htmlFor="webAppUrl">URL del Google Apps Script Web App</label>
          <input
            id="webAppUrl"
            type="url"
            value={form.webAppUrl}
            onChange={(e) => setForm({ ...form, webAppUrl: e.target.value })}
            placeholder="https://script.google.com/macros/s/.../exec"
          />
          <p className="field-hint">
            Esta URL se obtiene al desplegar el Apps Script como Web App.
            Consulta el archivo apps-script/Code.gs para instrucciones.
          </p>
        </div>
      </div>

      <div className="settings-card">
        <h3>Notificaciones</h3>
        <div className="form-group checkbox-group">
          <label>
            <input
              type="checkbox"
              checked={form.notificationsEnabled}
              onChange={(e) => setForm({ ...form, notificationsEnabled: e.target.checked })}
            />
            Activar notificaciones de recordatorio
          </label>
        </div>
        <div className="form-group">
          <label htmlFor="reminderHours">Recordar casos sin contacto después de (horas)</label>
          <input
            id="reminderHours"
            type="number"
            min="1"
            max="168"
            value={form.reminderIntervalHours}
            onChange={(e) => setForm({ ...form, reminderIntervalHours: parseInt(e.target.value) || 24 })}
          />
        </div>
      </div>

      <div className="settings-actions">
        <button className="btn btn-primary" onClick={handleSave}>
          Guardar Configuración
        </button>
        {saved && <span className="save-confirmation">Guardado correctamente</span>}
      </div>

      <div className="settings-card settings-info">
        <h3>Instrucciones de Configuración</h3>
        <ol>
          <li>Crear una nueva Google Sheet</li>
          <li>Crear dos hojas: <strong>"Casos"</strong> y <strong>"Historial"</strong></li>
          <li>En "Casos", agregar headers en fila 1:<br />
            <code>id | clienteId | estado | prioridad | ultimoContacto | descripcion | notas | creadoEn | actualizadoEn | urlOrigen</code>
          </li>
          <li>En "Historial", agregar headers en fila 1:<br />
            <code>casoId | fecha | accion | detalle</code>
          </li>
          <li>Ir a Extensiones → Apps Script</li>
          <li>Pegar el contenido de <code>apps-script/Code.gs</code></li>
          <li>Reemplazar <code>SPREADSHEET_ID</code> con el ID de tu sheet</li>
          <li>Desplegar → Nueva implementación → Web app</li>
          <li>Pegar la URL generada en el campo de arriba</li>
        </ol>
      </div>
    </div>
  );
}
