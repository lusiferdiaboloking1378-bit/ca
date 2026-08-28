import React from 'react';

export default function SimulationTable({ title, data }) {
  if (!data) return null;

  return (
    <div className="card">
      <h3 className="card-title">{title}</h3>
      
      <div className="mb-4">
        <h4 style={{ marginBottom: '12px', fontSize: '1rem', color: 'var(--text-muted)' }}>Gantt Chart</h4>
        <div style={{ display: 'flex', overflowX: 'auto', border: '1px solid var(--border)', borderRadius: '8px', padding: '10px' }}>
          {data.ganttChart.map((block, i) => {
            const duration = block.end - block.start;
            // Generate a random-ish color based on PID for visual distinction
            const isIdle = block.pid === 'IDLE';
            const bgColor = isIdle ? 'repeating-linear-gradient(45deg, #334155, #334155 10px, #1e293b 10px, #1e293b 20px)' : `hsl(${(block.pid.charCodeAt(1) || 0) * 50 % 360}, 70%, 40%)`;
            
            return (
              <div key={i} style={{ 
                flex: `0 0 ${Math.max(duration * 20, 40)}px`, 
                minWidth: '40px',
                marginRight: '2px'
              }}>
                <div style={{ 
                  background: bgColor, 
                  height: '40px', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  color: 'white',
                  fontWeight: 'bold',
                  borderRadius: '4px',
                  fontSize: '0.875rem'
                }}>
                  {block.pid}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                  <span>{block.start}</span>
                  {i === data.ganttChart.length - 1 && <span>{block.end}</span>}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div>
        <h4 style={{ marginBottom: '12px', fontSize: '1rem', color: 'var(--text-muted)' }}>Process Metrics</h4>
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Process ID</th>
                <th>Arrival Time</th>
                <th>Burst Time</th>
                <th>Completion Time</th>
                <th>Turnaround Time</th>
                <th>Waiting Time</th>
              </tr>
            </thead>
            <tbody>
              {data.processMetrics.map((p, i) => (
                <tr key={i}>
                  <td style={{ fontWeight: 600 }}>{p.id}</td>
                  <td>{p.arrivalTime}</td>
                  <td>{p.burstTime}</td>
                  <td>{p.completionTime}</td>
                  <td>{p.turnaroundTime}</td>
                  <td>{p.waitingTime}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr style={{ background: 'var(--bg-card)', fontWeight: 'bold' }}>
                <td colSpan="4" style={{ textAlign: 'right' }}>Averages:</td>
                <td>{data.avgTAT.toFixed(2)}</td>
                <td>{data.avgWT.toFixed(2)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}
