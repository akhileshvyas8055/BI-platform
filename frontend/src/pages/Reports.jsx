import React, { useState } from 'react';
import client from '../api/client';

export default function Reports() {
  const [downloading, setDownloading] = useState(null);

  const reports = [
    { id: 'sales-trend', name: 'Sales Trend Report', description: 'Monthly revenue and order trends across all datasets', icon: '📈', endpoint: '/reports/sales-trend.csv' },
    { id: 'overview', name: 'KPI Summary Report', description: 'Key performance indicators snapshot (Revenue, Orders, Customers)', icon: '📊', endpoint: '/analytics/overview' },
    { id: 'region', name: 'Regional Sales Report', description: 'Revenue breakdown by region, country, or city', icon: '🌍', endpoint: '/analytics/region-sales' },
    { id: 'products', name: 'Top Products Report', description: 'Top 5 performing items by total revenue', icon: '🏆', endpoint: '/analytics/top-products' },
  ];

  const handleCSVDownload = async (report) => {
    setDownloading(report.id);
    try {
      if (report.id === 'sales-trend') {
        // This endpoint returns CSV directly
        const res = await client.get(report.endpoint, { responseType: 'blob' });
        const url = window.URL.createObjectURL(new Blob([res.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `${report.id}.csv`);
        document.body.appendChild(link);
        link.click();
        link.remove();
      } else {
        // JSON endpoints – convert to CSV manually
        const res = await client.get(report.endpoint);
        const data = Array.isArray(res.data) ? res.data : [res.data];
        if (data.length === 0) { alert('No data to export'); return; }

        const headers = Object.keys(data[0]);
        const csvContent = [
          headers.join(','),
          ...data.map(row => headers.map(h => JSON.stringify(row[h] ?? '')).join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `${report.id}.csv`);
        document.body.appendChild(link);
        link.click();
        link.remove();
      }
    } catch (err) {
      alert('Export failed: ' + (err.response?.data?.message || 'Could not generate report'));
    } finally {
      setDownloading(null);
    }
  };

  return (
    <div className="max-w-4xl mx-auto pb-12">
      <div className="mb-8">
        <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">Reports & Exports</h2>
        <p className="text-slate-500 mt-1">Download your business data as CSV files for offline analysis.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {reports.map((report) => (
          <div key={report.id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all group">
            <div className="flex items-start justify-between">
              <div className="flex items-start">
                <div className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center mr-4 text-xl group-hover:scale-110 transition-transform">
                  {report.icon}
                </div>
                <div>
                  <h3 className="font-bold text-slate-800">{report.name}</h3>
                  <p className="text-sm text-slate-500 mt-1 leading-relaxed">{report.description}</p>
                </div>
              </div>
            </div>
            <button
              onClick={() => handleCSVDownload(report)}
              disabled={downloading === report.id}
              className="mt-5 w-full flex items-center justify-center bg-slate-900 text-white text-sm font-semibold py-2.5 rounded-xl hover:bg-slate-800 transition-all disabled:opacity-50 active:scale-[0.98]"
            >
              {downloading === report.id ? (
                <><div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2"></div> Generating...</>
              ) : (
                <><svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg> Download CSV</>
              )}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
