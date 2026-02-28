import { STORAGE_KEYS, DEFAULT_SETTINGS, MSG } from '../shared/constants.js';
import { getAllCases, createCase, updateCase, deleteCase, searchCases, getCaseHistory } from '../shared/api.js';
import { generateCaseId, nowISO } from '../shared/utils.js';

const CACHE_MAX_AGE = 60000; // 1 minuto

// ---- Message Router ----
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  handleMessage(message, sender).then(sendResponse);
  return true;
});

async function handleMessage(message, sender) {
  try {
    switch (message.type) {
      case MSG.GET_ALL:
        return { success: true, data: await getCachedOrFetchAll() };

      case MSG.GET_ONE: {
        const cases = await getCachedOrFetchAll();
        const found = cases.find((c) => c.id === message.payload.id);
        const history = await getCaseHistory(message.payload.id);
        return { success: true, data: { caso: found || null, historial: history?.data || [] } };
      }

      case MSG.CREATE: {
        const caseData = {
          ...message.payload,
          id: generateCaseId(),
          ultimoContacto: nowISO(),
        };
        const created = await createCase(caseData);
        await refreshCache();
        return { success: true, data: created?.data || { id: caseData.id } };
      }

      case MSG.UPDATE: {
        const updated = await updateCase(message.payload.id, message.payload.updates);
        await refreshCache();
        return { success: true, data: updated?.data };
      }

      case MSG.DELETE: {
        await deleteCase(message.payload.id);
        await refreshCache();
        return { success: true };
      }

      case MSG.SEARCH: {
        const results = await searchCases(message.payload.query);
        return { success: true, data: results?.data || [] };
      }

      case MSG.GET_HISTORY: {
        const history = await getCaseHistory(message.payload.casoId);
        return { success: true, data: history?.data || [] };
      }

      case MSG.DETECT_DATA:
        return { success: true, data: message.payload };

      case MSG.OPEN_FULL_PAGE: {
        const pageUrl = chrome.runtime.getURL('src/page/index.html');
        const params = message.payload?.caseId ? `?caseId=${encodeURIComponent(message.payload.caseId)}` : '';
        chrome.tabs.create({ url: pageUrl + params });
        return { success: true };
      }

      default:
        return { success: false, error: `Tipo de mensaje no soportado: ${message.type}` };
    }
  } catch (err) {
    console.error('[SW] Error:', err);
    return { success: false, error: err.message };
  }
}

// ---- Cache ----
async function getCachedOrFetchAll() {
  const stored = await chrome.storage.local.get([STORAGE_KEYS.CASES_CACHE, STORAGE_KEYS.CACHE_TIMESTAMP]);
  const cache = stored[STORAGE_KEYS.CASES_CACHE];
  const timestamp = stored[STORAGE_KEYS.CACHE_TIMESTAMP];

  if (cache && timestamp && (Date.now() - timestamp) < CACHE_MAX_AGE) {
    refreshCache(); // background refresh
    return cache;
  }

  return await refreshCache();
}

async function refreshCache() {
  try {
    const result = await getAllCases();
    const cases = result?.data || [];
    await chrome.storage.local.set({
      [STORAGE_KEYS.CASES_CACHE]: cases,
      [STORAGE_KEYS.CACHE_TIMESTAMP]: Date.now(),
    });
    return cases;
  } catch (err) {
    console.error('[SW] Error al refrescar caché:', err);
    const stored = await chrome.storage.local.get(STORAGE_KEYS.CASES_CACHE);
    return stored[STORAGE_KEYS.CASES_CACHE] || [];
  }
}

// ---- Alarmas y Notificaciones ----
chrome.alarms.create('check-reminders', { periodInMinutes: 60 });

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === 'check-reminders') {
    await checkForReminders();
  }
});

async function checkForReminders() {
  try {
    const stored = await chrome.storage.local.get(STORAGE_KEYS.SETTINGS);
    const settings = stored[STORAGE_KEYS.SETTINGS] || DEFAULT_SETTINGS;

    if (!settings.notificationsEnabled || !settings.webAppUrl) return;

    const cases = await refreshCache();
    const now = Date.now();
    const reminderMs = (settings.reminderIntervalHours || 24) * 60 * 60 * 1000;

    for (const caso of cases) {
      if (caso.estado === 'Cerrado' || caso.estado === 'Resuelto') continue;

      const lastContact = new Date(caso.ultimoContacto).getTime();
      if (isNaN(lastContact)) continue;

      if (now - lastContact > reminderMs) {
        chrome.notifications.create('reminder-' + caso.id, {
          type: 'basic',
          iconUrl: chrome.runtime.getURL('icons/icon128.png'),
          title: 'Caso requiere atención',
          message: `Cliente ${caso.clienteId || 'Sin ID'} - ${caso.estado} - Prioridad: ${caso.prioridad}`,
          priority: caso.prioridad === 'Alta' ? 2 : 1,
        });
      }
    }
  } catch (err) {
    console.error('[SW] Error en checkForReminders:', err);
  }
}

// Click en notificación -> abrir página completa con el caso
chrome.notifications.onClicked.addListener((notificationId) => {
  if (notificationId.startsWith('reminder-')) {
    const caseId = notificationId.replace('reminder-', '');
    chrome.tabs.create({
      url: chrome.runtime.getURL('src/page/index.html') + '?caseId=' + encodeURIComponent(caseId),
    });
  }
});

// ---- Instalación ----
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    chrome.storage.local.set({
      [STORAGE_KEYS.SETTINGS]: DEFAULT_SETTINGS,
    });
    chrome.tabs.create({ url: chrome.runtime.getURL('src/page/index.html') + '?setup=true' });
  }
});
