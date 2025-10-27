/**
 * Task scheduling utilities for performance optimization
 */

/**
 * Task priority levels
 */
export enum TaskPriority {
  IMMEDIATE = 0,
  HIGH = 1,
  NORMAL = 2,
  LOW = 3,
  IDLE = 4,
}

/**
 * Task interface
 */
interface Task {
  id: string;
  fn: () => void | Promise<void>;
  priority: TaskPriority;
  delay?: number;
  timeout?: number;
  retries?: number;
  maxRetries?: number;
}

/**
 * Task scheduler for managing asynchronous operations
 */
export class TaskScheduler {
  private tasks: Map<string, Task> = new Map();
  private queue: Task[] = [];
  private running = new Set<string>();
  private completed = new Set<string>();
  private failed = new Set<string>();
  private isProcessing = false;

  /**
   * Add task to scheduler
   */
  add(task: Omit<Task, 'id'>): string {
    const id = this.generateId();
    const fullTask: Task = { id, ...task };
    
    this.tasks.set(id, fullTask);
    this.queue.push(fullTask);
    this.sortQueue();
    
    this.process();
    return id;
  }

  /**
   * Remove task from scheduler
   */
  remove(id: string): boolean {
    const task = this.tasks.get(id);
    if (!task) return false;

    this.tasks.delete(id);
    this.queue = this.queue.filter(t => t.id !== id);
    this.running.delete(id);
    
    return true;
  }

  /**
   * Get task status
   */
  getStatus(id: string): 'pending' | 'running' | 'completed' | 'failed' | 'not-found' {
    if (!this.tasks.has(id)) return 'not-found';
    if (this.running.has(id)) return 'running';
    if (this.completed.has(id)) return 'completed';
    if (this.failed.has(id)) return 'failed';
    return 'pending';
  }

  /**
   * Get all tasks by status
   */
  getTasksByStatus(status: 'pending' | 'running' | 'completed' | 'failed'): string[] {
    switch (status) {
      case 'pending':
        return this.queue.filter(t => !this.running.has(t.id)).map(t => t.id);
      case 'running':
        return Array.from(this.running);
      case 'completed':
        return Array.from(this.completed);
      case 'failed':
        return Array.from(this.failed);
    }
  }

  /**
   * Clear all tasks
   */
  clear(): void {
    this.tasks.clear();
    this.queue = [];
    this.running.clear();
    this.completed.clear();
    this.failed.clear();
    this.isProcessing = false;
  }

  /**
   * Pause processing
   */
  pause(): void {
    this.isProcessing = false;
  }

  /**
   * Resume processing
   */
  resume(): void {
    this.isProcessing = true;
    this.process();
  }

  private async process(): Promise<void> {
    if (this.isProcessing) return;
    
    this.isProcessing = true;

    while (this.queue.length > 0 && this.running.size < 5) { // Max 5 concurrent tasks
      const task = this.queue.find(t => !this.running.has(t.id));
      if (!task) break;

      this.running.add(task.id);
      this.executeTask(task);
    }

    this.isProcessing = false;
  }

  private async executeTask(task: Task): Promise<void> {
    try {
      // Apply delay if specified
      if (task.delay) {
        await this.delay(task.delay);
      }

      // Apply timeout if specified
      let timeoutPromise: Promise<void> | undefined;
      if (task.timeout) {
        timeoutPromise = new Promise((_, reject) => {
          setTimeout(() => reject(new Error('Task timeout')), task.timeout);
        });
      }

      // Execute task
      await Promise.race([
        task.fn(),
        ...(timeoutPromise ? [timeoutPromise] : []),
      ]);

      this.running.delete(task.id);
      this.completed.add(task.id);
    } catch (error) {
      this.running.delete(task.id);
      
      // Retry logic
      const currentRetries = task.retries || 0;
      const maxRetries = task.maxRetries || 0;
      
      if (currentRetries < maxRetries) {
        const retryTask = { ...task, retries: currentRetries + 1 };
        this.tasks.set(task.id, retryTask);
        this.queue.push(retryTask);
        this.sortQueue();
      } else {
        this.failed.add(task.id);
      }
    }

    // Process next tasks
    this.process();
  }

  private sortQueue(): void {
    this.queue.sort((a, b) => a.priority - b.priority);
  }

