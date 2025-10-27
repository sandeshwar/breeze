/**
 * Performance metrics collection and analysis
 */

/**
 * Performance metrics interface
 */
export interface PerformanceMetricsData {
  timestamp: number;
  name: string;
  value: number;
  unit: string;
  tags?: Record<string, string>;
}

/**
 * Metrics collector for performance monitoring
 */
export class MetricsCollector {
  private metrics: PerformanceMetricsData[] = [];
  private maxMetrics = 10000;

  /**
   * Record a metric
   */
  record(name: string, value: number, unit = 'ms', tags?: Record<string, string>): void {
    const metric: PerformanceMetricsData = {
      timestamp: Date.now(),
      name,
      value,
      unit,
      tags,
    };

    this.metrics.push(metric);

    // Limit metrics size
    if (this.metrics.length > this.maxMetrics) {
      this.metrics = this.metrics.slice(-this.maxMetrics);
    }
  }

  /**
   * Get metrics by name
   */
  getByName(name: string): PerformanceMetricsData[] {
    return this.metrics.filter(metric => metric.name === name);
  }

  /**
   * Get metrics by tags
   */
  getByTags(tags: Record<string, string>): PerformanceMetricsData[] {
    return this.metrics.filter(metric => {
      if (!metric.tags) return false;
      
      return Object.entries(tags).every(([key, value]) => 
        metric.tags![key] === value
      );
    });
  }

  /**
   * Get metrics in time range
   */
  getByTimeRange(start: number, end: number): PerformanceMetricsData[] {
    return this.metrics.filter(metric => 
      metric.timestamp >= start && metric.timestamp <= end
    );
  }

  /**
   * Get all metrics
   */
  getAll(): PerformanceMetricsData[] {
    return [...this.metrics];
  }

  /**
   * Clear all metrics
   */
  clear(): void {
    this.metrics = [];
  }

  /**
   * Get statistics for a metric name
   */
  getStats(name: string): {
    count: number;
    min: number;
    max: number;
    average: number;
    median: number;
    p95: number;
    p99: number;
    sum: number;
  } | null {
    const values = this.getByName(name).map(m => m.value);
    if (values.length === 0) return null;

    const sorted = [...values].sort((a, b) => a - b);
    const sum = values.reduce((acc, val) => acc + val, 0);

    return {
      count: values.length,
      min: sorted[0],
      max: sorted[sorted.length - 1],
      average: sum / values.length,
      median: sorted[Math.floor(sorted.length / 2)],
      p95: sorted[Math.floor(sorted.length * 0.95)],
      p99: sorted[Math.floor(sorted.length * 0.99)],
      sum,
    };
  }

  /**
   * Export metrics as JSON
   */
  export(): string {
    return JSON.stringify(this.metrics, null, 2);
  }

  /**
   * Import metrics from JSON
   */
  import(json: string): void {
    try {
      const imported = JSON.parse(json) as PerformanceMetricsData[];
      this.metrics = [...this.metrics, ...imported];
      
      // Limit metrics size
      if (this.metrics.length > this.maxMetrics) {
        this.metrics = this.metrics.slice(-this.maxMetrics);
      }
    } catch (error) {
      throw new Error('Invalid metrics JSON format');
    }
  }
}

/**
 * Performance timer for measuring execution time
 */
export class PerformanceTimer {
  private startTime = 0;
  private endTime = 0;
  private measurements: number[] = [];

  /**
   * Start timer
   */
  start(): void {
    this.startTime = performance.now();
  }

  /**
   * Stop timer and return duration
   */
  stop(): number {
    this.endTime = performance.now();
    const duration = this.endTime - this.startTime;
    this.measurements.push(duration);
    return duration;
  }

  /**
   * Get current duration without stopping
   */
  elapsed(): number {
    return performance.now() - this.startTime;
  }

  /**
   * Reset timer
   */
  reset(): void {
    this.startTime = 0;
    this.endTime = 0;
  }

  /**
   * Get all measurements
   */
  getMeasurements(): number[] {
    return [...this.measurements];
  }

  /**
   * Get measurement statistics
   */
  getStats(): {
    count: number;
    min: number;
    max: number;
    average: number;
    median: number;
  } | null {
    if (this.measurements.length === 0) return null;

    const sorted = [...this.measurements].sort((a, b) => a - b);
    const sum = this.measurements.reduce((acc, val) => acc + val, 0);

    return {
      count: this.measurements.length,
      min: sorted[0],
      max: sorted[sorted.length - 1],
      average: sum / this.measurements.length,
      median: sorted[Math.floor(sorted.length / 2)],
    };
  }

  /**
   * Clear measurements
   */
  clearMeasurements(): void {
    this.measurements = [];
  }
}

