import { Button } from '@mui/material';
import DescriptionIcon from '@mui/icons-material/Description';
import GridOnIcon from '@mui/icons-material/GridOn';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';

// CSV / Excel / PDF buttons — only the handlers you pass are rendered.
export default function ExportButtons({ onCsv, onExcel, onPdf, disabled = false }) {
  const common = { size: 'small', variant: 'outlined', disabled };
  return (
    <>
      {onCsv && <Button {...common} color="info" startIcon={<DescriptionIcon />} onClick={onCsv}>CSV</Button>}
      {onExcel && <Button {...common} color="success" startIcon={<GridOnIcon />} onClick={onExcel}>Excel</Button>}
      {onPdf && <Button {...common} color="error" startIcon={<PictureAsPdfIcon />} onClick={onPdf}>PDF</Button>}
    </>
  );
}
