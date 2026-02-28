// content.js - Auto-detección de datos de cliente en páginas web

(function () {
  'use strict';

  let detectedData = null;

  // ---- Estrategias de detección ----
  const DETECTION_STRATEGIES = [
    // Estrategia 1: Patrones en la URL
    {
      name: 'url-pattern',
      detect: () => {
        const url = window.location.href;
        const patterns = [
          /\/(?:client|cliente|customer|caso|case|ticket)s?\/([A-Za-z0-9_-]{2,30})/i,
          /[?&](?:client_id|customer_id|case_id|cliente_id|ticket_id)=([A-Za-z0-9_-]{2,30})/i,
          /[?&](?:id|cid)=([A-Za-z0-9_-]{2,30})/i,
        ];
        for (const pattern of patterns) {
          const match = url.match(pattern);
          if (match) return { clienteId: match[1], urlOrigen: url };
        }
        return null;
      },
    },

    // Estrategia 2: Elementos DOM con atributos data-*
    {
      name: 'dom-attributes',
      detect: () => {
        const selectors = [
          '[data-client-id]',
          '[data-customer-id]',
          '[data-case-id]',
          '[data-cliente-id]',
          '[data-ticket-id]',
          '.client-id',
          '.customer-id',
          '#clientId',
          '#customerId',
          '#client-id',
        ];
        for (const selector of selectors) {
          const el = document.querySelector(selector);
          if (el) {
            const value =
              el.dataset?.clientId ||
              el.dataset?.customerId ||
              el.dataset?.caseId ||
              el.dataset?.clienteId ||
              el.dataset?.ticketId ||
              el.textContent?.trim();
            if (value && value.length >= 2 && value.length <= 30) {
              return { clienteId: value };
            }
          }
        }
        return null;
      },
    },

    // Estrategia 3: Patrones en el texto visible de la página
    {
      name: 'text-pattern',
      detect: () => {
        // Buscar en un subconjunto del texto para rendimiento
        const textSources = [
          document.title,
          ...Array.from(document.querySelectorAll('h1, h2, h3, [class*="client"], [class*="customer"], [class*="ticket"]'))
            .slice(0, 20)
            .map((el) => el.textContent),
        ];
        const bodyText = textSources.join(' ');

        const patterns = [
          /(?:client|cliente|customer)\s*(?:id|#|num|n[uú]mero)?\s*[:=#]?\s*([A-Za-z0-9_-]{2,20})/i,
          /(?:case|caso|ticket)\s*(?:id|#|num|n[uú]mero)?\s*[:=#]?\s*([A-Za-z0-9_-]{2,20})/i,
          /(?:id\s*(?:del\s+)?cliente)\s*[:=#]?\s*([A-Za-z0-9_-]{2,20})/i,
        ];
        for (const pattern of patterns) {
          const match = bodyText.match(pattern);
          if (match) return { clienteId: match[1].trim() };
        }
        return null;
      },
    },
  ];

  // ---- Ejecutar detección ----
  function runDetection() {
    for (const strategy of DETECTION_STRATEGIES) {
      try {
        const result = strategy.detect();
        if (result && result.clienteId) {
          detectedData = {
            ...result,
            urlOrigen: result.urlOrigen || window.location.href,
            detectedBy: strategy.name,
            detectedAt: new Date().toISOString(),
          };
          // Notificar al service worker
          chrome.runtime.sendMessage({
            type: 'CONTENT_DETECTED_DATA',
            payload: detectedData,
          }).catch(() => {
            // Ignorar si el SW no está disponible
          });
          return;
        }
      } catch (e) {
        // Continuar con la siguiente estrategia
      }
    }
  }

  // Escuchar peticiones del popup
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === 'GET_DETECTED_DATA') {
      sendResponse(detectedData);
    }
  });

  // Ejecutar detección después de que la página cargue
  if (document.readyState === 'complete') {
    runDetection();
  } else {
    window.addEventListener('load', () => {
      setTimeout(runDetection, 1000);
    });
  }
})();
