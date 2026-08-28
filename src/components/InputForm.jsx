import React, { useState, useEffect } from 'react';
import { Save, Upload, Plus, Trash2 } from 'lucide-react';

export default function InputForm({ onSubmit, initialData }) {
  const [processes, setProcesses] = useState([
    { id: 'P1', arrivalTime: '0', burstTime: '5', priority: '1', timeQuantum: '2' }
  ]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialData) {
      setProcesses(initialData.processes);
    }
  }, [initialData]);

  const loadSampleData = () => {
    setProcesses([
      { id: 'P1', arrivalTime: '0', burstTime: '8', priority: '3', timeQuantum: '3' },
      { id: 'P2', arrivalTime: '1', burstTime: '4', priority: '1', timeQuantum: '2' },
      { id: 'P3', arrivalTime: '2', burstTime: '9', priority: '4', timeQuantum: '4' },
      { id: 'P4', arrivalTime: '3', burstTime: '5', priority: '2', timeQuantum: '2' }
    ]);
    setError('');
  };

  const handleProcessChange = (index, field, value) => {
    const newProcs = [...processes];
    newProcs[index][field] = value;
    setProcesses(newProcs);
  };

  const addProcess = () => {
    setProcesses([
      ...processes,
      { id: `P${processes.length + 1}`, arrivalTime: '0', burstTime: '1', priority: '1', timeQuantum: '2' }
    ]);
  };

  const removeProcess = (index) => {
    if (processes.length === 1) return;
    const newProcs = processes.filter((_, i) => i !== index);
    setProcesses(newProcs);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    // Validation
    if (processes.length === 0) {
      setError('You must have at least one process.');
      return;
    }

    let parsedProcesses = [];
    for (let p of processes) {
      const at = parseInt(p.arrivalTime, 10);
      const bt = parseInt(p.burstTime, 10);
      const pri = parseInt(p.priority, 10);
      const tq = parseInt(p.timeQuantum, 10);
      
      if (isNaN(at) || isNaN(bt) || isNaN(pri) || isNaN(tq) || bt <= 0 || at < 0 || tq <= 0) {
        setError(`Invalid values for process ${p.id}. Burst and Time Quantum must be > 0, Arrival >= 0.`);
        return;
      }
      parsedProcesses.push({ id: p.id, arrivalTime: at, burstTime: bt, priority: pri, timeQuantum: tq });
    }

    onSubmit({ processes: parsedProcesses });
  };

  return (
    <div className="card">
      <h2 className="card-title">Process Definitions</h2>
      {error && <div style={{ color: 'var(--danger)', marginBottom: '16px', fontWeight: '500' }}>{error}</div>}
      
      <form onSubmit={handleSubmit}>
        <div className="table-container mb-4">
          <table className="data-table">
            <thead>
              <tr>
                <th>Process ID</th>
                <th>Arrival Time</th>
                <th>Burst Time</th>
                <th>Priority</th>
                <th>Time Quantum (RR)</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {processes.map((p, index) => (
                <tr key={index}>
                  <td>
                    <input type="text" value={p.id} onChange={e => handleProcessChange(index, 'id', e.target.value)} className="form-control" style={{ width: '80px' }} required />
                  </td>
                  <td>
                    <input type="number" min="0" value={p.arrivalTime} onChange={e => handleProcessChange(index, 'arrivalTime', e.target.value)} className="form-control" style={{ width: '90px' }} required />
                  </td>
                  <td>
                    <input type="number" min="1" value={p.burstTime} onChange={e => handleProcessChange(index, 'burstTime', e.target.value)} className="form-control" style={{ width: '90px' }} required />
                  </td>
                  <td>
                    <input type="number" min="1" value={p.priority} onChange={e => handleProcessChange(index, 'priority', e.target.value)} className="form-control" style={{ width: '90px' }} required />
                  </td>
                  <td>
                    <input type="number" min="1" value={p.timeQuantum} onChange={e => handleProcessChange(index, 'timeQuantum', e.target.value)} className="form-control" style={{ width: '100px' }} required />
                  </td>
                  <td>
                    <button type="button" onClick={() => removeProcess(index)} className="btn btn-secondary" style={{ padding: '6px' }} disabled={processes.length === 1}>
                      <Trash2 size={16} color={processes.length === 1 ? 'gray' : 'var(--danger)'} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <button type="button" onClick={addProcess} className="btn btn-secondary mb-4"><Plus size={16} /> Add Process</button>

        <div className="button-group border-t pt-4">
          <button type="submit" className="btn btn-primary"><Save size={18} /> Save & Run Modules</button>
          <button type="button" onClick={loadSampleData} className="btn btn-secondary"><Upload size={18} /> Load Sample Data</button>
        </div>
      </form>
    </div>
  );
}
