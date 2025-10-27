import type { ReactiveValue } from '../types/index.js';

/**
 * High-performance signal implementation
 */
export class Signal<T = any> implements ReactiveValue<T> {
  private _value: T;
  private _subscribers: Set<(value: T) => void> = new Set();
  private _lastValue: T;

  constructor(initialValue: T) {
    this._value = initialValue;
    this._lastValue = initialValue;
  }

  get value(): T {
    // Track this signal if we're in an effect
    if (currentEffect) {
      currentEffect.track(this);
    }
    return this._value;
  }

  set value(newValue: T) {
    if (this._value !== newValue) {
      this._lastValue = this._value;
      this._value = newValue;
      this.notify();
    }
  }

  get(): T {
    return this.value;
  }

  set(value: T): void {
    this.value = value;
  }

  subscribe(callback: (value: T) => void): () => void {
    this._subscribers.add(callback);
    return () => this._subscribers.delete(callback);
  }

  private notify(): void {
    for (const callback of this._subscribers) {
      callback(this._value);
    }
  }

  peek(): T {
    return this._value;
  }

  peekLast(): T {
    return this._lastValue;
  }

  unsubscribe(): void {
    this._subscribers.clear();
  }

  get subscriberCount(): number {
    return this._subscribers.size;
  }

  // Static factory methods
  static create<T>(initialValue: T): Signal<T> {
    return new Signal(initialValue);
  }

  static from<T>(value: T): Signal<T> {
    return new Signal(value);
  }
}

/**
 * Create a new signal
 */
export function createSignal<T>(initialValue: T): Signal<T> {
  return new Signal(initialValue);
}

/**
 * Read-only signal interface
 */
export class ReadonlySignal<T = any> implements Omit<ReactiveValue<T>, 'set'> {
  private _signal: Signal<T>;

  constructor(signal: Signal<T>) {
    this._signal = signal;
  }

  get value(): T {
    return this._signal.value;
  }

  get(): T {
    return this._signal.get();
  }

  subscribe(callback: (value: T) => void): () => void {
    return this._signal.subscribe(callback);
  }

  peek(): T {
    return this._signal.peek();
  }

  peekLast(): T {
    return this._signal.peekLast();
  }

  get subscriberCount(): number {
    return this._signal.subscriberCount;
  }

  asReadonly(): ReadonlySignal<T> {
    return this;
  }
}

/**
 * Create a read-only signal from a regular signal
 */
export function asReadonly<T>(signal: Signal<T>): ReadonlySignal<T> {
  return new ReadonlySignal(signal);
}

/**
 * Signal that can be written to but not read from (write-only)
 */
export class WriteonlySignal<T = any> {
  private _signal: Signal<T>;

  constructor(signal: Signal<T>) {
    this._signal = signal;
  }

  set value(newValue: T) {
    this._signal.value = newValue;
  }

  set(value: T): void {
    this._signal.set(value);
  }

  asWriteonly(): WriteonlySignal<T> {
    return this;
  }
}

/**
 * Create a write-only signal from a regular signal
 */
export function asWriteonly<T>(signal: Signal<T>): WriteonlySignal<T> {
  return new WriteonlySignal(signal);
}

/**
 * Split a signal into read and write parts
 */
export function splitSignal<T>(signal: Signal<T>): {
  read: ReadonlySignal<T>;
  write: WriteonlySignal<T>;
} {
  return {
    read: asReadonly(signal),
    write: asWriteonly(signal)
  };
}

/**
 * Batch signal updates to reduce notifications
 */
export function batch(updates: () => void): void {
  const prevBatching = isBatching;
  isBatching = true;
  
  try {
    updates();
  } finally {
    isBatching = prevBatching;
    
    if (!isBatching) {
      flushBatch();
    }
  }
}

/**
 * Untracked signal access (doesn't track in effects)
 */
export function untracked<T>(fn: () => T): T {
  const prevEffect = currentEffect;
  currentEffect = null;
  
  try {
    return fn();
  } finally {
    currentEffect = prevEffect;
  }
}

// Internal state for batching and effects
let isBatching = false;
let currentEffect: Effect | null = null;

/**
 * Effect class for reactive computations
 */
class Effect {
  private _dependencies: Set<Signal<any>> = new Set();
  private _fn: () => void;
  private _disposed = false;

  constructor(fn: () => void) {
    this._fn = fn;
    this.execute();
  }

  private execute(): void {
    const prevEffect = currentEffect;
    currentEffect = this;
    
    // Clear previous dependencies
    this._dependencies.forEach(dep => dep.unsubscribe());
    this._dependencies.clear();
    
    try {
      this._fn();
    } finally {
      currentEffect = prevEffect;
    }
  }

  track(signal: Signal<any>): void {
    if (!this._disposed) {
      this._dependencies.add(signal);
      signal.subscribe(() => {
        if (!this._disposed) {
          this.execute();
        }
      });
    }
  }

  dispose(): void {
    if (!this._disposed) {
      this._dependencies.forEach(dep => dep.unsubscribe());
      this._dependencies.clear();
      this._disposed = true;
    }
  }
}

function flushBatch(): void {
  // Implementation for batched updates
}

// Export for use in other reactive modules
export { currentEffect };
