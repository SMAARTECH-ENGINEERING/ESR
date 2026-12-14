import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

// Shared file exports. `headers` is a list of column titles, `rows` a list of value arrays.

const csvCell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;

export const exportCsv = ({ headers, rows, filename }) => {
  const csv = [headers, ...rows].map((r) => r.map(csvCell).join(',')).join('\n');
  saveAs(new Blob([csv], { type: 'text/csv' }), `${filename}.csv`);
};

export const exportExcel = ({ headers, rows, sheetName, filename }) => {
  const ws = XLSX.utils.aoa_to_sheet([headers, ...rows]);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName);
  saveAs(
    new Blob([XLSX.write(wb, { bookType: 'xlsx', type: 'array' })], { type: 'application/octet-stream' }),
    `${filename}.xlsx`
  );
};

// `title` and optional `subtitle` are printed above the table.
export const exportPdf = ({ headers, rows, filename, title, subtitle, landscape = false, fontSize }) => {
  const doc = new jsPDF(landscape ? { orientation: 'landscape' } : undefined);
  let y = 15;
  if (title) {
    doc.setFontSize(14);
    doc.text(title, 14, y);
    y += 10;
  }
  if (subtitle) {
    doc.setFontSize(11);
    doc.text(subtitle, 14, y);
    y += 7;
  }
  autoTable(doc, { startY: y, head: [headers], body: rows, ...(fontSize && { styles: { fontSize } }) });
  doc.save(`${filename}.pdf`);
};
