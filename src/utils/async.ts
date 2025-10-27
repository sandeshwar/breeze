/**
 * High-performance async utilities
 */

/**
 * Create a promise that resolves after a specified delay
 */
export function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Create a promise that rejects after a specified delay
 */
export function timeout(ms: number, error = new Error('Timeout')): Promise<never> {
  return new Promise((_, reject) => setTimeout(() => reject(error), ms));
}

/**
 * Add timeout to a promise
 */
export function withTimeout<T>(
  promise: Promise<T>,
  ms: number,
  error = new Error('Promise timeout')
): Promise<T> {
  return Promise.race([
    promise,
    timeout(ms, error)
  ]);
}

/**
 * Retry a function with exponential backoff
 */
export async function retry<T>(
  fn: () => Promise<T>,
  maxAttempts = 3,
  baseDelay = 1000,
  maxDelay = 10000
): Promise<T> {
  let lastError: Error;
  
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;
      
      if (attempt === maxAttempts) {
        throw lastError;
      }
      
      const delayMs = Math.min(baseDelay * Math.pow(2, attempt - 1), maxDelay);
      await delay(delayMs);
    }
  }
  
  throw lastError!;
}

/**
 * Execute promises in parallel with concurrency limit
 */
export async function parallel<T>(
  tasks: Array<() => Promise<T>>,
  concurrency = 10
): Promise<T[]> {
  const results: T[] = [];
  const executing: Promise<void>[] = [];
  
  for (const [index, task] of tasks.entries()) {
    const promise = task().then(result => {
      results[index] = result;
    });
    
    executing.push(promise);
    
    if (executing.length >= concurrency) {
      await Promise.race(executing);
      executing.splice(executing.findIndex(p => p === promise), 1);
    }
  }
  
  await Promise.all(executing);
  return results;
}

/**
 * Execute promises in series
 */
export async function series<T>(tasks: Array<() => Promise<T>>): Promise<T[]> {
  const results: T[] = [];
  
  for (const task of tasks) {
    results.push(await task());
  }
  
  return results;
}

/**
 * Create a cancellable promise
 */
export function cancellable<T>(
  executor: (resolve: (value: T) => void, reject: (reason?: any) => void) => () => void
): { promise: Promise<T>; cancel: () => void } {
  let isCancelled = false;
  let cancelCallback: (() => void) | null = null;
  
  const promise = new Promise<T>((resolve, reject) => {
    cancelCallback = executor(
      (value) => {
        if (!isCancelled) resolve(value);
      },
      (reason) => {
        if (!isCancelled) reject(reason);
      }
    );
  });
  
  const cancel = () => {
    isCancelled = true;
    if (cancelCallback) cancelCallback();
  };
  
  return { promise, cancel };
}

/**
 * Create a debounced async function
 */
export function debounceAsync<T extends (...args: any[]) => Promise<any>>(
  func: T,
  wait: number
): (...args: Parameters<T>) => Promise<ReturnType<T>> {
  let timeout: NodeJS.Timeout | null = null;
  
  return function executedFunction(...args: Parameters<T>): Promise<ReturnType<T>> {
    if (timeout) clearTimeout(timeout);
    
    const promise = new Promise<ReturnType<T>>((resolve, reject) => {
      timeout = setTimeout(async () => {
        try {
          const result = await func(...args);
          resolve(result);
        } catch (error) {
          reject(error);
        }
      }, wait);
    });
    
    return promise;
  };
}

/**
 * Create a throttled async function
 */
export function throttleAsync<T extends (...args: any[]) => Promise<any>>(
  func: T,
  limit: number
): (...args: Parameters<T>) => Promise<ReturnType<T>> {
  let inThrottle = false;
  let lastPromise: Promise<ReturnType<T>> | null = null;
  
  return function executedFunction(...args: Parameters<T>): Promise<ReturnType<T>> {
    if (inThrottle && lastPromise) {
      return lastPromise;
    }
    
    inThrottle = true;
    lastPromise = func(...args);
    
    lastPromise.finally(() => {
      setTimeout(() => {
        inThrottle = false;
      }, limit);
    });
    
    return lastPromise;
  };
}

/**
 * Memoize async function results
 */
