/**
 * High-performance function utilities
 */

/**
 * Debounce function calls
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number,
  immediate = false
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;
  
  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      timeout = null;
      if (!immediate) func(...args);
    };
    
    const callNow = immediate && !timeout;
    
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(later, wait);
    
    if (callNow) func(...args);
  };
}

/**
 * Throttle function calls
 */
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean;
  
  return function executedFunction(this: any, ...args: Parameters<T>) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

/**
 * Create a function that can only be called once
 */
export function callOnce<T extends (...args: any[]) => any>(func: T): T {
  let called = false;
  let result: ReturnType<T>;
  
  return ((...args: Parameters<T>) => {
    if (!called) {
      called = true;
      result = func(...args);
    }
    return result;
  }) as T;
}

/**
 * Create a memoized version of a function
 */
export function memoize<T extends (...args: any[]) => any>(
  func: T,
  resolver?: (...args: Parameters<T>) => string
): T {
  const cache = new Map<string, ReturnType<T>>();
  
  return ((...args: Parameters<T>) => {
    const key = resolver ? resolver(...args) : JSON.stringify(args);
    
    if (cache.has(key)) {
      return cache.get(key);
    }
    
    const result = func(...args);
    cache.set(key, result);
    return result;
  }) as T;
}

/**
 * Create a function that negates the result of another function
 */
export function negate<T extends (...args: any[]) => boolean>(func: T): T {
  return ((...args: Parameters<T>) => !func(...args)) as T;
}

/**
 * Create a function that returns the result of calling multiple functions
 */
export function overArgs<T extends any[], R>(
  func: (...args: T) => R,
  transforms: ((...args: T) => any)[]
): (...args: T) => R {
  return (...args: T) => {
    const transformedArgs = transforms.map(transform => transform(...args));
    return func(...(transformedArgs as any));
  };
}

/**
 * Create a function that calls functions in sequence
 */
export function pipe<T>(...funcs: Array<(arg: T) => T>): (arg: T) => T {
  return (arg: T) => funcs.reduce((acc, func) => func(acc), arg);
}

/**
 * Create a function that calls functions in sequence (right to left)
 */
export function composeFunctions<T>(...funcs: Array<(arg: T) => T>): (arg: T) => T {
  return (arg: T) => funcs.reduceRight((acc, func) => func(acc), arg);
}

/**
 * Create a partially applied function
 */
export function partial<T extends any[], R, U extends any[]>(
  func: (...args: [...T, ...U]) => R,
  ...partialArgs: T
): (...args: U) => R {
  return (...args: U) => func(...partialArgs, ...args);
}

/**
 * Create a function with reversed arguments
 */
export function flip<T extends any[], R>(func: (...args: T) => R): (...args: T) => R {
  return (...args: T) => func(...(args.reverse() as T));
}

/**
 * Create a function that always returns the same value
 */
export function constant<T>(value: T): () => T {
  return () => value;
}

/**
 * Create a function that returns its arguments
 */
export function identity<T>(arg: T): T {
  return arg;
}

/**
 * Create a function that returns a property value
 */
export function property<T extends Record<string, any>, K extends keyof T>(key: K): (obj: T) => T[K] {
  return (obj: T) => obj[key];
}

/**
 * Create a function that returns a property value from a nested path
 */
export function get<T extends Record<string, any>>(path: string): (obj: T) => any {
  return (obj: T) => {
    const keys = path.split('.');
    let result = obj;
    
    for (const key of keys) {
      if (result == null || typeof result !== 'object') {
        return undefined;
      }
      result = result[key];
    }
    
    return result;
  };
}

/**
 * Create a function that matches objects against a source object
 */
export function matches<T extends Record<string, any>>(source: Partial<T>): (obj: T) => boolean {
  return (obj: T) => {
    for (const key in source) {
      if (obj[key] !== source[key]) {
        return false;
      }
    }
    return true;
  };
}

/**
 * Create a function that matches objects against a property value
 */
export function matchesProperty<T extends Record<string, any>, K extends keyof T>(
  key: K,
  value: T[K]
): (obj: T) => boolean {
  return (obj: T) => obj[key] === value;
}

/**
 * Create a function that calls the original function with a limited number of arguments
 */
export function ary<T extends any[], R>(
  func: (...args: T) => R,
  n: number
): (...args: T) => R {
  return (...args: T) => func(...(args.slice(0, n) as T));
}

/**
 * Create a function that calls the original function with a specified number of arguments from the right
 */
export function rearg<T extends any[], R>(
  func: (...args: T) => R,
  indexes: number[]
): (...args: T) => R {
  return (...args: T) => {
    const reorderedArgs = indexes.map(index => args[index]);
    return func(...(reorderedArgs as any));
  };
}

/**
 * Create a function that wraps another function to provide additional functionality
 */
export function wrap<T extends (...args: any[]) => any, R>(
  value: T,
  wrapper: (func: T, ...args: Parameters<T>) => R
): (...args: Parameters<T>) => R {
  return (...args: Parameters<T>) => wrapper(value, ...args);
}

/**
 * Create a function that returns the result of invoking a function with a given this context and arguments
 */
export function bind<T extends (...args: any[]) => any, U>(
  func: T,
  thisArg: U,
  ...partials: any[]
): T {
  return function boundFunction(...args: any[]) {
    return func.apply(thisArg, [...partials, ...args]);
  } as T;
}

/**
 * Create a function that returns the result of invoking a function with a given this context and arguments (partial application from the right)
 */
export function bindKey<T extends Record<string, any>, K extends keyof T>(
  object: T,
  key: K,
  ...partials: any[]
): T[K] extends Function ? T[K] : never {
  const func = object[key] as Function;
  return function boundFunction(...args: any[]) {
    return func.apply(object, [...args, ...partials]);
  } as any;
}

/**
 * Create a function that returns the result of invoking a function after waiting n milliseconds
 */
export function delayFunction<T extends (...args: any[]) => any>(
  func: T,
  wait: number,
  ...args: Parameters<T>
): Promise<ReturnType<T>> {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(func(...args));
    }, wait);
  });
}

/**
 * Create a function that returns the result of invoking a function after waiting n milliseconds (cancellable)
 */
export function defer<T extends (...args: any[]) => any>(
  func: T,
  ...args: Parameters<T>
): { promise: Promise<ReturnType<T>>; cancel: () => void } {
  let timeoutId: NodeJS.Timeout;
  
  const promise = new Promise<ReturnType<T>>((resolve, reject) => {
    timeoutId = setTimeout(() => {
      try {
        resolve(func(...args));
      } catch (error) {
        reject(error);
      }
    }, 0);
  });
  
  const cancel = () => {
    clearTimeout(timeoutId);
  };
  
  return { promise, cancel };
}
