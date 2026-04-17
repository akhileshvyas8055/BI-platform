import { useAuth } from '../context/AuthContext';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import client from '../api/client';

export default function Topbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activityCount, setActivityCount] = useState(0);

  useEffect(() => {
    const fetchCount = async () => {
      try {
        const res = await client.get('/activity-logs');
        const recent = res.data.filter(log => (Date.now() - new Date(log.createdAt).getTime()) < 3600000);
        setActivityCount(recent.length);
      } catch { /* ignore */ }
    };
    fetchCount();
    const interval = setInterval(fetchCount, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex items-center justify-between bg-white/70 backdrop-blur-xl border-b border-slate-200/60 px-8 py-4 sticky top-0 z-10">
      <div className="animate-fade-in">
        <h2 className="text-xl font-bold tracking-tight text-slate-800">
          Welcome back, <span className="text-brand-600">{user?.name || 'User'}</span> 👋
        </h2>
        <div className="flex items-center mt-1 space-x-2">
          <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${
            user?.role === 'ADMIN' ? 'bg-red-100 text-red-700' : 
            user?.role === 'ANALYST' ? 'bg-purple-100 text-purple-700' : 
            'bg-slate-100 text-slate-600'
          }`}>
            {user?.role}
          </span>
        </div>
      </div>
      <div className="flex items-center space-x-2.5">
        {/* Status */}
        <div className="hidden lg:flex items-center text-xs font-medium text-slate-500 bg-slate-50/80 px-3.5 py-2 rounded-xl border border-slate-200/60">
          <div className="w-2 h-2 rounded-full bg-emerald-500 mr-2 animate-pulse"></div>
          All Systems Online
        </div>
        
        {/* Notification Bell */}
        <button 
          onClick={() => navigate('/activity')}
          className="relative w-10 h-10 rounded-xl bg-slate-50/80 border border-slate-200/60 flex items-center justify-center hover:bg-slate-100 transition-all hover:scale-105"
        >
          <svg className="w-[18px] h-[18px] text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"></path></svg>
          {activityCount > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-brand-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow-lg shadow-brand-600/30 animate-scale-in">
              {activityCount > 9 ? '9+' : activityCount}
            </span>
          )}
        </button>

        {/* User Avatar + Logout */}
        <div className="flex items-center space-x-2 pl-2.5 ml-1 border-l border-slate-200/60">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-purple-600 text-white flex items-center justify-center font-bold text-sm shadow-md shadow-brand-500/20">
            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <button onClick={logout} className="text-xs font-semibold text-slate-500 hover:text-slate-800 px-3 py-2 rounded-lg hover:bg-slate-100 transition-all">
            Log out
          </button>
        </div>
      </div>
    </div>
  );
}
