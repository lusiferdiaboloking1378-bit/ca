export function calculateProcessMetrics(processes) {
  let totalWT = 0;
  let totalTAT = 0;
  const metrics = processes.map(p => {
    // TAT = CT - AT
    const tat = p.completionTime - p.arrivalTime;
    // WT = TAT - BT
    const wt = tat - p.burstTime;
    
    totalWT += wt;
    totalTAT += tat;
    
    return {
      ...p,
      turnaroundTime: tat,
      waitingTime: wt
    };
  });

  const avgWT = totalWT / processes.length;
  const avgTAT = totalTAT / processes.length;

  return { metrics, avgWT, avgTAT };
}