/**
 * Function performance profiler
 */
export class FunctionProfiler {
  private profiles = new Map<string, {
    calls: number;
    totalTime: number;
    minTime: number;
    maxTime: number;
    averageTime: number;
  }>();

  /**
   * Profile function execution
   */
  profile<T extends (...args: any[]) => any>(
    name: string,
    fn: T
  ): T {
    return ((...args: Parameters<T>) => {
      const start = performance.now();
      const result = fn(...args);
      const end = performance.now();
      const duration = end - start;

      this.recordCall(name, duration);
      return result;
    }) as T;
  }

  /**
   * Profile async function execution
   */
  profileAsync<T extends (...args: any[]) => Promise<any>>(
    name: string,
    fn: T
  ): T {
    return (async (...args: Parameters<T>) => {
      const start = performance.now();
      const result = await fn(...args);
      const end = performance.now();
      const duration = end - start;

      this.recordCall(name, duration);
      return result;
    }) as T;
  }

  /**
   * Record function call
   */
  private recordCall(name: string, duration: number): void {
    const existing = this.profiles.get(name);
    
    if (existing) {
      existing.calls++;
      existing.totalTime += duration;
      existing.minTime = Math.min(existing.minTime, duration);
      existing.maxTime = Math.max(existing.maxTime, duration);
      existing.averageTime = existing.totalTime / existing.calls;
    } else {
      this.profiles.set(name, {
        calls: 1,
        totalTime: duration,
        minTime: duration,
        maxTime: duration,
        averageTime: duration,
      });
    }
  }

  /**
   * Get profile for function
   */
  getProfile(name: string): {
    calls: number;
    totalTime: number;
    minTime: number;
    maxTime: number;
    averageTime: number;
  } | undefined {
    return this.profiles.get(name);
  }

  /**
   * Get all profiles
   */
  getAllProfiles(): Record<string, {
    calls: number;
    totalTime: number;
    minTime: number;
    maxTime: number;
    averageTime: number;
  }> {
    const result: Record<string, any> = {};
    this.profiles.forEach((profile, name) => {
      result[name] = { ...profile };
    });
    return result;
  }

  /**
   * Clear all profiles
   */
  clear(): void {
    this.profiles.clear();
  }

  /**
   * Clear profile for specific function
   */
  clearProfile(name: string): boolean {
    return this.profiles.delete(name);
  }
}

/**
 * Memory usage tracker
 */
export class MemoryTracker {
  private measurements: Array<{
    timestamp: number;
    usedJSHeapSize: number;
    totalJSHeapSize: number;
    jsHeapSizeLimit: number;
  }> = [];

  /**
   * Take memory snapshot
   */
  snapshot(): void {
    if (typeof window !== 'undefined' && 'performance' in window && 'memory' in (performance as any)) {
      const memory = (performance as any).memory;
      this.measurements.push({
        timestamp: Date.now(),
        usedJSHeapSize: memory.usedJSHeapSize,
        totalJSHeapSize: memory.totalJSHeapSize,
        jsHeapSizeLimit: memory.jsHeapSizeLimit,
      });

      // Limit measurements
      if (this.measurements.length > 1000) {
        this.measurements = this.measurements.slice(-1000);
      }
    }
  }

  /**
   * Get memory measurements
   */
  getMeasurements(): Array<{
    timestamp: number;
    usedJSHeapSize: number;
    totalJSHeapSize: number;
    jsHeapSizeLimit: number;
  }> {
    return [...this.measurements];
  }

  /**
   * Get memory statistics
   */
  getStats(): {
    minUsed: number;
    maxUsed: number;
    averageUsed: number;
    currentUsed: number;
    trend: 'increasing' | 'decreasing' | 'stable';
  } | null {
    if (this.measurements.length === 0) return null;

    const usedValues = this.measurements.map(m => m.usedJSHeapSize);
    const minUsed = Math.min(...usedValues);
    const maxUsed = Math.max(...usedValues);
    const averageUsed = usedValues.reduce((sum, val) => sum + val, 0) / usedValues.length;
    const currentUsed = usedValues[usedValues.length - 1];

    // Calculate trend
    let trend: 'increasing' | 'decreasing' | 'stable' = 'stable';
    if (this.measurements.length >= 10) {
      const recent = usedValues.slice(-10);
      const older = usedValues.slice(-20, -10);
      
      if (older.length > 0) {
        const recentAvg = recent.reduce((sum, val) => sum + val, 0) / recent.length;
        const olderAvg = older.reduce((sum, val) => sum + val, 0) / older.length;
        
        if (recentAvg > olderAvg * 1.1) {
          trend = 'increasing';
        } else if (recentAvg < olderAvg * 0.9) {
          trend = 'decreasing';
        }
      }
    }

    return {
      minUsed,
      maxUsed,
      averageUsed,
      currentUsed,
      trend,
    };
  }

