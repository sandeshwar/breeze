/**
 * DOM utilities for high-performance manipulation
 */

/**
 * Create an element with optional attributes and children
 */
export function createElement<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attributes?: Partial<HTMLElementTagNameMap[K]>,
  ...children: (string | Node)[]
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);
  
  if (attributes) {
    Object.assign(element, attributes);
  }
  
  children.forEach(child => {
    if (typeof child === 'string') {
      element.appendChild(document.createTextNode(child));
    } else if (child instanceof Node) {
      element.appendChild(child);
    }
  });
  
  return element;
}

/**
 * Query selector with type safety
 */
export function querySelector<T extends Element = Element>(
  selector: string,
  parent: ParentNode = document
): T | null {
  return parent.querySelector<T>(selector);
}

/**
 * Query selector all with type safety
 */
export function querySelectorAll<T extends Element = Element>(
  selector: string,
  parent: ParentNode = document
): NodeListOf<T> {
  return parent.querySelectorAll<T>(selector);
}

/**
 * Add event listener with automatic cleanup
 */
export function addEventListener<K extends keyof HTMLElementEventMap>(
  element: HTMLElement,
  event: K,
  handler: (event: HTMLElementEventMap[K]) => void,
  options?: AddEventListenerOptions
): () => void {
  element.addEventListener(event, handler, options);
  
  return () => {
    element.removeEventListener(event, handler, options);
  };
}

/**
 * Remove event listener
 */
export function removeEventListener<K extends keyof HTMLElementEventMap>(
  element: HTMLElement,
  event: K,
  handler: (event: HTMLElementEventMap[K]) => void,
  options?: EventListenerOptions
): void {
  element.removeEventListener(event, handler, options);
}

/**
 * Set multiple CSS properties at once
 */
export function setStyles(
  element: HTMLElement,
  styles: Partial<CSSStyleDeclaration>
): void {
  Object.assign(element.style, styles);
}

/**
 * Add multiple classes at once
 */
export function addClasses(element: HTMLElement, ...classes: string[]): void {
  element.classList.add(...classes);
}

/**
 * Remove multiple classes at once
 */
export function removeClasses(element: HTMLElement, ...classes: string[]): void {
  element.classList.remove(...classes);
}

/**
 * Toggle class based on condition
 */
export function toggleClass(
  element: HTMLElement,
  className: string,
  force?: boolean
): void {
  element.classList.toggle(className, force);
}

/**
 * Check if element is visible in viewport
 */
export function isInViewport(element: HTMLElement): boolean {
  const rect = element.getBoundingClientRect();
  return (
    rect.top >= 0 &&
    rect.left >= 0 &&
    rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
    rect.right <= (window.innerWidth || document.documentElement.clientWidth)
  );
}

/**
 * Scroll element into view smoothly
 */
export function scrollIntoView(element: HTMLElement, options?: ScrollIntoViewOptions): void {
  element.scrollIntoView({ behavior: 'smooth', ...options });
}

/**
 * Get computed style property
 */
export function getComputedStyleProperty(
  element: HTMLElement,
  property: string
): string {
  return window.getComputedStyle(element).getPropertyValue(property);
}

/**
 * Set CSS custom property (CSS variable)
 */
export function setCSSVariable(
  element: HTMLElement,
  name: string,
  value: string
): void {
  element.style.setProperty(name, value);
}

/**
 * Get CSS custom property (CSS variable)
 */
export function getCSSVariable(element: HTMLElement, name: string): string {
  return getComputedStyleProperty(element, name);
}

/**
 * Remove element from DOM
 */
export function removeElement(element: HTMLElement): void {
  element.remove();
}

/**
 * Empty element content
 */
export function emptyElement(element: HTMLElement): void {
  element.innerHTML = '';
}

/**
 * Replace element with another
 */
export function replaceElement(oldElement: HTMLElement, newElement: HTMLElement): void {
  oldElement.replaceWith(newElement);
}

/**
 * Insert element after reference
 */
export function insertAfter(
  referenceElement: HTMLElement,
  newElement: HTMLElement
): void {
  referenceElement.parentNode?.insertBefore(newElement, referenceElement.nextSibling);
}

/**
 * Insert element before reference
 */
export function insertBefore(
  referenceElement: HTMLElement,
  newElement: HTMLElement
): void {
  referenceElement.parentNode?.insertBefore(newElement, referenceElement);
}

/**
 * Check if element has class
 */
export function hasClass(element: HTMLElement, className: string): boolean {
  return element.classList.contains(className);
}

/**
 * Get element's offset relative to document
 */
export function getOffset(element: HTMLElement): { top: number; left: number } {
  const rect = element.getBoundingClientRect();
  return {
    top: rect.top + window.scrollY,
    left: rect.left + window.scrollX,
  };
}

/**
 * Get element's dimensions
 */
export function getDimensions(element: HTMLElement): { width: number; height: number } {
  return {
    width: element.offsetWidth,
    height: element.offsetHeight,
  };
}
