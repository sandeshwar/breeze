/**
 * Layout components
 */

import { BaseComponent, ComponentFactory } from './base.js';
import { createElement, addClasses, removeClasses } from '../utils/dom.js';

export interface ContainerProps {
  fluid?: boolean;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full';
  className?: string;
  style?: Partial<CSSStyleDeclaration>;
}

/**
 * Container component
 */
export class Container extends BaseComponent<ContainerProps> {
  constructor(props: ContainerProps = {}, ...children: (string | Node)[]) {
    super('div', props, ...children);
  }

  protected render(): void {
    addClasses(this.element, 'breeze-container');
    
    if (this.props.fluid) {
      addClasses(this.element, 'breeze-container--fluid');
    } else {
      const maxWidth = this.props.maxWidth || 'lg';
      addClasses(this.element, `breeze-container--${maxWidth}`);
    }
    
    super.render();
  }
}

export interface RowProps {
  gutter?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
  align?: 'start' | 'center' | 'end' | 'stretch';
  justify?: 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly';
  wrap?: boolean;
  reverse?: boolean;
  className?: string;
  style?: Partial<CSSStyleDeclaration>;
}

/**
 * Row component
 */
export class Row extends BaseComponent<RowProps> {
  constructor(props: RowProps = {}, ...children: (string | Node)[]) {
    super('div', props, ...children);
  }

  protected render(): void {
    addClasses(this.element, 'breeze-row');
    
    const gutter = this.props.gutter || 'md';
    addClasses(this.element, `breeze-row--gutter-${gutter}`);
    
    if (this.props.align) {
      addClasses(this.element, `breeze-row--align-${this.props.align}`);
    }
    
    if (this.props.justify) {
      addClasses(this.element, `breeze-row--justify-${this.props.justify}`);
    }
    
    if (this.props.wrap) {
      addClasses(this.element, 'breeze-row--wrap');
    }
    
    if (this.props.reverse) {
      addClasses(this.element, 'breeze-row--reverse');
    }
    
    super.render();
  }
}

export interface ColProps {
  span?: number | 'auto';
  offset?: number;
  order?: number;
  xs?: number | 'auto';
  sm?: number | 'auto';
  md?: number | 'auto';
  lg?: number | 'auto';
  xl?: number | 'auto';
  className?: string;
  style?: Partial<CSSStyleDeclaration>;
}

/**
 * Column component
 */
export class Col extends BaseComponent<ColProps> {
  constructor(props: ColProps = {}, ...children: (string | Node)[]) {
    super('div', props, ...children);
  }

  protected render(): void {
    addClasses(this.element, 'breeze-col');
    
    // Base span
    if (this.props.span) {
      if (this.props.span === 'auto') {
        addClasses(this.element, 'breeze-col--auto');
      } else {
        addClasses(this.element, `breeze-col--${this.props.span}`);
      }
    }
    
    // Offset
    if (this.props.offset) {
      addClasses(this.element, `breeze-col--offset-${this.props.offset}`);
    }
    
    // Order
    if (this.props.order) {
      addClasses(this.element, `breeze-col--order-${this.props.order}`);
    }
    
    // Responsive breakpoints
    const breakpoints = ['xs', 'sm', 'md', 'lg', 'xl'] as const;
    breakpoints.forEach(bp => {
      const span = this.props[bp];
      if (span) {
        if (span === 'auto') {
          addClasses(this.element, `breeze-col--${bp}-auto`);
        } else {
          addClasses(this.element, `breeze-col--${bp}-${span}`);
        }
      }
    });
    
    super.render();
  }
}

export interface FlexProps {
  direction?: 'row' | 'column' | 'row-reverse' | 'column-reverse';
  wrap?: 'nowrap' | 'wrap' | 'wrap-reverse';
  justify?: 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly';
  align?: 'start' | 'center' | 'end' | 'stretch' | 'baseline';
  gap?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
  inline?: boolean;
  className?: string;
  style?: Partial<CSSStyleDeclaration>;
}

/**
 * Flex component
 */
export class Flex extends BaseComponent<FlexProps> {
  constructor(props: FlexProps = {}, ...children: (string | Node)[]) {
    super('div', props, ...children);
  }

