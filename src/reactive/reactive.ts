/**
 * High-level reactive utilities
 */

import { Signal, createSignal } from './signal.js';
import { Store, createStore } from './store.js';
import { computed } from './computed.js';
import { createEffect, watch, when } from './effect.js';

/**
 * Create a reactive object from a plain object
 */
export function reactive<T extends Record<string, any>>(obj: T): {
  state: Store<T>;
  signals: { [K in keyof T]: Signal<T[K]> };
  computed: typeof computed;
  effect: typeof createEffect;
  watch: typeof watch;
  when: typeof when;
  persist: (key: string, storage?: Storage) => void;
} {
  const store = createStore(obj);
  const signals = {} as { [K in keyof T]: Signal<T[K]> };
  
  // Create signals for each property
  for (const key in obj) {
    signals[key] = createSignal(obj[key]);
    
    // Sync signal with store
    store.subscribeTo(key as Extract<keyof T, string>, (value) => {
      (signals[key] as Signal<any>).value = value;
    });
    
    signals[key].subscribe((value) => {
      store.set(key as keyof T, value);
    });
  }
  
  return {
    state: store,
    signals,
    computed,
    effect: createEffect,
    watch,
    when,
    persist: (key: string) => {
      store.persist(key, { serialize: JSON.stringify, deserialize: JSON.parse });
    }
  };
}

/**
 * Create a reactive reference
 */
export function ref<T>(value: T): Signal<T> {
  return createSignal(value);
}

/**
 * Create a reactive computed value
 */
export function toRef<T>(signal: Signal<T>): Signal<T> {
  return signal;
}

/**
 * Create a reactive computed from a getter
 */
export function toRefs<T extends Record<string, any>>(
  store: Store<T>
): { [K in keyof T]: Signal<T[K]> } {
  const refs = {} as { [K in keyof T]: Signal<T[K]> };
  
  for (const key in store.state) {
    refs[key] = createSignal(store.get(key));
    
    store.subscribeTo(key, (value) => {
      refs[key].value = value;
    });
  }
  
  return refs;
}

/**
 * Create a reactive array
 */
export function reactiveArray<T>(initialArray: T[] = []): {
  array: Signal<T[]>;
  push: (item: T) => void;
  pop: () => T | undefined;
  shift: () => T | undefined;
  unshift: (item: T) => void;
  remove: (index: number) => T | undefined;
  clear: () => void;
  length: Signal<number>;
  isEmpty: Signal<boolean>;
  first: Signal<T | undefined>;
  last: Signal<T | undefined>;
} {
  const array = createSignal(initialArray);
  
  const length = computed(() => array.value.length);
  const isEmpty = computed(() => array.value.length === 0);
  const first = computed(() => array.value[0]) as Signal<T | undefined>;
  const last = computed(() => array.value[array.value.length - 1]) as Signal<T | undefined>;
  
  return {
    array,
    push: (item: T) => {
      array.value = [...array.value, item];
    },
    pop: () => {
      const newArray = [...array.value];
      const item = newArray.pop();
      array.value = newArray;
      return item;
    },
    shift: () => {
      const newArray = [...array.value];
      const item = newArray.shift();
      array.value = newArray;
      return item;
    },
    unshift: (item: T) => {
      array.value = [item, ...array.value];
    },
    remove: (index: number) => {
      const newArray = [...array.value];
      const item = newArray.splice(index, 1)[0];
      array.value = newArray;
      return item;
    },
    clear: () => {
      array.value = [];
    },
    length,
    isEmpty,
    first,
    last,
  };
}

/**
 * Create a reactive map
 */
