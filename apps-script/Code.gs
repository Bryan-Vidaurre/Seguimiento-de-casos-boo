/**
 * Google Apps Script - Gestor de Casos
 * Desplegado como Web App para manejar CRUD de casos en Google Sheets
 *
 * INSTRUCCIONES DE DESPLIEGUE:
 * 1. Crear una Google Sheet nueva
 * 2. Crear dos hojas: "Casos" y "Historial"
 * 3. En "Casos", agregar headers en fila 1:
 *    id | clienteId | estado | prioridad | ultimoContacto | descripcion | notas | creadoEn | actualizadoEn | urlOrigen
 * 4. En "Historial", agregar headers en fila 1:
 *    casoId | fecha | accion | detalle
 * 5. Copiar el ID del spreadsheet de la URL
 * 6. Reemplazar SPREADSHEET_ID abajo con tu ID
 * 7. Ir a Extensiones > Apps Script > pegar este código
 * 8. Desplegar > Nueva implementación > Web app
 *    - Ejecutar como: Yo
 *    - Acceso: Cualquier persona
 * 9. Copiar la URL del despliegue y pegarla en la extensión
 */

const SPREADSHEET_ID = 'TU_SPREADSHEET_ID_AQUI';
const SHEET_CASES = 'Casos';
const SHEET_HISTORY = 'Historial';

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);
    let result;

    switch (body.action) {
      case 'getAll':
        result = getAllCases();
        break;
      case 'create':
        result = createCase(body.caso);
        break;
      case 'update':
        result = updateCase(body.id, body.updates);
        break;
      case 'delete':
        result = deleteCase(body.id);
        break;
      case 'search':
        result = searchCases(body.query);
        break;
      case 'getHistory':
        result = getCaseHistory(body.casoId);
        break;
      default:
        result = { error: 'Acción no reconocida: ' + body.action };
    }

    return ContentService
      .createTextOutput(JSON.stringify({ success: true, data: result }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ success: false, error: err.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  return ContentService
    .createTextOutput(JSON.stringify({ status: 'ok', timestamp: new Date().toISOString() }))
    .setMimeType(ContentService.MimeType.JSON);
}

// ---- CRUD ----

function getAllCases() {
  const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_CASES);
  const data = sheet.getDataRange().getValues();
  if (data.length <= 1) return [];

  const headers = data[0];
  return data.slice(1).map(function(row) {
    var obj = {};
    headers.forEach(function(h, i) { obj[h] = row[i]; });
    return obj;
  });
}

function createCase(caso) {
  const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_CASES);
  const now = new Date().toISOString();
  const id = caso.id || ('CASO-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4));

  const row = [
    id,
    caso.clienteId || '',
    caso.estado || 'Abierto',
    caso.prioridad || 'Media',
    caso.ultimoContacto || now,
    caso.descripcion || '',
    caso.notas || '',
    now,
    now,
    caso.urlOrigen || ''
  ];

  sheet.appendRow(row);
  addHistory(id, 'Caso creado', 'Estado: ' + (caso.estado || 'Abierto'));

  return { id: id };
}

function updateCase(id, updates) {
  const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_CASES);
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  const idCol = headers.indexOf('id');

  for (var i = 1; i < data.length; i++) {
    if (data[i][idCol] === id) {
      for (var key in updates) {
        var col = headers.indexOf(key);
        if (col >= 0) {
          var oldVal = data[i][col];
          sheet.getRange(i + 1, col + 1).setValue(updates[key]);
          if (String(oldVal) !== String(updates[key])) {
            addHistory(id, key + ': ' + oldVal + ' -> ' + updates[key], '');
          }
        }
      }
      var updateCol = headers.indexOf('actualizadoEn');
      if (updateCol >= 0) {
        sheet.getRange(i + 1, updateCol + 1).setValue(new Date().toISOString());
      }
      return { id: id, updated: true };
    }
  }
  return { error: 'Caso no encontrado' };
}

function deleteCase(id) {
  const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_CASES);
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  const idCol = headers.indexOf('id');

  for (var i = 1; i < data.length; i++) {
    if (data[i][idCol] === id) {
      sheet.deleteRow(i + 1);
      addHistory(id, 'Caso eliminado', '');
      return { deleted: true };
    }
  }
  return { error: 'Caso no encontrado' };
}

function searchCases(query) {
  const all = getAllCases();
  const q = (query || '').toLowerCase();
  return all.filter(function(c) {
    return (c.clienteId || '').toLowerCase().indexOf(q) >= 0 ||
           (c.descripcion || '').toLowerCase().indexOf(q) >= 0 ||
           (c.estado || '').toLowerCase().indexOf(q) >= 0 ||
           (c.id || '').toLowerCase().indexOf(q) >= 0;
  });
}

function getCaseHistory(casoId) {
  const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_HISTORY);
  const data = sheet.getDataRange().getValues();
  if (data.length <= 1) return [];

  const headers = data[0];
  return data.slice(1)
    .map(function(row) {
      var obj = {};
      headers.forEach(function(h, i) { obj[h] = row[i]; });
      return obj;
    })
    .filter(function(h) { return h.casoId === casoId; })
    .reverse();
}

function addHistory(casoId, accion, detalle) {
  const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_HISTORY);
  sheet.appendRow([casoId, new Date().toISOString(), accion, detalle || '']);
}
