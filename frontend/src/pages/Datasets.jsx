import React, { useState, useEffect } from 'react';
import client from '../api/client';
import { useAuth } from '../context/AuthContext';
import DatasetPreview from '../components/DatasetPreview';

export default function Datasets() {
  const [datasets, setDatasets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [file, setFile] = useState(null);
  const [datasetName, setDatasetName] = useState('');
  const [uploading, setUploading] = useState(false);
  const [menuOpen, setMenuOpen] = useState(null);
  const [previewDataset, setPreviewDataset] = useState(null);
  const { user } = useAuth();
  
  const canUpload = user?.role === 'ADMIN' || user?.role === 'ANALYST';

  const fetchDatasets = async () => {
    try {
      const res = await client.get('/datasets');
      setDatasets(res.data);
    } catch (err) {
      console.error('Failed to fetch datasets');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDatasets();
  }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file || !canUpload) return;

    const formData = new FormData();
    formData.append('file', file);
    if (datasetName) formData.append('name', datasetName);

    try {
      setUploading(true);
      await client.post('/datasets/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setFile(null);
      setDatasetName('');
      fetchDatasets();
    } catch (err) {
      console.error('Upload failed', err);
      alert('Upload failed: ' + (err.response?.data?.message || 'Unknown error'));
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this dataset? This will remove all data points and affect live reports.')) return;
    try {
      await client.delete(`/datasets/${id}`);
      fetchDatasets();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete dataset');
    }
  };

  if (loading && datasets.length === 0) return (
    <div className="flex h-full items-center justify-center">
      <div className="animate-spin w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full"></div>
    </div>
  );

  return (
    <>
    <div className="max-w-5xl mx-auto pb-12" onClick={() => setMenuOpen(null)}>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">Data Management</h2>
          <p className="text-slate-500 mt-1">Upload and manage your business datasets.</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Upload Section */}
        <div className="lg:col-span-1 rounded-2xl bg-white border border-slate-200 shadow-sm p-6 relative overflow-hidden" onClick={(e) => e.stopPropagation()}>
          <div className="absolute top-0 right-0 p-3 opacity-10">
            <svg className="w-24 h-24 text-brand-500" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM6.293 6.707a1 1 0 010-1.414l3-3a1 1 0 011.414 0l3 3a1 1 0 01-1.414 1.414L11 5.414V13a1 1 0 11-2 0V5.414L7.707 6.707a1 1 0 01-1.414 0z" clipRule="evenodd"></path></svg>
          </div>
          <h3 className="text-xl font-bold mb-6 flex items-center">
            <span className="w-8 h-8 rounded-lg bg-brand-50 text-brand-600 flex items-center justify-center mr-3">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"></path></svg>
            </span>
            Upload Data
          </h3>
          
          {!canUpload ? (
            <div className="relative z-10 flex flex-col items-center justify-center p-6 bg-slate-50 rounded-xl border border-dashed border-slate-300 text-center">
              <svg className="w-10 h-10 text-slate-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
              <p className="text-sm font-semibold text-slate-800">Access Restricted</p>
              <p className="text-xs text-slate-500 mt-1">Only Administrators and Analysts can upload data.</p>
            </div>
          ) : (
            <form onSubmit={handleUpload} className="space-y-5 relative z-10">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Dataset Name (Optional)</label>
                <input 
                  type="text" 
                  className="w-full border border-slate-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all bg-slate-50 hover:bg-white" 
                  placeholder="e.g. Q4 Sales Data"
                  value={datasetName}
                  onChange={(e) => setDatasetName(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Upload File (CSV, XLSX)</label>
                <div className="w-full border-2 border-dashed border-slate-300 rounded-xl p-6 text-center hover:bg-slate-50 transition-colors cursor-pointer group">
                  <input 
                    type="file" 
                    className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-brand-50 file:text-brand-700 hover:file:bg-brand-100 cursor-pointer" 
                    accept=".csv, .xlsx, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                    onChange={(e) => setFile(e.target.files[0])}
                    required 
                  />
                </div>
              </div>
              <button 
                type="submit" 
                disabled={uploading || !file}
                className="w-full bg-slate-900 text-white font-semibold py-3 rounded-xl hover:bg-slate-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
              >
                {uploading ? 'Uploading...' : 'Process & Upload'}
              </button>
            </form>
          )}
        </div>

        {/* Existing Datasets */}
        <div className="lg:col-span-2 rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-xl font-bold">Existing Datasets</h3>
            <span className="bg-slate-100 text-slate-600 px-3 py-1 rounded-full text-xs font-bold">{datasets.length} files</span>
          </div>
          
          <div className="p-6">
            {datasets.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"></path></svg>
                </div>
                <p className="text-slate-500 font-medium">No datasets found.</p>
                <p className="text-sm text-slate-400 mt-1">Upload a file from the sidebar to get started.</p>
              </div>
            ) : (
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {datasets.map((dataset) => (
                  <li key={dataset.id} className="border border-slate-200 rounded-xl p-4 hover:border-brand-300 hover:shadow-md transition-all group bg-white">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center mr-3 font-bold text-xs uppercase ${dataset.sourceType === 'csv' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                          {dataset.sourceType}
                        </div>
                        <div>
                          <p className="font-bold text-slate-800 line-clamp-1">{dataset.name}</p>
                          <p className="text-xs text-slate-500 mt-0.5">{new Date(dataset.createdAt).toLocaleDateString()}</p>
                        </div>
                      </div>
                      
                      {/* Action Menu */}
                      <div className="relative">
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            setMenuOpen(menuOpen === dataset.id ? null : dataset.id);
                          }}
                          className="text-slate-400 hover:bg-slate-100 rounded-md p-1 opacity-0 group-hover:opacity-100 transition-all focus:outline-none"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"></path></svg>
                        </button>
                        
                        {menuOpen === dataset.id && (
                          <div className="absolute right-0 mt-2 w-44 bg-white rounded-xl shadow-xl border border-slate-100 py-1 z-20">
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                setPreviewDataset(dataset);
                                setMenuOpen(null);
                              }}
                              className="w-full flex items-center px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                            >
                              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path></svg>
                              View Data
                            </button>
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDelete(dataset.id);
                                setMenuOpen(null);
                              }}
                              disabled={!canUpload}
                              className="w-full flex items-center px-4 py-2 text-sm text-red-600 hover:bg-red-50 hover:font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                              Delete Data
                            </button>
                          </div>
                        )}
                      </div>

                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>

    {/* Dataset Preview Modal */}
    {previewDataset && (
      <DatasetPreview
        datasetId={previewDataset.id}
        datasetName={previewDataset.name}
        onClose={() => setPreviewDataset(null)}
      />
    )}
    </>
  );
}
