/**
 * DOM utilities tests
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { 
  createElement, 
  addClasses, 
  removeClasses, 
  setStyles,
  querySelector,
  querySelectorAll,
  addEventListener,
  removeEventListener
} from '../../src/utils/dom.js';

describe('DOM Utilities', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  describe('createElement', () => {
    it('should create element with tag name', () => {
      const element = createElement('div');
      expect(element.tagName).toBe('DIV');
    });

    it('should create element with attributes', () => {
      const element = createElement('button', {
        id: 'test-btn',
        className: 'btn',
        type: 'button',
        disabled: true,
      });
      
      expect(element.id).toBe('test-btn');
      expect(element.className).toBe('btn');
      expect(element.getAttribute('type')).toBe('button');
      expect(element.disabled).toBe(true);
    });

    it('should create element with text content', () => {
      const element = createElement('p', {}, 'Hello World');
      expect(element.textContent).toBe('Hello World');
    });
  });

  describe('addClasses', () => {
    it('should add single class', () => {
      const element = createElement('div');
      addClasses(element, 'test-class');
      expect(element).toHaveClass('test-class');
    });

    it('should add multiple classes', () => {
      const element = createElement('div');
      addClasses(element, 'class1', 'class2', 'class3');
      expect(element.className).toContain('class1');
      expect(element.className).toContain('class2');
      expect(element.className).toContain('class3');
    });

    it('should not duplicate existing classes', () => {
      const element = createElement('div');
      addClasses(element, 'test-class');
      addClasses(element, 'test-class', 'another-class');
      expect(element.className).toBe('test-class another-class');
    });
  });

  describe('removeClasses', () => {
    it('should remove single class', () => {
      const element = createElement('div');
      element.className = 'class1 class2 class3';
      removeClasses(element, 'class2');
      expect(element.className).toBe('class1 class3');
    });

    it('should remove multiple classes', () => {
      const element = createElement('div');
      element.className = 'class1 class2 class3 class4';
      removeClasses(element, 'class2', 'class4');
      expect(element.className).toBe('class1 class3');
    });

    it('should handle non-existent classes', () => {
      const element = createElement('div');
      element.className = 'class1';
      removeClasses(element, 'class2', 'class3');
      expect(element.className).toBe('class1');
    });
  });

  describe('setStyles', () => {
    it('should set single style', () => {
      const element = createElement('div');
      setStyles(element, { color: 'red' });
      expect(element.style.color).toBe('red');
    });

    it('should set multiple styles', () => {
      const element = createElement('div');
      setStyles(element, {
        color: 'red',
        backgroundColor: 'blue',
        fontSize: '16px',
      });
      
      expect(element.style.color).toBe('red');
      expect(element.style.backgroundColor).toBe('blue');
      expect(element.style.fontSize).toBe('16px');
    });

    it('should handle camelCase properties', () => {
      const element = createElement('div');
      setStyles(element, { fontSize: '20px' });
      expect(element.style.fontSize).toBe('20px');
    });
  });

  describe('querySelector', () => {
    it('should find element by selector', () => {
      document.body.innerHTML = '<div id="test">Hello</div>';
      const element = querySelector('#test');
      expect(element).toBeInTheDocument();
      expect(element?.id).toBe('test');
    });

    it('should return null for non-existent element', () => {
      const element = querySelector('#non-existent');
      expect(element).toBeNull();
    });

    it('should search within scope', () => {
      const container = createElement('div');
      container.innerHTML = '<div id="inner">Inner</div><div id="outer">Outer</div>';
      
      const inner = querySelector('#inner', container);
      expect(inner?.id).toBe('inner');
    });
  });

  describe('querySelectorAll', () => {
    it('should find all elements by selector', () => {
      document.body.innerHTML = '<div class="item">1</div><div class="item">2</div><div class="item">3</div>';
      const elements = querySelectorAll('.item');
      expect(elements).toHaveLength(3);
    });

    it('should return empty array for non-existent elements', () => {
      const elements = querySelectorAll('.non-existent');
      expect(elements).toHaveLength(0);
    });

    it('should search within scope', () => {
      const container = createElement('div');
      container.innerHTML = '<div class="inner">Inner</div><div class="outer">Outer</div>';
      
      const elements = querySelectorAll('.inner', container);
      expect(elements).toHaveLength(1);
      expect(elements[0].className).toBe('inner');
    });
  });

  describe('addEventListener', () => {
    it('should add event listener', () => {
      const element = createElement('button');
      const handleClick = vi.fn();
      
      addEventListener(element, 'click', handleClick);
      
      element.click();
      expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it('should pass event object to handler', () => {
      const element = createElement('button');
      const handleClick = vi.fn();
      
      addEventListener(element, 'click', handleClick);
      
      element.click();
      expect(handleClick).toHaveBeenCalledWith(expect.any(Event));
    });

    it('should support event options', () => {
      const element = createElement('button');
      const handleClick = vi.fn();
      
      addEventListener(element, 'click', handleClick, { once: true });
      
      element.click();
      element.click();
      expect(handleClick).toHaveBeenCalledTimes(1);
    });
  });

  describe('removeEventListener', () => {
    it('should remove event listener', () => {
      const element = createElement('button');
      const handleClick = vi.fn();
      
      addEventListener(element, 'click', handleClick);
      removeEventListener(element, 'click', handleClick);
      
      element.click();
      expect(handleClick).not.toHaveBeenCalled();
    });

    it('should handle removing non-existent listener', () => {
      const element = createElement('button');
      const handleClick = vi.fn();
      
      expect(() => {
        removeEventListener(element, 'click', handleClick);
      }).not.toThrow();
    });
  });
});
