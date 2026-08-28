import React from 'react';

export default function ComparisonTable({ results }) {
  if (!results || results.length === 0) return null;

  // Find best WT to highlight
  const minWT = Math.min(...results.map(r => r.avgWT));

  return (
    <div className="card">
      <h3 className="card-title">Algorithm Comparison</h3>
      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Algorithm</th>
              <th>Avg Turnaround Time</th>
              <th>Avg Waiting Time</th>
            </tr>
          </thead>
          <tbody>
            {results.map((res, index) => (
              <tr key={index}>
                <td style={{ fontWeight: 600 }}>{res.algorithmName}</td>
                <td>{res.avgTAT.toFixed(2)}</td>
                <td>
                  <span style={{ color: res.avgWT === minWT ? 'var(--success)' : 'inherit', fontWeight: res.avgWT === minWT ? 'bold' : 'normal' }}>
                    {res.avgWT.toFixed(2)} {res.avgWT === minWT && ' (Best)'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
