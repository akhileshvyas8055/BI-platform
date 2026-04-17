import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Sidebar() {
  const location = useLocation();
  const { user } = useAuth();
  const isActive = (path) => location.pathname === path;

  const navItem = (to, label, icon) => (
    <Link
      to={to}
      className={`flex items-center px-4 py-2.5 rounded-xl transition-all duration-200 font-medium group relative ${
        isActive(to) 
          ? 'bg-gradient-to-r from-brand-600/20 to-brand-500/10 text-white shadow-sm' 
          : 'text-slate-400 hover:bg-white/[0.06] hover:text-slate-200'
      }`}
    >
      {isActive(to) && (
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 bg-brand-400 rounded-r-full"></div>
      )}
      <svg className={`w-[18px] h-[18px] mr-3 flex-shrink-0 transition-colors ${isActive(to) ? 'text-brand-400' : 'text-slate-500 group-hover:text-slate-300'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d={icon} />
      </svg>
      <span className="text-[13px]">{label}</span>
    </Link>
  );

  return (
    <aside className="w-[260px] bg-[#0f1623] text-white min-h-screen flex flex-col border-r border-white/[0.06]">
      {/* Logo */}
      <div className="px-6 py-7 flex items-center">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center mr-3 shadow-lg shadow-brand-500/25">
          <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
        </div>
        <div>
          <h1 className="text-lg font-bold tracking-tight leading-none">Analyst<span className="text-brand-400">.</span></h1>
          <p className="text-[10px] text-slate-500 font-medium tracking-wider uppercase mt-0.5">BI Platform</p>
        </div>
      </div>

      {/* Divider */}
      <div className="mx-5 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
      
      {/* Analytics Section */}
      <div className="px-5 pt-6 flex-1">
        <p className="px-4 text-[10px] font-bold text-slate-500 uppercase tracking-[0.15em] mb-3">Analytics</p>
        <nav className="space-y-1">
          {navItem('/', 'Dashboard', 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6')}
          {navItem('/datasets', 'Datasets', 'M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4')}
          {navItem('/reports', 'Reports', 'M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z')}
        </nav>

        <p className="px-4 text-[10px] font-bold text-slate-500 uppercase tracking-[0.15em] mb-3 mt-8">System</p>
        <nav className="space-y-1">
          {navItem('/activity', 'Activity Log', 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z')}
          {user?.role === 'ADMIN' && navItem('/users', 'User Mgmt', 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z')}
          {navItem('/profile', 'My Profile', 'M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z')}
        </nav>
      </div>
      
      {/* Bottom Card */}
      <div className="px-5 pb-4">
        <div className="p-4 bg-white/[0.04] rounded-xl border border-white/[0.06]">
          <div className="flex items-center justify-between mb-3">
            <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Storage</p>
            <p className="text-[10px] text-brand-400 font-bold">45%</p>
          </div>
          <div className="w-full bg-white/[0.08] rounded-full h-1.5 mb-1">
            <div className="bg-gradient-to-r from-brand-500 to-brand-400 h-1.5 rounded-full transition-all" style={{ width: '45%' }}></div>
          </div>
          <p className="text-[10px] text-slate-500 mt-2">4.5 GB of 10 GB used</p>
        </div>
      </div>

      {/* Footer Tag */}
      <div className="py-4 text-center border-t border-white/[0.06] mt-auto">
        <p className="text-[11px] text-slate-500 font-medium">
          Created by <span className="text-slate-300 font-semibold tracking-wide">Akhilesh Vyas</span>
        </p>
      </div>
    </aside>
  );
}
