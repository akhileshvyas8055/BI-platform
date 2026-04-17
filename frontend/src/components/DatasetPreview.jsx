import React, { useState, useEffect } from 'react';
import client from '../api/client';

export default function DatasetPreview({ datasetId, datasetName, onClose }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPreview = async () => {
      try {
        const res = await client.get(`/datasets/${datasetId}/preview`);
        setData(res.data);
      } catch (err) {
        console.error('Failed to fetch preview');
      } finally {
        setLoading(false);
      }
    };
    fetchPreview();
  }, [datasetId]);

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[85vh] flex flex-col animate-in" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-100">
          <div>
            <h3 className="text-xl font-bold text-slate-900">📋 {datasetName || 'Dataset Preview'}</h3>
            <p className="text-sm text-slate-500 mt-0.5">
              {data ? `Showing ${data.totalShown} rows · ${data.columns.length} columns` : 'Loading...'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors"
          >
            <svg className="w-5 h-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
          </button>
        </div>
        
        {/* Table Body */}
        <div className="flex-1 overflow-auto p-2">
          {loading ? (
            <div className="flex h-64 items-center justify-center">
              <div className="animate-spin w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full"></div>
            </div>
          ) : !data || data.rows.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-slate-500 font-medium">No data rows found in this dataset.</p>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-slate-50 z-10">
                <tr>
                  <th className="px-4 py-2.5 text-left text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">#</th>
                  {data.columns.map((col) => (
                    <th key={col} className="px-4 py-2.5 text-left text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200 whitespace-nowrap">{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {data.rows.map((row, idx) => (
                  <tr key={idx} className="hover:bg-brand-50/30 transition-colors">
                    <td className="px-4 py-2.5 text-xs text-slate-400 font-mono">{idx + 1}</td>
                    {data.columns.map((col) => (
                      <td key={col} className="px-4 py-2.5 text-slate-700 whitespace-nowrap max-w-[200px] truncate" title={String(row[col] ?? '')}>
                        {String(row[col] ?? '—')}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
