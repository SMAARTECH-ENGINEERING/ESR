import { useCallback, useEffect, useState } from 'react';
import api from '../utils/api';
import { decryptData } from '../Screens/localStorageUtils';

// Sidebar menu for the signed-in user, from GET /api/config/menu.
// Cached per login token so navigating between screens does not refetch it.
let cache = { token: null, items: null };

export default function useMenu() {
  const token = decryptData()?.token || null;
  const cached = cache.token === token ? cache.items : null;
  const [items, setItems] = useState(cached || []);
  const [loading, setLoading] = useState(!cached);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.get('/config/menu');
      const data = res.data.data || [];
      cache = { token, items: data };
      setItems(data);
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (cache.token !== token || !cache.items) load();
  }, [token, load]);

  return { items, loading, error, reload: load };
}
