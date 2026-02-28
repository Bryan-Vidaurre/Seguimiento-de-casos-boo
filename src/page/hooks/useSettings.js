import { useState, useEffect, useCallback } from 'react';
import { STORAGE_KEYS, DEFAULT_SETTINGS } from '../../shared/constants';

export function useSettings() {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  const loadSettings = useCallback(async () => {
    setLoading(true);
    const stored = await chrome.storage.local.get(STORAGE_KEYS.SETTINGS);
    setSettings(stored[STORAGE_KEYS.SETTINGS] || DEFAULT_SETTINGS);
    setLoading(false);
  }, []);

  const saveSettings = useCallback(async (newSettings) => {
    const merged = { ...settings, ...newSettings };
    await chrome.storage.local.set({ [STORAGE_KEYS.SETTINGS]: merged });
    setSettings(merged);
  }, [settings]);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  return { settings, loading, saveSettings, loadSettings };
}
