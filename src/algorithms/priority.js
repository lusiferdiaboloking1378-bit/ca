import { calculateProcessMetrics } from '../utils/performanceCalculator';

export function runPriority(processes) {
  // Non-preemptive Priority Scheduling (Lower number = Higher Priority)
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
      // Sort by Priority (lower is better), then Arrival Time
      available.sort((a, b) => {
        if (a.priority === b.priority) return a.arrivalTime - b.arrivalTime;
        return a.priority - b.priority;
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
    algorithmName: "Priority Scheduling (Non-Preemptive)",
    ganttChart,
    processMetrics: metrics,
    avgWT,
    avgTAT
  };
}
