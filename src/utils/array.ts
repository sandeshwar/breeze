/**
 * High-performance array utilities
 */

/**
 * Check if value is an array
 */
export function isArray<T>(value: any): value is T[] {
  return Array.isArray(value);
}

/**
 * Remove duplicates from array
 */
export function unique<T>(array: T[]): T[] {
  return [...new Set(array)];
}

/**
 * Remove duplicates from array of objects based on key or function selector
 */
export function uniqueBy<T, K extends keyof T>(array: T[], key: K): T[];
export function uniqueBy<T>(array: T[], selector: (item: T) => any): T[];
export function uniqueBy<T>(array: T[], keyOrSelector: keyof T | ((item: T) => any)): T[] {
  const seen = new Set();
  return array.filter(item => {
    const value = typeof keyOrSelector === 'function' 
      ? keyOrSelector(item) 
      : item[keyOrSelector as keyof T];
    if (seen.has(value)) {
      return false;
    }
    seen.add(value);
    return true;
  });
}

/**
 * Group array items by key or function selector
 */
export function groupBy<T, K extends keyof T>(array: T[], key: K): Record<string, T[]>;
export function groupBy<T>(array: T[], selector: (item: T) => string): Record<string, T[]>;
export function groupBy<T>(array: T[], keyOrSelector: keyof T | ((item: T) => string)): Record<string, T[]> {
  return array.reduce((groups, item) => {
    const group = typeof keyOrSelector === 'function' 
      ? keyOrSelector(item) 
      : String(item[keyOrSelector as keyof T]);
    groups[group] = groups[group] || [];
    groups[group].push(item);
    return groups;
  }, {} as Record<string, T[]>);
}

/**
 * Chunk array into smaller arrays
 */
export function chunk<T>(array: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size));
  }
  return chunks;
}

/**
 * Flatten array one level
 */
export function flatten<T>(array: (T | T[])[]): T[] {
  return array.reduce<T[]>((flat, item) => {
    return flat.concat(isArray(item) ? item : item);
  }, []);
}

/**
 * Flatten array completely
 */
export function flattenDeep<T>(array: any[]): T[] {
  const result: T[] = [];
  
  function flattenRecursive(arr: any[]): void {
    for (const item of arr) {
      if (isArray(item)) {
        flattenRecursive(item);
      } else {
        result.push(item);
      }
    }
  }
  
  flattenRecursive(array);
  return result;
}

/**
 * Shuffle array in place
 */
