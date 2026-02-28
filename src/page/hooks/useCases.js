import { useState, useEffect, useCallback } from 'react';
import { MSG } from '../../shared/constants';

function sendMessage(type, payload = {}) {
  return new Promise((resolve, reject) => {
    chrome.runtime.sendMessage({ type, payload }, (response) => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
        return;
      }
      resolve(response);
    });
  });
}

export function useCases() {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchCases = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await sendMessage(MSG.GET_ALL);
      if (response?.success) {
        setCases(response.data || []);
      } else {
        setError(response?.error || 'Error al cargar casos');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const createCase = useCallback(async (caseData) => {
    const response = await sendMessage(MSG.CREATE, caseData);
    if (response?.success) {
      await fetchCases();
      return response.data;
    }
    throw new Error(response?.error || 'Error al crear caso');
  }, [fetchCases]);

  const updateCase = useCallback(async (id, updates) => {
    const response = await sendMessage(MSG.UPDATE, { id, updates });
    if (response?.success) {
      await fetchCases();
      return response.data;
    }
    throw new Error(response?.error || 'Error al actualizar caso');
  }, [fetchCases]);

  const deleteCase = useCallback(async (id) => {
    const response = await sendMessage(MSG.DELETE, { id });
    if (response?.success) {
      await fetchCases();
      return true;
    }
    throw new Error(response?.error || 'Error al eliminar caso');
  }, [fetchCases]);

  const searchCases = useCallback(async (query) => {
    const response = await sendMessage(MSG.SEARCH, { query });
    if (response?.success) {
      return response.data || [];
    }
    throw new Error(response?.error || 'Error en búsqueda');
  }, []);

  const getCaseDetail = useCallback(async (id) => {
    const response = await sendMessage(MSG.GET_ONE, { id });
    if (response?.success) {
      return response.data;
    }
    throw new Error(response?.error || 'Error al obtener detalle');
  }, []);

  const getHistory = useCallback(async (casoId) => {
    const response = await sendMessage(MSG.GET_HISTORY, { casoId });
    if (response?.success) {
      return response.data || [];
    }
    throw new Error(response?.error || 'Error al obtener historial');
  }, []);

  useEffect(() => {
    fetchCases();
  }, [fetchCases]);

  return {
    cases,
    loading,
    error,
    fetchCases,
    createCase,
    updateCase,
    deleteCase,
    searchCases,
    getCaseDetail,
    getHistory,
  };
}
