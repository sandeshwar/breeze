/**
 * Signal tests
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { createSignal, asReadonly, asWriteonly, splitSignal } from '../../src/reactive/signal.js';

describe('Signal', () => {
  describe('createSignal', () => {
    it('should create signal with initial value', () => {
      const signal = createSignal(10);
      expect(signal.value).toBe(10);
    });

    it('should update signal value', () => {
      const signal = createSignal(10);
      signal.value = 20;
      expect(signal.value).toBe(20);
    });

    it('should notify subscribers on value change', () => {
      const signal = createSignal(10);
      const subscriber = vi.fn();
      
      signal.subscribe(subscriber);
      signal.value = 20;
      
      expect(subscriber).toHaveBeenCalledWith(20);
    });

    it('should not notify subscribers when value is the same', () => {
      const signal = createSignal(10);
      const subscriber = vi.fn();
      
      signal.subscribe(subscriber);
      signal.value = 10;
      
      expect(subscriber).not.toHaveBeenCalled();
    });

    it('should support multiple subscribers', () => {
      const signal = createSignal(10);
      const subscriber1 = vi.fn();
      const subscriber2 = vi.fn();
      
      signal.subscribe(subscriber1);
      signal.subscribe(subscriber2);
      signal.value = 20;
      
      expect(subscriber1).toHaveBeenCalledWith(20);
      expect(subscriber2).toHaveBeenCalledWith(20);
    });

    it('should unsubscribe correctly', () => {
      const signal = createSignal(10);
      const subscriber = vi.fn();
      
      const unsubscribe = signal.subscribe(subscriber);
      unsubscribe();
      signal.value = 20;
      
      expect(subscriber).not.toHaveBeenCalled();
    });

    it('should handle object values', () => {
      const signal = createSignal({ count: 0 });
      const subscriber = vi.fn();
      
      signal.subscribe(subscriber);
      signal.value = { count: 1 };
      
      expect(subscriber).toHaveBeenCalledWith({ count: 1 });
    });

    it('should batch updates', () => {
      const signal = createSignal(0);
      const subscriber = vi.fn();
      
      signal.subscribe(subscriber);
      
      signal.batch(() => {
        signal.value = 1;
        signal.value = 2;
        signal.value = 3;
      });
      
      expect(subscriber).toHaveBeenCalledTimes(1);
      expect(subscriber).toHaveBeenCalledWith(3);
    });
  });

  describe('asReadonly', () => {
    it('should create readonly signal', () => {
      const signal = createSignal(10);
      const readonly = asReadonly(signal);
      
      expect(readonly.value).toBe(10);
      expect(readonly.subscribe).toBeDefined();
      expect((readonly as any).value = 20).toBeUndefined();
    });

    it('should still receive updates from original signal', () => {
      const signal = createSignal(10);
      const readonly = asReadonly(signal);
      const subscriber = vi.fn();
      
      readonly.subscribe(subscriber);
      signal.value = 20;
      
      expect(subscriber).toHaveBeenCalledWith(20);
    });
  });

  describe('asWriteonly', () => {
    it('should create writeonly signal', () => {
      const signal = createSignal(10);
      const writeonly = asWriteonly(signal);
      
      writeonly.value = 20;
      expect(signal.value).toBe(20);
      expect((writeonly as any).subscribe).toBeUndefined();
    });
  });

  describe('splitSignal', () => {
    it('should split signal into read and write parts', () => {
      const signal = createSignal(10);
      const [read, write] = splitSignal(signal);
      
      expect(read.value).toBe(10);
      expect(read.subscribe).toBeDefined();
      expect(write.subscribe).toBeUndefined();
      
      write.value = 20;
      expect(read.value).toBe(20);
    });
  });

  describe('Computed Signal', () => {
    it('should create computed signal', () => {
      const count = createSignal(2);
      const doubled = count.derive(value => value * 2);
      
      expect(doubled.value).toBe(4);
    });

    it('should update computed signal when dependency changes', () => {
      const count = createSignal(2);
      const doubled = count.derive(value => value * 2);
      const subscriber = vi.fn();
      
      doubled.subscribe(subscriber);
      count.value = 3;
      
      expect(doubled.value).toBe(6);
      expect(subscriber).toHaveBeenCalledWith(6);
    });

    it('should handle multiple dependencies', () => {
      const a = createSignal(2);
      const b = createSignal(3);
      const sum = createSignal(() => a.value + b.value);
      
      expect(sum.value).toBe(5);
      
      a.value = 5;
      expect(sum.value).toBe(8);
      
      b.value = 2;
      expect(sum.value).toBe(7);
    });

    it('should cache computed values', () => {
      const count = createSignal(2);
      let computeCount = 0;
      const doubled = count.derive(value => {
        computeCount++;
        return value * 2;
      });
      
      expect(doubled.value).toBe(4);
      expect(doubled.value).toBe(4);
      expect(computeCount).toBe(1);
      
      count.value = 3;
      expect(doubled.value).toBe(6);
      expect(computeCount).toBe(2);
    });
  });

  describe('Signal Utilities', () => {
    it('should create signal with custom comparator', () => {
      const signal = createSignal({ value: 1 }, {
        equals: (a, b) => a.value === b.value
      });
      
      const subscriber = vi.fn();
      signal.subscribe(subscriber);
      
      signal.value = { value: 1 }; // Same value, should not notify
      expect(subscriber).not.toHaveBeenCalled();
      
      signal.value = { value: 2 }; // Different value, should notify
      expect(subscriber).toHaveBeenCalled();
    });

    it('should support signal transformation', () => {
      const count = createSignal(5);
      const stringified = count.transform(value => value.toString());
      
      expect(stringified.value).toBe('5');
      
      count.value = 10;
      expect(stringified.value).toBe('10');
    });

    it('should support signal filtering', () => {
      const count = createSignal(5);
      const evens = count.filter(value => value % 2 === 0);
      
      expect(evens.value).toBeUndefined();
      
      count.value = 6;
      expect(evens.value).toBe(6);
      
      count.value = 7;
      expect(evens.value).toBe(6); // Should keep last valid value
    });
  });
});
