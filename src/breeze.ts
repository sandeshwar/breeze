import type { PerformanceMetrics } from './types/index.js';

/**
 * Main Breeze class - Core of the library
 * Provides high-performance utilities and state management
 */
export class Breeze {
  private static instance: Breeze;
  private components: Map<string, any> = new Map();
  private performanceMetrics: PerformanceMetrics = {
    renderTime: 0,
    updateTime: 0,
  };

  private constructor() {
    this.initialize();
  }

  /**
   * Get singleton instance of Breeze
   */
  static getInstance(): Breeze {
    if (!Breeze.instance) {
      Breeze.instance = new Breeze();
    }
    return Breeze.instance;
  }

  /**
   * Initialize the Breeze library
   */
  private initialize(): void {
    // Performance monitoring setup
    if (typeof window !== 'undefined' && 'performance' in window) {
      this.setupPerformanceMonitoring();
    }
  }

  /**
   * Setup performance monitoring
   */
  private setupPerformanceMonitoring(): void {
    // Monitor render performance
    const observer = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.entryType === 'measure') {
          this.performanceMetrics.renderTime += entry.duration;
        }
      }
    });
    
    observer.observe({ entryTypes: ['measure'] });
  }

  /**
   * Register a component
   */
  register(name: string, component: any): void {
    this.components.set(name, component);
  }

  /**
   * Get a registered component
   */
  getComponent(name: string): any {
    return this.components.get(name);
  }

  /**
   * Get performance metrics
   */
  getPerformanceMetrics(): PerformanceMetrics {
    return { ...this.performanceMetrics };
  }

  /**
   * Reset performance metrics
   */
  resetPerformanceMetrics(): void {
    this.performanceMetrics = {
      renderTime: 0,
      updateTime: 0,
    };
  }

  /**
   * Create a performance mark
   */
  mark(name: string): void {
    if (typeof window !== 'undefined' && 'performance' in window) {
      performance.mark(name);
    }
  }

  /**
   * Measure performance between marks
   */
  measure(name: string, startMark: string, endMark: string): number {
    if (typeof window !== 'undefined' && 'performance' in window) {
      performance.measure(name, startMark, endMark);
      const measure = performance.getEntriesByName(name, 'measure')[0];
      return measure?.duration || 0;
    }
    return 0;
  }

  /**
   * Utility method to debounce function calls
   */
  debounce<T extends (...args: any[]) => any>(
    func: T,
    wait: number
  ): (...args: Parameters<T>) => void {
    let timeout: NodeJS.Timeout;
    return (...args: Parameters<T>) => {
      clearTimeout(timeout);
      timeout = setTimeout(() => func.apply(this, args), wait);
    };
  }

  /**
   * Utility method to throttle function calls
   */
  throttle<T extends (...args: any[]) => any>(
    func: T,
    limit: number
  ): (...args: Parameters<T>) => void {
    let inThrottle: boolean;
    return (...args: Parameters<T>) => {
      if (!inThrottle) {
        func.apply(this, args);
        inThrottle = true;
        setTimeout(() => (inThrottle = false), limit);
      }
    };
  }

  /**
   * Create a unique ID
   */
  createId(prefix = 'breeze'): string {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Deep clone an object
   */
  deepClone<T>(obj: T): T {
    if (obj === null || typeof obj !== 'object') return obj;
    if (obj instanceof Date) return new Date(obj.getTime()) as any;
    if (obj instanceof Array) return obj.map(item => this.deepClone(item)) as any;
    if (typeof obj === 'object') {
      const clonedObj = {} as any;
      for (const key in obj) {
        if (obj.hasOwnProperty(key)) {
          clonedObj[key] = this.deepClone(obj[key]);
        }
      }
      return clonedObj;
    }
    return obj;
  }
}

// Export singleton instance
export const breeze = Breeze.getInstance();
