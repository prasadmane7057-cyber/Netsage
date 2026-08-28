import React from 'react';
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

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

export const OsiChart = ({ osiCounts = {} }) => {
  const defaultLayers = [
    'Layer 1 - Physical',
    'Layer 2 - Data Link',
    'Layer 3 - Network',
    'Layer 4 - Transport',
    'Layer 5 - Session',
    'Layer 7 - Application',
  ];

  const labels = defaultLayers.map(l => l.split(' - ')[0]);
  const dataValues = defaultLayers.map(l => osiCounts[l] || 0);

  const data = {
    labels,
    datasets: [
      {
        label: 'Troubleshooting Cases Count',
        data: dataValues,
        backgroundColor: [
          'rgba(244, 63, 94, 0.75)',   // L1 Rose
          'rgba(59, 130, 246, 0.75)',  // L2 Blue
          'rgba(6, 182, 212, 0.75)',   // L3 Cyan
          'rgba(245, 158, 11, 0.75)',  // L4 Amber
          'rgba(168, 85, 247, 0.75)',  // L5 Purple
          'rgba(16, 185, 129, 0.75)',  // L7 Emerald
        ],
        borderColor: [
          '#f43f5e',
          '#3b82f6',
          '#06b6d4',
          '#f59e0b',
          '#a855f7',
          '#10b981',
        ],
        borderWidth: 1.5,
        borderRadius: 6,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: '#0f172a',
        titleColor: '#38bdf8',
        bodyColor: '#f1f5f9',
        borderColor: '#334155',
        borderWidth: 1,
        padding: 10,
      },
    },
    scales: {
      x: {
        grid: { color: '#1e293b' },
        ticks: { color: '#94a3b8', font: { family: 'Fira Code', size: 11 } },
      },
      y: {
        grid: { color: '#1e293b' },
        ticks: { color: '#94a3b8', stepSize: 2 },
        beginAtZero: true,
      },
    },
  };

  return (
    <div className="h-64 w-full">
      <Bar data={data} options={options} />
    </div>
  );
};