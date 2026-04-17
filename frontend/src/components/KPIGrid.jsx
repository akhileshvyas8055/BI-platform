import React from 'react';

export default function KPIGrid({ data }) {
  const cards = [
    { label: 'Total Revenue', value: `₹${Number(data?.totalRevenue || 0).toLocaleString()}`, color: 'from-blue-500 to-indigo-600', iconBg: 'bg-blue-500/10', iconColor: 'text-blue-600', icon: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z', trend: '+12.5%', trendUp: true },
    { label: 'Total Orders', value: Number(data?.totalOrders || 0).toLocaleString(), color: 'from-violet-500 to-purple-600', iconBg: 'bg-violet-500/10', iconColor: 'text-violet-600', icon: 'M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z', trend: '+8.2%', trendUp: true },
    { label: 'Total Customers', value: Number(data?.totalCustomers || 0).toLocaleString(), color: 'from-amber-500 to-orange-600', iconBg: 'bg-amber-500/10', iconColor: 'text-amber-600', icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z', trend: '+3.1%', trendUp: true },
    { label: 'Avg Order Value', value: `₹${Number(data?.avgOrderValue || 0).toLocaleString(undefined, {maximumFractionDigits: 0})}`, color: 'from-emerald-500 to-teal-600', iconBg: 'bg-emerald-500/10', iconColor: 'text-emerald-600', icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z', trend: '+5.7%', trendUp: true }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
      {cards.map((card, idx) => (
        <div 
          key={idx} 
          className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 relative overflow-hidden group animate-fade-in"
          style={{ animationDelay: `${idx * 80}ms`, animationFillMode: 'backwards' }}
        >
          {/* Gradient accent line at top */}
          <div className={`absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r ${card.color} opacity-0 group-hover:opacity-100 transition-opacity duration-300`}></div>
          
          <div className="flex items-start justify-between mb-4">
            <div className={`w-11 h-11 rounded-xl ${card.iconBg} flex items-center justify-center ${card.iconColor}`}>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d={card.icon} />
              </svg>
            </div>
            <span className={`text-xs font-bold px-2 py-1 rounded-md ${card.trendUp ? 'text-emerald-700 bg-emerald-50' : 'text-red-700 bg-red-50'}`}>
              {card.trend}
            </span>
          </div>
          <h3 className="text-2xl font-extrabold text-slate-800 tracking-tight">{card.value}</h3>
          <p className="text-xs font-semibold text-slate-400 mt-1 uppercase tracking-wider">{card.label}</p>
        </div>
      ))}
    </div>
  );
}
