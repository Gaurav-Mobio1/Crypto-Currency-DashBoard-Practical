'use client';

import { useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';

interface PriceChartProps {
  data: Array<{ timestamp: number; price: number }>;
  loading?: boolean;
  error?: string | null;
}

/**
 * Price chart component using Recharts
 * Displays historical price data in a line chart
 */
export default function PriceChart({
  data,
  loading = false,
  error = null,
}: PriceChartProps) {
  // Transform data for chart display
  // Use consistent UTC date formatting to prevent hydration mismatch
  const chartData = useMemo(() => {
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return data.map((point) => {
      const date = new Date(point.timestamp);
      // Use UTC dates for consistent server/client rendering
      const dateStr = `${monthNames[date.getUTCMonth()]} ${date.getUTCDate()}`;
      return {
        date: dateStr,
        price: point.price,
        fullDate: date.toISOString(),
      };
    });
  }, [data]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 bg-gray-50 rounded-lg">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-2 text-gray-500 text-sm">Loading chart data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64 bg-red-50 rounded-lg border border-red-200">
        <div className="text-center text-red-600">
          <p className="font-semibold">Error loading chart</p>
          <p className="text-sm mt-1">{error}</p>
        </div>
      </div>
    );
  }

  if (chartData.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 bg-gray-50 rounded-lg">
        <p className="text-gray-500">No chart data available</p>
      </div>
    );
  }

  // Custom tooltip formatter
  const formatTooltip = (value: any, name: string) => {
    if (name === 'price') {
      return [`$${value.toFixed(2)}`, 'Price'];
    }
    return [value, name];
  };

  return (
    <div className="w-full h-64 mt-4">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={chartData}
          margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis
            dataKey="date"
            stroke="#6b7280"
            style={{ fontSize: '12px' }}
            interval="preserveStartEnd"
          />
          <YAxis
            stroke="#6b7280"
            style={{ fontSize: '12px' }}
            tickFormatter={(value) => `$${value.toFixed(0)}`}
          />
          <Tooltip
            formatter={formatTooltip}
            labelFormatter={(label, payload) => {
              if (payload && payload[0] && payload[0].payload) {
                return payload[0].payload.fullDate;
              }
              return label;
            }}
            contentStyle={{
              backgroundColor: 'white',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              padding: '8px',
            }}
          />
          <Legend />
          <Line
            type="monotone"
            dataKey="price"
            stroke="#3b82f6"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 6 }}
            name="Price (USD)"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

