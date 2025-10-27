import { Signal, createSignal } from './signal.js';

/**
 * Reactive store implementation
 */
export class Store<T extends Record<string, any>> {
  protected _state: Signal<T>;
  private _history: T[] = [];
  private _maxHistorySize = 50;

  constructor(initialState: T) {
    this._state = createSignal(initialState);
  }

  get state(): T {
    return this._state.value;
  }

  get signal(): Signal<T> {
    return this._state;
  }

  /**
   * Get a specific property from the state
   */
  get<K extends keyof T>(key: K): T[K] {
    return this.state[key];
  }

  /**
   * Set a specific property in the state
   */
  set<K extends keyof T>(key: K, value: T[K]): void {
    this.updateState({ [key]: value } as unknown as Partial<T>);
  }

  /**
   * Update multiple properties at once
   */
  updateState(updates: Partial<T>): void {
    const currentState = this.state;
    const newState = { ...currentState, ...updates };
    this._state.value = newState;
  }

  /**
   * Deep update nested state
   */
  updateDeep(path: string, value: any): void {
    const currentState = this.state;
    const newState = this.deepSet({ ...currentState }, path, value);
    this._state.value = newState;
  }

  /**
   * Get nested state value by path
   */
  getDeep(path: string): any {
    return this.getDeepValue(this.state, path);
  }

  /**
   * Reset store to initial state
   */
  reset(): void {
    this._state.value = this._history[0] || {} as T;
  }

  /**
   * Save current state to history
   */
  saveToHistory(): void {
    this._history.push({ ...this.state });
    if (this._history.length > this._maxHistorySize) {
      this._history.shift();
    }
  }

  /**
   * Restore state from history
   */
  restoreFromHistory(index: number): void {
    if (index >= 0 && index < this._history.length) {
      this._state.value = { ...this._history[index] };
    }
  }

  /**
   * Get history of states
   */
  getHistory(): T[] {
    return [...this._history];
  }

  /**
   * Clear history
   */
  clearHistory(): void {
    this._history = [];
  }

  /**
   * Subscribe to state changes
   */
  subscribe(callback: (state: T) => void): () => void {
    return this._state.subscribe(callback);
  }

  /**
   * Subscribe to specific property changes
   */
  subscribeTo<K extends keyof T>(
    key: K,
    callback: (value: T[K]) => void
  ): () => void {
    let lastValue = this.get(key);
    
    return this.subscribe((state) => {
      const currentValue = state[key];
      if (currentValue !== lastValue) {
        lastValue = currentValue;
        callback(currentValue);
      }
    });
  }

  /**
   * Subscribe to nested property changes
   */
  subscribeToDeep(
    path: string,
    callback: (value: any) => void
  ): () => void {
    let lastValue = this.getDeep(path);
    
    return this.subscribe((state) => {
      const currentValue = this.getDeepValue(state, path);
      if (currentValue !== lastValue) {
        lastValue = currentValue;
        callback(currentValue);
      }
    });
  }

  /**
   * Create a computed property
   */
  computed<R>(fn: (state: T) => R): Signal<R> {
    return createSignal(fn(this.state));
  }

  /**
   * Create a selector for nested state
   */
  selector<R>(fn: (state: T) => R): () => R {
    return () => fn(this.state);
  }

  /**
   * Create an action that updates state
   */
  action<P extends any[] = []>(
    fn: (state: T, ...args: P) => Partial<T> | void
  ): (...args: P) => void {
    return (...args: P) => {
      const updates = fn(this.state, ...args);
      if (updates) {
        this.updateState(updates);
      }
    };
  }

  /**
   * Create an async action
   */
  asyncAction<P extends any[] = []>(
    fn: (state: T, ...args: P) => Promise<Partial<T> | void>
  ): (...args: P) => Promise<void> {
    return async (...args: P) => {
      const updates = await fn(this.state, ...args);
      if (updates) {
        this.updateState(updates);
      }
    };
  }

