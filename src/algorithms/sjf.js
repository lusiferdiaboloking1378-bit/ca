import { calculateProcessMetrics } from '../utils/performanceCalculator';

export function runSJF(processes) {
  // Non-preemptive Shortest Job First
  const remaining = [...processes].map(p => ({ ...p, isCompleted: false }));
  
  let currentTime = 0;
  let completedCount = 0;
  const n = remaining.length;
  const ganttChart = [];
  const completedProcesses = [];

  while (completedCount < n) {
    // Find all arrived, uncompleted processes
    const available = remaining.filter(p => p.arrivalTime <= currentTime && !p.isCompleted);
    
    if (available.length > 0) {
      // Sort by Burst Time, then Arrival Time
      available.sort((a, b) => {
        if (a.burstTime === b.burstTime) return a.arrivalTime - b.arrivalTime;
        return a.burstTime - b.burstTime;
      });
      
      const selected = available[0];
      const start = currentTime;
      currentTime += selected.burstTime;
      const end = currentTime;
      
      ganttChart.push({ pid: selected.id, start, end });
      selected.isCompleted = true;
      completedCount++;
      
      completedProcesses.push({
        ...selected,
        completionTime: end
      });
    } else {
      // No process available, CPU is idle until the next process arrives
      const nextArrivals = remaining.filter(p => !p.isCompleted).sort((a, b) => a.arrivalTime - b.arrivalTime);
      if (nextArrivals.length > 0) {
        const nextTime = nextArrivals[0].arrivalTime;
        ganttChart.push({ pid: 'IDLE', start: currentTime, end: nextTime });
        currentTime = nextTime;
      }
    }
  }

  const { metrics, avgWT, avgTAT } = calculateProcessMetrics(completedProcesses);

  return {
    algorithmName: "Shortest Job First (SJF - Non-Preemptive)",
    ganttChart,
    processMetrics: metrics,
    avgWT,
    avgTAT
  };
}
