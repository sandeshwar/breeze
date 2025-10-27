/**
 * Performance optimization utilities
 */

import { throttle, debounce } from '../utils/function.js';

/**
 * Debounce function for performance optimization
 */
export function performanceDebounce<T extends (...args: any[]) => any>(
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
 * Throttle function for performance optimization
 */
export function performanceThrottle<T extends (...args: any[]) => any>(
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
 * RequestAnimationFrame throttle
 */
export function rafThrottle<T extends (...args: any[]) => any>(
  func: T
): (...args: Parameters<T>) => void {
  let ticking = false;
  
  return function executedFunction(this: any, ...args: Parameters<T>) {
    if (!ticking) {
      requestAnimationFrame(() => {
        func.apply(this, args);
        ticking = false;
      });
      ticking = true;
    }
  };
}

/**
 * Idle callback throttle
 */
export function idleThrottle<T extends (...args: any[]) => any>(
  func: T,
  timeout = 5000
): (...args: Parameters<T>) => void {
  let pending = false;
  
  return function executedFunction(this: any, ...args: Parameters<T>) {
    if (!pending) {
      pending = true;
      
      if ('requestIdleCallback' in window) {
        requestIdleCallback(
          () => {
            func.apply(this, args);
            pending = false;
          },
          { timeout }
        );
      } else {
        setTimeout(() => {
          func.apply(this, args);
          pending = false;
        }, 1);
      }
    }
  };
}

/**
 * Memoize function results
 */
export function performanceMemoize<T extends (...args: any[]) => any>(
  func: T,
  keyGenerator?: (...args: Parameters<T>) => string
): T {
  const cache = new Map<string, ReturnType<T>>();
  
  return ((...args: Parameters<T>) => {
    const key = keyGenerator ? keyGenerator(...args) : JSON.stringify(args);
    
    if (cache.has(key)) {
      return cache.get(key);
    }
    
    const result = func(...args);
    cache.set(key, result);
    return result;
  }) as T;
}

/**
 * Weak memoize for object arguments
 */
export function weakMemoize<T extends (...args: any[]) => any>(
  func: T
): T {
  const cache = new WeakMap();
  
  return ((...args: Parameters<T>) => {
    if (args.length === 1 && typeof args[0] === 'object') {
      if (cache.has(args[0])) {
        return cache.get(args[0]);
      }
      
      const result = func(...args);
      cache.set(args[0], result);
      return result;
    }
    
    return func(...args);
  }) as T;
}

/**
 * Batch DOM updates
 */
export class DOMBatcher {
  private pending: Array<() => void> = [];
  private scheduled = false;

  /**
   * Add update to batch
   */
  add(update: () => void): void {
    this.pending.push(update);
    this.schedule();
  }

  /**
   * Schedule batch execution
   */
  private schedule(): void {
    if (!this.scheduled) {
      this.scheduled = true;
      requestAnimationFrame(() => this.flush());
    }
  }

  /**
   * Execute all pending updates
   */
  private flush(): void {
    const updates = this.pending.splice(0);
    this.scheduled = false;
    
    updates.forEach(update => update());
  }

  /**
   * Force flush pending updates
   */
  flushNow(): void {
    if (this.scheduled) {
      this.flush();
    }
  }
}

/**
 * Virtual scrolling for large lists
 */
export class VirtualScroller {
  private container: HTMLElement;
  private itemHeight: number;
  private totalItems: number;
  private renderItem: (index: number) => HTMLElement;
  private scrollTop = 0;
  private visibleStart = 0;
  private visibleEnd = 0;
  private buffer = 5;

  constructor(options: {
    container: HTMLElement;
    itemHeight: number;
    totalItems: number;
    renderItem: (index: number) => HTMLElement;
    buffer?: number;
  }) {
    this.container = options.container;
    this.itemHeight = options.itemHeight;
    this.totalItems = options.totalItems;
    this.renderItem = options.renderItem;
    this.buffer = options.buffer || 5;
    
    this.setup();
  }

  private setup(): void {
    // Create spacer elements
    const topSpacer = document.createElement('div');
    topSpacer.className = 'virtual-scroller-spacer-top';
    topSpacer.style.height = '0px';
    
    const bottomSpacer = document.createElement('div');
    bottomSpacer.className = 'virtual-scroller-spacer-bottom';
    bottomSpacer.style.height = `${this.itemHeight * this.totalItems}px`;
    
    const content = document.createElement('div');
    content.className = 'virtual-scroller-content';
    
    this.container.appendChild(topSpacer);
    this.container.appendChild(content);
    this.container.appendChild(bottomSpacer);
    
    // Setup scroll listener
    this.container.addEventListener('scroll', this.handleScroll.bind(this));
    
    // Initial render
    this.updateVisibleRange();
  }

  private handleScroll(): void {
    this.scrollTop = this.container.scrollTop;
    this.updateVisibleRange();
  }

  private updateVisibleRange(): void {
    const containerHeight = this.container.clientHeight;
    const newStart = Math.max(0, Math.floor(this.scrollTop / this.itemHeight) - this.buffer);
    const newEnd = Math.min(
      this.totalItems - 1,
      Math.ceil((this.scrollTop + containerHeight) / this.itemHeight) + this.buffer
    );
    
    if (newStart !== this.visibleStart || newEnd !== this.visibleEnd) {
      this.visibleStart = newStart;
      this.visibleEnd = newEnd;
      this.renderItems();
    }
  }

  private renderItems(): void {
    const content = this.container.querySelector('.virtual-scroller-content')!;
    const topSpacer = this.container.querySelector('.virtual-scroller-spacer-top') as HTMLElement;
    
    // Update top spacer height
    topSpacer.style.height = `${this.visibleStart * this.itemHeight}px`;
    
    // Clear and render visible items
    content.innerHTML = '';
    
    for (let i = this.visibleStart; i <= this.visibleEnd; i++) {
      const item = this.renderItem(i);
      item.style.position = 'absolute';
      item.style.top = `${i * this.itemHeight}px`;
      item.style.height = `${this.itemHeight}px`;
      content.appendChild(item);
    }
  }

  /**
   * Update total items count
   */
  updateTotalItems(totalItems: number): void {
    this.totalItems = totalItems;
    const bottomSpacer = this.container.querySelector('.virtual-scroller-spacer-bottom') as HTMLElement;
    bottomSpacer.style.height = `${this.itemHeight * this.totalItems}px`;
    this.updateVisibleRange();
  }

  /**
   * Scroll to item
   */
  scrollToItem(index: number): void {
    const scrollTop = index * this.itemHeight;
    this.container.scrollTop = scrollTop;
  }

  /**
   * Get visible range
   */
  getVisibleRange(): { start: number; end: number } {
    return { start: this.visibleStart, end: this.visibleEnd };
  }
}

/**
 * Image lazy loading
 */
export class LazyImageLoader {
  private observer: IntersectionObserver;
  private loadedImages = new Set<string>();

  constructor(options?: IntersectionObserverInit) {
    this.observer = new IntersectionObserver(
      this.handleIntersection.bind(this),
      {
        rootMargin: '50px',
        threshold: 0.1,
        ...options,
      }
    );
  }

  /**
   * Observe image element
   */
  observe(img: HTMLImageElement): void {
    if (img.dataset.src) {
      this.observer.observe(img);
    }
  }

  /**
   * Unobserve image element
   */
  unobserve(img: HTMLImageElement): void {
    this.observer.unobserve(img);
  }

  /**
   * Disconnect observer
   */
  disconnect(): void {
    this.observer.disconnect();
  }

  private handleIntersection(entries: IntersectionObserverEntry[]): void {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target as HTMLImageElement;
        this.loadImage(img);
        this.unobserve(img);
      }
    });
  }

  private loadImage(img: HTMLImageElement): void {
    const src = img.dataset.src;
    if (!src || this.loadedImages.has(src)) return;

    img.src = src;
    img.onload = () => {
      img.classList.add('lazy-loaded');
      this.loadedImages.add(src);
    };
    img.onerror = () => {
      img.classList.add('lazy-error');
    };
  }
}

