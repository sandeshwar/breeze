import { Signal, untracked } from './signal.js';

/**
 * Effect implementation for side effects
 */
export class Effect {
  private _fn: () => void | (() => void);
  private _dependencies: Set<Signal<any>> = new Set();
  private _cleanup: (() => void) | null = null;
  private _disposed = false;
  private _dirty = true;
  private _running = false;

  constructor(fn: () => void | (() => void)) {
    this._fn = fn;
    this.execute();
  }

  private execute(): void {
    if (this._disposed || this._running) return;
    
    this._running = true;
    
    try {
      // Run cleanup if it exists
      if (this._cleanup) {
        this._cleanup();
        this._cleanup = null;
      }
      
      // Clear previous dependencies
      this._dependencies.forEach(dep => dep.unsubscribe());
      this._dependencies.clear();
      
      // Execute the effect
      const cleanup = this._fn();
      
      if (typeof cleanup === 'function') {
        this._cleanup = cleanup;
      }
      
      this._dirty = false;
    } finally {
      this._running = false;
    }
  }

  track(signal: Signal<any>): void {
    if (!this._disposed && !this._dependencies.has(signal)) {
      this._dependencies.add(signal);
      
      signal.subscribe(() => {
        if (!this._disposed && !this._running) {
          this._dirty = true;
          this.schedule();
        }
      });
      
      // Store unsubscribe for cleanup
      this._dependencies.add(signal as any);
    }
  }

  private schedule(): void {
    if (isBatching) {
      scheduleEffect(this);
    } else {
      this.execute();
    }
  }

  run(): void {
    this.execute();
  }

  dispose(): void {
    if (!this._disposed) {
      this._disposed = true;
      
      if (this._cleanup) {
        this._cleanup();
        this._cleanup = null;
      }
      
      this._dependencies.forEach(dep => dep.unsubscribe());
      this._dependencies.clear();
    }
  }

  get disposed(): boolean {
    return this._disposed;
  }

  get dependencies(): Signal<any>[] {
    return Array.from(this._dependencies);
  }

  get dirty(): boolean {
    return this._dirty;
  }
}

/**
 * Create an effect
 */
export function createEffect(fn: () => void | (() => void)): Effect {
  return new Effect(fn);
}

/**
 * Effect that runs only when dependencies change
 */
export function watch<T>(
  fn: () => T,
  callback: (value: T, prevValue: T | undefined) => void,
  options?: {
    immediate?: boolean;
    deep?: boolean;
  }
): Effect {
  let prevValue: T | undefined;
  
  return createEffect(() => {
    const currentValue = fn();
    
    if (currentValue !== prevValue) {
      if (options?.immediate || prevValue !== undefined) {
        untracked(() => callback(currentValue, prevValue));
      }
      prevValue = currentValue;
    }
  });
}

/**
 * Effect that runs once
 */
export function once(fn: () => void): void {
  const effect = createEffect(() => {
    fn();
    effect.dispose();
  });
}

/**
 * Effect that runs on next tick
 */
export function nextTick(fn: () => void): void {
  Promise.resolve().then(fn);
}

/**
 * Effect that runs after DOM updates
 */
export function nextRender(fn: () => void): void {
  if (typeof requestAnimationFrame !== 'undefined') {
    requestAnimationFrame(fn);
  } else {
    setTimeout(fn, 0);
  }
}

/**
 * Effect that runs when signal becomes truthy
 */
export function when<T>(
  condition: () => T,
  callback: (value: T) => void
): Effect {
  let effect: Effect;
  
  effect = createEffect(() => {
    const value = condition();
    if (value) {
      untracked(() => callback(value));
      effect.dispose();
    }
  });
  
  return effect;
}

/**
 * Effect that runs while condition is true
 */
export function whileTrue(
  condition: () => boolean,
  callback: () => void
): Effect {
  return createEffect(() => {
    if (condition()) {
      callback();
    }
  });
}

/**
 * Effect that debounces callback execution
 */
export function debouncedEffect(
  fn: () => void,
  delay: number
): Effect {
  let timeoutId: NodeJS.Timeout;
  
  return createEffect(() => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(fn, delay);
  });
}

