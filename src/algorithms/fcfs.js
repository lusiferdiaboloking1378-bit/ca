import { calculateProcessMetrics } from '../utils/performanceCalculator';

export function runFCFS(processes) {
  // Sort by arrival time
  const sorted = [...processes].sort((a, b) => a.arrivalTime - b.arrivalTime);
  
  let currentTime = 0;
  const ganttChart = [];
  const completedProcesses = [];

  sorted.forEach(p => {
    if (currentTime < p.arrivalTime) {
      ganttChart.push({ pid: 'IDLE', start: currentTime, end: p.arrivalTime });
      currentTime = p.arrivalTime;
    }
    
    const start = currentTime;
    currentTime += p.burstTime;
    const end = currentTime;
    
    ganttChart.push({ pid: p.id, start, end });
    completedProcesses.push({
      ...p,
      completionTime: end
    });
  });

  // Sort back by ID for display if needed, but original order is fine
  const { metrics, avgWT, avgTAT } = calculateProcessMetrics(completedProcesses);

  return {
    algorithmName: "First Come First Serve (FCFS)",
    ganttChart,
    processMetrics: metrics,
    avgWT,
    avgTAT
  };
}
