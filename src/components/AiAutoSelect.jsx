import React from 'react';
import { BrainCircuit, Zap } from 'lucide-react';
import InputForm from './InputForm';
import LiveSimulator from './LiveSimulator';

export default function AiAutoSelect({ onSubmit, globalInputs, aiRecommendation, results }) {
  return (
    <div>
      <div className="card" style={{ border: '2px solid var(--primary)', background: 'rgba(0, 240, 255, 0.05)' }}>
        <h2 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <BrainCircuit size={24} /> AI Auto-Select Engine
        </h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '20px' }}>
          Enter your processes below. The AI will evaluate all scheduling algorithms, automatically select the one with the lowest Average Waiting Time, and execute it to give you the most optimized outcome.
        </p>
        
        <InputForm onSubmit={onSubmit} initialData={globalInputs} />
      </div>

      {aiRecommendation && results && (
        <div className="mt-4">
          <div className="card" style={{ border: '1px solid var(--success)' }}>
            <h3 className="card-title" style={{ color: 'var(--success)', textShadow: '0 0 10px var(--glow-success)' }}><Zap size={20}/> AI Selected: {aiRecommendation.recommendedTechnique}</h3>
            <p><strong>Reasoning:</strong> {aiRecommendation.reason}</p>
            <div className="metrics-grid mt-4">
              <div className="metric-card">
                <div className="metric-title">Avg Waiting Time</div>
                <div className="metric-value" style={{ color: 'var(--success)' }}>{aiRecommendation.avgWT}</div>
              </div>
              <div className="metric-card">
                <div className="metric-title">Avg Turnaround Time</div>
                <div className="metric-value">{aiRecommendation.avgTAT}</div>
              </div>
            </div>
          </div>

          <LiveSimulator 
            title={`Execution Output for: ${aiRecommendation.recommendedTechnique}`} 
            data={aiRecommendation.bestAlgorithmData}
            initialProcesses={globalInputs.processes} 
          />
        </div>
      )}
    </div>
  );
}
