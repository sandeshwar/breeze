/**
 * Button component with various styles and states
 */

import { BaseComponent, ComponentFactory } from './base.js';
import { createElement, addClasses, toggleClass } from '../utils/dom.js';

export interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  icon?: string;
  iconPosition?: 'left' | 'right';
  fullWidth?: boolean;
  rounded?: boolean;
  onClick?: (event: MouseEvent) => void;
  type?: 'button' | 'submit' | 'reset';
  className?: string;
  style?: Partial<CSSStyleDeclaration>;
}

/**
 * Button component
 */
export class Button extends BaseComponent<ButtonProps> {
  private spinnerElement?: HTMLElement;
  private iconElement?: HTMLElement;
  private textElement?: HTMLElement;

  constructor(props: ButtonProps = {}, ...children: (string | Node)[]) {
    super('button', props, ...children);
  }

  protected render(): void {
    this.element.setAttribute('type', this.props.type || 'button');
    this.updateVariant();
    this.updateSize();
    this.updateState();
    this.updateContent();
    this.setupEvents();
    super.render();
  }

  private updateVariant(): void {
    const variant = this.props.variant || 'primary';
    const variantClasses = {
      primary: 'breeze-button--primary',
      secondary: 'breeze-button--secondary',
      outline: 'breeze-button--outline',
      ghost: 'breeze-button--ghost',
      danger: 'breeze-button--danger',
    };
    
    // Remove all variant classes
    Object.values(variantClasses).forEach(cls => {
      this.element.classList.remove(cls);
    });
    
    // Add current variant class
    addClasses(this.element, variantClasses[variant]);
  }

  private updateSize(): void {
    const size = this.props.size || 'md';
    const sizeClasses = {
      sm: 'breeze-button--sm',
      md: 'breeze-button--md',
      lg: 'breeze-button--lg',
    };
    
    // Remove all size classes
    Object.values(sizeClasses).forEach(cls => {
      this.element.classList.remove(cls);
    });
    
    // Add current size class
    addClasses(this.element, sizeClasses[size]);
  }

  private updateState(): void {
    toggleClass(this.element, 'breeze-button--disabled', this.props.disabled || false);
    toggleClass(this.element, 'breeze-button--loading', this.props.loading || false);
    toggleClass(this.element, 'breeze-button--full-width', this.props.fullWidth || false);
    toggleClass(this.element, 'breeze-button--rounded', this.props.rounded || false);
    
    (this.element as HTMLButtonElement).disabled = this.props.disabled || false;
  }

  private updateContent(): void {
    this.element.innerHTML = '';
    
    // Create content container
    const content = createElement('span', { className: 'breeze-button__content' });
    
    // Add icon if specified
    if (this.props.icon) {
      this.iconElement = createElement('span', {
        className: 'breeze-button__icon',
        innerHTML: this.props.icon,
      });
      
      if (this.props.iconPosition === 'right') {
        // Icon will be added after text
      } else {
        content.appendChild(this.iconElement);
      }
    }
    
    // Add text content
    if (this.children.length > 0) {
      this.textElement = createElement('span', { className: 'breeze-button__text' });
      this.children.forEach(child => {
        if (typeof child === 'string') {
          this.textElement!.appendChild(document.createTextNode(child));
        } else if (child instanceof Node) {
          this.textElement!.appendChild(child);
        }
      });
      content.appendChild(this.textElement);
    }
    
    // Add icon to the right if specified
    if (this.props.icon && this.props.iconPosition === 'right' && this.iconElement) {
      content.appendChild(this.iconElement);
    }
    
    // Add loading spinner
    if (this.props.loading) {
      this.spinnerElement = createElement('span', {
        className: 'breeze-button__spinner',
        innerHTML: `
          <svg class="breeze-spinner" viewBox="0 0 24 24">
            <circle class="breeze-spinner__circle" cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2"/>
          </svg>
        `,
      });
      content.appendChild(this.spinnerElement);
    }
    
    this.element.appendChild(content);
  }

  private setupEvents(): void {
    if (this.props.onClick) {
      this.addEventListener('click', this.props.onClick);
    }
  }

  /**
   * Set loading state
   */
  setLoading(loading: boolean): void {
    this.props.loading = loading;
    this.updateState();
    this.updateContent();
  }

  /**
   * Set disabled state
   */
  setDisabled(disabled: boolean): void {
    this.props.disabled = disabled;
    this.updateState();
  }

  /**
   * Simulate button click
   */
  click(): void {
    this.element.click();
  }

  /**
   * Focus button
   */
  focus(): void {
    this.element.focus();
  }

  /**
   * Blur button
   */
  blur(): void {
    this.element.blur();
  }
}

/**
 * Button group component
 */
