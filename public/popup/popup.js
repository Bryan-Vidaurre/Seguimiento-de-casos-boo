// popup.js - Vanilla JS para el popup de la extensión

document.addEventListener('DOMContentLoaded', async () => {
  await loadCases();
  await checkDetectedData();
  setupEventListeners();
  loadSettings();
});

// ---- Estado local ----
let casesData = [];

// ---- Cargar casos ----
async function loadCases() {
  try {
    const response = await chrome.runtime.sendMessage({
      type: 'CASES_GET_ALL',
      payload: {},
    });
    if (response?.success && response.data) {
      casesData = response.data;
      renderSummary(casesData);
      renderRecentCases(casesData);
    } else {
      showEmptyState('No se pudieron cargar los casos');
    }
  } catch (err) {
    console.error('Error cargando casos:', err);
    showEmptyState('Configura la URL del Apps Script para comenzar');
  }
}

// ---- Renderizar resumen ----
function renderSummary(cases) {
  const open = cases.filter((c) => c.estado === 'Abierto').length;
  const progress = cases.filter((c) => c.estado === 'En Progreso').length;
  const high = cases.filter((c) => c.prioridad === 'Alta').length;

  document.getElementById('count-open').textContent = open;
  document.getElementById('count-progress').textContent = progress;
  document.getElementById('count-high').textContent = high;
}

// ---- Renderizar lista de casos recientes ----
function renderRecentCases(cases) {
  const container = document.getElementById('cases-list');

  if (!cases || cases.length === 0) {
    showEmptyState('No hay casos registrados');
    return;
  }

  // Ordenar por fecha de actualización, más recientes primero
  const sorted = [...cases]
    .sort((a, b) => new Date(b.actualizadoEn || b.creadoEn) - new Date(a.actualizadoEn || a.creadoEn))
    .slice(0, 5);

  container.innerHTML = sorted.map((c) => getCaseItemHTML(c)).join('');
}

function getCaseItemHTML(caso) {
  const priorityColors = { Alta: '#e74c3c', Media: '#f39c12', Baja: '#27ae60' };
  const statusClasses = {
    Abierto: 'status-open',
    'En Progreso': 'status-progress',
    Resuelto: 'status-resolved',
    Cerrado: 'status-closed',
  };

  const date = caso.ultimoContacto || caso.creadoEn;
  const formattedDate = date
    ? new Date(date).toLocaleDateString('es-ES', {
        day: '2-digit',
        month: '2-digit',
        year: '2-digit',
      })
    : '---';

  return `
    <div class="case-item" data-id="${caso.id}">
      <div class="case-priority-dot" style="background: ${priorityColors[caso.prioridad] || '#95a5a6'}"></div>
      <div class="case-info">
        <div class="case-client">${escapeHTML(caso.clienteId || 'Sin cliente')}</div>
        <div class="case-meta">${escapeHTML(caso.id)} &middot; ${formattedDate}</div>
      </div>
      <span class="case-status ${statusClasses[caso.estado] || ''}">${escapeHTML(caso.estado)}</span>
    </div>
  `;
}

function showEmptyState(message) {
  document.getElementById('cases-list').innerHTML = `<p class="empty-state">${escapeHTML(message)}</p>`;
}

// ---- Detección de datos del content script ----
async function checkDetectedData() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab?.id) {
      const detected = await chrome.tabs.sendMessage(tab.id, { type: 'GET_DETECTED_DATA' });
      if (detected && detected.clienteId) {
        showDetectedBanner(detected);
      }
    }
  } catch (e) {
    // Content script no cargado en esta página, ignorar
  }
}

function showDetectedBanner(data) {
  const banner = document.getElementById('detected-banner');
  const text = document.getElementById('detected-text');
  text.textContent = `Detectado: Cliente "${data.clienteId}"`;
  banner.style.display = 'flex';

  document.getElementById('btn-create-detected').addEventListener('click', () => {
    document.getElementById('input-cliente').value = data.clienteId;
    expandForm();
  });
}

// ---- Event Listeners ----
function setupEventListeners() {
  // Toggle formulario
  document.getElementById('toggle-form').addEventListener('click', toggleForm);

  // Crear caso
  document.getElementById('btn-crear').addEventListener('click', handleCreateCase);

  // Abrir página completa
  document.getElementById('btn-full-page').addEventListener('click', () => {
    chrome.runtime.sendMessage({ type: 'OPEN_FULL_PAGE', payload: {} });
  });

  // Toggle settings
  document.getElementById('btn-settings').addEventListener('click', toggleSettings);

  // Guardar URL
  document.getElementById('btn-save-url').addEventListener('click', handleSaveUrl);
}

function toggleForm() {
  const container = document.getElementById('form-container');
  const toggle = document.getElementById('toggle-form');
  const isVisible = container.style.display !== 'none';
  container.style.display = isVisible ? 'none' : 'block';
  toggle.classList.toggle('active', !isVisible);
  toggle.textContent = isVisible ? '+ Crear Caso Rápido' : '- Cerrar formulario';
}

function expandForm() {
  const container = document.getElementById('form-container');
  const toggle = document.getElementById('toggle-form');
  container.style.display = 'block';
  toggle.classList.add('active');
  toggle.textContent = '- Cerrar formulario';
}

function toggleSettings() {
  const section = document.getElementById('settings-section');
  section.style.display = section.style.display === 'none' ? 'block' : 'none';
}

// ---- Crear caso ----
async function handleCreateCase() {
  const clienteId = document.getElementById('input-cliente').value.trim();
  const estado = document.getElementById('select-estado').value;
  const prioridad = document.getElementById('select-prioridad').value;
  const descripcion = document.getElementById('input-descripcion').value.trim();

  if (!clienteId) {
    showToast('El ID del cliente es requerido');
    return;
  }

  const btn = document.getElementById('btn-crear');
  btn.disabled = true;
  btn.textContent = 'Guardando...';

  try {
    const response = await chrome.runtime.sendMessage({
      type: 'CASES_CREATE',
      payload: { clienteId, estado, prioridad, descripcion },
    });

    if (response?.success) {
      showToast('Caso creado exitosamente');
      // Limpiar formulario
      document.getElementById('input-cliente').value = '';
      document.getElementById('input-descripcion').value = '';
      document.getElementById('select-estado').value = 'Abierto';
      document.getElementById('select-prioridad').value = 'Media';
      toggleForm();
      await loadCases();
    } else {
      showToast(response?.error || 'Error al crear el caso');
    }
  } catch (err) {
    showToast('Error: ' + err.message);
  } finally {
    btn.disabled = false;
    btn.textContent = 'Guardar Caso';
  }
}

// ---- Settings ----
async function loadSettings() {
  const { settings } = await chrome.storage.local.get('settings');
  if (settings?.webAppUrl) {
    document.getElementById('input-url').value = settings.webAppUrl;
  }
}

async function handleSaveUrl() {
  const url = document.getElementById('input-url').value.trim();
  if (!url) {
    showToast('Ingresa una URL válida');
    return;
  }

  const { settings = {} } = await chrome.storage.local.get('settings');
  settings.webAppUrl = url;
  await chrome.storage.local.set({ settings });
  showToast('URL guardada correctamente');
  toggleSettings();
  await loadCases();
}

// ---- Toast ----
function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.style.display = 'block';
  setTimeout(() => {
    toast.style.display = 'none';
  }, 2500);
}

// ---- Utilidades ----
function escapeHTML(str) {
  const div = document.createElement('div');
  div.textContent = str || '';
  return div.innerHTML;
}
