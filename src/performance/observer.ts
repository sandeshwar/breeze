/**
 * Performance observer utilities
 */

/**
 * Performance monitor class
 */
export class PerformanceMonitor {
  private observers: PerformanceObserver[] = [];
  private metrics: Map<string, number[]> = new Map();
  private isRecording = false;

  /**
   * Start recording performance metrics
   */
  startRecording(): void {
    if (this.isRecording) return;
    
    this.isRecording = true;
    this.setupObservers();
  }

  /**
   * Stop recording performance metrics
   */
  stopRecording(): void {
    if (!this.isRecording) return;
    
    this.isRecording = false;
    this.disconnectObservers();
  }

  /**
   * Setup performance observers
   */
  private setupObservers(): void {
    // Observer for navigation timing
    const navigationObserver = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.entryType === 'navigation') {
          const navEntry = entry as PerformanceNavigationTiming;
          this.recordMetric('domContentLoaded', navEntry.domContentLoadedEventEnd - navEntry.domContentLoadedEventStart);
          this.recordMetric('loadComplete', navEntry.loadEventEnd - navEntry.loadEventStart);
          this.recordMetric('firstPaint', navEntry.responseEnd - navEntry.requestStart);
        }
      }
    });
    
    navigationObserver.observe({ entryTypes: ['navigation'] });
    this.observers.push(navigationObserver);

    // Observer for paint timing
    const paintObserver = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.entryType === 'paint') {
          this.recordMetric(entry.name, entry.startTime);
        }
      }
    });
    
    paintObserver.observe({ entryTypes: ['paint'] });
    this.observers.push(paintObserver);

    // Observer for largest contentful paint
    const lcpObserver = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.entryType === 'largest-contentful-paint') {
          this.recordMetric('largestContentfulPaint', entry.startTime);
        }
      }
    });
    
    lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });
    this.observers.push(lcpObserver);

    // Observer for first input delay
    const fidObserver = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.entryType === 'first-input') {
          const inputEntry = entry as PerformanceEventTiming;
          this.recordMetric('firstInputDelay', inputEntry.processingStart - inputEntry.startTime);
        }
      }
    });
    
    fidObserver.observe({ entryTypes: ['first-input'] });
    this.observers.push(fidObserver);

    // Observer for layout shift
    const clsObserver = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.entryType === 'layout-shift') {
          const shiftEntry = entry as any;
          if (!shiftEntry.hadRecentInput) {
            this.recordMetric('cumulativeLayoutShift', shiftEntry.value);
          }
        }
      }
    });
    
    clsObserver.observe({ entryTypes: ['layout-shift'] });
    this.observers.push(clsObserver);
  }

  /**
   * Disconnect all observers
   */
  private disconnectObservers(): void {
    this.observers.forEach(observer => observer.disconnect());
    this.observers = [];
  }

  /**
   * Record a metric
   */
  private recordMetric(name: string, value: number): void {
    if (!this.metrics.has(name)) {
      this.metrics.set(name, []);
    }
    this.metrics.get(name)!.push(value);
  }

  /**
   * Get recorded metrics
   */
  getMetrics(): Record<string, number[]> {
    const result: Record<string, number[]> = {};
    this.metrics.forEach((values, name) => {
      result[name] = [...values];
    });
    return result;
  }

  /**
   * Get metric statistics
   */
  getMetricStats(name: string): {
    min: number;
    max: number;
    average: number;
    median: number;
    count: number;
  } | null {
    const values = this.metrics.get(name);
    if (!values || values.length === 0) return null;

    const sorted = [...values].sort((a, b) => a - b);
    const sum = values.reduce((acc, val) => acc + val, 0);

    return {
      min: sorted[0],
      max: sorted[sorted.length - 1],
      average: sum / values.length,
      median: sorted[Math.floor(sorted.length / 2)],
      count: values.length,
    };
  }

  /**
   * Clear all metrics
   */
  clearMetrics(): void {
    this.metrics.clear();
  }

  /**
   * Measure custom performance mark
   */
  measure(name: string, startMark: string, endMark: string): number {
    if (typeof window !== 'undefined' && 'performance' in window) {
      performance.measure(name, startMark, endMark);
      const measure = performance.getEntriesByName(name, 'measure')[0];
      if (measure) {
        this.recordMetric(name, measure.duration);
        return measure.duration;
      }
    }
    return 0;
  }

  /**
   * Create performance mark
   */
  mark(name: string): void {
    if (typeof window !== 'undefined' && 'performance' in window) {
      performance.mark(name);
    }
  }

  /**
   * Get memory usage (if available)
   */
  getMemoryUsage(): {
    usedJSHeapSize: number;
    totalJSHeapSize: number;
    jsHeapSizeLimit: number;
  } | null {
    if (typeof window !== 'undefined' && 'performance' in window && 'memory' in (performance as any)) {
      const memory = (performance as any).memory;
      return {
        usedJSHeapSize: memory.usedJSHeapSize,
        totalJSHeapSize: memory.totalJSHeapSize,
        jsHeapSizeLimit: memory.jsHeapSizeLimit,
      };
    }
    return null;
  }
}

