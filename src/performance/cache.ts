/**
 * Performance caching utilities
 */

/**
 * LRU (Least Recently Used) Cache implementation
 */
export class LRUCache<K, V> {
  private cache = new Map<K, V>();
  private maxSize: number;

  constructor(maxSize = 100) {
    this.maxSize = maxSize;
  }

  /**
   * Get value from cache
   */
  get(key: K): V | undefined {
    const value = this.cache.get(key);
    if (value !== undefined) {
      // Move to end (most recently used)
      this.cache.delete(key);
      this.cache.set(key, value);
    }
    return value;
  }

  /**
   * Set value in cache
   */
  set(key: K, value: V): void {
    if (this.cache.has(key)) {
      this.cache.delete(key);
    } else if (this.cache.size >= this.maxSize) {
      // Remove least recently used (first item)
      const firstKey = this.cache.keys().next().value;
      if (firstKey !== undefined) {
        this.cache.delete(firstKey);
      }
    }
    this.cache.set(key, value);
  }

  /**
   * Check if key exists in cache
   */
  has(key: K): boolean {
    return this.cache.has(key);
  }

  /**
   * Delete key from cache
   */
  delete(key: K): boolean {
    return this.cache.delete(key);
  }

  /**
   * Clear cache
   */
  clear(): void {
    this.cache.clear();
  }

  /**
   * Get cache size
   */
  get size(): number {
    return this.cache.size;
  }

  /**
   * Get all keys
   */
  keys(): K[] {
    return Array.from(this.cache.keys());
  }

  /**
   * Get all values
   */
  values(): V[] {
    return Array.from(this.cache.values());
  }
}

/**
 * TTL (Time To Live) Cache implementation
 */
export class TTLCache<K, V> {
  private cache = new Map<K, { value: V; expiry: number }>();
  private defaultTTL: number;

  constructor(defaultTTL = 60000) { // 1 minute default
    this.defaultTTL = defaultTTL;
  }

  /**
   * Get value from cache
   */
  get(key: K): V | undefined {
    const item = this.cache.get(key);
    if (!item) return undefined;

    if (Date.now() > item.expiry) {
      this.cache.delete(key);
      return undefined;
    }

    return item.value;
  }

  /**
   * Set value in cache
   */
  set(key: K, value: V, ttl = this.defaultTTL): void {
    const expiry = Date.now() + ttl;
    this.cache.set(key, { value, expiry });
  }

  /**
   * Check if key exists and is not expired
   */
  has(key: K): boolean {
    const item = this.cache.get(key);
    if (!item) return false;

    if (Date.now() > item.expiry) {
      this.cache.delete(key);
      return false;
    }

    return true;
  }

  /**
   * Delete key from cache
   */
  delete(key: K): boolean {
    return this.cache.delete(key);
  }

  /**
   * Clear cache
   */
  clear(): void {
    this.cache.clear();
  }

  /**
   * Clean up expired entries
   */
  cleanup(): number {
    let removed = 0;
    const now = Date.now();
    
    for (const [key, item] of this.cache.entries()) {
      if (now > item.expiry) {
        this.cache.delete(key);
        removed++;
      }
    }
    
    return removed;
  }

  /**
   * Get cache size
   */
  get size(): number {
    return this.cache.size;
  }
}

/**
 * Memory cache with size and TTL limits
 */
export class MemoryCache<K, V> {
  private lruCache: LRUCache<K, { value: V; expiry: number }>;
  private defaultTTL: number;
  private cleanupInterval?: NodeJS.Timeout;

  constructor(options: {
    maxSize?: number;
    defaultTTL?: number;
    cleanupInterval?: number;
  } = {}) {
    this.lruCache = new LRUCache(options.maxSize || 100);
    this.defaultTTL = options.defaultTTL || 60000;
    
    if (options.cleanupInterval) {
      this.cleanupInterval = setInterval(() => this.cleanup(), options.cleanupInterval);
    }
  }

  /**
   * Get value from cache
   */
  get(key: K): V | undefined {
    const item = this.lruCache.get(key);
    if (!item) return undefined;

    if (Date.now() > item.expiry) {
      this.lruCache.delete(key);
      return undefined;
    }

    return item.value;
  }

  /**
   * Set value in cache
   */
  set(key: K, value: V, ttl = this.defaultTTL): void {
    const expiry = Date.now() + ttl;
    this.lruCache.set(key, { value, expiry });
  }

  /**
   * Check if key exists and is not expired
   */
  has(key: K): boolean {
    const item = this.lruCache.get(key);
    if (!item) return false;

    if (Date.now() > item.expiry) {
      this.lruCache.delete(key);
      return false;
    }

    return true;
  }

  /**
   * Delete key from cache
   */
  delete(key: K): boolean {
    return this.lruCache.delete(key);
  }

  /**
   * Clear cache
   */
  clear(): void {
    this.lruCache.clear();
  }

  /**
   * Clean up expired entries
   */
  cleanup(): number {
    let removed = 0;
    const now = Date.now();
    
    for (const key of this.lruCache.keys()) {
      const item = this.lruCache.get(key);
      if (item && now > item.expiry) {
        this.lruCache.delete(key);
        removed++;
      }
    }
    
    return removed;
  }

  /**
   * Get cache size
   */
  get size(): number {
    return this.lruCache.size;
  }

  /**
   * Destroy cache and cleanup interval
   */
  destroy(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
    }
    this.clear();
  }
}

/**
 * Async cache for promises
 */
export class AsyncCache<K, V> {
  private cache = new Map<K, Promise<V>>();
  private pending = new Map<K, boolean>();
  private maxSize: number;

  constructor(maxSize = 100) {
    this.maxSize = maxSize;
  }

