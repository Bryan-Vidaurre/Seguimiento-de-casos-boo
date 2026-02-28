/**
 * Genera un ID único para un caso
 */
export function generateCaseId() {
  return 'CASO-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4);
}

/**
 * Formatea una fecha ISO a formato legible en español
 */
export function formatDate(isoString) {
  if (!isoString) return '---';
  const d = new Date(isoString);
  return d.toLocaleDateString('es-ES', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Retorna el color asociado a una prioridad
 */
export function getPriorityColor(priority) {
  const colors = {
    Alta: '#e74c3c',
    Media: '#f39c12',
    Baja: '#27ae60',
  };
  return colors[priority] || '#95a5a6';
}

/**
 * Retorna la clase CSS para un badge de estado
 */
export function getStatusClass(status) {
  const map = {
    Abierto: 'status-open',
    'En Progreso': 'status-progress',
    Resuelto: 'status-resolved',
    Cerrado: 'status-closed',
  };
  return map[status] || '';
}

/**
 * Retorna la fecha actual en formato ISO
 */
export function nowISO() {
  return new Date().toISOString();
}