export function memoizeAsync<T extends (...args: any[]) => Promise<any>>(
  func: T,
  resolver?: (...args: Parameters<T>) => string,
  ttl = 0 // Time to live in milliseconds, 0 means no expiration
): T {
  const cache = new Map<string, { value: ReturnType<T>; timestamp: number }>();
  
  return (async (...args: Parameters<T>) => {
    const key = resolver ? resolver(...args) : JSON.stringify(args);
    const cached = cache.get(key);
    
    if (cached) {
      if (ttl === 0 || Date.now() - cached.timestamp < ttl) {
        return cached.value;
      }
      cache.delete(key);
    }
    
    const result = await func(...args);
    cache.set(key, { value: result, timestamp: Date.now() });
    return result;
  }) as T;
}

/**
 * Create a promise queue
 */
export class PromiseQueue {
  private queue: Array<() => Promise<any>> = [];
  private running = 0;
  private maxConcurrency: number;
  
  constructor(maxConcurrency = 1) {
    this.maxConcurrency = maxConcurrency;
  }
  
  add<T>(task: () => Promise<T>): Promise<T> {
    return new Promise((resolve, reject) => {
      this.queue.push(async () => {
        try {
          const result = await task();
          resolve(result);
        } catch (error) {
          reject(error);
        }
      });
      
      this.process();
    });
  }
  
  private async process(): Promise<void> {
    if (this.running >= this.maxConcurrency || this.queue.length === 0) {
      return;
    }
    
    this.running++;
    const task = this.queue.shift()!;
    
    try {
      await task();
    } finally {
      this.running--;
      this.process();
    }
  }
  
  clear(): void {
    this.queue.length = 0;
  }
  
  get size(): number {
    return this.queue.length;
  }
  
  get pending(): number {
    return this.running;
  }
}

/**
 * Create an AbortSignal
 */
export function createAbortSignal(): AbortSignal {
  return new AbortController().signal;
}

/**
 * Check if a promise is pending
 */
export function isPending(promise: Promise<any>): boolean {
  let isPending = true;
  let isSettled = false;
  
  promise.then(
    () => { isPending = false; isSettled = true; },
    () => { isPending = false; isSettled = true; }
  );
  
  // Use a microtask to check the status
  return new Promise(resolve => {
    queueMicrotask(() => {
      resolve(isPending && !isSettled);
    });
  }) as any;
}

/**
 * Create a promise that can be resolved externally
 */
export function createDeferred<T>(): {
  promise: Promise<T>;
  resolve: (value: T) => void;
  reject: (reason?: any) => void;
} {
  let resolve: (value: T) => void;
  let reject: (reason?: any) => void;
  
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  
  return { promise, resolve: resolve!, reject: reject! };
}

/**
 * Batch multiple async operations
 */
export async function batchAsync<T>(
  operations: Array<() => Promise<T>>,
  batchSize = 10,
  delayBetweenBatches = 0
): Promise<T[]> {
  const results: T[] = [];
  
  for (let i = 0; i < operations.length; i += batchSize) {
    const batch = operations.slice(i, i + batchSize);
    const batchResults = await Promise.all(batch.map(op => op()));
    results.push(...batchResults);
    
    if (delayBetweenBatches > 0 && i + batchSize < operations.length) {
      await delay(delayBetweenBatches);
    }
  }
  
  return results;
}

/**
 * Race multiple promises and return the first successful one
 */
export async function raceSuccess<T>(promises: Promise<T>[]): Promise<T> {
  const errors: any[] = [];
  
  for (const promise of promises) {
    try {
      return await promise;
    } catch (error) {
      errors.push(error);
    }
  }
  
  throw new Error(`All promises failed: ${errors.map(e => e.message).join(', ')}`);
}

/**
 * Create a retryable async function
 */
export function createRetryable<T>(
  fn: () => Promise<T>,
  options: {
    maxAttempts?: number;
    baseDelay?: number;
    maxDelay?: number;
    shouldRetry?: (error: Error, attempt: number) => boolean;
  } = {}
): () => Promise<T> {
  const {
    maxAttempts = 3,
    baseDelay = 1000,
    maxDelay = 10000
  } = options;
  
  return () => retry(fn, maxAttempts, baseDelay, maxDelay);
}