  /**
   * Get value from cache or load it
   */
  async get(key: K, loader: () => Promise<V>): Promise<V> {
    // Return cached promise if exists
    if (this.cache.has(key)) {
      return this.cache.get(key)!;
    }

    // Check if already loading
    if (this.pending.has(key)) {
      // Wait for existing promise
      return this.cache.get(key)!;
    }

    // Create new promise
    this.pending.set(key, true);
    
    const promise = loader()
      .then(value => {
        this.pending.delete(key);
        return value;
      })
      .catch(error => {
        this.cache.delete(key);
        this.pending.delete(key);
        throw error;
      });

    // Add to cache
    if (this.cache.size >= this.maxSize) {
      // Remove oldest entry
      const firstKey = this.cache.keys().next().value;
      if (firstKey !== undefined) {
        this.cache.delete(firstKey);
        this.pending.delete(firstKey);
      }
    }

    this.cache.set(key, promise);
    return promise;
  }

  /**
   * Check if key exists in cache
   */
  has(key: K): boolean {
    return this.cache.has(key);
  }

  /**
   * Delete key from cache
   */
  delete(key: K): boolean {
    this.pending.delete(key);
    return this.cache.delete(key);
  }

  /**
   * Clear cache
   */
  clear(): void {
    this.cache.clear();
    this.pending.clear();
  }

  /**
   * Get cache size
   */
  get size(): number {
    return this.cache.size;
  }
}

/**
 * Computed value cache
 */
export class ComputedCache<K, V> {
  private cache = new Map<K, V>();
  private dependencies = new Map<K, Set<string>>();
  private computedValues = new Map<string, Set<K>>();

  /**
   * Get computed value
   */
  get(key: K, compute: () => V, deps: string[] = []): V {
    if (this.cache.has(key)) {
      return this.cache.get(key)!;
    }

    const value = compute();
    this.cache.set(key, value);
    
    // Track dependencies
    const depSet = new Set(deps);
    this.dependencies.set(key, depSet);
    
    deps.forEach(dep => {
      if (!this.computedValues.has(dep)) {
        this.computedValues.set(dep, new Set());
      }
      this.computedValues.get(dep)!.add(key);
    });

    return value;
  }

  /**
   * Invalidate by dependency
   */
  invalidate(dep: string): void {
    const keys = this.computedValues.get(dep);
    if (keys) {
      keys.forEach(key => {
        this.cache.delete(key);
        this.dependencies.delete(key);
      });
      this.computedValues.delete(dep);
    }
  }

  /**
   * Invalidate specific key
   */
  invalidateKey(key: K): void {
    const deps = this.dependencies.get(key);
    if (deps) {
      deps.forEach(dep => {
        const keys = this.computedValues.get(dep);
        if (keys) {
          keys.delete(key);
        }
      });
    }
    
    this.cache.delete(key);
    this.dependencies.delete(key);
  }

  /**
   * Clear all cache
   */
  clear(): void {
    this.cache.clear();
    this.dependencies.clear();
    this.computedValues.clear();
  }

  /**
   * Get cache size
   */
  get size(): number {
    return this.cache.size;
  }
}

/**
 * Resource cache for HTTP requests
 */
export class ResourceCache {
  private cache = new Map<string, {
    data: any;
    timestamp: number;
    expiry: number;
    etag?: string;
  }>();
  private defaultTTL: number;

  constructor(defaultTTL = 300000) { // 5 minutes default
    this.defaultTTL = defaultTTL;
  }

  /**
   * Get cached resource
   */
  get(url: string, headers?: Record<string, string>): any | undefined {
    const item = this.cache.get(url);
    if (!item) return undefined;

    // Check if expired
    if (Date.now() > item.expiry) {
      this.cache.delete(url);
      return undefined;
    }

    // Check ETag if provided
    if (item.etag && headers?.['if-none-match'] === item.etag) {
      return undefined; // Should trigger 304 response
    }

    return item.data;
  }

  /**
   * Set cached resource
   */
  set(url: string, data: any, options: {
    ttl?: number;
    etag?: string;
  } = {}): void {
    const ttl = options.ttl || this.defaultTTL;
    const expiry = Date.now() + ttl;
    
    this.cache.set(url, {
      data,
      timestamp: Date.now(),
      expiry,
      etag: options.etag,
    });
  }

  /**
   * Delete cached resource
   */
  delete(url: string): boolean {
    return this.cache.delete(url);
  }

  /**
   * Clear cache
   */
  clear(): void {
    this.cache.clear();
  }

  /**
   * Clean up expired entries
   */
  cleanup(): number {
    let removed = 0;
    const now = Date.now();
    
    for (const [url, item] of this.cache.entries()) {
      if (now > item.expiry) {
        this.cache.delete(url);
        removed++;
      }
    }
    
    return removed;
  }

  /**
   * Get cache size
   */
  get size(): number {
    return this.cache.size;
  }
}

/**
 * Cache factory functions
 */
export const createLRUCache = <K, V>(maxSize = 100): LRUCache<K, V> => 
  new LRUCache<K, V>(maxSize);

export const createTTLCache = <K, V>(defaultTTL = 60000): TTLCache<K, V> => 
  new TTLCache<K, V>(defaultTTL);

export const createMemoryCache = <K, V>(options?: ConstructorParameters<typeof MemoryCache>[0]): MemoryCache<K, V> => 
  new MemoryCache<K, V>(options);

export const createAsyncCache = <K, V>(maxSize = 100): AsyncCache<K, V> => 
  new AsyncCache<K, V>(maxSize);

export const createComputedCache = <K, V>(): ComputedCache<K, V> => 
  new ComputedCache<K, V>();

export const createResourceCache = (defaultTTL = 300000): ResourceCache => 
  new ResourceCache(defaultTTL);