  /**
   * Clear measurements
   */
  clear(): void {
    this.measurements = [];
  }
}

/**
 * Web Vitals collector
 */
export class WebVitalsCollector {
  private vitals: {
    lcp?: number;
    fid?: number;
    cls?: number;
    fcp?: number;
    ttfb?: number;
  } = {};

  constructor() {
    this.collectVitals();
  }

  private collectVitals(): void {
    // Largest Contentful Paint
    if ('PerformanceObserver' in window) {
      new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const lastEntry = entries[entries.length - 1];
        this.vitals.lcp = lastEntry.startTime;
      }).observe({ entryTypes: ['largest-contentful-paint'] });

      // First Input Delay
      new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach((entry: any) => {
          this.vitals.fid = entry.processingStart - entry.startTime;
        });
      }).observe({ entryTypes: ['first-input'] });

      // Cumulative Layout Shift
      let clsValue = 0;
      new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach((entry: any) => {
          if (!entry.hadRecentInput) {
            clsValue += entry.value;
            this.vitals.cls = clsValue;
          }
        });
      }).observe({ entryTypes: ['layout-shift'] });

      // First Contentful Paint
      new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const fcpEntry = entries.find(entry => entry.name === 'first-contentful-paint');
        if (fcpEntry) {
          this.vitals.fcp = fcpEntry.startTime;
        }
      }).observe({ entryTypes: ['paint'] });
    }

    // Time to First Byte
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
    if (navigation) {
      this.vitals.ttfb = navigation.responseStart - navigation.requestStart;
    }
  }

  /**
   * Get collected vitals
   */
  getVitals(): {
    lcp?: number;
    fid?: number;
    cls?: number;
    fcp?: number;
    ttfb?: number;
  } {
    return { ...this.vitals };
  }

  /**
   * Check if vitals are "good" according to web standards
   */
  assessPerformance(): {
    lcp: 'good' | 'needs-improvement' | 'poor' | 'unknown';
    fid: 'good' | 'needs-improvement' | 'poor' | 'unknown';
    cls: 'good' | 'needs-improvement' | 'poor' | 'unknown';
    fcp: 'good' | 'needs-improvement' | 'poor' | 'unknown';
    ttfb: 'good' | 'needs-improvement' | 'poor' | 'unknown';
  } {
    return {
      lcp: this.assessLCP(),
      fid: this.assessFID(),
      cls: this.assessCLS(),
      fcp: this.assessFCP(),
      ttfb: this.assessTTFB(),
    };
  }

  private assessLCP(): 'good' | 'needs-improvement' | 'poor' | 'unknown' {
    if (this.vitals.lcp === undefined) return 'unknown';
    if (this.vitals.lcp <= 2500) return 'good';
    if (this.vitals.lcp <= 4000) return 'needs-improvement';
    return 'poor';
  }

  private assessFID(): 'good' | 'needs-improvement' | 'poor' | 'unknown' {
    if (this.vitals.fid === undefined) return 'unknown';
    if (this.vitals.fid <= 100) return 'good';
    if (this.vitals.fid <= 300) return 'needs-improvement';
    return 'poor';
  }

  private assessCLS(): 'good' | 'needs-improvement' | 'poor' | 'unknown' {
    if (this.vitals.cls === undefined) return 'unknown';
    if (this.vitals.cls <= 0.1) return 'good';
    if (this.vitals.cls <= 0.25) return 'needs-improvement';
    return 'poor';
  }

  private assessFCP(): 'good' | 'needs-improvement' | 'poor' | 'unknown' {
    if (this.vitals.fcp === undefined) return 'unknown';
    if (this.vitals.fcp <= 1800) return 'good';
    if (this.vitals.fcp <= 3000) return 'needs-improvement';
    return 'poor';
  }

  private assessTTFB(): 'good' | 'needs-improvement' | 'poor' | 'unknown' {
    if (this.vitals.ttfb === undefined) return 'unknown';
    if (this.vitals.ttfb <= 800) return 'good';
    if (this.vitals.ttfb <= 1800) return 'needs-improvement';
    return 'poor';
  }
}

/**
 * Factory functions
 */
export const createMetricsCollector = (): MetricsCollector => new MetricsCollector();

export const createPerformanceTimer = (): PerformanceTimer => new PerformanceTimer();

export const createFunctionProfiler = (): FunctionProfiler => new FunctionProfiler();

export const createMemoryTracker = (): MemoryTracker => new MemoryTracker();

export const createWebVitalsCollector = (): WebVitalsCollector => new WebVitalsCollector();
