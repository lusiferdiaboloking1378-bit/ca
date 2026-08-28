import { calculateHitMissRates, calculateAMAT } from '../utils/performanceCalculator';

export function runDirectMapping(inputs) {
  const { sequence, numCacheLines, cacheAccessTime = 1, mainMemoryAccessTime = 100 } = inputs;
  
  let hits = 0;
  let misses = 0;
  let replacements = 0;
  
  // Cache state: array of objects { line, block, valid }
  const cache = Array.from({ length: numCacheLines }, (_, i) => ({
    line: i,
    block: null,
    valid: false
  }));

  const steps = [];

  sequence.forEach((address, stepIndex) => {
    // Assuming address IS the memory block number for simplicity as per requirement example
    const blockNumber = parseInt(address, 10);
    const cacheIndex = blockNumber % numCacheLines;
    
    let isHit = false;
    let replacedBlock = null;
    
    const targetLine = cache[cacheIndex];
    
    if (targetLine.valid && targetLine.block === blockNumber) {
      isHit = true;
      hits++;
    } else {
      isHit = false;
      misses++;
      if (targetLine.valid) {
        replacedBlock = targetLine.block;
        replacements++;
      }
      // Update cache line
      targetLine.block = blockNumber;
      targetLine.valid = true;
    }

    // Save step
    steps.push({
      stepNumber: stepIndex + 1,
      memoryAddress: address,
      memoryBlock: blockNumber,
      cacheIndex: cacheIndex,
      isHit: isHit,
      replacement: replacedBlock !== null ? `Block ${replacedBlock}` : 'None',
      cacheState: cache.map(c => ({ ...c }))
    });
  });

  const { hitRate, missRate } = calculateHitMissRates(hits, misses, sequence.length);
  const amat = calculateAMAT(hitRate, missRate, cacheAccessTime, mainMemoryAccessTime);

  return {
    algorithmName: "Direct Mapping",
    totalAccesses: sequence.length,
    hits,
    misses,
    hitRate,
    missRate,
    amat,
    replacements,
    steps,
    finalCacheState: cache,
    cacheSize: numCacheLines // simplified passing of size for scoring
  };
}
