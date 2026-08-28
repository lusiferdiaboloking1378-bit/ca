import { calculateProcessMetrics } from '../utils/performanceCalculator';

export function runRoundRobin(processes) {
  const n = processes.length;
  const remaining = processes.map(p => ({
    ...p,
    remBurst: p.burstTime,
    isCompleted: false,
    inQueue: false
  }));
  
  let currentTime = 0;
  let completedCount = 0;
  const ganttChart = [];
  const completedProcesses = [];
  
  // Sort by arrival time initially
  remaining.sort((a, b) => a.arrivalTime - b.arrivalTime);
  
  const readyQueue = [];
  
  // Add first arrived process
  if (remaining[0].arrivalTime <= currentTime) {
    readyQueue.push(remaining[0]);
    remaining[0].inQueue = true;
  } else {
    currentTime = remaining[0].arrivalTime;
    ganttChart.push({ pid: 'IDLE', start: 0, end: currentTime });
    readyQueue.push(remaining[0]);
    remaining[0].inQueue = true;
  }

  while (completedCount < n) {
    if (readyQueue.length === 0) {
      // Find the next process that will arrive
      const nextArrivals = remaining.filter(p => !p.isCompleted && !p.inQueue);
      if (nextArrivals.length > 0) {
        const nextTime = nextArrivals[0].arrivalTime;
        ganttChart.push({ pid: 'IDLE', start: currentTime, end: nextTime });
        currentTime = nextTime;
        readyQueue.push(nextArrivals[0]);
        nextArrivals[0].inQueue = true;
      }
      continue;
    }

    const currentProcess = readyQueue.shift();
    const start = currentTime;
    
    // Execute for process's SPECIFIC time quantum or remaining burst, whichever is smaller
    const executeTime = Math.min(currentProcess.remBurst, currentProcess.timeQuantum);
    currentProcess.remBurst -= executeTime;
    currentTime += executeTime;
    
    ganttChart.push({ pid: currentProcess.id, start, end: currentTime });
    
    // Check for new arrivals during this execution window
    const newArrivals = remaining.filter(p => !p.isCompleted && !p.inQueue && p.arrivalTime <= currentTime);
    newArrivals.forEach(p => {
      readyQueue.push(p);
      p.inQueue = true;
    });

    if (currentProcess.remBurst > 0) {
      // Put it back in queue
      readyQueue.push(currentProcess);
    } else {
      // Completed
      currentProcess.isCompleted = true;
      completedCount++;
      completedProcesses.push({
        ...currentProcess,
        completionTime: currentTime
      });
    }
  }

  const { metrics, avgWT, avgTAT } = calculateProcessMetrics(completedProcesses);

  return {
    algorithmName: `Round Robin (Weighted/Per-Process TQ)`,
    ganttChart,
    processMetrics: metrics,
    avgWT,
    avgTAT
  };
}