  private generateId(): string {
    return `task_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

/**
 * Idle task scheduler using requestIdleCallback
 */
export class IdleTaskScheduler {
  private tasks: Array<() => void> = [];
  private isScheduled = false;

  /**
   * Add task to run during idle time
   */
  add(task: () => void): void {
    this.tasks.push(task);
    this.schedule();
  }

  /**
   * Clear all tasks
   */
  clear(): void {
    this.tasks = [];
  }

  private schedule(): void {
    if (this.isScheduled || this.tasks.length === 0) return;

    this.isScheduled = true;

    if ('requestIdleCallback' in window) {
      requestIdleCallback(this.runTasks.bind(this), { timeout: 5000 });
    } else {
      // Fallback to setTimeout
      setTimeout(this.runTasks.bind(this), 1);
    }
  }

  private runTasks(): void {
    this.isScheduled = false;

    // Run tasks until time is up
    const startTime = performance.now();
    const timeLimit = 16; // ~60fps

    while (this.tasks.length > 0 && (performance.now() - startTime) < timeLimit) {
      const task = this.tasks.shift()!;
      task();
    }

    // Schedule remaining tasks
    if (this.tasks.length > 0) {
      this.schedule();
    }
  }
}

/**
 * Animation frame scheduler
 */
export class AnimationFrameScheduler {
  private tasks: Array<() => void> = [];
  private isScheduled = false;

  /**
   * Add task to run on next animation frame
   */
  add(task: () => void): void {
    this.tasks.push(task);
    this.schedule();
  }

  /**
   * Clear all tasks
   */
  clear(): void {
    this.tasks = [];
  }

  private schedule(): void {
    if (this.isScheduled) return;

    this.isScheduled = true;
    requestAnimationFrame(this.runTasks.bind(this));
  }

  private runTasks(): void {
    this.isScheduled = false;

    // Run all tasks
    const tasks = this.tasks.splice(0);
    tasks.forEach(task => task());
  }
}

/**
 * Microtask scheduler
 */
export class MicrotaskScheduler {
  private tasks: Array<() => void> = [];
  private isScheduled = false;

  /**
   * Add task to run as microtask
   */
  add(task: () => void): void {
    this.tasks.push(task);
    this.schedule();
  }

  /**
   * Clear all tasks
   */
  clear(): void {
    this.tasks = [];
  }

  private schedule(): void {
    if (this.isScheduled) return;

    this.isScheduled = true;
    queueMicrotask(this.runTasks.bind(this));
  }

  private runTasks(): void {
    this.isScheduled = false;

    // Run all tasks
    const tasks = this.tasks.splice(0);
    tasks.forEach(task => task());
  }
}

/**
 * Debounced task scheduler
 */
export class DebouncedScheduler {
  private tasks = new Map<string, { fn: () => void; delay: number; timeoutId?: NodeJS.Timeout }>();

  /**
   * Add debounced task
   */
  add(key: string, fn: () => void, delay = 100): void {
    const existing = this.tasks.get(key);
    
    if (existing) {
      clearTimeout(existing.timeoutId);
    }

    const timeoutId = setTimeout(() => {
      fn();
      this.tasks.delete(key);
    }, delay);

    this.tasks.set(key, { fn, delay, timeoutId });
  }

  /**
   * Cancel debounced task
   */
  cancel(key: string): boolean {
    const task = this.tasks.get(key);
    if (!task) return false;

    clearTimeout(task.timeoutId);
    this.tasks.delete(key);
    return true;
  }

  /**
   * Clear all tasks
   */
  clear(): void {
    this.tasks.forEach(task => clearTimeout(task.timeoutId));
    this.tasks.clear();
  }

  /**
   * Execute task immediately
   */
  flush(key: string): boolean {
    const task = this.tasks.get(key);
    if (!task) return false;

    clearTimeout(task.timeoutId);
    task.fn();
    this.tasks.delete(key);
    return true;
  }
}

/**
 * Throttled task scheduler
 */
export class ThrottledScheduler {
  private tasks = new Map<string, { fn: () => void; interval: number; lastRun: number }>();

  /**
   * Add throttled task
   */
  add(key: string, fn: () => void, interval = 100): void {
    const now = Date.now();
    const existing = this.tasks.get(key);

    if (existing) {
      if (now - existing.lastRun >= interval) {
        existing.fn();
        existing.lastRun = now;
      }
    } else {
      this.tasks.set(key, { fn, interval, lastRun: now });
      fn();
    }
  }

  /**
   * Remove throttled task
   */
  remove(key: string): boolean {
    return this.tasks.delete(key);
  }

  /**
   * Clear all tasks
   */
  clear(): void {
    this.tasks.clear();
  }
}

/**
 * Priority queue for task scheduling
 */
export class PriorityQueue<T> {
  private items: Array<{ item: T; priority: number }> = [];

  /**
   * Add item to queue
   */
  enqueue(item: T, priority: number): void {
    const queueItem = { item, priority };
    let added = false;

    for (let i = 0; i < this.items.length; i++) {
      if (queueItem.priority < this.items[i].priority) {
        this.items.splice(i, 0, queueItem);
        added = true;
        break;
      }
    }

    if (!added) {
      this.items.push(queueItem);
    }
  }

  /**
   * Remove and return highest priority item
   */
  dequeue(): T | undefined {
    if (this.isEmpty()) return undefined;
    return this.items.shift()!.item;
  }

  /**
   * Peek at highest priority item
   */
  peek(): T | undefined {
    if (this.isEmpty()) return undefined;
    return this.items[0].item;
  }

  /**
   * Check if queue is empty
   */
  isEmpty(): boolean {
    return this.items.length === 0;
  }

  /**
   * Get queue size
   */
  get size(): number {
    return this.items.length;
  }

  /**
   * Clear queue
   */
  clear(): void {
    this.items = [];
  }
}

/**
 * Scheduler factory functions
 */
export const createTaskScheduler = (): TaskScheduler => new TaskScheduler();

export const createIdleTaskScheduler = (): IdleTaskScheduler => new IdleTaskScheduler();

export const createAnimationFrameScheduler = (): AnimationFrameScheduler => new AnimationFrameScheduler();

export const createMicrotaskScheduler = (): MicrotaskScheduler => new MicrotaskScheduler();

export const createDebouncedScheduler = (): DebouncedScheduler => new DebouncedScheduler();

export const createThrottledScheduler = (): ThrottledScheduler => new ThrottledScheduler();

export const createPriorityQueue = <T>(): PriorityQueue<T> => new PriorityQueue<T>();
