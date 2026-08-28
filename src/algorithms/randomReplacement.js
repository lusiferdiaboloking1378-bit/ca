import { calculateHitMissRates, calculateAMAT } from '../utils/performanceCalculator';

export function runRandomReplacement(inputs) {
  const { sequence, numCacheLines, cacheAccessTime = 1, mainMemoryAccessTime = 100 } = inputs;
  
  let hits = 0;
  let misses = 0;
  let replacements = 0;
  
  const cache = []; 

  const steps = [];

  sequence.forEach((address, stepIndex) => {
    const blockNumber = parseInt(address, 10);
    
    let isHit = false;
    let replacedBlock = null;
    let cacheIndex = -1;
    
    const existingIndex = cache.findIndex(c => c.block === blockNumber);
    
    if (existingIndex !== -1) {
      isHit = true;
      hits++;
      cacheIndex = existingIndex;
    } else {
      isHit = false;
      misses++;
      
      if (cache.length < numCacheLines) {
        cache.push({ block: blockNumber });
        cacheIndex = cache.length - 1;
      } else {
        // Random replacement
        const randomIndex = Math.floor(Math.random() * cache.length);
        
        replacedBlock = cache[randomIndex].block;
        replacements++;
        
        cache[randomIndex] = { block: blockNumber };
        cacheIndex = randomIndex;
      }
    }

    const formattedCacheState = Array.from({ length: numCacheLines }, (_, i) => {
      if (i < cache.length) return { line: i, block: cache[i].block, valid: true };
      return { line: i, block: null, valid: false };
    });

    steps.push({
      stepNumber: stepIndex + 1,
      memoryAddress: address,
      memoryBlock: blockNumber,
      cacheIndex: cacheIndex,
      isHit: isHit,
      replacement: replacedBlock !== null ? `Block ${replacedBlock}` : 'None',
      cacheState: formattedCacheState
    });
  });

  const { hitRate, missRate } = calculateHitMissRates(hits, misses, sequence.length);
  const amat = calculateAMAT(hitRate, missRate, cacheAccessTime, mainMemoryAccessTime);

  return {
    algorithmName: "Fully Associative (Random)",
    totalAccesses: sequence.length,
    hits,
    misses,
    hitRate,
    missRate,
    amat,
    replacements,
    steps,
    finalCacheState: steps.length > 0 ? steps[steps.length - 1].cacheState : [],
    cacheSize: numCacheLines
  };
}
