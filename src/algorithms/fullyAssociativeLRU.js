import { calculateHitMissRates, calculateAMAT } from '../utils/performanceCalculator';

export function runFullyAssociativeLRU(inputs) {
  const { sequence, numCacheLines, cacheAccessTime = 1, mainMemoryAccessTime = 100 } = inputs;
  
  let hits = 0;
  let misses = 0;
  let replacements = 0;
  
  const cache = []; 
  let timeCounter = 0; 

  const steps = [];

  sequence.forEach((address, stepIndex) => {
    const blockNumber = parseInt(address, 10);
    timeCounter++;
    
    let isHit = false;
    let replacedBlock = null;
    let cacheIndex = -1;
    
    const existingIndex = cache.findIndex(c => c.block === blockNumber);
    
    if (existingIndex !== -1) {
      isHit = true;
      hits++;
      cacheIndex = existingIndex;
      // Update LRU time
      cache[existingIndex].lastUsed = timeCounter;
    } else {
      isHit = false;
      misses++;
      
      if (cache.length < numCacheLines) {
        cache.push({ block: blockNumber, lastUsed: timeCounter });
        cacheIndex = cache.length - 1;
      } else {
        // LRU replacement
        let lruIndex = 0;
        let lruTime = cache[0].lastUsed;
        
        for (let i = 1; i < cache.length; i++) {
          if (cache[i].lastUsed < lruTime) {
            lruTime = cache[i].lastUsed;
            lruIndex = i;
          }
        }
        
        replacedBlock = cache[lruIndex].block;
        replacements++;
        
        cache[lruIndex] = { block: blockNumber, lastUsed: timeCounter };
        cacheIndex = lruIndex;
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
    algorithmName: "Fully Associative (LRU)",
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
