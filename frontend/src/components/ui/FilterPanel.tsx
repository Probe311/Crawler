import React from 'react';
import { CalendarToday as CalendarIcon } from '@mui/icons-material';

interface FilterPanelProps {
  period: string;
  onPeriodChange: (period: string) => void;
}

const FilterPanel: React.FC<FilterPanelProps> = ({ period, onPeriodChange }) => {
  const periods = [
    'Derniers 7 jours',
    'Derniers 30 jours',
    'Derniers 3 mois',
    'Dernière année'
  ];

  return (
    <div className="flex items-center gap-2">
      <select
        value={period}
        onChange={(e) => onPeriodChange(e.target.value)}
        className="px-3 py-2 border border-gray-200 rounded-lg text-sm font-bold"
      >
        <option value="Derniers 30 jours">Derniers 30 jours</option>
        <option value="Derniers 7 jours">Derniers 7 jours</option>
        <option value="Aujourd'hui">Aujourd'hui</option>
      </select>
    </div>
  );
};

export default FilterPanel;
