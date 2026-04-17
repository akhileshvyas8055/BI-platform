import React, { useState, useEffect } from 'react';
import client from '../api/client';

const ACTION_ICONS = {
  USER_REGISTERED: { icon: '👤', color: 'bg-emerald-100 text-emerald-700', label: 'New Registration' },
  USER_LOGIN: { icon: '🔑', color: 'bg-blue-100 text-blue-700', label: 'User Login' },
  DATASET_UPLOADED: { icon: '📊', color: 'bg-purple-100 text-purple-700', label: 'Dataset Uploaded' },
  DATASET_DELETED: { icon: '🗑️', color: 'bg-red-100 text-red-700', label: 'Dataset Deleted' },
  ROLE_CHANGE: { icon: '🔄', color: 'bg-amber-100 text-amber-700', label: 'Role Changed' },
  USER_DELETED: { icon: '❌', color: 'bg-red-100 text-red-700', label: 'User Removed' },
};

export default function ActivityLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const res = await client.get('/activity-logs');
        setLogs(res.data);
      } catch (err) {
        console.error('Failed to fetch activity logs');
      } finally {
        setLoading(false);
      }
    };
    fetchLogs();
  }, []);

  const timeAgo = (dateStr) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const secs = Math.floor(diff / 1000);
    if (secs < 60) return 'Just now';
    const mins = Math.floor(secs / 60);
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    return `${days}d ago`;
  };

  if (loading) return (
    <div className="flex h-full items-center justify-center">
      <div className="animate-spin w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full"></div>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto pb-12">
      <div className="mb-8">
        <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">Activity Log</h2>
        <p className="text-slate-500 mt-1">Track all system events and user actions in real time.</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-bold text-slate-800">Recent Events</h3>
          <span className="bg-slate-100 text-slate-600 px-3 py-1 rounded-full text-xs font-bold">{logs.length} events</span>
        </div>

        {logs.length === 0 ? (
          <div className="text-center py-16">
            <svg className="w-16 h-16 text-slate-200 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path></svg>
            <p className="text-slate-500 font-medium">No activity logged yet.</p>
            <p className="text-sm text-slate-400 mt-1">Events will appear here as users interact with the system.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-50">
            {logs.map((log) => {
              const meta = ACTION_ICONS[log.action] || { icon: '📌', color: 'bg-slate-100 text-slate-700', label: log.action };
              return (
                <div key={log.id} className="flex items-center px-6 py-4 hover:bg-slate-50/50 transition-colors">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center mr-4 text-base ${meta.color}`}>
                    {meta.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-slate-800 text-sm">{meta.label}</p>
                    <p className="text-xs text-slate-400 mt-0.5 truncate">
                      {log.metadata && typeof log.metadata === 'object' 
                        ? Object.entries(log.metadata).map(([k, v]) => `${k}: ${v}`).join(' • ')
                        : 'System event'
                      }
                    </p>
                  </div>
                  <span className="text-xs font-medium text-slate-400 ml-4 whitespace-nowrap">{timeAgo(log.createdAt)}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