  protected render(): void {
    addClasses(this.element, 'breeze-flex');
    
    if (this.props.direction) {
      addClasses(this.element, `breeze-flex--${this.props.direction}`);
    }
    
    if (this.props.wrap) {
      addClasses(this.element, `breeze-flex--${this.props.wrap}`);
    }
    
    if (this.props.justify) {
      addClasses(this.element, `breeze-flex--justify-${this.props.justify}`);
    }
    
    if (this.props.align) {
      addClasses(this.element, `breeze-flex--align-${this.props.align}`);
    }
    
    const gap = this.props.gap || 'none';
    addClasses(this.element, `breeze-flex--gap-${gap}`);
    
    if (this.props.inline) {
      addClasses(this.element, 'breeze-flex--inline');
    }
    
    super.render();
  }
}

export interface SpacerProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl';
  vertical?: boolean;
  className?: string;
  style?: Partial<CSSStyleDeclaration>;
}

/**
 * Spacer component
 */
export class Spacer extends BaseComponent<SpacerProps> {
  constructor(props: SpacerProps = {}) {
    super('div', props);
  }

  protected render(): void {
    addClasses(this.element, 'breeze-spacer');
    
    const size = this.props.size || 'md';
    addClasses(this.element, `breeze-spacer--${size}`);
    
    if (this.props.vertical) {
      addClasses(this.element, 'breeze-spacer--vertical');
    }
    
    super.render();
  }
}

export interface DividerProps {
  orientation?: 'horizontal' | 'vertical';
  variant?: 'solid' | 'dashed' | 'dotted';
  thickness?: 'sm' | 'md' | 'lg';
  color?: 'default' | 'muted' | 'primary' | 'secondary';
  className?: string;
  style?: Partial<CSSStyleDeclaration>;
}

/**
 * Divider component
 */
export class Divider extends BaseComponent<DividerProps> {
  constructor(props: DividerProps = {}) {
    super('div', props);
  }

  protected render(): void {
    addClasses(this.element, 'breeze-divider');
    
    const orientation = this.props.orientation || 'horizontal';
    addClasses(this.element, `breeze-divider--${orientation}`);
    
    const variant = this.props.variant || 'solid';
    addClasses(this.element, `breeze-divider--${variant}`);
    
    const thickness = this.props.thickness || 'md';
    addClasses(this.element, `breeze-divider--${thickness}`);
    
    const color = this.props.color || 'default';
    addClasses(this.element, `breeze-divider--${color}`);
    
    super.render();
  }
}

export interface StackProps {
  direction?: 'vertical' | 'horizontal';
  spacing?: 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  align?: 'start' | 'center' | 'end' | 'stretch';
  divider?: boolean;
  className?: string;
  style?: Partial<CSSStyleDeclaration>;
}

/**
 * Stack component for spacing items
 */
export class Stack extends BaseComponent<StackProps> {
  constructor(props: StackProps = {}, ...children: (string | Node)[]) {
    super('div', props, ...children);
  }

  protected render(): void {
    addClasses(this.element, 'breeze-stack');
    
    const direction = this.props.direction || 'vertical';
    addClasses(this.element, `breeze-stack--${direction}`);
    
    const spacing = this.props.spacing || 'md';
    addClasses(this.element, `breeze-stack--spacing-${spacing}`);
    
    if (this.props.align) {
      addClasses(this.element, `breeze-stack--align-${this.props.align}`);
    }
    
    if (this.props.divider) {
      addClasses(this.element, 'breeze-stack--divider');
    }
    
    // Add children with proper spacing
    this.children.forEach((child, index) => {
      const childWrapper = createElement('div', {
        className: 'breeze-stack__item',
      });
      
      if (typeof child === 'string') {
        childWrapper.appendChild(document.createTextNode(child));
      } else if (child instanceof Node) {
        childWrapper.appendChild(child);
      }
      
      // Add divider if needed (except for last item)
      if (this.props.divider && index < this.children.length - 1) {
        const divider = createElement('div', {
          className: 'breeze-stack__divider',
        });
        childWrapper.appendChild(divider);
      }
      
      this.element.appendChild(childWrapper);
    });
    
    super.render();
  }
}

export interface PanelProps {
  title?: string;
  subtitle?: string;
  bordered?: boolean;
  shadow?: boolean;
  collapsible?: boolean;
  collapsed?: boolean;
  onToggle?: (collapsed: boolean) => void;
  className?: string;
  style?: Partial<CSSStyleDeclaration>;
}

/**
 * Panel component
 */
export class Panel extends BaseComponent<PanelProps> {
  private headerElement?: HTMLElement;
  private contentElement?: HTMLElement;
  private toggleButton?: HTMLElement;
  private isCollapsed = false;

  constructor(props: PanelProps = {}, ...children: (string | Node)[]) {
    super('div', props, ...children);
  }

