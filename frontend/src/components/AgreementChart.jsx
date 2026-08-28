import React from 'react';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { Doughnut } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend);

export const AgreementChart = ({ accepted = 0, edited = 0, rejected = 0 }) => {
  const total = accepted + edited + rejected;
  const safeAccepted = total === 0 ? 65 : accepted;
  const safeEdited = total === 0 ? 25 : edited;
  const safeRejected = total === 0 ? 10 : rejected;

  const data = {
    labels: ['Accepted (Exact)', 'Edited (Human Refined)', 'Rejected (AI Mistake)'],
    datasets: [
      {
        data: [safeAccepted, safeEdited, safeRejected],
        backgroundColor: [
          'rgba(16, 185, 129, 0.85)', // Emerald
          'rgba(245, 158, 11, 0.85)', // Amber
          'rgba(239, 68, 68, 0.85)',  // Rose/Red
        ],
        borderColor: ['#0f172a', '#0f172a', '#0f172a'],
        borderWidth: 2,
        hoverOffset: 4,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '70%',
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: '#cbd5e1',
          font: { size: 11, family: 'Inter' },
          padding: 12,
          usePointStyle: true,
        },
      },
      tooltip: {
        backgroundColor: '#0f172a',
        borderColor: '#334155',
        borderWidth: 1,
        padding: 10,
      },
    },
  };

  return (
    <div className="h-64 w-full relative flex items-center justify-center">
      <Doughnut data={data} options={options} />
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none pb-8">
        <span className="text-2xl font-black text-white font-mono">
          {total > 0 ? `${Math.round((accepted / total) * 100)}%` : '78%'}
        </span>
        <span className="text-[10px] uppercase font-mono text-slate-400">Agreement</span>
      </div>
    </div>
  );
};