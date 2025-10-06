import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const RatingChart = ({ stats }) => {
  const barData = {
    labels: ['1 Star', '2 Stars', '3 Stars', '4 Stars', '5 Stars'],
    datasets: [
      {
        label: 'Number of Ratings',
        data: [
          stats.distribution[1] || 0,
          stats.distribution[2] || 0,
          stats.distribution[3] || 0,
          stats.distribution[4] || 0,
          stats.distribution[5] || 0,
        ],
        backgroundColor: [
          '#ef4444',
          '#f97316',
          '#eab308',
          '#22c55e',
          '#10b981',
        ],
        borderColor: [
          '#dc2626',
          '#ea580c',
          '#ca8a04',
          '#16a34a',
          '#059669',
        ],
        borderWidth: 1,
      },
    ],
  };

  const doughnutData = {
    labels: ['1 Star', '2 Stars', '3 Stars', '4 Stars', '5 Stars'],
    datasets: [
      {
        data: [
          stats.distribution[1] || 0,
          stats.distribution[2] || 0,
          stats.distribution[3] || 0,
          stats.distribution[4] || 0,
          stats.distribution[5] || 0,
        ],
        backgroundColor: [
          '#ef4444',
          '#f97316',
          '#eab308',
          '#22c55e',
          '#10b981',
        ],
        borderColor: [
          '#dc2626',
          '#ea580c',
          '#ca8a04',
          '#16a34a',
          '#059669',
        ],
        borderWidth: 2,
      },
    ],
  };

  const barOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Rating Distribution',
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          stepSize: 1,
        },
      },
    },
  };

  const doughnutOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'bottom',
      },
      title: {
        display: true,
        text: 'Rating Percentage',
      },
    },
  };

  if (stats.total_feedback === 0) {
    return (
      <div className="text-center text-gray-500 py-8">
        <p>No feedback data available yet.</p>
      </div>
    );
  }

  return (
    <div className="rating-chart">
      <div className="grid grid-2 gap-4">
        <div>
          <Bar data={barData} options={barOptions} />
        </div>
        <div>
          <Doughnut data={doughnutData} options={doughnutOptions} />
        </div>
      </div>
    </div>
  );
};

export default RatingChart;
