import React, { useState, useEffect, useRef } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import client from '../api/client';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

export default function TopProductsChart() {
  const [chartData, setChartData] = useState(null);
  const chartRef = useRef(null);

  useEffect(() => {
    const fetchTopProducts = async () => {
      try {
        const res = await client.get('/analytics/top-products');
        const data = res.data;
        
        const labels = data.map(item => item.product);
        const values = data.map(item => item.revenue);

        setChartData({
          labels,
          datasets: [
            {
              label: 'Sales Revenue',
              data: values,
              backgroundColor: (context) => {
                const ctx = context.chart.ctx;
                const gradient = ctx.createLinearGradient(0, 0, 400, 0);
                gradient.addColorStop(0, 'rgba(16, 185, 129, 0.4)'); // Emerald
                gradient.addColorStop(1, 'rgba(16, 185, 129, 0.9)'); // Emerald dark
                return gradient;
              },
              borderRadius: 6,
              borderSkipped: false,
              barThickness: 24,
            },
          ],
        });
      } catch (err) {
        console.error('Error fetching top products data', err);
      }
    };
    fetchTopProducts();
  }, []);

  if (!chartData) return <div className="h-64 flex items-center justify-center text-slate-400 font-medium">Extracting product data...</div>;

  const hasData = chartData.datasets[0].data.some(val => val > 0);
  
  if (!hasData) {
    return (
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col items-center justify-center h-full min-h-[352px]">
        <svg className="w-16 h-16 text-slate-200 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path></svg>
        <p className="text-slate-500 font-medium">No product data analyzed</p>
        <p className="text-sm text-slate-400 mt-1 text-center">Dataset lacks product or category columns.</p>
      </div>
    );
  }

  const options = {
    indexAxis: 'y', // This turns the bar chart horizontally
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.9)',
        padding: 16,
        titleFont: { size: 14, family: 'Inter', weight: 'bold' },
        bodyFont: { size: 13, family: 'Inter' },
        cornerRadius: 12,
        callbacks: {
          label: (context) => {
            return ` ${context.dataset.label}: ${new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(context.parsed.x)}`;
          }
        }
      }
    },
    scales: {
      x: { 
        grid: { color: '#f1f5f9', drawBorder: false },
        border: { display: false },
        ticks: { font: { family: 'Inter', color: '#64748b' } }
      },
      y: { 
        grid: { display: false },
        border: { display: false },
        ticks: { font: { family: 'Inter', color: '#334155', weight: '500' } }
      }
    }
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 h-full flex flex-col group">
      <div className="h-72 w-full transition-opacity opacity-90 group-hover:opacity-100 pb-2">
        <Bar ref={chartRef} data={chartData} options={options} />
      </div>
    </div>
  );
}
