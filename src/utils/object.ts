/**
 * High-performance object utilities
 */

/**
 * Check if value is a plain object
 */
export function isObject(value: any): value is Record<string, any> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

/**
 * Check if object is empty
 */
export function isObjectEmpty(obj: Record<string, any>): boolean {
  return Object.keys(obj).length === 0;
}

/**
 * Check if object is not empty
 */
export function isObjectNotEmpty(obj: Record<string, any>): boolean {
  return Object.keys(obj).length > 0;
}

/**
 * Deep clone an object
 */
export function deepClone<T>(obj: T): T {
  if (obj === null || typeof obj !== 'object') return obj;
  if (obj instanceof Date) return new Date(obj.getTime()) as any;
  if (obj instanceof Array) return obj.map(item => deepClone(item)) as any;
  if (typeof obj === 'object') {
    const clonedObj = {} as any;
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        clonedObj[key] = deepClone(obj[key]);
      }
    }
    return clonedObj;
  }
  return obj;
}

/**
 * Deep merge objects
 */
export function deepMerge<T extends Record<string, any>>(...objects: T[]): T {
  const result = {} as T;
  
  objects.forEach(obj => {
    Object.keys(obj).forEach(key => {
      const value = obj[key];
      
      if (isObject(value) && isObject(result[key])) {
        (result as any)[key] = deepMerge(result[key] as any, value);
      } else {
        (result as any)[key] = deepClone(value);
      }
    });
  });
  
  return result;
}

/**
 * Pick specific keys from object
 */
export function pick<T extends object, K extends keyof T>(obj: T, keys: K[]): Pick<T, K> {
  const result = {} as Pick<T, K>;
  keys.forEach(key => {
    if (key in obj) {
      result[key] = obj[key];
    }
  });
  return result;
}

/**
 * Omit specific keys from object
 */
export function omit<T, K extends keyof T>(obj: T, keys: K[]): Omit<T, K> {
  const result = { ...obj };
  keys.forEach(key => {
    delete result[key];
  });
  return result;
}

/**
 * Get object keys as array
 */
export function keys<T extends Record<string, any>>(obj: T): (keyof T)[] {
  return Object.keys(obj) as (keyof T)[];
}

/**
 * Get object values as array
 */
export function values<T extends Record<string, any>>(obj: T): T[keyof T][] {
  return Object.values(obj);
}

/**
 * Get object entries as array
 */
export function entries<T extends Record<string, any>>(obj: T): [keyof T, T[keyof T]][] {
  return Object.entries(obj) as [keyof T, T[keyof T]][];
}

/**
 * Map object values
 */
export function mapValues<T extends Record<string, any>, R>(
  obj: T,
  mapper: (value: T[keyof T], key: keyof T) => R
): Record<keyof T, R> {
  const result = {} as Record<keyof T, R>;
  Object.keys(obj).forEach(key => {
    result[key as keyof T] = mapper(obj[key as keyof T], key as keyof T);
  });
  return result;
}

/**
 * Filter object keys
 */
export function filterKeys<T extends Record<string, any>>(
  obj: T,
  predicate: (key: keyof T, value: T[keyof T]) => boolean
): Partial<T> {
  const result = {} as Partial<T>;
  Object.keys(obj).forEach(key => {
    if (predicate(key as keyof T, obj[key as keyof T])) {
      result[key as keyof T] = obj[key as keyof T];
    }
  });
  return result;
}

/**
 * Filter object values
 */
export function filterValues<T extends Record<string, any>>(
  obj: T,
  predicate: (value: T[keyof T], key: keyof T) => boolean
): Partial<T> {
  const result = {} as Partial<T>;
  Object.keys(obj).forEach(key => {
    if (predicate(obj[key as keyof T], key as keyof T)) {
      result[key as keyof T] = obj[key as keyof T];
    }
  });
  return result;
}

/**
 * Check if object has key
 */
export function hasKey<T extends Record<string, any>>(obj: T, key: string | number | symbol): key is keyof T {
  return key in obj;
}

/**
 * Get nested property value from object
 */
export function getObjectValue(obj: Record<string, any>, path: string, defaultValue?: any): any {
  const keys = path.split('.');
  let result = obj;
  
  for (const key of keys) {
    if (result == null || typeof result !== 'object') {
      return defaultValue;
    }
    result = result[key];
  }
  
  return result !== undefined ? result : defaultValue;
}

/**
 * Set nested object value by path
 */
export function set(obj: Record<string, any>, path: string, value: any): void {
  const keys = path.split('.');
  const lastKey = keys.pop()!;
  let current = obj;
  
  for (const key of keys) {
    if (!(key in current) || !isObject(current[key])) {
      current[key] = {};
    }
    current = current[key];
  }
  
  current[lastKey] = value;
}

/**
 * Check if two objects are deeply equal
 */
export function deepEqual(a: any, b: any): boolean {
  if (a === b) return true;
  
  if (a == null || b == null) return false;
  
  if (typeof a !== typeof b) return false;
  
  if (typeof a !== 'object') return false;
  
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  
  if (keysA.length !== keysB.length) return false;
  
  for (const key of keysA) {
    if (!keysB.includes(key)) return false;
    if (!deepEqual(a[key], b[key])) return false;
  }
  
  return true;
}

/**
 * Freeze object recursively
 */
export function deepFreeze<T>(obj: T): T {
  Object.freeze(obj);
  
  if (isObject(obj)) {
    Object.values(obj).forEach(value => {
      if (isObject(value) && !Object.isFrozen(value)) {
        deepFreeze(value);
      }
    });
  }
  
  return obj;
}

/**
 * Create object from array of key-value pairs
 */
export function fromPairs<K extends string | number | symbol, V>(
  pairs: [K, V][]
): Record<K, V> {
  return pairs.reduce((obj, [key, value]) => {
    obj[key] = value;
    return obj;
  }, {} as Record<K, V>);
}

/**
 * Convert object to array of key-value pairs
 */
export function toPairs<T extends Record<string, any>>(
  obj: T
): [keyof T, T[keyof T]][] {
  return Object.entries(obj) as [keyof T, T[keyof T]][];
}
