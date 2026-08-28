import { calculateHitMissRates, calculateAMAT } from '../utils/performanceCalculator';

export function runSetAssociative(inputs) {
  const { sequence, numCacheLines, associativity = 2, replacementPolicy = 'LRU', cacheAccessTime = 1, mainMemoryAccessTime = 100 } = inputs;
  
  const numSets = numCacheLines / associativity;
  
  let hits = 0;
  let misses = 0;
  let replacements = 0;
  
  // Initialize sets
  // Each set is an array of objects { block, valid, fifo, lastUsed }
  const cache = Array.from({ length: numSets }, () => []);
  let timeCounter = 0;
  let fifoCounter = 0;

  const steps = [];

  sequence.forEach((address, stepIndex) => {
    const blockNumber = parseInt(address, 10);
    const setIndex = blockNumber % numSets;
    timeCounter++;
    
    let isHit = false;
    let replacedBlock = null;
    let cacheIndexDisplay = -1; // Local to the set
    
    const set = cache[setIndex];
    const existingIndex = set.findIndex(c => c.block === blockNumber);
    
    if (existingIndex !== -1) {
      isHit = true;
      hits++;
      cacheIndexDisplay = existingIndex;
      set[existingIndex].lastUsed = timeCounter;
    } else {
      isHit = false;
      misses++;
      
      if (set.length < associativity) {
        set.push({ block: blockNumber, fifo: fifoCounter++, lastUsed: timeCounter });
        cacheIndexDisplay = set.length - 1;
      } else {
        // Set is full, use replacement policy
        let replaceIndex = 0;
        
        if (replacementPolicy === 'LRU') {
          let lruTime = set[0].lastUsed;
          for (let i = 1; i < set.length; i++) {
            if (set[i].lastUsed < lruTime) {
              lruTime = set[i].lastUsed;
              replaceIndex = i;
            }
          }
        } else if (replacementPolicy === 'FIFO') {
          let oldestFifo = set[0].fifo;
          for (let i = 1; i < set.length; i++) {
            if (set[i].fifo < oldestFifo) {
              oldestFifo = set[i].fifo;
              replaceIndex = i;
            }
          }
        } else if (replacementPolicy === 'Random') {
          replaceIndex = Math.floor(Math.random() * set.length);
        }
        
        replacedBlock = set[replaceIndex].block;
        replacements++;
        
        set[replaceIndex] = { block: blockNumber, fifo: fifoCounter++, lastUsed: timeCounter };
        cacheIndexDisplay = replaceIndex;
      }
    }

    // Format global cache state for display
    const formattedCacheState = [];
    for (let s = 0; s < numSets; s++) {
      for (let w = 0; w < associativity; w++) {
        const lineIndex = s * associativity + w;
        if (w < cache[s].length) {
          formattedCacheState.push({ line: lineIndex, set: s, way: w, block: cache[s][w].block, valid: true });
        } else {
          formattedCacheState.push({ line: lineIndex, set: s, way: w, block: null, valid: false });
        }
      }
    }

    steps.push({
      stepNumber: stepIndex + 1,
      memoryAddress: address,
      memoryBlock: blockNumber,
      cacheIndex: `Set ${setIndex}, Way ${cacheIndexDisplay}`,
      isHit: isHit,
      replacement: replacedBlock !== null ? `Block ${replacedBlock}` : 'None',
      cacheState: formattedCacheState
    });
  });

  const { hitRate, missRate } = calculateHitMissRates(hits, misses, sequence.length);
  const amat = calculateAMAT(hitRate, missRate, cacheAccessTime, mainMemoryAccessTime);

  return {
    algorithmName: `${associativity}-Way Set Associative (${replacementPolicy})`,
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
