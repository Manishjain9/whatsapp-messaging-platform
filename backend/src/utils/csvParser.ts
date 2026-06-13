import Papa from 'papaparse';

export interface CustomerRow {
  name?: string;
  mobile?: string;
  company?: string;
  city?: string;
  state?: string;
  email?: string;
  notes?: string;
  category?: string;
}

export const parseCSV = (fileContent: string): CustomerRow[] => {
  return new Promise((resolve, reject) => {
    Papa.parse(fileContent, {
      header: true,
      dynamicTyping: false,
      skipEmptyLines: true,
      complete: (results) => {
        resolve(results.data as CustomerRow[]);
      },
      error: (error) => {
        reject(error);
      },
    });
  });
};

export const generateCustomerCSV = (customers: any[]): string => {
  const headers = ['name', 'mobile', 'company', 'city', 'state', 'email', 'notes', 'category'];
  const rows = customers.map((c) =>
    headers.map((h) => {
      const val = c[h] || '';
      return `"${String(val).replace(/"/g, '""')}"`;
    })
  );

  return [headers.map((h) => `"${h}"`).join(','), ...rows.map((r) => r.join(','))].join('\n');
};