/**
 * Intersection observer for lazy loading
 */
export class LazyLoadObserver {
  private observer: IntersectionObserver;
  private callbacks: Map<Element, () => void> = new Map();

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
   * Observe element for lazy loading
   */
  observe(element: Element, callback: () => void): void {
    this.callbacks.set(element, callback);
    this.observer.observe(element);
  }

  /**
   * Unobserve element
   */
  unobserve(element: Element): void {
    this.callbacks.delete(element);
    this.observer.unobserve(element);
  }

  /**
   * Disconnect observer
   */
  disconnect(): void {
    this.callbacks.clear();
    this.observer.disconnect();
  }

  private handleIntersection(entries: IntersectionObserverEntry[]): void {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const callback = this.callbacks.get(entry.target);
        if (callback) {
          callback();
          this.unobserve(entry.target);
        }
      }
    });
  }
}

/**
 * Resize observer for responsive behavior
 */
export class ResizeObserverWrapper {
  private observer: ResizeObserver;
  private callbacks: Map<Element, (entry: ResizeObserverEntry) => void> = new Map();

  constructor() {
    this.observer = new ResizeObserver(this.handleResize.bind(this));
  }

  /**
   * Observe element resize
   */
  observe(element: Element, callback: (entry: ResizeObserverEntry) => void): void {
    this.callbacks.set(element, callback);
    this.observer.observe(element);
  }

  /**
   * Unobserve element
   */
  unobserve(element: Element): void {
    this.callbacks.delete(element);
    this.observer.unobserve(element);
  }

  /**
   * Disconnect observer
   */
  disconnect(): void {
    this.callbacks.clear();
    this.observer.disconnect();
  }

  private handleResize(entries: ResizeObserverEntry[]): void {
    entries.forEach(entry => {
      const callback = this.callbacks.get(entry.target);
      if (callback) {
        callback(entry);
      }
    });
  }
}

/**
 * Mutation observer for DOM changes
 */
export class MutationObserverWrapper {
  private observer: MutationObserver;

  constructor(callback: MutationCallback, options?: MutationObserverInit) {
    this.observer = new MutationObserver(callback);
    if (options) {
      this.observer.observe(document.body, options);
    }
  }

  /**
   * Observe element mutations
   */
  observe(target: Node, options: MutationObserverInit = {
    childList: true,
    subtree: true,
    attributes: true,
  }): void {
    this.observer.observe(target, options);
  }

  /**
   * Disconnect observer
   */
  disconnect(): void {
    this.observer.disconnect();
  }

  /**
   * Take records
   */
  takeRecords(): MutationRecord[] {
    return this.observer.takeRecords();
  }
}

/**
 * Performance entry utilities
 */
