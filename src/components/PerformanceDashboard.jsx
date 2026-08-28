import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function PerformanceDashboard({ results, inputs, recommendation }) {
  if (!results || results.length === 0) return null;

  const barData = results.map(r => ({
    name: r.algorithmName.split('(')[0].trim(),
    AvgWT: r.avgWT,
    AvgTAT: r.avgTAT
  }));

  const bestAlgo = recommendation?.bestAlgorithmData || results[0];

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div style={{ backgroundColor: 'var(--bg-card)', padding: '10px', border: '1px solid var(--border)', borderRadius: '4px' }}>
          <p style={{ margin: 0, fontWeight: 600 }}>{label}</p>
          {payload.map((p, i) => (
            <p key={i} style={{ margin: 0, color: p.color }}>
              {p.name}: {p.value}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div>
      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-title">Total Processes</div>
          <div className="metric-value">{inputs.processes.length}</div>
        </div>
        <div className="metric-card">
          <div className="metric-title">Best Algorithm Avg WT</div>
          <div className="metric-value" style={{ color: 'var(--success)'}}>{bestAlgo.avgWT.toFixed(2)}</div>
        </div>
        <div className="metric-card">
          <div className="metric-title">Best Algorithm Avg TAT</div>
          <div className="metric-value">{bestAlgo.avgTAT.toFixed(2)}</div>
        </div>
      </div>

      <div className="form-grid">
        <div className="card" style={{ gridColumn: '1 / -1' }}>
          <h3 className="card-title">Average Waiting Time & Turnaround Time Comparison</h3>
          <div className="chart-container" style={{ height: '400px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 20, right: 30, left: 0, bottom: 50 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip content={<CustomTooltip />} />
                <Legend verticalAlign="top" height={36}/>
                <Bar dataKey="AvgWT" name="Average Waiting Time" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="AvgTAT" name="Average Turnaround Time" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
