import React from 'react';
import { Zap, AlertCircle, Trophy, BarChart2 } from 'lucide-react';

export default function RecommendationCard({ recommendation }) {
  if (!recommendation) return null;

  const rankColors = ['var(--success)', '#f59e0b', '#94a3b8', '#64748b'];
  const rankLabels = ['🥇 1st', '🥈 2nd', '🥉 3rd', '4th'];

  return (
    <div>
      {/* Main Winner Card */}
      <div className="card" style={{ border: '2px solid var(--primary)', position: 'relative', overflow: 'hidden', marginBottom: '24px' }}>
        <div style={{ position: 'absolute', top: '-30px', right: '-30px', opacity: 0.06, color: 'var(--primary)' }}>
          <Trophy size={200} />
        </div>
        
        <h3 className="card-title" style={{ color: 'var(--primary)' }}>
          <Zap size={24} /> AI Recommendation Engine
        </h3>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '20px' }}>
          <div style={{
            background: 'linear-gradient(135deg, rgba(0,240,255,0.2), rgba(0,136,255,0.2))',
            border: '2px solid var(--primary)',
            borderRadius: '12px',
            padding: '12px 24px',
          }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Recommended Algorithm</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--primary)', marginTop: '4px', textShadow: '0 0 10px var(--glow-primary)' }}>
              {recommendation.recommendedTechnique}
            </div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>AI Score</div>
            <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--success)', fontFamily: "'JetBrains Mono', monospace", textShadow: '0 0 15px var(--glow-success)' }}>
              {recommendation.aiScore}
            </div>
          </div>
        </div>

        <div style={{ background: 'rgba(0, 240, 255, 0.08)', padding: '16px', borderRadius: '10px', borderLeft: '4px solid var(--primary)', marginBottom: '20px', lineHeight: 1.7 }}>
          <strong style={{ color: 'var(--primary)' }}>AI Reasoning:</strong>
          <p style={{ marginTop: '8px', color: 'var(--text-main)' }}>{recommendation.reason}</p>
        </div>

        <div className="metrics-grid">
          <div className="metric-card">
            <div className="metric-title">Avg Waiting Time</div>
            <div className="metric-value" style={{ color: 'var(--success)' }}>{recommendation.avgWT}</div>
          </div>
          <div className="metric-card">
            <div className="metric-title">Avg Turnaround Time</div>
            <div className="metric-value">{recommendation.avgTAT}</div>
          </div>
        </div>
      </div>

      {/* Full Algorithm Ranking */}
      {recommendation.allScores && (
        <div className="card" style={{ marginBottom: '24px' }}>
          <h3 className="card-title"><BarChart2 size={20} /> Full Algorithm Ranking</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: '16px' }}>
            Scored across: Avg Waiting Time (40pts), Avg Turnaround Time (25pts), Fairness/Variance (20pts), Starvation Risk & Bonuses (15pts)
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {recommendation.allScores.map((algo, i) => {
              const pct = (parseFloat(algo.score) / 100) * 100;
              return (
                <div key={i} style={{ background: 'rgba(0,0,0,0.2)', borderRadius: '10px', padding: '16px', border: `1px solid ${i === 0 ? 'var(--primary)' : 'rgba(255,255,255,0.05)'}` }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ color: rankColors[i], fontWeight: 700, fontSize: '1rem' }}>{rankLabels[i]}</span>
                      <span style={{ fontWeight: 600, color: i === 0 ? 'var(--primary)' : 'var(--text-main)' }}>{algo.name}</span>
                    </div>
                    <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, color: rankColors[i] }}>{algo.score} pts</span>
                  </div>
                  {/* Score Bar */}
                  <div style={{ background: 'rgba(255,255,255,0.05)', borderRadius: '4px', height: '6px', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${Math.min(100, pct)}%`, background: rankColors[i], borderRadius: '4px', transition: 'width 0.8s ease' }} />
                  </div>
                  <div style={{ display: 'flex', gap: '24px', marginTop: '10px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    <span>Avg WT: <strong style={{ color: 'var(--text-main)' }}>{algo.avgWT}</strong></span>
                    <span>Avg TAT: <strong style={{ color: 'var(--text-main)' }}>{algo.avgTAT}</strong></span>
                    <span>WT Std Dev: <strong style={{ color: 'var(--text-main)' }}>{algo.fairness}</strong></span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Suggestions */}
      <div className="card">
        <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', color: 'var(--warning)' }}>
          <AlertCircle size={18} /> Optimization Suggestions
        </h4>
        <ul style={{ listStyleType: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {recommendation.optimizationSuggestions.map((sug, i) => (
            <li key={i} style={{ 
              display: 'flex', gap: '12px', alignItems: 'flex-start',
              background: 'rgba(255, 184, 0, 0.05)', padding: '12px', borderRadius: '8px',
              borderLeft: '3px solid var(--warning)'
            }}>
              <span style={{ color: 'var(--warning)', fontWeight: 700, marginTop: '1px' }}>→</span>
              <span style={{ color: 'var(--text-muted)' }}>{sug}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
