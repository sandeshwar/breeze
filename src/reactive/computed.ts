import type { Computed } from '../types/index.js';
import { Signal } from './signal.js';

/**
 * Computed signal implementation
 */
export class ComputedSignal<T = any> extends Signal<T> implements Computed<T> {
  private _fn: () => T;
  private _dependencies: Set<Signal<any>> = new Set();
  private _dirty = true;
  private _computing = false;
  readonly readonly = true;

  constructor(fn: () => T) {
    super(undefined as T);
    this._fn = fn;
  }

  get value(): T {
    if (this._dirty) {
      this._dirty = false;
      this._computing = true;
      
      try {
        const prevDependencies = this._dependencies;
        this._dependencies = new Set();
        
        const newValue = this._fn();
        
        // Clean up old dependencies
        prevDependencies.forEach(dep => {
          if (!this._dependencies.has(dep)) {
            dep.unsubscribe();
          }
        });
        
        // Set up new dependencies
        this._dependencies.forEach(dep => {
          dep.subscribe(() => {
            if (!this._computing) {
              this._dirty = true;
              (this as any).notify();
            }
          });
        });
        
        super.set(newValue);
      } finally {
        this._computing = false;
      }
    }
    
    return super.value;
  }

  set value(_: T) {
    throw new Error('Computed signals are read-only');
  }

  set(_: T): void {
    throw new Error('Computed signals are read-only');
  }

  /**
   * Force recomputation
   */
  recompute(): void {
    this._dirty = true;
    this.value; // Trigger recompute
  }

  /**
   * Get dependencies
   */
  get dependencies(): Signal<any>[] {
    return Array.from(this._dependencies);
  }

  /**
   * Check if computed is dirty (needs recomputation)
   */
  get isDirty(): boolean {
    return this._dirty;
  }
}

/**
 * Create a computed signal
 */
export function computed<T>(fn: () => T): ComputedSignal<T> {
  return new ComputedSignal(fn);
}

/**
 * Create a computed signal with dependencies
 */
export function computedFrom<T>(
  dependencies: Signal<any>[],
  fn: (...values: any[]) => T
): ComputedSignal<T> {
  return computed(() => fn(...dependencies.map(dep => dep.value)));
}

/**
 * Create a computed signal that memoizes the result
 */
export function memoized<T>(
  fn: () => T,
  equals: (a: T, b: T) => boolean = (a, b) => a === b
): ComputedSignal<T> {
  let lastValue: T | undefined;
  
  return computed(() => {
    const newValue = fn();
    if (lastValue !== undefined && equals(lastValue, newValue)) {
      return lastValue;
    }
    lastValue = newValue;
    return newValue;
  });
}

/**
 * Create a computed signal with caching
 */
export function cached<T>(
  fn: () => T,
  ttl = 0 // Time to live in milliseconds
): ComputedSignal<T> {
  let lastValue: T;
  let lastTime = 0;
  
  return computed(() => {
    const now = Date.now();
    if (ttl > 0 && now - lastTime < ttl) {
      return lastValue;
    }
    
    lastValue = fn();
    lastTime = now;
    return lastValue;
  });
}

/**
 * Create a computed signal that depends on multiple signals
 */
export function combine<T extends Record<string, any>>(
  signals: { [K in keyof T]: Signal<T[K]> }
): ComputedSignal<T> {
  return computed(() => {
    const result = {} as T;
    for (const key in signals) {
      result[key] = signals[key].value;
    }
    return result;
  });
}

/**
 * Create a computed signal that transforms another signal
 */
export function map<T, R>(
  signal: Signal<T>,
  fn: (value: T) => R
): ComputedSignal<R> {
  return computed(() => fn(signal.value));
}

/**
 * Create a computed signal that filters another signal
 */
export function filter<T>(
  signal: Signal<T>,
  predicate: (value: T) => boolean,
  defaultValue: T
): ComputedSignal<T> {
  return computed(() => {
    const value = signal.value;
    return predicate(value) ? value : defaultValue;
  });
}

/**
 * Create a computed signal that reduces multiple signals
 */
export function reduce<T, R>(
  signals: Signal<T>[],
  fn: (accumulator: R, value: T, index: number) => R,
  initialValue: R
): ComputedSignal<R> {
  return computed(() => {
    return signals.reduce((acc, signal, index) => {
      return fn(acc, signal.value, index);
    }, initialValue);
  });
}

/**
 * Create a computed signal that debounces updates
 */
