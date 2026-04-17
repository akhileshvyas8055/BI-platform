import React, { useState, useEffect, useRef } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';
import client from '../api/client';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function SalesLineChart({ chartType = 'line' }) {
  const [chartData, setChartData] = useState(null);
  const chartRef = useRef(null);

  useEffect(() => {
    const fetchTrend = async () => {
      try {
        const res = await client.get('/analytics/sales-trend');
        const data = res.data;
        
        // Aggregate by month because multiple entries might exist
        const monthlyData = {};
        data.forEach(item => {
          monthlyData[item.month] = (monthlyData[item.month] || 0) + Number(item.revenue || 0);
        });

        const labels = Object.keys(monthlyData).slice(-12); // Last 12 entries
        const values = Object.values(monthlyData).slice(-12);

        setChartData({
          labels,
          datasets: [
            {
              label: 'Generated Revenue',
              data: values,
              borderColor: 'rgba(99, 102, 241, 1)', // Indigo solid line
              backgroundColor: chartType === 'bar' ? 'rgba(99, 102, 241, 0.9)' : (context) => {
                const ctx = context.chart.ctx;
                const gradient = ctx.createLinearGradient(0, 0, 0, 300);
                gradient.addColorStop(0, 'rgba(99, 102, 241, 0.5)'); // Top
                gradient.addColorStop(1, 'rgba(99, 102, 241, 0.0)'); // Bottom
                return gradient;
              },
              borderWidth: 3,
              tension: 0.4,
              fill: true,
              borderRadius: chartType === 'bar' ? 6 : 0,
              pointBackgroundColor: 'white',
              pointBorderColor: 'rgba(99, 102, 241, 1)',
              pointBorderWidth: 2,
              pointRadius: 5,
              pointHoverRadius: 8,
            },
          ],
        });
      } catch (err) {
        console.error('Error fetching sales trend', err);
      }
    };
    fetchTrend();
  }, [chartType]);

  if (!chartData) return <div className="h-64 flex items-center justify-center text-slate-400 font-medium">Analyzing growth patterns...</div>;

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index',
      intersect: false,
    },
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
            return ` ${context.dataset.label}: ${new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(context.parsed.y)}`;
          }
        }
      }
    },
    scales: {
      y: { 
        grid: { color: '#f1f5f9', drawBorder: false },
        border: { display: false },
        ticks: { font: { family: 'Inter', color: '#64748b' } }
      },
      x: { 
        grid: { display: false },
        border: { display: false },
        ticks: { font: { family: 'Inter', color: '#64748b' } }
      }
    }
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 h-full flex flex-col group">
      <div className="h-72 w-full transition-opacity opacity-90 group-hover:opacity-100">
        {chartType === 'line' ? (
          <Line ref={chartRef} data={chartData} options={options} />
        ) : (
          <Bar ref={chartRef} data={chartData} options={options} />
        )}
      </div>
    </div>
  );
}
