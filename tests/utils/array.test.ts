/**
 * Array utilities tests
 */

import { describe, it, expect } from 'vitest';
import {
  isArray,
  unique,
  uniqueBy,
  groupBy,
  chunk,
  flatten,
  flattenDeep,
  shuffle,
  sample,
  sampleSize,
  difference,
  intersection,
  union,
  zip,
  sum,
  average,
  max,
  min,
  sortBy,
  partition,
  compact,
  without,
  xor,
  take,
  takeRight,
  drop,
  dropRight,
  findIndex,
  findLastIndex
} from '../../src/utils/array.js';

describe('Array Utilities', () => {
  describe('isArray', () => {
    it('should return true for arrays', () => {
      expect(isArray([])).toBe(true);
      expect(isArray([1, 2, 3])).toBe(true);
    });

    it('should return false for non-arrays', () => {
      expect(isArray({})).toBe(false);
      expect(isArray('string')).toBe(false);
      expect(isArray(123)).toBe(false);
      expect(isArray(null)).toBe(false);
      expect(isArray(undefined)).toBe(false);
    });
  });

  describe('unique', () => {
    it('should remove duplicates from array', () => {
      expect(unique([1, 2, 3, 2, 1, 4])).toEqual([1, 2, 3, 4]);
    });

    it('should handle empty array', () => {
      expect(unique([])).toEqual([]);
    });

    it('should handle array with strings', () => {
      expect(unique(['a', 'b', 'a', 'c'])).toEqual(['a', 'b', 'c']);
    });
  });

  describe('uniqueBy', () => {
    it('should remove duplicates based on key', () => {
      const items = [
        { id: 1, name: 'John' },
        { id: 2, name: 'Jane' },
        { id: 1, name: 'John Updated' }
      ];
      
      const result = uniqueBy(items, 'id');
      expect(result).toHaveLength(2);
      expect(result[0].id).toBe(1);
      expect(result[1].id).toBe(2);
    });

    it('should handle function selector', () => {
      const items = [
        { id: 1, name: 'John' },
        { id: 2, name: 'Jane' },
        { id: 1, name: 'John Updated' }
      ];
      
      const result = uniqueBy(items, item => item.id);
      expect(result).toHaveLength(2);
    });
  });

  describe('groupBy', () => {
    it('should group objects by key', () => {
      const items = [
        { category: 'fruit', name: 'Apple' },
        { category: 'vegetable', name: 'Carrot' },
        { category: 'fruit', name: 'Banana' }
      ];
      
      const result = groupBy(items, 'category');
      expect(result).toEqual({
        fruit: [
          { category: 'fruit', name: 'Apple' },
          { category: 'fruit', name: 'Banana' }
        ],
        vegetable: [
          { category: 'vegetable', name: 'Carrot' }
        ]
      });
    });

    it('should handle function selector', () => {
      const numbers = [1, 2, 3, 4, 5, 6];
      const result = groupBy(numbers, n => n % 2 === 0 ? 'even' : 'odd');
      
      expect(result).toEqual({
        odd: [1, 3, 5],
        even: [2, 4, 6]
      });
    });
  });

  describe('chunk', () => {
    it('should split array into chunks', () => {
      expect(chunk([1, 2, 3, 4, 5, 6], 2)).toEqual([[1, 2], [3, 4], [5, 6]]);
      expect(chunk([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
    });

    it('should handle empty array', () => {
      expect(chunk([], 2)).toEqual([]);
    });

    it('should handle chunk size larger than array', () => {
      expect(chunk([1, 2, 3], 5)).toEqual([[1, 2, 3]]);
    });
  });

  describe('flatten', () => {
    it('should flatten one level', () => {
      expect(flatten([1, [2, 3], [4, 5]])).toEqual([1, 2, 3, 4, 5]);
    });

    it('should not flatten nested arrays', () => {
      expect(flatten([1, [2, [3, 4]], 5])).toEqual([1, 2, [3, 4], 5]);
    });
  });

  describe('flattenDeep', () => {
    it('should flatten all levels', () => {
      expect(flattenDeep([1, [2, [3, [4, 5]]]])).toEqual([1, 2, 3, 4, 5]);
    });

    it('should handle empty array', () => {
      expect(flattenDeep([])).toEqual([]);
    });
  });

  describe('shuffle', () => {
    it('should shuffle array', () => {
      const array = [1, 2, 3, 4, 5];
      const shuffled = shuffle([...array]);
      
      expect(shuffled).toHaveLength(5);
      expect(shuffled.sort()).toEqual(array.sort());
    });

    it('should not modify original array', () => {
      const array = [1, 2, 3, 4, 5];
      const original = [...array];
      shuffle(array);
      
      expect(array).toEqual(original);
    });
  });

  describe('sample', () => {
    it('should return random element', () => {
      const array = [1, 2, 3, 4, 5];
      const element = sample(array);
      
      expect(array).toContain(element);
    });

    it('should return undefined for empty array', () => {
      expect(sample([])).toBeUndefined();
    });
  });

  describe('sampleSize', () => {
    it('should return sample of specified size', () => {
      const array = [1, 2, 3, 4, 5];
      const sample = sampleSize(array, 3);
      
      expect(sample).toHaveLength(3);
      sample.forEach(item => {
        expect(array).toContain(item);
      });
    });

    it('should handle size larger than array', () => {
      const array = [1, 2, 3];
      const sample = sampleSize(array, 5);
      
      expect(sample).toHaveLength(3);
      expect(sample.sort()).toEqual(array.sort());
    });
  });

  describe('difference', () => {
    it('should return difference between arrays', () => {
      expect(difference([1, 2, 3, 4], [2, 4])).toEqual([1, 3]);
    });

    it('should handle multiple arrays', () => {
      expect(difference([1, 2, 3, 4, 5], [2, 4], [3])).toEqual([1, 5]);
    });
  });

  describe('intersection', () => {
    it('should return intersection of arrays', () => {
      expect(intersection([1, 2, 3], [2, 3, 4], [3, 4, 5])).toEqual([3]);
    });

    it('should handle empty arrays', () => {
      expect(intersection([], [1, 2, 3])).toEqual([]);
    });
  });

  describe('union', () => {
    it('should return union of arrays', () => {
      expect(union([1, 2], [2, 3], [3, 4])).toEqual([1, 2, 3, 4]);
    });

    it('should handle empty arrays', () => {
      expect(union([], [1, 2, 3])).toEqual([1, 2, 3]);
    });
  });

  describe('zip', () => {
    it('should zip arrays together', () => {
      expect(zip([1, 2], ['a', 'b'], [true, false])).toEqual([
        [1, 'a', true],
        [2, 'b', false]
      ]);
    });

    it('should handle arrays of different lengths', () => {
      expect(zip([1, 2, 3], ['a', 'b'])).toEqual([
        [1, 'a'],
        [2, 'b'],
        [3, undefined]
      ]);
    });
  });

  describe('sum', () => {
    it('should sum numbers in array', () => {
      expect(sum([1, 2, 3, 4])).toBe(10);
    });

    it('should handle empty array', () => {
      expect(sum([])).toBe(0);
    });

    it('should handle negative numbers', () => {
      expect(sum([1, -2, 3, -4])).toBe(-2);
    });
  });

  describe('average', () => {
    it('should calculate average', () => {
      expect(average([1, 2, 3, 4, 5])).toBe(3);
    });

    it('should handle empty array', () => {
      expect(average([])).toBe(0);
    });

    it('should handle decimal numbers', () => {
      expect(average([1.5, 2.5, 3])).toBe(2.3333333333333335);
    });
  });

  describe('max', () => {
    it('should find maximum value', () => {
      expect(max([1, 5, 3, 9, 2])).toBe(9);
    });

    it('should handle empty array', () => {
      expect(max([])).toBeUndefined();
    });

    it('should handle negative numbers', () => {
      expect(max([-5, -2, -10])).toBe(-2);
    });
  });

  describe('min', () => {
    it('should find minimum value', () => {
      expect(min([1, 5, 3, 9, 2])).toBe(1);
    });

    it('should handle empty array', () => {
      expect(min([])).toBeUndefined();
    });

    it('should handle negative numbers', () => {
      expect(min([-5, -2, -10])).toBe(-10);
    });
  });

  describe('sortBy', () => {
    it('should sort array by key', () => {
      const items = [
        { name: 'John', age: 30 },
        { name: 'Jane', age: 25 },
        { name: 'Bob', age: 35 }
      ];
      
      const result = sortBy(items, 'age');
      expect(result.map(item => item.age)).toEqual([25, 30, 35]);
    });

    it('should handle function selector', () => {
      const items = [
        { name: 'John', age: 30 },
        { name: 'Jane', age: 25 },
        { name: 'Bob', age: 35 }
      ];
      
      const result = sortBy(items, item => item.name);
      expect(result.map(item => item.name)).toEqual(['Bob', 'Jane', 'John']);
    });
  });

  describe('partition', () => {
    it('should partition array into two arrays', () => {
      const numbers = [1, 2, 3, 4, 5, 6];
      const [even, odd] = partition(numbers, n => n % 2 === 0);
      
      expect(even).toEqual([2, 4, 6]);
      expect(odd).toEqual([1, 3, 5]);
    });
  });

  describe('compact', () => {
    it('should remove falsy values', () => {
      expect(compact([0, 1, false, 2, '', 3, null, 4, undefined, 5])).toEqual([1, 2, 3, 4, 5]);
    });

    it('should handle empty array', () => {
      expect(compact([])).toEqual([]);
    });
  });

  describe('without', () => {
    it('should remove specified values', () => {
      expect(without([1, 2, 3, 4, 5, 2, 3], 2, 3)).toEqual([1, 4, 5]);
    });

    it('should handle empty array', () => {
      expect(without([], 1, 2)).toEqual([]);
    });
  });

  describe('xor', () => {
    it('should return symmetric difference', () => {
      expect(xor([1, 2, 3], [2, 3, 4])).toEqual([1, 4]);
    });

    it('should handle multiple arrays', () => {
      expect(xor([1, 2], [2, 3], [3, 4])).toEqual([1, 4]);
    });
  });

  describe('take', () => {
    it('should take first n elements', () => {
      expect(take([1, 2, 3, 4, 5], 3)).toEqual([1, 2, 3]);
    });

    it('should handle n larger than array length', () => {
      expect(take([1, 2, 3], 5)).toEqual([1, 2, 3]);
    });

    it('should handle n = 0', () => {
      expect(take([1, 2, 3], 0)).toEqual([]);
    });
  });

  describe('takeRight', () => {
    it('should take last n elements', () => {
      expect(takeRight([1, 2, 3, 4, 5], 3)).toEqual([3, 4, 5]);
    });

    it('should handle n larger than array length', () => {
      expect(takeRight([1, 2, 3], 5)).toEqual([1, 2, 3]);
    });
  });

  describe('drop', () => {
    it('should drop first n elements', () => {
      expect(drop([1, 2, 3, 4, 5], 2)).toEqual([3, 4, 5]);
    });

    it('should handle n larger than array length', () => {
      expect(drop([1, 2, 3], 5)).toEqual([]);
    });
  });

  describe('dropRight', () => {
    it('should drop last n elements', () => {
      expect(dropRight([1, 2, 3, 4, 5], 2)).toEqual([1, 2, 3]);
    });

    it('should handle n larger than array length', () => {
      expect(dropRight([1, 2, 3], 5)).toEqual([]);
    });
  });

  describe('findIndex', () => {
    it('should find index of matching element', () => {
      const items = [
        { id: 1, name: 'John' },
        { id: 2, name: 'Jane' },
        { id: 3, name: 'Bob' }
      ];
      
      const index = findIndex(items, item => item.id === 2);
      expect(index).toBe(1);
    });

    it('should return -1 if not found', () => {
      const items = [
        { id: 1, name: 'John' },
        { id: 2, name: 'Jane' }
      ];
      
      const index = findIndex(items, item => item.id === 3);
      expect(index).toBe(-1);
    });
  });

  describe('findLastIndex', () => {
    it('should find index of last matching element', () => {
      const items = [
        { id: 1, name: 'John' },
        { id: 2, name: 'Jane' },
        { id: 2, name: 'Bob' },
        { id: 3, name: 'Alice' }
      ];
      
      const index = findLastIndex(items, item => item.id === 2);
      expect(index).toBe(2);
    });

    it('should return -1 if not found', () => {
      const items = [
        { id: 1, name: 'John' },
        { id: 2, name: 'Jane' }
      ];
      
      const index = findLastIndex(items, item => item.id === 3);
      expect(index).toBe(-1);
    });
  });
});
