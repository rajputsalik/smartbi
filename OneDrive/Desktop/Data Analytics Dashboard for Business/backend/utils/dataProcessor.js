/**
 * Excel/CSV data processing - column detection, cleaning, mapping
 */

const XLSX = require('xlsx');
const { parse } = require('csv-parse/sync');
const fs = require('fs');
const path = require('path');

/**
 * Common column aliases
 */
const COLUMN_ALIASES = {

  date: [
    'date',
    'dates',
    'order date',
    'orderdate',
    'transaction date',
    'transactiondate',
    'day',
    'month',
    'year'
  ],

  sales: [
    'sales',
    'sale',
    'sales amount',
    'salesamount',
    'revenue',
    'amount',
    'total',
    'total sales',
    'totalsales',
    'revenue ($)'
  ],

  profit: [
    'profit',
    'profits',
    'profit amount',
    'profitamount',
    'margin',
    'net profit',
    'netprofit',
    'gross profit',
    'grossprofit',
    'profit ($)'
  ],

  region: [
    'region',
    'regions',
    'location',
    'state',
    'area',
    'territory'
  ],

  productCategory: [
    'category',
    'product category',
    'productcategory',
    'product_category',
    'product',
    'product type',
    'producttype',
    'type'
  ],

  quantity: [
    'quantity',
    'qty',
    'units',
    'count',
    'number'
  ],
};

/**
 * Normalize headers
 */
function normalizeHeader(str) {

  if (typeof str !== 'string') return '';

  return str
    .toLowerCase()
    .trim()
    .replace(/[_\s]+/g, ' ')
    .replace(/[^a-z0-9\s]/g, '');

}

/**
 * Find matching column
 */
function findColumn(headers, type) {

  const aliases = COLUMN_ALIASES[type] || [];

  const normalizedHeaders = headers.map((h) => ({
    raw: h,
    norm: normalizeHeader(String(h)),
  }));

  for (const alias of aliases) {

    const found = normalizedHeaders.find(({ norm }) =>
      norm === alias ||
      norm.includes(alias) ||
      alias.includes(norm)
    );

    if (found) return found.raw;
  }

  return null;
}

/**
 * Detect mapping automatically
 */
function detectColumnMapping(headers) {

  const mapping = {};

  for (const key of Object.keys(COLUMN_ALIASES)) {
    mapping[key] = findColumn(headers, key);
  }

  return mapping;
}

/**
 * Parse values safely
 */
function parseValue(val, type) {

  if (val === null || val === undefined || val === '') {
    return null;
  }

  const str = String(val).trim();

  if (!str) return null;

  // Date
  if (type === 'date') {

    // Excel numeric dates
    if (typeof val === 'number') {

      try {

        const parsed = XLSX.SSF.parse_date_code(val);

        if (parsed) {
          return new Date(
            parsed.y,
            parsed.m - 1,
            parsed.d
          );
        }

      } catch (_) {}
    }

    const d = new Date(val);

    return isNaN(d.getTime()) ? null : d;
  }

  // Numbers
  if (
    type === 'sales' ||
    type === 'profit' ||
    type === 'quantity'
  ) {

    const num = parseFloat(
      String(val).replace(/[^0-9.-]/g, '')
    );

    return isNaN(num) ? null : num;
  }

  // Strings
  if (
    type === 'region' ||
    type === 'productCategory'
  ) {

    return str || null;
  }

  return val;
}

/**
 * Map row into normalized structure
 */
