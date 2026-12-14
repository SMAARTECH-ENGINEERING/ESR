import { Typography } from '@mui/material';
import DataTable from '../Common/DataTable';
import SectionCard from '../Common/SectionCard';
import { FLOW_UNIT, VOLUME_UNIT, fmtFlow, fmtVolume } from '../../utils/units';

// Per-day rows shared by the weekly and monthly reports.
// `download` ({ filename, title, subtitle, sheetName }) adds the CSV / Excel / PDF buttons;
// the files contain the same columns and values as the table.

const columns = [
  { id: 'date', label: 'Date', sortValue: (d) => d.date, render: (d) => <Typography variant="body2" fontWeight={600}>{d.date}</Typography> },
  {
    id: 'dailyTotal',
    label: `Daily Total (${VOLUME_UNIT})`,
    sortValue: (d) => d.dailyTotal,
    exportValue: (d) => fmtVolume(d.dailyTotal),
    render: (d) => <Typography variant="body2" fontWeight={700} color="info.main">{fmtVolume(d.dailyTotal) ?? '—'}</Typography>,
  },
  {
    id: 'avgFlowRate',
    label: `Avg Flow (${FLOW_UNIT})`,
    sortValue: (d) => d.avgFlowRate,
    exportValue: (d) => fmtFlow(d.avgFlowRate),
    render: (d) => <Typography variant="body2" color="success.main">{fmtFlow(d.avgFlowRate) ?? '—'}</Typography>,
  },
  {
    id: 'maxFlowRate',
    label: `Max Flow (${FLOW_UNIT})`,
    sortValue: (d) => d.maxFlowRate,
    exportValue: (d) => fmtFlow(d.maxFlowRate),
    render: (d) => <Typography variant="body2" color="warning.main">{fmtFlow(d.maxFlowRate) ?? '—'}</Typography>,
  },
  { id: 'totalReadings', label: 'Readings', sortValue: (d) => d.totalReadings },
];

export default function DailyBreakdownTable({ days, emptyText = 'No data', download }) {
  return (
    <SectionCard title="Daily Breakdown" disablePadding>
      <DataTable columns={columns} rows={days} rowKey="date" paginate={false} size="small" emptyText={emptyText} download={download} />
    </SectionCard>
  );
}
