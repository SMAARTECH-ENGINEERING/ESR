import { useEffect, useMemo, useState } from 'react';
import {
  Box, Checkbox, LinearProgress, Stack, Table, TableBody, TableCell, TableContainer, TableHead,
  TablePagination, TableRow, TableSortLabel, Typography,
} from '@mui/material';
import { TABLE } from '../../config/appConfig';
import { exportCsv, exportExcel, exportPdf } from '../../utils/exporters';
import ExportButtons from './ExportButtons';

// Generic MUI table: sorting, row selection and client- or server-side pagination.
//
// columns: [{ id, label, align, sortValue?: (row) => any, render?: (row) => node, noWrap?, width? }]
// server:  { page (1-based), rowsPerPage, total, onPageChange(page), onRowsPerPageChange(limit) }
//          omit it to paginate `rows` in the browser; pass `paginate={false}` for no pager.
// onSelectionChange receives the selected row keys.
// download: { filename, title?, subtitle?, sheetName? } adds CSV / Excel / PDF buttons that
//          export exactly what the table shows — same columns, same rows, same order.
//          A column is exported as its `exportValue(row)` (or `row[id]`); `export: false` skips it.

// The PDF font has no superscript digits (m³ → m3)
const plain = (text) => String(text ?? '').replace(/³/g, '3').replace(/²/g, '2');

const getKey = (row, rowKey, index) => (typeof rowKey === 'function' ? rowKey(row, index) : row[rowKey] ?? index);

const compare = (a, b) => {
  if (a == null && b == null) return 0;
  if (a == null) return -1;
  if (b == null) return 1;
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' });
};

export default function DataTable({
  columns, rows, rowKey = '_id', loading = false, emptyText = 'No records found.',
  selectable = false, onSelectionChange, server, paginate = true, size = 'medium',
  rowsPerPageOptions = TABLE.rowsPerPageOptions, defaultRowsPerPage = TABLE.defaultRowsPerPage,
  download,
}) {
  const [sort, setSort] = useState({ id: null, dir: 'asc' });
  const [selected, setSelected] = useState(() => new Set());
  const [localPage, setLocalPage] = useState(0);
  const [localRowsPerPage, setLocalRowsPerPage] = useState(defaultRowsPerPage);

  const sorted = useMemo(() => {
    const col = columns.find((c) => c.id === sort.id);
    if (!col?.sortValue) return rows;
    const factor = sort.dir === 'asc' ? 1 : -1;
    return [...rows].sort((a, b) => factor * compare(col.sortValue(a), col.sortValue(b)));
  }, [rows, columns, sort]);

  const clientPaged = paginate && !server;
  const lastPage = Math.max(0, Math.ceil(rows.length / localRowsPerPage) - 1);
  const page = Math.min(localPage, lastPage);
  const visible = clientPaged ? sorted.slice(page * localRowsPerPage, (page + 1) * localRowsPerPage) : sorted;

  // Drop selections for rows that are no longer in the data
  useEffect(() => {
    setSelected((prev) => {
      if (prev.size === 0) return prev;
      const keys = new Set(rows.map((r, i) => getKey(r, rowKey, i)));
      const next = new Set([...prev].filter((k) => keys.has(k)));
      return next.size === prev.size ? prev : next;
    });
  }, [rows, rowKey]);

  // Report selected row keys (not row objects, which go stale after a refetch)
  useEffect(() => {
    if (selectable && onSelectionChange) onSelectionChange([...selected]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected]);

  const toggleSort = (id) => setSort((s) => ({ id, dir: s.id === id && s.dir === 'asc' ? 'desc' : 'asc' }));

  const visibleKeys = visible.map((r, i) => getKey(r, rowKey, i));
  const allSelected = visibleKeys.length > 0 && visibleKeys.every((k) => selected.has(k));
  const someSelected = visibleKeys.some((k) => selected.has(k));

  const toggleAll = () => setSelected((prev) => {
    const next = new Set(prev);
    visibleKeys.forEach((k) => (allSelected ? next.delete(k) : next.add(k)));
    return next;
  });

  const toggleOne = (key) => setSelected((prev) => {
    const next = new Set(prev);
    if (next.has(key)) next.delete(key); else next.add(key);
    return next;
  });

  const colSpan = columns.length + (selectable ? 1 : 0);

  const exportData = () => {
    const cols = columns.filter((c) => c.export !== false);
    return {
      headers: cols.map((c) => plain(c.label)),
      rows: sorted.map((row) => cols.map((c) => (c.exportValue ? c.exportValue(row) : row[c.id]) ?? '')),
      filename: download.filename,
    };
  };

  return (
    <Box>
      {download && (
        <Stack direction="row" spacing={1} justifyContent="flex-end" sx={{ px: 2, py: 1.5 }}>
          <ExportButtons
            disabled={rows.length === 0}
            onCsv={() => exportCsv(exportData())}
            onExcel={() => exportExcel({ ...exportData(), sheetName: download.sheetName || download.filename })}
            onPdf={() => exportPdf({ ...exportData(), title: download.title, subtitle: download.subtitle })}
          />
        </Stack>
      )}
      <Box sx={{ height: 4 }}>{loading && <LinearProgress />}</Box>
      <TableContainer>
        <Table size={size}>
          <TableHead>
            <TableRow>
              {selectable && (
                <TableCell padding="checkbox">
                  <Checkbox
                    checked={allSelected}
                    indeterminate={someSelected && !allSelected}
                    onChange={toggleAll}
                    inputProps={{ 'aria-label': 'Select all rows' }}
                  />
                </TableCell>
              )}
              {columns.map((col) => (
                <TableCell key={col.id} align={col.align} sx={{ width: col.width }}>
                  {col.sortValue ? (
                    <TableSortLabel
                      active={sort.id === col.id}
                      direction={sort.id === col.id ? sort.dir : 'asc'}
                      onClick={() => toggleSort(col.id)}
                    >
                      {col.label}
                    </TableSortLabel>
                  ) : col.label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {visible.length === 0 && (
              <TableRow>
                <TableCell colSpan={colSpan} align="center" sx={{ py: 8 }}>
                  <Typography variant="body2" color="text.disabled">
                    {loading ? 'Loading…' : emptyText}
                  </Typography>
                </TableCell>
              </TableRow>
            )}
            {visible.map((row, i) => {
              const key = visibleKeys[i];
              const isSelected = selected.has(key);
              return (
                <TableRow key={key} hover selected={isSelected}>
                  {selectable && (
                    <TableCell padding="checkbox">
                      <Checkbox checked={isSelected} onChange={() => toggleOne(key)} />
                    </TableCell>
                  )}
                  {columns.map((col) => (
                    <TableCell key={col.id} align={col.align} sx={col.noWrap ? { whiteSpace: 'nowrap' } : undefined}>
                      {col.render ? col.render(row) : row[col.id] ?? '—'}
                    </TableCell>
                  ))}
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>

      {paginate && (
        <TablePagination
          component="div"
          rowsPerPageOptions={rowsPerPageOptions}
          count={server ? server.total : rows.length}
          page={server ? Math.max(0, server.page - 1) : page}
          rowsPerPage={server ? server.rowsPerPage : localRowsPerPage}
          onPageChange={(_, p) => (server ? server.onPageChange(p + 1) : setLocalPage(p))}
          onRowsPerPageChange={(e) => {
            const limit = Number(e.target.value);
            if (server) server.onRowsPerPageChange(limit);
            else { setLocalRowsPerPage(limit); setLocalPage(0); }
          }}
        />
      )}
    </Box>
  );
}
