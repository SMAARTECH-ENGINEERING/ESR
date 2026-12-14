import { useEffect, useState } from 'react';
import api from '../utils/api';

// Tank list for filters and report pickers. Uses the dashboard endpoint
// because it is readable by both roles.
export default function useTanks({ enabled = true } = {}) {
  const [tanks, setTanks] = useState([]);
  const [loading, setLoading] = useState(enabled);

  useEffect(() => {
    if (!enabled) return undefined;
    let active = true;
    api.get('/dashboard')
      .then((res) => { if (active) setTanks(res.data.data?.tanks || []); })
      .catch(() => { if (active) setTanks([]); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [enabled]);

  return { tanks, loading };
}
