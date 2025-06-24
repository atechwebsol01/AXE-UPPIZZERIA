// Components/admin/RevenueChart.jsx
import React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import { formatCurrency } from '../../utils/formatCurrency';

const RevenueChart = ({ data, timeRange }) => {
  const formatXAxis = (value) => {
    switch (timeRange) {
      case 'today':
        return new Date(value).toLocaleTimeString([], { hour: '2-digit' });
      case 'week':
        return new Date(value).toLocaleDateString([], { weekday: 'short' });
      case 'month':
        return new Date(value).getDate();
      case 'year':
        return new Date(value).toLocaleDateString([], { month: 'short' });
      default:
        return value;
    }
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-4 shadow-lg rounded-lg border">
          <p className="text-sm text-gray-600">
            {new Date(label).toLocaleDateString([], {
              month: 'short',
              day: 'numeric',
              hour: 'numeric'
            })}
          </p>
          <p className="text-sm font-semibold text-gray-800">
            Revenue: {formatCurrency(payload[0].value)}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart
        data={data}
        margin={{
          top: 10,
          right: 30,
          left: 0,
          bottom: 0
        }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis
          dataKey="date"
          tickFormatter={formatXAxis}
          stroke="#9CA3AF"
          fontSize={12}
        />
        <YAxis
          tickFormatter={(value) => formatCurrency(value, 'NGN', true)}
          stroke="#9CA3AF"
          fontSize={12}
        />
        <Tooltip content={<CustomTooltip />} />
        <defs>
          <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#EF4444" stopOpacity={0.1}/>
            <stop offset="95%" stopColor="#EF4444" stopOpacity={0}/>
          </linearGradient>
        </defs>
        <Area
          type="monotone"
          dataKey="revenue"
          stroke="#EF4444"
          strokeWidth={2}
          fill="url(#colorRevenue)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
};

export default RevenueChart;