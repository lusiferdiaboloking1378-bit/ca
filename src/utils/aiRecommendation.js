/**
 * AI Recommendation Engine
 * Evaluates all algorithms across multiple dimensions, not just avg WT.
 * This prevents SJF from always winning and gives a more realistic recommendation.
 */
export function generateRecommendation(results, processes) {
  if (!results || results.length === 0) return null;

  // Score each algorithm on multiple weighted criteria
  const scored = results.map(r => {
    let score = 0;
    const details = [];

    // --- CRITERION 1: Average Waiting Time (lower is better) ---
    // We normalize by giving 40 points to the best, scaled for others
    const minWT = Math.min(...results.map(x => x.avgWT));
    const maxWT = Math.max(...results.map(x => x.avgWT));
    const wtRange = maxWT - minWT || 1;
    const wtScore = ((maxWT - r.avgWT) / wtRange) * 40;
    score += wtScore;
    details.push(`Avg WT Score: ${wtScore.toFixed(1)}/40`);

    // --- CRITERION 2: Average Turnaround Time (lower is better) ---
    const minTAT = Math.min(...results.map(x => x.avgTAT));
    const maxTAT = Math.max(...results.map(x => x.avgTAT));
    const tatRange = maxTAT - minTAT || 1;
    const tatScore = ((maxTAT - r.avgTAT) / tatRange) * 25;
    score += tatScore;
    details.push(`Avg TAT Score: ${tatScore.toFixed(1)}/25`);

    // --- CRITERION 3: Fairness (variance in waiting times — lower variance is fairer) ---
    const avgWT = r.avgWT;
    const variance = r.processMetrics.reduce((acc, p) => acc + Math.pow(p.waitingTime - avgWT, 2), 0) / r.processMetrics.length;
    const stdDev = Math.sqrt(variance);
    // Lower stddev = fairer = higher score
    const allStdDevs = results.map(x => {
      const avg = x.avgWT;
      const v = x.processMetrics.reduce((acc, p) => acc + Math.pow(p.waitingTime - avg, 2), 0) / x.processMetrics.length;
      return Math.sqrt(v);
    });
    const maxStd = Math.max(...allStdDevs);
    const fairnessScore = maxStd > 0 ? ((maxStd - stdDev) / maxStd) * 20 : 20;
    score += fairnessScore;
    details.push(`Fairness Score: ${fairnessScore.toFixed(1)}/20`);

    // --- CRITERION 4: Starvation Risk Penalty ---
    // SJF and Priority risk starving long processes. Penalize them if there's high burst-time variance.
    const burstTimes = r.processMetrics.map(p => p.burstTime);
    const burstMean = burstTimes.reduce((a, b) => a + b, 0) / burstTimes.length;
    const burstVariance = burstTimes.reduce((acc, b) => acc + Math.pow(b - burstMean, 2), 0) / burstTimes.length;
    const highBurstVariance = burstVariance > 10;

    let starvationPenalty = 0;
    if (r.algorithmName.includes('SJF') && highBurstVariance) {
      starvationPenalty = 10; // SJF can starve long processes
    } else if (r.algorithmName.includes('Priority') && highBurstVariance) {
      starvationPenalty = 8; // Priority can starve low-priority processes
    }
    score -= starvationPenalty;
    if (starvationPenalty > 0) details.push(`Starvation Penalty: -${starvationPenalty}`);

    // --- CRITERION 5: Algorithm-specific bonuses ---
    // Round Robin gets a responsiveness bonus since it's generally good for interactive systems
    if (r.algorithmName.includes('Round Robin')) {
      score += 5;
      details.push('Responsiveness Bonus: +5');
    }

    return { ...r, aiScore: score, scoreDetails: details, stdDev: stdDev.toFixed(2) };
  });

  // Sort by AI Score descending
  scored.sort((a, b) => b.aiScore - a.aiScore);
  const best = scored[0];

  // Build a human-readable reasoning
  let reason = `After evaluating Avg Waiting Time, Turnaround Time, process fairness, and starvation risk across all algorithms, `;
  reason += `**${best.algorithmName}** scored the highest (${best.aiScore.toFixed(1)} points). `;

  if (best.algorithmName.includes('SJF')) {
    reason += `It minimizes average wait time optimally. However, note that longer processes may experience starvation.`;
  } else if (best.algorithmName.includes('FCFS')) {
    reason += `It is the simplest and fairest in terms of process order, with no starvation risk.`;
  } else if (best.algorithmName.includes('Round Robin')) {
    reason += `It provides the best balance of responsiveness and fairness, ensuring every process gets CPU time regularly.`;
  } else if (best.algorithmName.includes('Priority')) {
    reason += `It ensures high-priority tasks are handled first, making it ideal when processes have critical deadlines.`;
  }

  // Build score comparison table for all algorithms
  const allScores = scored.map(s => ({
    name: s.algorithmName,
    score: s.aiScore.toFixed(1),
    avgWT: s.avgWT.toFixed(2),
    avgTAT: s.avgTAT.toFixed(2),
    fairness: s.stdDev
  }));

  const suggestions = [];
  if (best.algorithmName.includes('SJF')) {
    suggestions.push('SJF is mathematically optimal for Avg WT, but can starve long processes if short ones keep arriving.');
    suggestions.push('Consider using Round Robin if fairness across all processes is important in your system.');
  } else if (best.algorithmName.includes('Round Robin')) {
    suggestions.push('Round Robin ensures no starvation — every process gets its turn regardless of burst time.');
    suggestions.push('Tune the individual Time Quantum per process for optimal performance.');
  } else if (best.algorithmName.includes('FCFS')) {
    suggestions.push('FCFS works well when all processes have similar burst times. It is simple and has no starvation.');
    suggestions.push('Avoid FCFS when burst times vary widely — long processes can block short ones (convoy effect).');
  } else if (best.algorithmName.includes('Priority')) {
    suggestions.push('Priority scheduling is great for real-time systems where certain tasks must complete first.');
    suggestions.push('Use aging techniques in production to prevent low-priority starvation.');
  }

  return {
    recommendedTechnique: best.algorithmName,
    avgWT: parseFloat(best.avgWT.toFixed(2)),
    avgTAT: parseFloat(best.avgTAT.toFixed(2)),
    aiScore: best.aiScore.toFixed(1),
    reason,
    optimizationSuggestions: suggestions,
    bestAlgorithmData: best,
    allScores
  };
}