export function reactiveMap<K, V>(initialMap: Map<K, V> = new Map()): {
  map: Signal<Map<K, V>>;
  set: (key: K, value: V) => void;
  get: (key: K) => V | undefined;
  has: (key: K) => boolean;
  delete: (key: K) => boolean;
  clear: () => void;
  size: Signal<number>;
  keys: Signal<K[]>;
  values: Signal<V[]>;
  entries: Signal<[K, V][]>;
} {
  const map = createSignal(initialMap);
  
  const size = computed(() => map.value.size);
  const keys = computed(() => Array.from(map.value.keys()));
  const values = computed(() => Array.from(map.value.values()));
  const entries = computed(() => Array.from(map.value.entries()));
  
  return {
    map,
    set: (key: K, value: V) => {
      const newMap = new Map(map.value);
      newMap.set(key, value);
      map.value = newMap;
    },
    get: (key: K) => map.value.get(key),
    has: (key: K) => map.value.has(key),
    delete: (key: K) => {
      const newMap = new Map(map.value);
      const deleted = newMap.delete(key);
      map.value = newMap;
      return deleted;
    },
    clear: () => {
      map.value = new Map();
    },
    size,
    keys,
    values,
    entries,
  };
}

/**
 * Create a reactive set
 */
export function reactiveSet<T>(initialSet: Set<T> = new Set()): {
  set: Signal<Set<T>>;
  add: (item: T) => void;
  has: (item: T) => boolean;
  delete: (item: T) => boolean;
  clear: () => void;
  size: Signal<number>;
  values: Signal<T[]>;
} {
  const set = createSignal(initialSet);
  
  const size = computed(() => set.value.size);
  const values = computed(() => Array.from(set.value.values()));
  
  return {
    set,
    add: (item: T) => {
      const newSet = new Set(set.value);
      newSet.add(item);
      set.value = newSet;
    },
    has: (item: T) => set.value.has(item),
    delete: (item: T) => {
      const newSet = new Set(set.value);
      const deleted = newSet.delete(item);
      set.value = newSet;
      return deleted;
    },
    clear: () => {
      set.value = new Set();
    },
    size,
    values,
  };
}

/**
 * Create a reactive counter
 */
export function reactiveCounter(initialValue = 0, step = 1): {
  count: Signal<number>;
  increment: () => void;
  decrement: () => void;
  reset: () => void;
  set: (value: number) => void;
  isPositive: Signal<boolean>;
  isNegative: Signal<boolean>;
  isZero: Signal<boolean>;
} {
  const count = createSignal(initialValue);
  
  const isPositive = computed(() => count.value > 0);
  const isNegative = computed(() => count.value < 0);
  const isZero = computed(() => count.value === 0);
  
  return {
    count,
    increment: () => {
      count.value += step;
    },
    decrement: () => {
      count.value -= step;
    },
    reset: () => {
      count.value = initialValue;
    },
    set: (value: number) => {
      count.value = value;
    },
    isPositive,
    isNegative,
    isZero,
  };
}

/**
 * Create a reactive toggle
 */
export function reactiveToggle(initialValue = false): {
  value: Signal<boolean>;
  toggle: () => void;
  on: () => void;
  off: () => void;
  set: (value: boolean) => void;
} {
  const value = createSignal(initialValue);
  
  return {
    value,
    toggle: () => {
      value.value = !value.value;
    },
    on: () => {
      value.value = true;
    },
    off: () => {
      value.value = false;
    },
    set: (newValue: boolean) => {
      value.value = newValue;
    },
  };
}

/**
 * Create a reactive timer
 */
export function reactiveTimer(interval = 1000): {
  time: Signal<number>;
  isRunning: Signal<boolean>;
  start: () => void;
  stop: () => void;
  reset: () => void;
  toggle: () => void;
} {
  const time = createSignal(0);
  const isRunning = createSignal(false);
  let intervalId: NodeJS.Timeout | null = null;
  
  const start = () => {
    if (!isRunning.value) {
      isRunning.value = true;
      intervalId = setInterval(() => {
        time.value += interval;
      }, interval);
    }
  };
  
  const stop = () => {
    if (isRunning.value) {
      isRunning.value = false;
      if (intervalId) {
        clearInterval(intervalId);
        intervalId = null;
      }
    }
  };
  
  const reset = () => {
    stop();
    time.value = 0;
  };
  
  const toggle = () => {
    if (isRunning.value) {
      stop();
    } else {
      start();
    }
  };
  
  return {
    time,
    isRunning,
    start,
    stop,
    reset,
    toggle,
  };
}

/**
 * Create a reactive form
 */
