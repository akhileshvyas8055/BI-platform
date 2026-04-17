export function toCSV(rows) {
  if (!rows.length) return '';
  const headers = Object.keys(rows[0]);
  const csvRows = [headers.join(',')];

  for (const row of rows) {
    const values = headers.map((h) => JSON.stringify(row[h] ?? ''));
    csvRows.push(values.join(','));
  }

  return csvRows.join('\n');
}
