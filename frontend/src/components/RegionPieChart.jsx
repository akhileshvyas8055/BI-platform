import React, { useState, useEffect } from 'react';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { Doughnut, Pie } from 'react-chartjs-2';
import client from '../api/client';

ChartJS.register(ArcElement, Tooltip, Legend);

export default function RegionPieChart({ chartType = 'doughnut' }) {
  const [chartData, setChartData] = useState(null);

  useEffect(() => {
    const fetchRegionData = async () => {
      try {
        const res = await client.get('/analytics/region-sales');
        const data = res.data;
        // Sort by revenue descending
        const sortedData = data.sort((a, b) => b.revenue - a.revenue);
        let finalData = sortedData;
        
        // Adjustable logic: if there is too much data (more than 6 regions)
        // Keep top 5 and group the rest into 'Others' so the chart looks premium and fits well
        if (sortedData.length > 6) {
          const top5 = sortedData.slice(0, 5);
          const othersRevenue = sortedData.slice(5).reduce((sum, item) => sum + Number(item.revenue), 0);
          finalData = [...top5, { region: 'Others', revenue: othersRevenue }];
        }

        const labels = finalData.map(item => item.region);
        const values = finalData.map(item => item.revenue);

        // Premium color palette for the pie chart
        const backgroundColors = [
          'rgba(99, 102, 241, 0.85)',   // Indigo
          'rgba(14, 165, 233, 0.85)',   // Sky
          'rgba(244, 63, 94, 0.85)',    // Rose
          'rgba(34, 197, 94, 0.85)',    // Green
          'rgba(245, 158, 11, 0.85)',   // Amber
          'rgba(168, 85, 247, 0.85)',   // Purple
          'rgba(100, 116, 139, 0.85)',  // Slate
        ];
        
        const borderColors = backgroundColors.map(color => color.replace('0.85', '1'));

        setChartData({
          labels,
          datasets: [
            {
              data: values,
              backgroundColor: backgroundColors.slice(0, labels.length),
              borderColor: borderColors.slice(0, labels.length),
              borderWidth: 2,
              hoverOffset: 6,
            },
          ],
        });
      } catch (err) {
        console.error('Error fetching region sales data', err);
      }
    };
    fetchRegionData();
  }, []);

  if (!chartData) return <div className="h-64 flex items-center justify-center text-slate-400">Loading chart data...</div>;

  // Check if all values are 0 or empty
  const hasData = chartData.datasets[0].data.some(val => val > 0);
  
  if (!hasData) {
    return (
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 flex flex-col items-center justify-center h-full min-h-[352px]">
        <svg className="w-16 h-16 text-slate-200 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z"></path></svg>
        <p className="text-slate-500 font-medium">No region data available</p>
        <p className="text-sm text-slate-400 mt-1 text-center">Your dataset lacks location/region columns.</p>
      </div>
    );
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { 
        position: 'bottom',
        labels: {
          padding: 16,
          font: { family: 'Inter', size: 12 },
          usePointStyle: true,
          boxWidth: 8
        }
      },
      tooltip: {
        backgroundColor: '#0f172a',
        padding: 12,
        titleFont: { size: 14, family: 'Inter' },
        bodyFont: { size: 13, family: 'Inter' },
        callbacks: {
          label: function(context) {
            let label = context.label || '';
            if (label) {
              label += ': ';
            }
            if (context.parsed !== null) {
              label += new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(context.parsed);
            }
            return label;
          }
        }
      }
    },
    cutout: chartType === 'doughnut' ? '65%' : '0%',
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 h-full flex flex-col">
      <div className="flex-1 min-h-[320px] relative overflow-hidden flex flex-col items-center justify-center">
        <div className="w-full h-full pb-4">
          {chartType === 'doughnut' ? (
            <Doughnut data={chartData} options={options} />
          ) : (
            <Pie data={chartData} options={options} />
          )}
        </div>
        
        {/* Only show central text for doughnut */}
        {chartType === 'doughnut' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none pb-8">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest">Regions</span>
            <span className="text-2xl font-bold text-slate-800">{chartData.labels.length}</span>
          </div>
        )}
      </div>
    </div>
  );
}
