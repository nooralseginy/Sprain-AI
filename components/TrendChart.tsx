"use client";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
} from "recharts";

export type TrendPoint = {
  date: string;
  injured?: number;
  uninjured?: number;
};

export default function TrendChart({
  data,
  unit,
  target,
  invert = false,
}: {
  data: TrendPoint[];
  unit: string;
  target?: number;
  invert?: boolean;
}) {
  if (data.length === 0) {
    return (
      <div className="rounded-xl bg-ink/5 px-3 py-6 text-center text-sm text-ink/50">
        No data yet — log a test to see your trend.
      </div>
    );
  }
  return (
    <div className="h-44 w-full">
      <ResponsiveContainer>
        <LineChart
          data={data}
          margin={{ top: 6, right: 6, left: -16, bottom: 0 }}
        >
          <CartesianGrid stroke="rgba(11,18,32,0.06)" vertical={false} />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 11, fill: "rgba(11,18,32,0.5)" }}
            tickFormatter={(v) => v.slice(5)}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 11, fill: "rgba(11,18,32,0.5)" }}
            axisLine={false}
            tickLine={false}
            domain={["auto", "auto"]}
            reversed={invert}
            unit={unit}
            width={40}
          />
          <Tooltip
            contentStyle={{
              borderRadius: 12,
              border: "1px solid rgba(11,18,32,0.1)",
              fontSize: 12,
            }}
          />
          {target !== undefined ? (
            <ReferenceLine
              y={target}
              stroke="#0fa362"
              strokeDasharray="4 4"
              ifOverflow="extendDomain"
              label={{
                value: "target",
                position: "right",
                fontSize: 10,
                fill: "#0fa362",
              }}
            />
          ) : null}
          <Line
            type="monotone"
            dataKey="injured"
            stroke="#ff5c47"
            strokeWidth={2.5}
            dot={{ r: 3 }}
            isAnimationActive={false}
          />
          <Line
            type="monotone"
            dataKey="uninjured"
            stroke="#0fa362"
            strokeWidth={2}
            strokeDasharray="4 4"
            dot={{ r: 2 }}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