/**
 * Performance-aware event listener
 */
export class PerformanceEventListener {
  private static listeners = new Map<Element, Map<string, Set<EventListener>>>();

  /**
   * Add performance-aware event listener
   */
  static add(
    element: Element,
    event: string,
    listener: EventListener,
    options?: AddEventListenerOptions & { throttle?: number; debounce?: number; raf?: boolean }
  ): void {
    let wrappedListener = listener;

    if (options?.throttle) {
      wrappedListener = throttle(listener, options.throttle) as EventListener;
    } else if (options?.debounce) {
      wrappedListener = debounce(listener, options.debounce) as EventListener;
    } else if (options?.raf) {
      wrappedListener = rafThrottle(listener) as EventListener;
    }

    element.addEventListener(event, wrappedListener, options);

    // Track listener for cleanup
    if (!this.listeners.has(element)) {
      this.listeners.set(element, new Map());
    }
    const elementListeners = this.listeners.get(element)!;
    if (!elementListeners.has(event)) {
      elementListeners.set(event, new Set());
    }
    elementListeners.get(event)!.add(wrappedListener);
  }

  /**
   * Remove all performance-aware listeners from element
   */
  static removeAll(element: Element): void {
    const elementListeners = this.listeners.get(element);
    if (elementListeners) {
      elementListeners.forEach((listeners, event) => {
        listeners.forEach(listener => {
          element.removeEventListener(event, listener);
        });
      });
      this.listeners.delete(element);
    }
  }
}

/**
 * Performance profiler
 */
export class PerformanceProfiler {
  private profiles = new Map<string, { start: number; end?: number; duration?: number }>();

  /**
   * Start profiling
   */
  start(name: string): void {
    this.profiles.set(name, { start: performance.now() });
  }

  /**
   * End profiling
   */
  end(name: string): number {
    const profile = this.profiles.get(name);
    if (!profile) return 0;

    const end = performance.now();
    const duration = end - profile.start;
    
    this.profiles.set(name, { ...profile, end, duration });
    return duration;
  }

  /**
   * Get profile
   */
  getProfile(name: string): { start: number; end?: number; duration?: number } | undefined {
    return this.profiles.get(name);
  }

  /**
   * Get all profiles
   */
  getAllProfiles(): Record<string, { start: number; end?: number; duration?: number }> {
    const result: Record<string, { start: number; end?: number; duration?: number }> = {};
    this.profiles.forEach((profile, name) => {
      result[name] = { ...profile };
    });
    return result;
  }

  /**
   * Clear profiles
   */
  clear(): void {
    this.profiles.clear();
  }
}

/**
 * Create performance utilities
 */
export const createDOMBatcher = (): DOMBatcher => new DOMBatcher();

export const createVirtualScroller = (options: ConstructorParameters<typeof VirtualScroller>[0]): VirtualScroller => 
  new VirtualScroller(options);

export const createLazyImageLoader = (options?: IntersectionObserverInit): LazyImageLoader => 
  new LazyImageLoader(options);

export const createPerformanceProfiler = (): PerformanceProfiler => 
  new PerformanceProfiler();