function mapRow(rawRow, mapping, headers) {

  const row = {
    raw: {},
  };

  headers.forEach((h, i) => {
    row.raw[h] = rawRow[i] ?? rawRow[h];
  });

  if (mapping.date) {
    row.date = parseValue(
      row.raw[mapping.date],
      'date'
    );
  }

  if (mapping.sales) {
    row.sales = parseValue(
      row.raw[mapping.sales],
      'sales'
    );
  }

  if (mapping.profit) {
    row.profit = parseValue(
      row.raw[mapping.profit],
      'profit'
    );
  }

  if (mapping.region) {
    row.region = parseValue(
      row.raw[mapping.region],
      'region'
    );
  }

  if (mapping.productCategory) {
    row.productCategory = parseValue(
      row.raw[mapping.productCategory],
      'productCategory'
    );
  }

  if (mapping.quantity) {
    row.quantity = parseValue(
      row.raw[mapping.quantity],
      'quantity'
    );
  }

  return row;
}

/**
 * Clean row
 */
function cleanRow(row) {

  const hasSales =
    row.sales != null &&
    !isNaN(row.sales);

  const hasDate =
    row.date != null;

  if (!hasSales && !hasDate) {
    return null;
  }

  return {

    date:
      row.date || new Date(),

    sales:
      row.sales != null &&
      !isNaN(row.sales)
        ? Number(row.sales)
        : 0,

    profit:
      row.profit != null &&
      !isNaN(row.profit)
        ? Number(row.profit)
        : 0,

    region:
      row.region || 'Unknown',

    productCategory:
      row.productCategory || 'Uncategorized',

    quantity:
      row.quantity != null &&
      !isNaN(row.quantity)
        ? Number(row.quantity)
        : 0,

    raw:
      row.raw,
  };
}

/**
 * Read CSV
 */
function readCSV(filePath) {

  const content = fs.readFileSync(
    filePath,
    'utf-8'
  );

  const records = parse(content, {
    columns: false,
    skip_empty_lines: true,
    trim: true,
  });

  if (records.length === 0) {
    return {
      headers: [],
      rows: [],
    };
  }

  const headers = records[0];
  const rows = records.slice(1);

  return {
    headers,
    rows,
  };
}

/**
 * Read XLSX
 */
function readXLSX(filePath) {

  const workbook = XLSX.readFile(filePath);

  const sheetName = workbook.SheetNames[0];

  const sheet = workbook.Sheets[sheetName];

  const data = XLSX.utils.sheet_to_json(sheet, {
    header: 1,
    defval: '',
  });

  if (data.length === 0) {

    return {
      headers: [],
      rows: [],
    };
  }

  const headers = data[0];

  const rows = data.slice(1);

  return {
    headers,
    rows,
  };
}

/**
 * Main processor
 */
function processFile(filePath) {

  const ext = path.extname(filePath).toLowerCase();

  let headers;
  let rawRows;

  if (ext === '.csv') {

    const out = readCSV(filePath);

    headers = out.headers;
    rawRows = out.rows;

  } else if (
    ['.xlsx', '.xls'].includes(ext)
  ) {

    const out = readXLSX(filePath);

    headers = out.headers;
    rawRows = out.rows;

  } else {

    throw new Error(
      'Unsupported file type. Use CSV or XLSX.'
    );
  }

  if (!headers || headers.length === 0) {
    throw new Error('No headers found in file.');
  }

  const columnMapping =
    detectColumnMapping(headers);

  console.log('Headers:', headers);

  console.log(
    'Column Mapping:',
    columnMapping
  );

  const rows = [];

  for (const rawRow of rawRows) {

    const rowObj = Array.isArray(rawRow)
      ? headers.reduce(
          (o, h, i) => ({
            ...o,
            [h]: rawRow[i],
          }),
          {}
        )
      : rawRow;

    const arr = headers.map(
      (h) => rowObj[h]
    );

    const mapped = mapRow(
      arr,
      columnMapping,
      headers
    );

    const cleaned = cleanRow(mapped);

    console.log('Cleaned Row:', cleaned);

    if (cleaned) {
      rows.push(cleaned);
    }
  }

  return {

    columnMapping,

    rows,

    totalRows:
      rawRows.length,

    cleanedRows:
      rows.length,
  };
}

module.exports = {
  processFile,
  detectColumnMapping,
  COLUMN_ALIASES,
};