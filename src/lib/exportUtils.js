import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

// ── CSV ──────────────────────────────────────────────────────
export function exportCSV(rows, filename) {
  const csv = Papa.unparse(rows);
  download(csv, `${filename}.csv`, 'text/csv');
}

// ── Excel ────────────────────────────────────────────────────
export function exportExcel(rows, filename, sheetName = 'Sheet1') {
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName);
  XLSX.writeFile(wb, `${filename}.xlsx`);
}

// ── PDF ──────────────────────────────────────────────────────
export function exportPDF(rows, columns, filename, title) {
  const doc = new jsPDF({ orientation: 'landscape' });
  doc.setFillColor(8, 8, 16);
  doc.rect(0, 0, doc.internal.pageSize.width, doc.internal.pageSize.height, 'F');

  doc.setTextColor(232, 232, 240);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text(title, 14, 20);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(136, 136, 170);
  doc.text(`Generated ${new Date().toLocaleDateString('en-IN')}`, 14, 28);

  doc.autoTable({
    head: [columns.map(c => c.header)],
    body: rows.map(row => columns.map(c => row[c.key] ?? '')),
    startY: 36,
    styles: {
      fillColor:   [16, 16, 30],
      textColor:   [232, 232, 240],
      lineColor:   [255, 255, 255, 20],
      lineWidth:   0.1,
      fontStyle:   'normal',
      fontSize:    9,
      cellPadding: 4,
    },
    headStyles: {
      fillColor:  [124, 109, 255],
      textColor:  [255, 255, 255],
      fontStyle:  'bold',
    },
    alternateRowStyles: { fillColor: [22, 22, 42] },
  });

  doc.save(`${filename}.pdf`);
}

// ── Helpers ──────────────────────────────────────────────────
function download(content, filename, type) {
  const blob = new Blob([content], { type });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

// Pre-built for transactions
export function exportTransactions(transactions, format, filename = 'finflow-transactions') {
  const rows = transactions.map(t => ({
    Date:        t.date,
    Type:        t.type,
    Category:    t.category,
    Description: t.description || '',
    Amount:      t.amount,
    Recurring:   t.is_recurring ? 'Yes' : 'No',
  }));

  if (format === 'csv')   exportCSV(rows, filename);
  if (format === 'excel') exportExcel(rows, filename, 'Transactions');
  if (format === 'pdf')   exportPDF(rows, [
    { key: 'Date',        header: 'Date'        },
    { key: 'Type',        header: 'Type'        },
    { key: 'Category',    header: 'Category'    },
    { key: 'Description', header: 'Description' },
    { key: 'Amount',      header: 'Amount (₹)'  },
  ], filename, 'FinFlow — Transactions');
}
