import React from 'react';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend);

const OrderStatusChart = ({ data }) => {
  const chartData = {
    labels: ['Pending', 'Preparing', 'Delivery', 'Completed', 'Cancelled'],
    datasets: [
      {
        data: [
          data.pending || 0,
          data.preparing || 0,
          data.delivery || 0,
          data.completed || 0,
          data.cancelled || 0
        ],
        backgroundColor: [
          '#FCD34D', // yellow-300 for pending
          '#60A5FA', // blue-400 for preparing
          '#34D399', // green-400 for delivery
          '#059669', // green-600 for completed
          '#EF4444', // red-500 for cancelled
        ],
        borderColor: [
          '#FDE68A', // yellow-200
          '#93C5FD', // blue-300
          '#6EE7B7', // green-300
          '#10B981', // green-500
          '#F87171', // red-400
        ],
        borderWidth: 2,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          usePointStyle: true,
          padding: 20,
          font: {
            size: 12,
          },
        },
      },
      tooltip: {
        callbacks: {
          label: (context) => {
            const label = context.label || '';
            const value = context.formattedValue || '';
            const total = context.dataset.data.reduce((a, b) => a + b, 0);
            const percentage = Math.round((context.raw / total) * 100);
            return `${label}: ${value} (${percentage}%)`;
          },
        },
      },
    },
    cutout: '70%',
  };

  const total = Object.values(data).reduce((a, b) => a + b, 0);

  return (
    <div className="relative h-full">
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-center">
          <div className="text-3xl font-bold text-gray-800">{total}</div>
          <div className="text-sm text-gray-500">Total Orders</div>
        </div>
      </div>
      <Doughnut data={chartData} options={options} />
    </div>
  );
};

export default OrderStatusChart;