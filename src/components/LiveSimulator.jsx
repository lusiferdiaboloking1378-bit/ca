import React, { useState, useEffect } from 'react';
import { Play, Pause, SkipBack, SkipForward, RotateCcw } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export default function LiveSimulator({ title, data, initialProcesses }) {
  const [time, setTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  // Determine max time from Gantt chart
  const maxTime = data && data.ganttChart.length > 0 
    ? data.ganttChart[data.ganttChart.length - 1].end 
    : 0;

  useEffect(() => {
    let interval;
    if (isPlaying && time < maxTime) {
      interval = setInterval(() => {
        setTime(t => t + 1);
      }, 800); // 800ms per tick
    } else if (time >= maxTime) {
      setIsPlaying(false);
    }
    return () => clearInterval(interval);
  }, [isPlaying, time, maxTime]);

  if (!data) return null;

  const handleReset = () => { setTime(0); setIsPlaying(false); };
  const togglePlay = () => setIsPlaying(!isPlaying);
  const handlePrev = () => setTime(t => Math.max(0, t - 1));
  const handleNext = () => setTime(t => Math.min(maxTime, t + 1));

  // Determine State at Current Time
  const activeBlock = data.ganttChart.find(b => b.start <= time && b.end > time);
  
  // Calculate remaining burst for active block
  let activeRemaining = 0;
  if (activeBlock && activeBlock.pid !== 'IDLE') {
    // Find how much time has been spent on this block
    const timeSpent = time - activeBlock.start;
    // Total duration of this block
    const blockDuration = activeBlock.end - activeBlock.start;
    activeRemaining = blockDuration - timeSpent;
  }

  // Find completed processes
  const completedPids = data.processMetrics.filter(p => p.completionTime <= time).map(p => p.id);

  // Find waiting processes (arrived <= time, not completed, not active *at this exact moment*)
  const arrivedProcesses = initialProcesses.filter(p => p.arrivalTime <= time);
  const waitingProcesses = arrivedProcesses.filter(p => 
    !completedPids.includes(p.id) && 
    (activeBlock ? activeBlock.pid !== p.id : true)
  );

  // Generate Graph Data for the Timeline up to current time
  const graphData = data.ganttChart.filter(b => b.start < time).map(b => ({
    name: b.pid,
    duration: Math.min(b.end, time) - b.start,
    isIdle: b.pid === 'IDLE'
  }));
  // Include currently active block if it started
  if (activeBlock && activeBlock.start <= time) {
    graphData.push({
      name: activeBlock.pid,
      duration: time - activeBlock.start,
      isIdle: activeBlock.pid === 'IDLE'
    });
  }

  return (
    <div>
      <div className="card text-center mb-4">
        <h2 style={{ color: 'var(--primary)', marginBottom: '10px' }}>{title}</h2>
        <div className="global-clock">
          {time.toString().padStart(2, '0')} : 00
        </div>
        <div className="gap-2" style={{ justifyContent: 'center' }}>
          <button className="btn btn-secondary" onClick={handleReset}><RotateCcw size={18}/> Reset</button>
          <button className="btn btn-secondary" onClick={handlePrev} disabled={time === 0}><SkipBack size={18}/></button>
          <button className="btn btn-primary" onClick={togglePlay}>
            {isPlaying ? <Pause size={18}/> : <Play size={18}/>}
            {isPlaying ? 'PAUSE' : 'PLAY'}
          </button>
          <button className="btn btn-secondary" onClick={handleNext} disabled={time === maxTime}><SkipForward size={18}/></button>
        </div>
      </div>

      <div className="simulator-container">
        {/* Ready Queue */}
        <div className="sim-box">
          <div className="sim-box-title">Ready Queue</div>
          <div className="queue-container">
            {waitingProcesses.length === 0 && <div style={{ color: 'var(--text-muted)', textAlign: 'center', marginTop: '20px' }}>Empty</div>}
            {waitingProcesses.map(p => (
              <div key={p.id} className="process-pill">
                <span>{p.id}</span>
                <span style={{ color: 'var(--warning)' }}>BT: {p.burstTime}</span>
              </div>
            ))}
          </div>
        </div>

        {/* CPU Core */}
        <div className="sim-box cpu-core">
          <div className="sim-box-title" style={{ position: 'absolute', top: 20 }}>CPU Core</div>
          {activeBlock ? (
            activeBlock.pid === 'IDLE' ? (
              <div style={{ color: 'var(--text-muted)', fontSize: '1.2rem', letterSpacing: '2px' }}>SYSTEM IDLE</div>
            ) : (
              <div className="active-process">
                {activeBlock.pid}
                <small>{activeRemaining}s left</small>
              </div>
            )
          ) : (
            time >= maxTime ? (
              <div style={{ color: 'var(--success)', fontSize: '1.2rem', fontWeight: 'bold' }}>COMPLETED</div>
            ) : (
              <div style={{ color: 'var(--text-muted)' }}>WAITING...</div>
            )
          )}
        </div>

        {/* Completed Queue */}
        <div className="sim-box">
          <div className="sim-box-title">Completed</div>
          <div className="queue-container">
            {completedPids.length === 0 && <div style={{ color: 'var(--text-muted)', textAlign: 'center', marginTop: '20px' }}>Empty</div>}
            {data.processMetrics.filter(p => p.completionTime <= time).map(p => (
              <div key={p.id} className="process-pill process-completed">
                <span>{p.id}</span>
                <span style={{ color: 'var(--success)' }}>TAT: {p.turnaroundTime}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Live Execution Timeline Chart */}
      <div className="card">
        <h3 className="card-title">Live Execution Timeline</h3>
        <div style={{ display: 'flex', overflowX: 'auto', border: '1px solid var(--border)', borderRadius: '8px', padding: '10px', minHeight: '80px', alignItems: 'center' }}>
          {data.ganttChart.map((block, i) => {
            if (block.start >= time) return null; // Don't show yet

            const duration = Math.min(block.end, time) - block.start;
            const isIdle = block.pid === 'IDLE';
            const bgColor = isIdle ? 'repeating-linear-gradient(45deg, #334155, #334155 10px, #1e293b 10px, #1e293b 20px)' : `hsl(${(block.pid.charCodeAt(1) || 0) * 50 % 360}, 70%, 40%)`;
            
            return (
              <div key={i} style={{ 
                flex: `0 0 ${Math.max(duration * 20, 40)}px`, 
                minWidth: '40px',
                marginRight: '2px',
                animation: 'slideIn 0.3s ease-out'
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
                  fontSize: '0.875rem',
                  boxShadow: isIdle ? 'none' : '0 0 10px rgba(0,0,0,0.5)'
                }}>
                  {block.pid}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                  <span>{block.start}</span>
                  {block.end <= time && <span>{block.end}</span>}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Metrics Table (Only fully shown at the end) */}
      <div className="card">
        <h3 className="card-title">Final Process Metrics</h3>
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
              {data.processMetrics.map((p, i) => {
                const isCompleted = p.completionTime <= time;
                return (
                  <tr key={i} style={{ opacity: isCompleted ? 1 : 0.3 }}>
                    <td style={{ fontWeight: 600 }}>{p.id}</td>
                    <td>{p.arrivalTime}</td>
                    <td>{p.burstTime}</td>
                    <td>{isCompleted ? p.completionTime : '-'}</td>
                    <td>{isCompleted ? p.turnaroundTime : '-'}</td>
                    <td>{isCompleted ? p.waitingTime : '-'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