export function debounced<T>(
  signal: Signal<T>,
  delay: number
): ComputedSignal<T> {
  let timeoutId: NodeJS.Timeout;
  let lastValue: T;
  
  return computed(() => {
    clearTimeout(timeoutId);
    const currentValue = signal.value;
    
    return new Promise<T>((resolve) => {
      timeoutId = setTimeout(() => {
        lastValue = currentValue;
        resolve(lastValue);
      }, delay);
    }) as any;
  });
}

/**
 * Create a computed signal that throttles updates
 */
export function throttled<T>(
  signal: Signal<T>,
  interval: number
): ComputedSignal<T> {
  let lastValue: T;
  let lastTime = 0;
  
  return computed(() => {
    const now = Date.now();
    const currentValue = signal.value;
    
    if (now - lastTime >= interval) {
      lastTime = now;
      lastValue = currentValue;
    }
    
    return lastValue;
  });
}

/**
 * Create a computed signal that only emits distinct values
 */
export function distinct<T>(
  signal: Signal<T>,
  equals: (a: T, b: T) => boolean = (a, b) => a === b
): ComputedSignal<T> {
  let lastValue: T | undefined;
  
  return computed(() => {
    const currentValue = signal.value;
    if (lastValue !== undefined && equals(lastValue, currentValue)) {
      return lastValue;
    }
    lastValue = currentValue;
    return currentValue;
  });
}

/**
 * Create a computed signal that plucks a property from an object signal
 */
export function pluck<T, K extends keyof T>(
  signal: Signal<T>,
  key: K
): ComputedSignal<T[K]> {
  return computed(() => signal.value[key]);
}

/**
 * Create a computed signal that checks if a signal value matches a condition
 */
export function where<T>(
  signal: Signal<T>,
  predicate: (value: T) => boolean
): ComputedSignal<boolean> {
  return computed(() => predicate(signal.value));
}

/**
 * Create a computed signal that performs arithmetic operations
 */
export const arithmetic = {
  add: (a: Signal<number>, b: Signal<number>) => 
    computed(() => a.value + b.value),
  
  subtract: (a: Signal<number>, b: Signal<number>) => 
    computed(() => a.value - b.value),
  
  multiply: (a: Signal<number>, b: Signal<number>) => 
    computed(() => a.value * b.value),
  
  divide: (a: Signal<number>, b: Signal<number>) => 
    computed(() => a.value / b.value),
  
  modulo: (a: Signal<number>, b: Signal<number>) => 
    computed(() => a.value % b.value),
  
  pow: (base: Signal<number>, exponent: Signal<number>) => 
    computed(() => Math.pow(base.value, exponent.value)),
  
  sqrt: (signal: Signal<number>) => 
    computed(() => Math.sqrt(signal.value)),
  
  abs: (signal: Signal<number>) => 
    computed(() => Math.abs(signal.value)),
  
  min: (...signals: Signal<number>[]) => 
    computed(() => Math.min(...signals.map(s => s.value))),
  
  max: (...signals: Signal<number>[]) => 
    computed(() => Math.max(...signals.map(s => s.value))),
};

/**
 * Create a computed signal that performs logical operations
 */
export const logical = {
  and: (...signals: Signal<boolean>[]) => 
    computed(() => signals.every(s => s.value)),
  
  or: (...signals: Signal<boolean>[]) => 
    computed(() => signals.some(s => s.value)),
  
  not: (signal: Signal<boolean>) => 
    computed(() => !signal.value),
  
  xor: (a: Signal<boolean>, b: Signal<boolean>) => 
    computed(() => a.value !== b.value),
};

/**
 * Create a computed signal that performs string operations
 */
export const stringOps = {
  concat: (...signals: Signal<string>[]) => 
    computed(() => signals.map(s => s.value).join('')),
  
  length: (signal: Signal<string>) => 
    computed(() => signal.value.length),
  
  upper: (signal: Signal<string>) => 
    computed(() => signal.value.toUpperCase()),
  
  lower: (signal: Signal<string>) => 
    computed(() => signal.value.toLowerCase()),
  
  trim: (signal: Signal<string>) => 
    computed(() => signal.value.trim()),
  
  split: (signal: Signal<string>, delimiter: Signal<string>) => 
    computed(() => signal.value.split(delimiter.value)),
  
  join: (signal: Signal<string[]>, delimiter: Signal<string>) => 
    computed(() => signal.value.join(delimiter.value)),
};
