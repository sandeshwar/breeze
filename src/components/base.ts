/**
 * Base component class and utilities
 */

import type { Component, ComponentProps } from '../types/index.js';
import { createElement, addClasses, removeClasses, setStyles } from '../utils/dom.js';

/**
 * Base component class
 */
export abstract class BaseComponent<P extends ComponentProps = ComponentProps> {
  public element: HTMLElement;
  protected props: P;
  protected children: (string | Node)[];
  protected eventListeners: Array<() => void> = [];

  constructor(tagName: string, props: P = {} as P, ...children: (string | Node)[]) {
    this.element = createElement(tagName as keyof HTMLElementTagNameMap);
    this.props = props;
    this.children = children;
    this.render();
  }

  /**
   * Render the component
   */
  protected render(): void {
    this.updateProps();
    this.updateChildren();
    this.mount();
  }

  /**
   * Update component props
   */
  protected updateProps(): void {
    const { className, style, ...attributes } = this.props;
    
    // Set class name
    if (className) {
      addClasses(this.element, className);
    }
    
    // Set styles
    if (style) {
      setStyles(this.element, style);
    }
    
    // Set other attributes
    Object.assign(this.element, attributes);
  }

  /**
   * Update component children
   */
  protected updateChildren(): void {
    this.element.innerHTML = '';
    this.children.forEach(child => {
      if (typeof child === 'string') {
        this.element.appendChild(document.createTextNode(child));
      } else if (child instanceof Node) {
        this.element.appendChild(child);
      }
    });
  }

  /**
   * Mount component (called after render)
   */
  protected mount(): void {
    // Override in subclasses
  }

  /**
   * Update component with new props
   */
  update(newProps: Partial<P>): void {
    this.props = { ...this.props, ...newProps };
    this.render();
  }

  /**
   * Add event listener
   */
  addEventListener<K extends keyof HTMLElementEventMap>(
    event: K,
    handler: (event: HTMLElementEventMap[K]) => void,
    options?: AddEventListenerOptions
  ): void {
    const cleanup = () => {
      this.element.removeEventListener(event, handler, options);
    };
    
    this.element.addEventListener(event, handler, options);
    this.eventListeners.push(cleanup);
  }

  /**
   * Remove all event listeners
   */
  removeEventListeners(): void {
    this.eventListeners.forEach(cleanup => cleanup());
    this.eventListeners = [];
  }

  /**
   * Get DOM element
   */
  getElement(): HTMLElement {
    return this.element;
  }

  /**
   * Add CSS classes
   */
  addClass(...classes: string[]): void {
    addClasses(this.element, ...classes);
  }

  /**
   * Remove CSS classes
   */
  removeClass(...classes: string[]): void {
    removeClasses(this.element, ...classes);
  }

  /**
   * Toggle CSS class
   */
  toggleClass(className: string, force?: boolean): void {
    this.element.classList.toggle(className, force);
  }

  /**
   * Set CSS styles
   */
  setStyles(styles: Partial<CSSStyleDeclaration>): void {
    setStyles(this.element, styles);
  }

  /**
   * Show component
   */
  show(): void {
    this.element.style.display = '';
  }

  /**
   * Hide component
   */
  hide(): void {
    this.element.style.display = 'none';
  }

  /**
   * Destroy component
   */
  destroy(): void {
    this.removeEventListeners();
    this.element.remove();
  }

  /**
   * Clone component
   */
  clone(): BaseComponent<P> {
    const ClonedComponent = this.constructor as new (...args: any[]) => BaseComponent<P>;
    return new ClonedComponent(this.element.tagName.toLowerCase(), this.props, ...this.children);
  }
}

/**
 * Functional component creator
 */
export function createComponent<P extends ComponentProps>(
  renderFn: (props: P, ...children: (string | Node)[]) => HTMLElement | string
): Component<P> {
  return (props: P, ...children: (string | Node)[]) => {
    return renderFn(props, ...children);
  };
}

/**
 * Component factory for creating components with consistent API
 */
export class ComponentFactory {
  private static defaultClasses = {
    button: 'breeze-button',
    input: 'breeze-input',
    modal: 'breeze-modal',
    toast: 'breeze-toast',
    dropdown: 'breeze-dropdown',
    tabs: 'breeze-tabs',
    card: 'breeze-card',
    form: 'breeze-form',
    list: 'breeze-list',
    grid: 'breeze-grid',
    layout: 'breeze-layout',
  };