export class PerformanceEntryUtils {
  /**
   * Get entries by type
   */
  static getEntriesByType(type: string): PerformanceEntry[] {
    if (typeof window !== 'undefined' && 'performance' in window) {
      return performance.getEntriesByType(type);
    }
    return [];
  }

  /**
   * Get entries by name
   */
  static getEntriesByName(name: string, type?: string): PerformanceEntry[] {
    if (typeof window !== 'undefined' && 'performance' in window) {
      return performance.getEntriesByName(name, type);
    }
    return [];
  }

  /**
   * Clear performance entries
   */
  static clear(name?: string, type?: string): void {
    if (typeof window !== 'undefined' && 'performance' in window) {
      performance.clearMarks(name);
      performance.clearMeasures(name);
      if (type) {
        performance.clearResourceTimings();
      }
    }
  }

  /**
   * Get resource timing information
   */
  static getResourceTiming(url: string): PerformanceResourceTiming | null {
    const entries = this.getEntriesByName(url, 'resource') as PerformanceResourceTiming[];
    return entries.length > 0 ? entries[entries.length - 1] : null;
  }

  /**
   * Calculate resource timing breakdown
   */
  static getResourceTimingBreakdown(timing: PerformanceResourceTiming): {
    dns: number;
    tcp: number;
    request: number;
    response: number;
    total: number;
  } {
    const dns = timing.domainLookupEnd - timing.domainLookupStart;
    const tcp = timing.connectEnd - timing.connectStart;
    const request = timing.responseStart - timing.requestStart;
    const response = timing.responseEnd - timing.responseStart;
    const total = timing.responseEnd - timing.startTime;

    return { dns, tcp, request, response, total };
  }
}

/**
 * Frame rate monitor
 */
export class FrameRateMonitor {
  private frames = 0;
  private lastTime = performance.now();
  private fps = 0;
  private isMonitoring = false;
  private callbacks: ((fps: number) => void)[] = [];

  /**
   * Start monitoring frame rate
   */
  start(): void {
    if (this.isMonitoring) return;
    
    this.isMonitoring = true;
    this.lastTime = performance.now();
    this.frames = 0;
    this.measure();
  }

  /**
   * Stop monitoring frame rate
   */
  stop(): void {
    this.isMonitoring = false;
  }

  /**
   * Add FPS callback
   */
  onFPSUpdate(callback: (fps: number) => void): void {
    this.callbacks.push(callback);
  }

  /**
   * Remove FPS callback
   */
  removeFPSUpdate(callback: (fps: number) => void): void {
    const index = this.callbacks.indexOf(callback);
    if (index > -1) {
      this.callbacks.splice(index, 1);
    }
  }

  private measure(): void {
    if (!this.isMonitoring) return;

    this.frames++;
    const currentTime = performance.now();

    if (currentTime >= this.lastTime + 1000) {
      this.fps = Math.round((this.frames * 1000) / (currentTime - this.lastTime));
      this.frames = 0;
      this.lastTime = currentTime;

      this.callbacks.forEach(callback => callback(this.fps));
    }

    requestAnimationFrame(() => this.measure());
  }

  /**
   * Get current FPS
   */
  getCurrentFPS(): number {
    return this.fps;
  }
}

/**
 * Create performance monitor instance
 */
export const createPerformanceMonitor = (): PerformanceMonitor => {
  return new PerformanceMonitor();
};

/**
 * Create lazy load observer instance
 */
export const createLazyLoadObserver = (options?: IntersectionObserverInit): LazyLoadObserver => {
  return new LazyLoadObserver(options);
};

/**
 * Create resize observer instance
 */
export const createResizeObserver = (): ResizeObserverWrapper => {
  return new ResizeObserverWrapper();
};

/**
 * Create mutation observer instance
 */
export const createMutationObserver = (callback: MutationCallback, options?: MutationObserverInit): MutationObserverWrapper => {
  return new MutationObserverWrapper(callback, options);
};

/**
 * Create frame rate monitor instance
 */
export const createFrameRateMonitor = (): FrameRateMonitor => {
  return new FrameRateMonitor();
};