  protected render(): void {
    addClasses(this.element, 'breeze-panel');
    
    if (this.props.bordered) {
      addClasses(this.element, 'breeze-panel--bordered');
    }
    
    if (this.props.shadow) {
      addClasses(this.element, 'breeze-panel--shadow');
    }
    
    if (this.props.collapsible) {
      addClasses(this.element, 'breeze-panel--collapsible');
    }
    
    this.createHeader();
    this.createContent();
    this.setupEvents();
    
    if (this.props.collapsed) {
      this.setCollapsed(true);
    }
    
    super.render();
  }

  private createHeader(): void {
    if (this.props.title || this.props.subtitle || this.props.collapsible) {
      this.headerElement = createElement('div', {
        className: 'breeze-panel__header',
      });
      
      const headerContent = createElement('div', {
        className: 'breeze-panel__header-content',
      });
      
      if (this.props.title) {
        const title = createElement('h3', {
          className: 'breeze-panel__title',
          textContent: this.props.title,
        });
        headerContent.appendChild(title);
      }
      
      if (this.props.subtitle) {
        const subtitle = createElement('p', {
          className: 'breeze-panel__subtitle',
          textContent: this.props.subtitle,
        });
        headerContent.appendChild(subtitle);
      }
      
      this.headerElement.appendChild(headerContent);
      
      if (this.props.collapsible) {
        this.toggleButton = createElement('button', {
          type: 'button',
          className: 'breeze-panel__toggle',
          innerHTML: `
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="6,9 12,15 18,9"></polyline>
            </svg>
          `,
        });
        this.headerElement.appendChild(this.toggleButton);
      }
      
      this.element.appendChild(this.headerElement);
    }
  }

  private createContent(): void {
    this.contentElement = createElement('div', {
      className: 'breeze-panel__content',
    });
    
    this.children.forEach(child => {
      if (typeof child === 'string') {
        this.contentElement!.appendChild(document.createTextNode(child));
      } else if (child instanceof Node) {
        this.contentElement!.appendChild(child);
      }
    });
    
    this.element.appendChild(this.contentElement);
  }

  private setupEvents(): void {
    if (this.toggleButton) {
      this.toggleButton.addEventListener('click', () => {
        this.toggle();
      });
    }
  }

  /**
   * Toggle panel collapsed state
   */
  toggle(): void {
    this.setCollapsed(!this.isCollapsed);
  }

  /**
   * Set panel collapsed state
   */
  setCollapsed(collapsed: boolean): void {
    this.isCollapsed = collapsed;
    
    if (collapsed) {
      addClasses(this.element, 'breeze-panel--collapsed');
      if (this.contentElement) {
        this.contentElement.style.display = 'none';
      }
      if (this.toggleButton) {
        addClasses(this.toggleButton, 'breeze-panel__toggle--collapsed');
      }
    } else {
      removeClasses(this.element, 'breeze-panel--collapsed');
      if (this.contentElement) {
        this.contentElement.style.display = '';
      }
      if (this.toggleButton) {
        removeClasses(this.toggleButton, 'breeze-panel__toggle--collapsed');
      }
    }
    
    this.props.onToggle?.(collapsed);
  }

  /**
   * Check if panel is collapsed
   */
  isPanelCollapsed(): boolean {
    return this.isCollapsed;
  }
}

/**
 * Factory functions
 */
export const createContainer = (props: ContainerProps = {}, ...children: (string | Node)[]): Container => {
  return ComponentFactory.create(Container, 'layout', props, ...children);
};

export const createRow = (props: RowProps = {}, ...children: (string | Node)[]): Row => {
  return ComponentFactory.create(Row, 'layout', props, ...children);
};

export const createCol = (props: ColProps = {}, ...children: (string | Node)[]): Col => {
  return ComponentFactory.create(Col, 'layout', props, ...children);
};

export const createFlex = (props: FlexProps = {}, ...children: (string | Node)[]): Flex => {
  return ComponentFactory.create(Flex, 'layout', props, ...children);
};

export const createSpacer = (props: SpacerProps = {}): Spacer => {
  return ComponentFactory.create(Spacer, 'layout', props);
};

export const createDivider = (props: DividerProps = {}): Divider => {
  return ComponentFactory.create(Divider, 'layout', props);
};

export const createStack = (props: StackProps = {}, ...children: (string | Node)[]): Stack => {
  return ComponentFactory.create(Stack, 'layout', props, ...children);
};

export const createPanel = (props: PanelProps = {}, ...children: (string | Node)[]): Panel => {
  return ComponentFactory.create(Panel, 'layout', props, ...children);
};