  /**
   * Create component with default classes
   */
  static create<T extends BaseComponent>(
    ComponentClass: new (...args: any[]) => T,
    type: keyof typeof ComponentFactory.defaultClasses,
    props: any = {},
    ...children: (string | Node)[]
  ): T {
    const defaultClass = ComponentFactory.defaultClasses[type];
    const mergedProps = {
      className: defaultClass,
      ...props,
    };
    
    return new ComponentClass(mergedProps, ...children);
  }

  /**
   * Register custom component
   */
  static register<T extends BaseComponent>(
    name: string,
    _ComponentClass: new (...args: any[]) => T,
    defaultClass?: string
  ): void {
    if (defaultClass) {
      ComponentFactory.defaultClasses[name as keyof typeof ComponentFactory.defaultClasses] = defaultClass;
    }
    // ComponentClass is registered but not stored in this factory
    // Registration is handled by the component system
  }

  /**
   * Get default class for component type
   */
  static getDefaultClass(type: keyof typeof ComponentFactory.defaultClasses): string {
    return ComponentFactory.defaultClasses[type];
  }
}

/**
 * Component lifecycle hooks
 */
export interface LifecycleHooks {
  onMount?: () => void;
  onUnmount?: () => void;
  onUpdate?: (prevProps: any, nextProps: any) => void;
  onBeforeUpdate?: (prevProps: any, nextProps: any) => void;
  onAfterUpdate?: (prevProps: any, nextProps: any) => void;
}

/**
 * Component with lifecycle support
 */
export abstract class LifecycleComponent<P extends ComponentProps = ComponentProps> 
  extends BaseComponent<P> implements LifecycleHooks {
  
  protected prevProps?: P;
  protected mounted = false;

  onMount?(): void;
  onUnmount?(): void;
  onUpdate?(prevProps: P, nextProps: P): void;
  onBeforeUpdate?(prevProps: P, nextProps: P): void;
  onAfterUpdate?(prevProps: P, nextProps: P): void;

  protected mount(): void {
    if (!this.mounted) {
      this.mounted = true;
      this.onMount?.();
    }
  }

  update(newProps: Partial<P>): void {
    this.prevProps = { ...this.props };
    this.props = { ...this.props, ...newProps };
    
    this.onBeforeUpdate?.(this.prevProps, this.props);
    this.render();
    this.onUpdate?.(this.prevProps, this.props);
    this.onAfterUpdate?.(this.prevProps, this.props);
  }

  destroy(): void {
    if (this.mounted) {
      this.mounted = false;
      this.onUnmount?.();
    }
    super.destroy();
  }
}

/**
 * Higher-order component for adding functionality
 */
export function withHOC<P extends ComponentProps>(
  Component: new (...args: any[]) => BaseComponent<P>,
  enhancer: (component: BaseComponent<P>) => void
): new (...args: any[]) => BaseComponent<P> {
  return class extends Component {
    constructor(...args: any[]) {
      super(...args);
      enhancer(this);
    }
  };
}

/**
 * Component composition utility
 */
export function compose<P extends ComponentProps>(
  ...components: Array<(props: P, ...children: (string | Node)[]) => HTMLElement | string>
): (props: P, ...children: (string | Node)[]) => HTMLElement | string {
  return (props: P, ...children: (string | Node)[]) => {
    const result = components.reduce((result, component) => {
      return component(props, result);
    }, children[0]);
    // Ensure the result is HTMLElement or string
    return result as HTMLElement | string;
  };
}

/**
 * Component memoization
 */
export function memo<P extends ComponentProps>(
  component: Component<P>,
  areEqual?: (prevProps: P, nextProps: P) => boolean
): Component<P> {
  let lastProps: P | undefined;
  let lastResult: HTMLElement | string | undefined;
  
  return (props: P, ...children: (string | Node)[]) => {
    if (!lastProps || !areEqual?.(lastProps, props)) {
      lastProps = props;
      lastResult = component(props, ...children as any[]);
    }
    return lastResult!;
  };
}

/**
 * Component validation
 */
export function validateProps<P extends ComponentProps>(
  props: P,
  schema: Partial<Record<keyof P, (value: any) => boolean>>
): boolean {
  for (const key in schema) {
    if (key in props && !schema[key]!(props[key])) {
      console.warn(`Invalid prop ${String(key)}:`, props[key]);
      return false;
    }
  }
  return true;
}

/**
 * Component debugging
 */
export function debugComponent<P extends ComponentProps>(
  component: Component<P>,
  name: string
): Component<P> {
  return (props: P, ...children: (string | Node)[]) => {
    console.log(`Rendering ${name} with props:`, props);
    const result = component(props, ...children as any[]);
    console.log(`${name} rendered:`, result);
    return result;
  };
}