export class ButtonGroup extends BaseComponent<{
  vertical?: boolean;
  gap?: 'sm' | 'md' | 'lg';
  className?: string;
  style?: Partial<CSSStyleDeclaration>;
}> {
  private buttons: Button[] = [];

  constructor(props = {}, ...children: Button[]) {
    super('div', props, ...children.map(child => child.element));
    this.buttons = children;
  }

  protected render(): void {
    addClasses(this.element, 'breeze-button-group');
    
    if (this.props.vertical) {
      addClasses(this.element, 'breeze-button-group--vertical');
    }
    
    const gap = this.props.gap || 'md';
    addClasses(this.element, `breeze-button-group--gap-${gap}`);
    
    // Add buttons
    this.buttons.forEach(button => {
      this.element.appendChild(button.getElement());
    });
    
    super.render();
  }

  /**
   * Add button to group
   */
  addButton(button: Button): void {
    this.buttons.push(button);
    this.element.appendChild(button.getElement());
  }

  /**
   * Remove button from group
   */
  removeButton(button: Button): void {
    const index = this.buttons.indexOf(button);
    if (index > -1) {
      this.buttons.splice(index, 1);
      button.getElement().remove();
    }
  }

  /**
   * Get all buttons
   */
  getButtons(): Button[] {
    return [...this.buttons];
  }
}

/**
 * Icon button component
 */
export class IconButton extends BaseComponent<{
  icon: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  disabled?: boolean;
  tooltip?: string;
  onClick?: (event: MouseEvent) => void;
  className?: string;
  style?: Partial<CSSStyleDeclaration>;
}> {
  private iconElement?: HTMLElement;

  constructor(props: any = {}, ...children: (string | Node)[]) {
    super('button', props, ...children);
  }

  protected render(): void {
    addClasses(this.element, 'breeze-icon-button');
    
    const size = this.props.size || 'md';
    addClasses(this.element, `breeze-icon-button--${size}`);
    
    const variant = this.props.variant || 'primary';
    addClasses(this.element, `breeze-icon-button--${variant}`);
    
    if (this.props.disabled) {
      addClasses(this.element, 'breeze-icon-button--disabled');
      (this.element as HTMLButtonElement).disabled = true;
    }
    
    // Add icon
    this.iconElement = createElement('span', {
      className: 'breeze-icon-button__icon',
      innerHTML: this.props.icon,
    });
    this.element.appendChild(this.iconElement);
    
    // Add tooltip if specified
    if (this.props.tooltip) {
      this.element.setAttribute('title', this.props.tooltip);
      addClasses(this.element, 'breeze-icon-button--has-tooltip');
    }
    
    // Add children (usually hidden text for accessibility)
    if (this.children.length > 0) {
      const srText = createElement('span', {
        className: 'breeze-sr-only',
      });
      this.children.forEach(child => {
        if (typeof child === 'string') {
          srText.appendChild(document.createTextNode(child));
        } else if (child instanceof Node) {
          srText.appendChild(child);
        }
      });
      this.element.appendChild(srText);
    }
    
    // Setup events
    if (this.props.onClick) {
      this.addEventListener('click', this.props.onClick);
    }
    
    super.render();
  }
}

/**
 * Factory functions for creating buttons
 */
export const createButton = (props: ButtonProps = {}, ...children: (string | Node)[]) => {
  return ComponentFactory.create(Button, 'button', props, ...children);
};

export const createButtonGroup = (props: any = {}, ...buttons: Button[]) => {
  return ComponentFactory.create(ButtonGroup, 'button', props, ...buttons.map(b => b.element));
};

export const createIconButton = (props: any = {}, ...children: (string | Node)[]) => {
  return ComponentFactory.create(IconButton, 'button', props, ...children);
};

/**
 * Button presets
 */
export const ButtonPresets = {
  primary: (props: Omit<ButtonProps, 'variant'> = {}, ...children: (string | Node)[]) =>
    createButton({ ...props, variant: 'primary' }, ...children),
  
  secondary: (props: Omit<ButtonProps, 'variant'> = {}, ...children: (string | Node)[]) =>
    createButton({ ...props, variant: 'secondary' }, ...children),
  
  outline: (props: Omit<ButtonProps, 'variant'> = {}, ...children: (string | Node)[]) =>
    createButton({ ...props, variant: 'outline' }, ...children),
  
  ghost: (props: Omit<ButtonProps, 'variant'> = {}, ...children: (string | Node)[]) =>
    createButton({ ...props, variant: 'ghost' }, ...children),
  
  danger: (props: Omit<ButtonProps, 'variant'> = {}, ...children: (string | Node)[]) =>
    createButton({ ...props, variant: 'danger' }, ...children),
  
  loading: (props: Omit<ButtonProps, 'loading'> = {}, ...children: (string | Node)[]) =>
    createButton({ ...props, loading: true }, ...children),
};