/**
 * Effect that throttles callback execution
 */
export function throttledEffect(
  fn: () => void,
  interval: number
): Effect {
  let lastTime = 0;
  
  return createEffect(() => {
    const now = Date.now();
    if (now - lastTime >= interval) {
      lastTime = now;
      fn();
    }
  });
}

/**
 * Effect that tracks multiple signals
 */
export function watchAll(
  signals: Signal<any>[],
  callback: (values: any[]) => void
): Effect {
  return createEffect(() => {
    const values = signals.map(signal => signal.value);
    callback(values);
  });
}

/**
 * Effect that tracks signal changes with old and new values
 */
export function watchEffect<T>(
  signal: Signal<T>,
  callback: (newValue: T, oldValue: T) => void
): Effect {
  let oldValue: T;
  
  return createEffect(() => {
    const newValue = signal.value;
    if (newValue !== oldValue) {
      untracked(() => callback(newValue, oldValue));
      oldValue = newValue;
    }
  });
}

/**
 * Effect that persists signal to storage
 */
export function persistEffect<T>(
  signal: Signal<T>,
  key: string,
  storage: Storage = localStorage,
  options?: {
    serialize?: (value: T) => string;
    deserialize?: (value: string) => T;
  }
): Effect {
  const serialize = options?.serialize || JSON.stringify;
  const deserialize = options?.deserialize || JSON.parse;
  
  // Load initial value
  try {
    const stored = storage.getItem(key);
    if (stored) {
      signal.value = deserialize(stored);
    }
  } catch (error) {
    console.warn('Failed to load from storage:', error);
  }
  
  // Save on changes
  return createEffect(() => {
    try {
      storage.setItem(key, serialize(signal.value));
    } catch (error) {
      console.warn('Failed to save to storage:', error);
    }
  });
}

/**
 * Effect that logs signal changes
 */
export function logEffect<T>(
  signal: Signal<T>,
  label?: string
): Effect {
  return createEffect(() => {
    console.log(label || 'Signal changed:', signal.value);
  });
}

/**
 * Effect that validates signal value
 */
export function validateEffect<T>(
  signal: Signal<T>,
  validator: (value: T) => boolean,
  onError?: (value: T) => void
): Effect {
  return createEffect(() => {
    if (!validator(signal.value)) {
      if (onError) {
        onError(signal.value);
      } else {
        console.warn('Signal validation failed:', signal.value);
      }
    }
  });
}

/**
 * Effect that computes derived value
 */
export function computedEffect<T, R>(
  source: Signal<T>,
  compute: (value: T) => R,
  target: Signal<R>
): Effect {
  return createEffect(() => {
    target.value = compute(source.value);
  });
}

/**
 * Effect that syncs two signals
 */
export function syncEffect<T>(
  source: Signal<T>,
  target: Signal<T>,
  bidirectional = false
): Effect {
  const effect1 = createEffect(() => {
    target.value = source.value;
  });
  
  if (bidirectional) {
    const effect2 = createEffect(() => {
      source.value = target.value;
    });
    
    return {
      dispose: () => {
        effect1.dispose();
        effect2.dispose();
      }
    } as any;
  }
  
  return effect1;
}

// Internal state for effect scheduling
let isBatching = false;
const scheduledEffects: Set<Effect> = new Set();

function scheduleEffect(effect: Effect): void {
  scheduledEffects.add(effect);
}

function flushScheduledEffects(): void {
  const effects = Array.from(scheduledEffects);
  scheduledEffects.clear();
  
  effects.forEach(effect => {
    if (!effect.disposed && effect.dirty) {
      effect.run();
    }
  });
}

/**
 * Run effects in batch
 */
export function runEffects(fn: () => void): void {
  const prevBatching = isBatching;
  isBatching = true;
  
  try {
    fn();
  } finally {
    isBatching = prevBatching;
    
    if (!isBatching) {
      flushScheduledEffects();
    }
  }
}

// Export for use in other modules
export { isBatching };
