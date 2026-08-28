import { calculateHitMissRates, calculateAMAT } from '../utils/performanceCalculator';

export function runFullyAssociativeFIFO(inputs) {
  const { sequence, numCacheLines, cacheAccessTime = 1, mainMemoryAccessTime = 100 } = inputs;
  
  let hits = 0;
  let misses = 0;
  let replacements = 0;
  
  const cache = []; // Will store up to numCacheLines objects: { block, fifoQueueIndex }
  let fifoCounter = 0; // To track insertion order

  const steps = [];

  sequence.forEach((address, stepIndex) => {
    const blockNumber = parseInt(address, 10);
    
    let isHit = false;
    let replacedBlock = null;
    let cacheIndex = -1;
    
    // Check hit
    const existingIndex = cache.findIndex(c => c.block === blockNumber);
    
    if (existingIndex !== -1) {
      isHit = true;
      hits++;
      cacheIndex = existingIndex;
    } else {
      isHit = false;
      misses++;
      
      if (cache.length < numCacheLines) {
        // Cache not full, just insert
        cache.push({ block: blockNumber, fifo: fifoCounter++ });
        cacheIndex = cache.length - 1;
      } else {
        // Cache full, FIFO replacement
        let oldestIndex = 0;
        let oldestFifo = cache[0].fifo;
        
        for (let i = 1; i < cache.length; i++) {
          if (cache[i].fifo < oldestFifo) {
            oldestFifo = cache[i].fifo;
            oldestIndex = i;
          }
        }
        
        replacedBlock = cache[oldestIndex].block;
        replacements++;
        
        // Replace
        cache[oldestIndex] = { block: blockNumber, fifo: fifoCounter++ };
        cacheIndex = oldestIndex;
      }
    }

    // Format cache state for display
    const formattedCacheState = Array.from({ length: numCacheLines }, (_, i) => {
      if (i < cache.length) return { line: i, block: cache[i].block, valid: true };
      return { line: i, block: null, valid: false };
    });

    steps.push({
      stepNumber: stepIndex + 1,
      memoryAddress: address,
      memoryBlock: blockNumber,
      cacheIndex: cacheIndex !== -1 ? cacheIndex : 'N/A', // Any available or replaced index
      isHit: isHit,
      replacement: replacedBlock !== null ? `Block ${replacedBlock}` : 'None',
      cacheState: formattedCacheState
    });
  });

  const { hitRate, missRate } = calculateHitMissRates(hits, misses, sequence.length);
  const amat = calculateAMAT(hitRate, missRate, cacheAccessTime, mainMemoryAccessTime);

  return {
    algorithmName: "Fully Associative (FIFO)",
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
