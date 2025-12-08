"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
  Area,
  ComposedChart,
} from "recharts";
import { PayoffPoint } from "@/lib/payoff";

interface PayoffChartProps {
  data: PayoffPoint[];
  currentPrice: number;
  breakevens: number[];
}

export default function PayoffChart({
  data,
  currentPrice,
  breakevens,
}: PayoffChartProps) {
  const minProfit = Math.min(...data.map((d) => d.profit));
  const maxProfit = Math.max(...data.map((d) => d.profit));
  const padding = Math.max(Math.abs(minProfit), Math.abs(maxProfit)) * 0.1;

  // Calculate max loss for percentage display
  const maxLoss = Math.abs(Math.min(...data.map((d) => d.profit)));
  
  // Custom tooltip with enhanced information
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const profit = payload[0].value;
      const isProfit = profit >= 0;
      const priceChange = label - currentPrice;
      const priceChangePercent = ((priceChange / currentPrice) * 100).toFixed(1);
      const profitIcon = isProfit ? "📈" : "📉";
      
      return (
        <div className="bg-white border border-[#e9e9e7] rounded-lg px-3 py-2.5 shadow-lg min-w-[160px]">
          {/* Stock Price */}
          <div className="flex items-center justify-between mb-2 pb-2 border-b border-[#e9e9e7]">
            <span className="text-[#9b9a97] text-xs">Stock Price</span>
            <span className="text-[#37352f] font-semibold text-sm">${label}</span>
          </div>
          
          {/* Price Change from Current */}
          <div className="flex items-center justify-between mb-2">
            <span className="text-[#9b9a97] text-xs">vs Current</span>
            <span className="text-xs font-medium text-[#37352f]">
              {priceChange >= 0 ? "+" : ""}{priceChange.toFixed(0)} ({priceChange >= 0 ? "+" : ""}{priceChangePercent}%)
            </span>
          </div>
          
          {/* P/L Result */}
          <div className="flex items-center justify-between bg-[#f7f6f3] rounded-md px-2 py-1.5 -mx-1">
            <span className="text-xs">{profitIcon} P/L</span>
            <span className="text-sm font-bold text-[#37352f]">
              {isProfit ? "+" : ""}${profit.toLocaleString()}
            </span>
          </div>
          
          {/* Outcome indicator */}
          <div className="mt-2 pt-2 border-t border-[#e9e9e7]">
            <p className="text-[10px] text-center text-[#6b6b6b]">
              {isProfit ? "✓ Profitable at this price" : "✗ Loss at this price"}
            </p>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="w-full h-[250px] sm:h-[300px] px-2 sm:px-4 pb-4">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart
          data={data}
          margin={{ top: 10, right: 10, left: 0, bottom: 10 }}
        >
          <defs>
            <linearGradient id="profitGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#37352f" stopOpacity={0.1} />
              <stop offset="50%" stopColor="#37352f" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="lossGradient" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor="#9b9a97" stopOpacity={0.1} />
              <stop offset="50%" stopColor="#9b9a97" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e9e9e7" />
          <XAxis
            dataKey="stockPrice"
            stroke="#9b9a97"
            tick={{ fill: "#6b6b6b", fontSize: 10 }}
            tickFormatter={(value) => `$${value}`}
            interval="preserveStartEnd"
          />
          <YAxis
            stroke="#9b9a97"
            tick={{ fill: "#6b6b6b", fontSize: 10 }}
            tickFormatter={(value) => `$${value}`}
            domain={[minProfit - padding, maxProfit + padding]}
            width={45}
          />
          <Tooltip content={<CustomTooltip />} />

          {/* Zero line */}
          <ReferenceLine y={0} stroke="#9b9a97" strokeWidth={1.5} />

          {/* Current price line */}
          <ReferenceLine
            x={currentPrice}
            stroke="#37352f"
            strokeDasharray="5 5"
            strokeWidth={1.5}
            label={{
              value: `Current $${currentPrice}`,
              position: "top",
              fill: "#37352f",
              fontSize: 10,
              fontWeight: 500,
            }}
          />

          {/* Breakeven lines */}
          {breakevens.map((be, index) => (
            <ReferenceLine
              key={index}
              x={be}
              stroke="#9b9a97"
              strokeDasharray="3 3"
              strokeWidth={1}
              label={{
                value: `BE $${be}`,
                position: "top",
                fill: "#6b6b6b",
                fontSize: 9,
              }}
            />
          ))}

          {/* Profit/Loss area */}
          <Area
            type="monotone"
            dataKey="profit"
            stroke="none"
            fill="url(#profitGradient)"
            fillOpacity={1}
            isAnimationActive={false}
          />

          {/* Main line */}
          <Line
            type="monotone"
            dataKey="profit"
            stroke="#0f172a"
            strokeWidth={2.5}
            dot={false}
            isAnimationActive={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
