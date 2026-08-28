import React, { useState } from 'react';
import { Settings, Cpu, Layers, BarChart2, Zap, LayoutDashboard, BrainCircuit, ListOrdered } from 'lucide-react';
import InputForm from './components/InputForm';
import AiAutoSelect from './components/AiAutoSelect';
import LiveSimulator from './components/LiveSimulator';
import ComparisonTable from './components/ComparisonTable';
import RecommendationCard from './components/RecommendationCard';
import PerformanceDashboard from './components/PerformanceDashboard';
import { runFCFS } from './algorithms/fcfs';
import { runSJF } from './algorithms/sjf';
import { runRoundRobin } from './algorithms/roundRobin';
import { runPriority } from './algorithms/priority';
import { generateRecommendation } from './utils/aiRecommendation';

export default function App() {
  const [activeTab, setActiveTab] = useState('input');
  const [globalInputs, setGlobalInputs] = useState(null);
  const [simulationResults, setSimulationResults] = useState({});
  const [comparisonResults, setComparisonResults] = useState([]);
  const [aiRecommendation, setAiRecommendation] = useState(null);

  const navItems = [
    { id: 'input', label: 'Input Config', icon: <Settings size={20} /> },
    { id: 'auto', label: 'AI Auto-Optimize', icon: <BrainCircuit size={20} /> },
    { id: 'fcfs', label: 'FCFS Scheduling', icon: <ListOrdered size={20} /> },
    { id: 'sjf', label: 'SJF Scheduling', icon: <Cpu size={20} /> },
    { id: 'rr', label: 'Round Robin', icon: <Layers size={20} /> },
    { id: 'priority', label: 'Priority Scheduling', icon: <Zap size={20} /> },
    { id: 'compare', label: 'Algorithm Comparison', icon: <BarChart2 size={20} /> },
    { id: 'ai', label: 'AI Recommendation', icon: <Zap size={20} /> },
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> }
  ];

  const handleRunAll = (inputs) => {
    const resFCFS = runFCFS(inputs.processes);
    const resSJF = runSJF(inputs.processes);
    const resRR = runRoundRobin(inputs.processes);
    const resPriority = runPriority(inputs.processes);

    const results = [resFCFS, resSJF, resRR, resPriority];
    setComparisonResults(results);
    setAiRecommendation(generateRecommendation(results));
    
    setSimulationResults({
      fcfs: resFCFS,
      sjf: resSJF,
      rr: resRR,
      priority: resPriority
    });
  };

  const handleInputSubmit = (inputs) => {
    setGlobalInputs(inputs);
    handleRunAll(inputs);
  };

  const renderContent = () => {
    if (activeTab === 'input') {
      return <InputForm onSubmit={handleInputSubmit} initialData={globalInputs} />;
    }
    if (activeTab === 'auto') {
      return <AiAutoSelect onSubmit={handleInputSubmit} globalInputs={globalInputs} aiRecommendation={aiRecommendation} results={simulationResults} />;
    }
    
    if (!globalInputs) {
      return (
        <div className="card text-center" style={{ marginTop: '50px' }}>
          <h3>No Input Data</h3>
          <p className="mb-4" style={{ color: 'var(--text-muted)' }}>Please configure your inputs first to run the simulations.</p>
          <button className="btn btn-primary" onClick={() => setActiveTab('input')}>Go to Input Configuration</button>
        </div>
      );
    }

    switch (activeTab) {
      case 'fcfs':
        return <LiveSimulator title="First Come First Serve (FCFS)" data={simulationResults.fcfs} initialProcesses={globalInputs.processes} />;
      case 'sjf':
        return <LiveSimulator title="Shortest Job First (SJF)" data={simulationResults.sjf} initialProcesses={globalInputs.processes} />;
      case 'rr':
        return <LiveSimulator title="Round Robin (Per-Process TQ)" data={simulationResults.rr} initialProcesses={globalInputs.processes} />;
      case 'priority':
        return <LiveSimulator title="Priority Scheduling" data={simulationResults.priority} initialProcesses={globalInputs.processes} />;
      case 'compare':
        return <ComparisonTable results={comparisonResults} />;
      case 'ai':
        return <RecommendationCard recommendation={aiRecommendation} />;
      case 'dashboard':
        return <PerformanceDashboard results={comparisonResults} inputs={globalInputs} recommendation={aiRecommendation} />;
      default:
        return <div>Select a tab</div>;
    }
  };

  return (
    <div className="app-container">
      <div className="sidebar">
        <div className="sidebar-header">
          <div className="sidebar-logo">CPU·SIM</div>
          <div className="sidebar-subtitle">AI Scheduling Engine v2.0</div>
        </div>
        <div className="sidebar-nav">
          <div className="nav-section-label">⚙ Configuration</div>
          {navItems.slice(0, 2).map(item => (
            <div
              key={item.id}
              className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => setActiveTab(item.id)}
            >
              <div className="nav-icon">{item.icon}</div>
              {item.label}
            </div>
          ))}
          <div className="nav-section-label">⚡ Algorithms</div>
          {navItems.slice(2, 6).map(item => (
            <div
              key={item.id}
              className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => setActiveTab(item.id)}
            >
              <div className="nav-icon">{item.icon}</div>
              {item.label}
            </div>
          ))}
          <div className="nav-section-label">🧠 Analysis</div>
          {navItems.slice(6).map(item => (
            <div
              key={item.id}
              className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => setActiveTab(item.id)}
            >
              <div className="nav-icon">{item.icon}</div>
              {item.label}
            </div>
          ))}
        </div>
      </div>
      <div className="main-content">
        <div className="header">
          <div className="header-title">AI-Based CPU Process Scheduling Simulator</div>
          <div className="header-status">
            <div className="status-dot"></div>
            SYSTEM ONLINE
          </div>
        </div>
        <div className="content-area">
          {renderContent()}
        </div>
      </div>
    </div>
  );
}
