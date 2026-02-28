import { STORAGE_KEYS } from './constants.js';

/**
 * Obtiene la URL del Apps Script desde chrome.storage
 */
async function getWebAppUrl() {
  const { [STORAGE_KEYS.SETTINGS]: settings } = await chrome.storage.local.get(STORAGE_KEYS.SETTINGS);
  return settings?.webAppUrl || '';
}

/**
 * Realiza una petición al Apps Script Web App
 * Usa Content-Type: text/plain para evitar CORS preflight
 */
async function apiRequest(action, params = {}) {
  const url = await getWebAppUrl();
  if (!url) throw new Error('URL del Apps Script no configurada. Ve a Configuración para agregarla.');

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain' },
    body: JSON.stringify({ action, ...params }),
  });

  if (!response.ok) {
    throw new Error(`Error HTTP ${response.status}: ${response.statusText}`);
  }

  const result = await response.json();

  if (!result.success) {
    throw new Error(result.error || 'Error en la respuesta del servidor');
  }

  return result;
}

export async function getAllCases() {
  return apiRequest('getAll');
}

export async function createCase(caseData) {
  return apiRequest('create', { caso: caseData });
}

export async function updateCase(id, updates) {
  return apiRequest('update', { id, updates });
}

export async function deleteCase(id) {
  return apiRequest('delete', { id });
}

export async function searchCases(query) {
  return apiRequest('search', { query });
}

export async function getCaseHistory(casoId) {
  return apiRequest('getHistory', { casoId });
}
