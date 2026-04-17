import React, { useState, useEffect } from 'react';
import client from '../api/client';
import KPIGrid from '../components/KPIGrid';
import SalesLineChart from '../components/SalesLineChart';
import RegionPieChart from '../components/RegionPieChart';
import TopProductsChart from '../components/TopProductsChart';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [salesChartType, setSalesChartType] = useState('line');
  const [regionChartType, setRegionChartType] = useState('doughnut');

  useEffect(() => {
    const fetchOverview = async () => {
      try {
        const res = await client.get('/analytics/overview');
        setData(res.data);
      } catch (err) {
        console.error('Failed to fetch overview data');
      } finally {
        setLoading(false);
      }
    };
    fetchOverview();
  }, []);

  if (loading) return (
    <div className="flex h-full items-center justify-center min-h-[60vh]">
      <div className="flex flex-col items-center">
        <div className="animate-spin w-10 h-10 border-[3px] border-brand-500 border-t-transparent rounded-full mb-4"></div>
        <p className="text-sm font-medium text-slate-400">Loading dashboard...</p>
      </div>
    </div>
  );

  const ChartToggle = ({ options, active, onChange }) => (
    <div className="flex bg-slate-100/80 p-1 rounded-lg border border-slate-200/60">
      {options.map(opt => (
        <button 
          key={opt.value}
          onClick={() => onChange(opt.value)}
          className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-all duration-200 ${
            active === opt.value 
              ? 'bg-white shadow-sm text-brand-600 ring-1 ring-slate-200/60' 
              : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );

  const SectionHeader = ({ icon, iconBg, iconColor, title, children }) => (
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-5 gap-3">
      <h3 className="text-base font-bold flex items-center text-slate-800">
        <span className={`w-8 h-8 rounded-lg ${iconBg} ${iconColor} flex items-center justify-center mr-3`}>
          {icon}
        </span>
        {title}
      </h3>
      {children}
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto pb-12 animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <h2 className="page-title">Dashboard Overview</h2>
        <p className="page-subtitle">Real-time insights and analytics for your business.</p>
      </div>
      
      {/* KPI Cards */}
      <KPIGrid data={data} />
      
      {/* Charts Row 1 */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Sales Trend */}
        <div className="lg:col-span-2 flex flex-col">
          <SectionHeader 
            icon={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 12l3-3 3 3 4-4"></path></svg>}
            iconBg="bg-indigo-50" iconColor="text-indigo-600" title="Sales Trend"
          >
            <ChartToggle 
              options={[{value: 'line', label: 'Line'}, {value: 'bar', label: 'Bar'}]} 
              active={salesChartType} onChange={setSalesChartType}
            />
          </SectionHeader>
          <div className="flex-1"><SalesLineChart chartType={salesChartType} /></div>
        </div>

        {/* Region Breakdown */}
        <div className="lg:col-span-1 flex flex-col">
          <SectionHeader 
            icon={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z"></path></svg>}
            iconBg="bg-rose-50" iconColor="text-rose-600" title="By Region"
          >
            <ChartToggle 
              options={[{value: 'doughnut', label: 'Donut'}, {value: 'pie', label: 'Pie'}]} 
              active={regionChartType} onChange={setRegionChartType}
            />
          </SectionHeader>
          <div className="flex-1"><RegionPieChart chartType={regionChartType} /></div>
        </div>
      </div>
      
      {/* Charts Row 2 */}
      <div className="mt-8">
        <SectionHeader 
          icon={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path></svg>}
          iconBg="bg-emerald-50" iconColor="text-emerald-600" title="Top Performing Items"
        />
        <TopProductsChart />
      </div>
    </div>
  );
}
