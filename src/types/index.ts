/**
 * Core type definitions for Breeze
 */

// Basic types
export type Maybe<T> = T | null | undefined;
export type Nullable<T> = T | null;
export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

// Function types
export type Fn<T = void> = () => T;
export type FnArgs<A extends any[] = any[], R = void> = (...args: A) => R;
export type AsyncFn<T = void> = () => Promise<T>;
export type AsyncFnArgs<A extends any[] = any[], R = void> = (...args: A) => Promise<R>;

// Event types
export type EventHandler<T = any> = (event: T) => void;
export type EventMap = Record<string, any>;

// Component types
export interface ComponentProps {
  [key: string]: any;
}

export interface Component<P extends ComponentProps = ComponentProps> {
  (props: P, ...children: (string | Node)[]): HTMLElement | string;
}

// Reactive types
export type ReactiveValue<T> = {
  get(): T;
  set(value: T): void;
  subscribe(callback: (value: T) => void): () => void;
};

export type Computed<T> = ReactiveValue<T> & {
  readonly: true;
};

// Performance types
export interface PerformanceMetrics {
  renderTime: number;
  updateTime: number;
  memoryUsage?: number;
}

// Utility types
export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

export type RequiredKeys<T> = {
  [K in keyof T]-?: {} extends Pick<T, K> ? never : K;
}[keyof T];

export type OptionalKeys<T> = {
  [K in keyof T]-?: {} extends Pick<T, K> ? K : never;
}[keyof T];