  /**
   * Merge another store's state
   */
  merge<U extends Record<string, any>>(otherStore: Store<U>): Store<T & U> {
    const mergedStore = new Store<T & U>({ ...this.state, ...otherStore.state } as T & U);
    
    this.subscribe((state) => {
      mergedStore.updateState(state as Partial<T & U>);
    });
    
    otherStore.subscribe((state) => {
      mergedStore.updateState(state as Partial<T & U>);
    });
    
    return mergedStore;
  }

  /**
   * Create a derived store
   */
  derive<U extends Record<string, any>>(fn: (state: T) => U): Store<U> {
    const derivedStore = new Store(fn(this.state));
    
    this.subscribe((state) => {
      derivedStore.updateState(fn(state) as Partial<U>);
    });
    
    return derivedStore;
  }

  /**
   * Persist store to localStorage
   */
  persist(key: string, options?: {
    serialize?: (state: T) => string;
    deserialize?: (value: string) => T;
  }): void {
    const serialize = options?.serialize || JSON.stringify;
    const deserialize = options?.deserialize || JSON.parse;
    
    // Load from storage
    try {
      const stored = localStorage.getItem(key);
      if (stored) {
        this._state.value = deserialize(stored);
      }
    } catch (error) {
      console.warn('Failed to load store from localStorage:', error);
    }
    
    // Save to storage on changes
    this.subscribe((state) => {
      try {
        localStorage.setItem(key, serialize(state));
      } catch (error) {
        console.warn('Failed to save store to localStorage:', error);
      }
    });
  }

  /**
   * Create a snapshot of current state
   */
  snapshot(): T {
    return { ...this.state };
  }

  /**
   * Restore from snapshot
   */
  restore(snapshot: T): void {
    this._state.value = { ...snapshot };
  }

  private deepSet(obj: any, path: string, value: any): any {
    const keys = path.split('.');
    const lastKey = keys.pop()!;
    let current = obj;
    
    for (const key of keys) {
      if (!(key in current) || typeof current[key] !== 'object') {
        current[key] = {};
      }
      current = current[key];
    }
    
    current[lastKey] = value;
    return obj;
  }

  private getDeepValue(obj: any, path: string): any {
    const keys = path.split('.');
    let current = obj;
    
    for (const key of keys) {
      if (current == null || typeof current !== 'object') {
        return undefined;
      }
      current = current[key];
    }
    
    return current;
  }
}

/**
 * Create a new store
 */
export function createStore<T extends Record<string, any>>(initialState: T): Store<T> {
  return new Store(initialState);
}

/**
 * Create a store with default state
 */
export function createDefaultStore<T extends Record<string, any>>(
  defaultState: T
): Store<T> {
  return new Store(defaultState);
}

/**
 * Store with undo/redo functionality
 */
export class UndoableStore<T extends Record<string, any>> extends Store<T> {
  private _undoStack: T[] = [];
  private _redoStack: T[] = [];
  private _maxUndoSize = 100;

  constructor(initialState: T) {
    super(initialState);
    this.saveToUndoStack();
  }

  updateState(updates: Partial<T>): void {
    this.saveToUndoStack();
    super.updateState(updates);
    this._redoStack = [];
  }

  undo(): boolean {
    if (this._undoStack.length <= 1) return false;
    
    const currentState = this._undoStack.pop()!;
    this._redoStack.push(currentState);
    
    const previousState = this._undoStack[this._undoStack.length - 1];
    this._state.value = { ...previousState };
    
    return true;
  }

  redo(): boolean {
    if (this._redoStack.length === 0) return false;
    
    const nextState = this._redoStack.pop()!;
    this.saveToUndoStack();
    this._state.value = { ...nextState };
    
    return true;
  }

  canUndo(): boolean {
    return this._undoStack.length > 1;
  }

  canRedo(): boolean {
    return this._redoStack.length > 0;
  }

  clearHistory(): void {
    super.clearHistory();
    this._undoStack = [{ ...this.state }];
    this._redoStack = [];
  }

  private saveToUndoStack(): void {
    this._undoStack.push({ ...this.state });
    if (this._undoStack.length > this._maxUndoSize) {
      this._undoStack.shift();
    }
  }
}

/**
 * Create an undoable store
 */
export function createUndoableStore<T extends Record<string, any>>(
  initialState: T
): UndoableStore<T> {
  return new UndoableStore(initialState);
}