export function shuffle<T>(array: T[]): T[] {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * Get random item from array
 */
export function sample<T>(array: T[]): T | undefined {
  return array[Math.floor(Math.random() * array.length)];
}

/**
 * Get random items from array
 */
export function sampleSize<T>(array: T[], size: number): T[] {
  const shuffled = shuffle(array);
  return shuffled.slice(0, Math.min(size, array.length));
}

/**
 * Find intersection of two arrays
 */
export function intersection<T>(...arrays: T[][]): T[] {
  return arrays.reduce((result, array) => {
    return result.filter(item => array.includes(item));
  });
}

/**
 * Find difference between arrays
 */
export function difference<T>(array: T[], ...arrays: T[][]): T[] {
  return array.filter(item => !arrays.some(arr => arr.includes(item)));
}

/**
 * Union of arrays (unique elements from all arrays)
 */
export function union<T>(...arrays: T[][]): T[] {
  return unique(arrays.flat());
}

/**
 * Zip arrays together
 */
export function zip<T>(...arrays: T[][]): T[][] {
  const maxLength = Math.max(...arrays.map(arr => arr.length));
  const result: T[][] = [];
  
  for (let i = 0; i < maxLength; i++) {
    const row: T[] = [];
    for (const array of arrays) {
      row.push(array[i]);
    }
    result.push(row);
  }
  
  return result;
}

/**
 * Find symmetric difference between arrays
 */
export function symmetricDifference<T>(...arrays: T[][]): T[] {
  return arrays.reduce((result, array, index) => {
    const other = arrays.slice(0, index).concat(arrays.slice(index + 1)).flat();
    return result.concat(difference(array, other));
  }, [] as T[]);
}

/**
 * Check if array is empty
 */
export function isArrayEmpty<T>(array: T[]): boolean {
  return array.length === 0;
}

/**
 * Check if array is not empty
 */
export function isArrayNotEmpty<T>(array: T[]): boolean {
  return array.length > 0;
}

/**
 * Get first item of array
 */
export function first<T>(array: T[]): T | undefined {
  return array[0];
}

/**
 * Get last item of array
 */
export function last<T>(array: T[]): T | undefined {
  return array[array.length - 1];
}

/**
 * Get item at index (supports negative indices)
 */
export function nth<T>(array: T[], index: number): T | undefined {
  if (index < 0) {
    return array[array.length + index];
  }
  return array[index];
}

/**
 * Sum array of numbers
 */
export function sum(array: number[]): number {
  return array.reduce((total, num) => total + num, 0);
}

/**
 * Get average of array of numbers
 */
export function average(array: number[]): number {
  return array.length === 0 ? 0 : sum(array) / array.length;
}

/**
 * Get min value from array
 */
export function min<T>(array: T[]): T | undefined {
  return array.reduce((min, item) => (item < min ? item : min), array[0]);
}

/**
 * Get max value from array
 */
export function max<T>(array: T[]): T | undefined {
  return array.reduce((max, item) => (item > max ? item : max), array[0]);
}

/**
 * Sort array by key or function selector
 */
export function sortBy<T, K extends keyof T>(array: T[], key: K): T[];
export function sortBy<T>(array: T[], selector: (item: T) => any): T[];
export function sortBy<T>(array: T[], keyOrSelector: keyof T | ((item: T) => any)): T[] {
  return [...array].sort((a, b) => {
    const aVal = typeof keyOrSelector === 'function' 
      ? keyOrSelector(a) 
      : a[keyOrSelector as keyof T];
    const bVal = typeof keyOrSelector === 'function' 
      ? keyOrSelector(b) 
      : b[keyOrSelector as keyof T];
    
    if (aVal < bVal) return -1;
    if (aVal > bVal) return 1;
    return 0;
  });
}

/**
 * Partition array into two arrays based on predicate
 */
export function partition<T>(array: T[], predicate: (item: T) => boolean): [T[], T[]] {
  const truthy: T[] = [];
  const falsy: T[] = [];
  
  array.forEach(item => {
    if (predicate(item)) {
      truthy.push(item);
    } else {
      falsy.push(item);
    }
  });
  
  return [truthy, falsy];
}

/**
 * Remove falsy values from array
 */
export function compact<T>(array: (T | null | undefined | false | 0 | '')[]): T[] {
  return array.filter(Boolean) as T[];
}

/**
 * Remove specified values from array
 */
export function without<T>(array: T[], ...values: T[]): T[] {
  return array.filter(item => !values.includes(item));
}

/**
 * Symmetric difference between arrays
 */
export function xor<T>(...arrays: T[][]): T[] {
  const [first] = arrays;
  if (arrays.length === 1) return [...first];
  
  const result: T[] = [];
  const allItems = arrays.flat();
  const counts = new Map<T, number>();
  
  // Count occurrences of each item
  for (const item of allItems) {
    counts.set(item, (counts.get(item) || 0) + 1);
  }
  
  // Include items that appear an odd number of times
  for (const [item, count] of counts) {
    if (count % 2 === 1) {
      result.push(item);
    }
  }
  
  return result;
}

/**
 * Take first n elements from array
 */
export function take<T>(array: T[], n: number): T[] {
  return array.slice(0, n);
}

/**
 * Take last n elements from array
 */
export function takeRight<T>(array: T[], n: number): T[] {
  return array.slice(-n);
}

/**
 * Drop first n elements from array
 */
export function drop<T>(array: T[], n: number): T[] {
  return array.slice(n);
}

/**
 * Drop last n elements from array
 */
export function dropRight<T>(array: T[], n: number): T[] {
  return array.slice(0, -n);
}

/**
 * Find index of element matching predicate
 */
export function findIndex<T>(array: T[], predicate: (item: T) => boolean): number {
  return array.findIndex(predicate);
}

/**
 * Find index of last element matching predicate
 */
export function findLastIndex<T>(array: T[], predicate: (item: T) => boolean): number {
  for (let i = array.length - 1; i >= 0; i--) {
    if (predicate(array[i])) {
      return i;
    }
  }
  return -1;
}
