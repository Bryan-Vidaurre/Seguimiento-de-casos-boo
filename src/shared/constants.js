// Estados de los casos
export const ESTADOS = {
  ABIERTO: 'Abierto',
  EN_PROGRESO: 'En Progreso',
  RESUELTO: 'Resuelto',
  CERRADO: 'Cerrado',
};

export const ESTADOS_LIST = Object.values(ESTADOS);

// Niveles de prioridad
export const PRIORIDADES = {
  ALTA: 'Alta',
  MEDIA: 'Media',
  BAJA: 'Baja',
};

export const PRIORIDADES_LIST = Object.values(PRIORIDADES);

// Tipos de mensaje para chrome.runtime communication
export const MSG = {
  GET_ALL: 'CASES_GET_ALL',
  GET_ONE: 'CASES_GET_ONE',
  CREATE: 'CASES_CREATE',
  UPDATE: 'CASES_UPDATE',
  DELETE: 'CASES_DELETE',
  SEARCH: 'CASES_SEARCH',
  GET_HISTORY: 'CASES_GET_HISTORY',
  DETECT_DATA: 'CONTENT_DETECTED_DATA',
  GET_DETECTED: 'GET_DETECTED_DATA',
  OPEN_FULL_PAGE: 'OPEN_FULL_PAGE',
  CACHE_UPDATED: 'CACHE_UPDATED',
};

// Claves de almacenamiento
export const STORAGE_KEYS = {
  CASES_CACHE: 'cases_cache',
  CACHE_TIMESTAMP: 'cases_cache_timestamp',
  SETTINGS: 'settings',
  POPUP_DRAFT: 'popup_draft',
};

// Configuración por defecto
export const DEFAULT_SETTINGS = {
  webAppUrl: '',
  cacheMaxAge: 60000, // 1 minuto
  notificationsEnabled: true,
  reminderIntervalHours: 24,
};