export function reactiveForm<T extends Record<string, any>>(
  initialValues: T,
  validators?: Partial<Record<keyof T, (value: any) => boolean>>
): {
  values: Store<T>;
  errors: Signal<Partial<Record<keyof T, string>>>;
  touched: Signal<Partial<Record<keyof T, boolean>>>;
  isValid: Signal<boolean>;
  isDirty: Signal<boolean>;
  setValue: <K extends keyof T>(key: K, value: T[K]) => void;
  setError: <K extends keyof T>(key: K, error: string) => void;
  setTouched: <K extends keyof T>(key: K, touched: boolean) => void;
  validate: () => boolean;
  reset: () => void;
  submit: (onSubmit: (values: T) => void) => void;
} {
  const values = createStore(initialValues);
  const errors = createSignal<Partial<Record<keyof T, string>>>({});
  const touched = createSignal<Partial<Record<keyof T, boolean>>>({});
  
  const isValid = computed(() => {
    return Object.values(errors.value).every(error => !error);
  });
  
  const isDirty = computed(() => {
    return Object.keys(touched.value).some(key => touched.value[key as keyof T]);
  });
  
  const setValue = <K extends keyof T>(key: K, value: T[K]) => {
    values.set(key, value);
    touched.value = { ...touched.value, [key]: true };
    validateField(key);
  };
  
  const setError = <K extends keyof T>(key: K, error: string) => {
    errors.value = { ...errors.value, [key]: error };
  };
  
  const setTouched = <K extends keyof T>(key: K, isTouched: boolean) => {
    touched.value = { ...touched.value, [key]: isTouched };
    if (isTouched) {
      validateField(key);
    }
  };
  
  const validateField = <K extends keyof T>(key: K) => {
    if (validators && validators[key]) {
      const isValid = validators[key]!(values.get(key));
      if (!isValid) {
        setError(key, `${String(key)} is invalid`);
      } else {
        setError(key, '');
      }
    }
  };
  
  const validate = () => {
    if (validators) {
      for (const key in validators) {
        validateField(key as keyof T);
      }
    }
    return isValid.value;
  };
  
  const reset = () => {
    values.updateState(initialValues);
    errors.value = {};
    touched.value = {};
  };
  
  const submit = (onSubmit: (values: T) => void) => {
    if (validate()) {
      onSubmit(values.state);
    }
  };
  
  return {
    values,
    errors,
    touched,
    isValid,
    isDirty,
    setValue,
    setError,
    setTouched,
    validate,
    reset,
    submit,
  };
}

/**
 * Create a reactive list with filtering and sorting
 */
export function reactiveList<T>(
  initialItems: T[] = []
): {
  items: Signal<T[]>;
  filteredItems: Signal<T[]>;
  sortedItems: Signal<T[]>;
  filter: (predicate: (item: T) => boolean) => void;
  sort: (compareFn?: (a: T, b: T) => number) => void;
  add: (item: T) => void;
  remove: (index: number) => void;
  clear: () => void;
  reset: () => void;
} {
  const items = createSignal(initialItems);
  const filterFn = createSignal<(item: T) => boolean>(() => true);
  const sortFn = createSignal<(a: T, b: T) => number | undefined>(undefined as any);
  
  const filteredItems = computed(() => {
    return items.value.filter(filterFn.value);
  });
  
  const sortedItems = computed(() => {
    const filtered = filteredItems.value;
    return sortFn.value ? [...filtered].sort(sortFn.value as (a: T, b: T) => number) : filtered;
  });
  
  return {
    items,
    filteredItems,
    sortedItems,
    filter: (predicate: (item: T) => boolean) => {
      filterFn.value = predicate;
    },
    sort: (compareFn?: (a: T, b: T) => number) => {
      sortFn.value = compareFn as (a: T, b: T) => number | undefined;
    },
    add: (item: T) => {
      items.value = [...items.value, item];
    },
    remove: (index: number) => {
      const newItems = [...items.value];
      newItems.splice(index, 1);
      items.value = newItems;
    },
    clear: () => {
      items.value = [];
    },
    reset: () => {
      items.value = initialItems;
    },
  };
}
