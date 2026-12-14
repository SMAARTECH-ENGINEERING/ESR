import { useEffect, useState } from 'react';
import useTanks from './useTanks';

// Tank list for a report screen, with the first tank pre-selected.
export default function useReportTanks() {
  const { tanks, loading } = useTanks();
  const [selectedTank, setSelectedTank] = useState('');

  useEffect(() => {
    if (!selectedTank && tanks.length > 0) setSelectedTank(tanks[0]._id);
  }, [tanks, selectedTank]);

  const selectedTankName = tanks.find((t) => t._id === selectedTank)?.tankName;

  return { tanks, tanksLoading: loading, selectedTank, setSelectedTank, selectedTankName };
}
