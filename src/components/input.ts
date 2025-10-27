/**
 * Input component with validation and various types
 */

import { BaseComponent, ComponentFactory } from './base.js';
import { createElement, addClasses } from '../utils/dom.js';

export interface InputProps {
  type?: 'text' | 'email' | 'password' | 'number' | 'tel' | 'url' | 'search';
  placeholder?: string;
  value?: string;
  defaultValue?: string;
  disabled?: boolean;
  readonly?: boolean;
  required?: boolean;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'outline' | 'filled' | 'underlined';
  error?: string;
  helper?: string;
  label?: string;
  icon?: string;
  iconPosition?: 'left' | 'right';
  clearable?: boolean;
  maxLength?: number;
  minLength?: number;
  pattern?: string;
  autoComplete?: string;
  autoFocus?: boolean;
  onChange?: (value: string, event: Event) => void;
  onInput?: (value: string, event: Event) => void;
  onFocus?: (event: FocusEvent) => void;
  onBlur?: (event: FocusEvent) => void;
  onValidate?: (isValid: boolean, value: string) => void;
  validator?: (value: string) => boolean | string;
  className?: string;
  style?: Partial<CSSStyleDeclaration>;
}

/**
 * Input component
 */
export class Input extends BaseComponent<InputProps> {
  protected inputElement?: HTMLInputElement | HTMLTextAreaElement;
  private labelElement?: HTMLElement;
  private errorElement?: HTMLElement;
  private helperElement?: HTMLElement;
  private iconElement?: HTMLElement;
  private clearButton?: HTMLElement;
  protected containerElement?: HTMLElement;
  private isValid = true;

  constructor(props: InputProps = {}) {
    super('div', props);
  }

  protected render(): void {
    this.setupContainer();
    this.createLabel();
    this.createInputContainer();
    this.createInput();
    this.createIcon();
    this.createClearButton();
    this.createError();
    this.createHelper();
    this.updateStyles();
    this.setupEvents();
    super.render();
  }

  private setupContainer(): void {
    addClasses(this.element, 'breeze-input-container');
    this.containerElement = this.element;
  }

  private createLabel(): void {
    if (this.props.label) {
      this.labelElement = createElement('label', {
        className: 'breeze-input__label',
        textContent: this.props.label,
      });
      
      if (this.props.required) {
        const requiredIndicator = createElement('span', {
          className: 'breeze-input__required',
          textContent: '*',
        });
        this.labelElement.appendChild(requiredIndicator);
      }
      
      this.containerElement!.appendChild(this.labelElement);
    }
  }

  private createInputContainer(): void {
    const inputContainer = createElement('div', {
      className: 'breeze-input__wrapper',
    });
    this.containerElement!.appendChild(inputContainer);
    this.containerElement = inputContainer;
  }

  protected createInput(): void {
    this.inputElement = createElement('input', {
      type: this.props.type || 'text',
      placeholder: this.props.placeholder,
      value: this.props.value || this.props.defaultValue || '',
      disabled: this.props.disabled || false,
      readOnly: this.props.readonly || false,
      required: this.props.required || false,
      maxLength: this.props.maxLength,
      minLength: this.props.minLength,
      pattern: this.props.pattern,
      autocomplete: this.props.autoComplete as any,
      autofocus: this.props.autoFocus || false,
      className: 'breeze-input',
    }) as HTMLInputElement;
    
    this.containerElement!.appendChild(this.inputElement!);
  }

  private createIcon(): void {
    if (this.props.icon) {
      this.iconElement = createElement('span', {
        className: `breeze-input__icon breeze-input__icon--${this.props.iconPosition || 'left'}`,
        innerHTML: this.props.icon,
      });
      
      this.containerElement!.insertBefore(
        this.iconElement,
        this.props.iconPosition === 'right' ? null : this.inputElement!
      );
    }
  }

  private createClearButton(): void {
    if (this.props.clearable) {
      this.clearButton = createElement('button', {
        type: 'button',
        className: 'breeze-input__clear',
        innerHTML: `
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        `,
      });
      
      this.clearButton.style.display = this.inputElement!.value ? 'block' : 'none';
      
      this.clearButton.addEventListener('click', () => {
        this.setValue('');
        this.clearButton!.style.display = 'none';
      });
      
      this.containerElement!.appendChild(this.clearButton);
    }
  }

  private createError(): void {
    if (this.props.error) {
      this.errorElement = createElement('div', {
        className: 'breeze-input__error',
        textContent: this.props.error,
      });
      this.element.appendChild(this.errorElement);
    }
  }

  private createHelper(): void {
    if (this.props.helper) {
      this.helperElement = createElement('div', {
        className: 'breeze-input__helper',
        textContent: this.props.helper,
      });
      this.element.appendChild(this.helperElement);
    }
  }

  private updateStyles(): void {
    const size = this.props.size || 'md';
    addClasses(this.inputElement!, `breeze-input--${size}`);
    
    const variant = this.props.variant || 'outline';
    addClasses(this.inputElement!, `breeze-input--${variant}`);
    
    if (this.props.disabled) {
      addClasses(this.inputElement!, 'breeze-input--disabled');
    }
    
    if (this.props.error) {
      addClasses(this.inputElement!, 'breeze-input--error');
    }
    
    if (this.props.icon) {
      addClasses(this.inputElement!, `breeze-input--has-icon-${this.props.iconPosition || 'left'}`);
    }
    
    if (this.props.clearable) {
      addClasses(this.inputElement!, 'breeze-input--clearable');
    }
  }

  private setupEvents(): void {
    if (this.props.onInput) {
      this.inputElement!.addEventListener('input', (event) => {
        const value = (event.target as HTMLInputElement).value;
        this.props.onInput!(value, event);
        this.updateClearButton(value);
      });
    }
    
    if (this.props.onChange) {
      this.inputElement!.addEventListener('change', (event) => {
        const value = (event.target as HTMLInputElement).value;
        this.props.onChange!(value, event);
        this.validate(value);
      });
    }
    
    if (this.props.onFocus) {
      this.inputElement!.addEventListener('focus', this.props.onFocus as EventListener);
    }
    
    if (this.props.onBlur) {
      this.inputElement!.addEventListener('blur', (event) => {
        this.props.onBlur!(event as FocusEvent);
        this.validate(this.inputElement!.value);
      });
    }
  }

  private updateClearButton(value: string): void {
    if (this.clearButton) {
      this.clearButton.style.display = value ? 'block' : 'none';
    }
  }

  /**
   * Validate input value
   */
  validate(value?: string): boolean {
    const valueToValidate = value ?? this.getValue();
    
    if (this.props.validator) {
      const result = this.props.validator(valueToValidate);
      
      if (typeof result === 'boolean') {
        this.isValid = result;
        this.setError(result ? '' : 'Invalid input');
      } else {
        this.isValid = false;
        this.setError(result);
      }
    } else {
      this.isValid = this.inputElement!.checkValidity();
      this.setError(this.isValid ? '' : this.inputElement!.validationMessage);
    }
    
    this.props.onValidate?.(this.isValid, valueToValidate);
    return this.isValid;
  }

  /**
   * Set error message
   */
  setError(error: string): void {
    this.props.error = error;
    
    if (error) {
      addClasses(this.inputElement!, 'breeze-input--error');
      
      if (!this.errorElement) {
        this.errorElement = createElement('div', {
          className: 'breeze-input__error',
          textContent: error,
        });
        this.element.appendChild(this.errorElement);
      } else {
        this.errorElement.textContent = error;
      }
    } else {
      this.inputElement!.classList.remove('breeze-input--error');
      if (this.errorElement) {
        this.errorElement.remove();
        this.errorElement = undefined;
      }
    }
  }

  /**
   * Get input value
   */
  getValue(): string {
    return this.inputElement?.value || '';
  }

  /**
   * Set input value
   */
  setValue(value: string): void {
    if (this.inputElement) {
      this.inputElement.value = value;
      this.updateClearButton(value);
    }
  }

  /**
   * Focus input
   */
  focus(): void {
    this.inputElement?.focus();
  }

  /**
   * Blur input
   */
  blur(): void {
    this.inputElement?.blur();
  }

  /**
   * Select all text
   */
  select(): void {
    this.inputElement?.select();
  }

  /**
   * Check if input is valid
   */
  checkValidity(): boolean {
    return this.inputElement?.checkValidity() || false;
  }

  /**
   * Set custom validity
   */
  setCustomValidity(message: string): void {
    this.inputElement?.setCustomValidity(message);
  }
}

/**
 * Textarea component
 */
export class Textarea extends Input {
  constructor(props: Omit<InputProps, 'type'> & { rows?: number; resize?: 'none' | 'vertical' | 'horizontal' | 'both' } = {}) {
    super({ ...props, type: 'text' });
  }

  protected createInput(): void {
    this.inputElement = createElement('textarea', {
      placeholder: this.props.placeholder,
      value: this.props.value || this.props.defaultValue || '',
      disabled: this.props.disabled || false,
      readOnly: this.props.readonly || false,
      required: this.props.required || false,
      maxLength: this.props.maxLength,
      minLength: this.props.minLength,
      autocomplete: this.props.autoComplete as any,
      autofocus: this.props.autoFocus || false,
      className: 'breeze-input breeze-textarea',
      rows: (this.props as any).rows || 4,
    }) as HTMLTextAreaElement;
    
    const resize = (this.props as any).resize || 'vertical';
    this.inputElement.style.resize = resize;
    
    this.containerElement!.appendChild(this.inputElement);
  }
}

/**
 * Select component
 */
export class Select extends BaseComponent<{
  options: Array<{ value: string; label: string; disabled?: boolean }>;
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'outline' | 'filled' | 'underlined';
  error?: string;
  helper?: string;
  label?: string;
  onChange?: (value: string, event: Event) => void;
  className?: string;
  style?: Partial<CSSStyleDeclaration>;
}> {
  private selectElement?: HTMLSelectElement;
  private labelElement?: HTMLElement;
  private errorElement?: HTMLElement;
  private helperElement?: HTMLElement;

  constructor(props: any = {}) {
    super('div', props);
  }

  protected render(): void {
    addClasses(this.element, 'breeze-select-container');
    
    this.createLabel();
    this.createSelect();
    this.createError();
    this.createHelper();
    this.updateStyles();
    this.setupEvents();
    super.render();
  }

  private createLabel(): void {
    if (this.props.label) {
      this.labelElement = createElement('label', {
        className: 'breeze-select__label',
        textContent: this.props.label,
      });
      
      if (this.props.required) {
        const requiredIndicator = createElement('span', {
          className: 'breeze-select__required',
          textContent: '*',
        });
        this.labelElement.appendChild(requiredIndicator);
      }
      
      this.element.appendChild(this.labelElement);
    }
  }

  private createSelect(): void {
    this.selectElement = createElement('select', {
      disabled: this.props.disabled || false,
      required: this.props.required || false,
      className: 'breeze-select',
    }) as HTMLSelectElement;
    
    // Add placeholder option if specified
    if (this.props.placeholder) {
      const placeholderOption = createElement('option', {
        value: '',
        textContent: this.props.placeholder,
        disabled: true,
        selected: !this.props.value && !this.props.defaultValue,
      });
      this.selectElement.appendChild(placeholderOption);
    }
    
    // Add options
    this.props.options.forEach(option => {
      const optionElement = createElement('option', {
        value: option.value,
        textContent: option.label,
        disabled: option.disabled || false,
      });
      
      if (option.value === this.props.value || option.value === this.props.defaultValue) {
        optionElement.setAttribute('selected', 'selected');
      }
      
      this.selectElement!.appendChild(optionElement);
    });
    
    this.element.appendChild(this.selectElement);
  }

  private createError(): void {
    if (this.props.error) {
      this.errorElement = createElement('div', {
        className: 'breeze-select__error',
        textContent: this.props.error,
      });
      this.element.appendChild(this.errorElement);
    }
  }

  private createHelper(): void {
    if (this.props.helper) {
      this.helperElement = createElement('div', {
        className: 'breeze-select__helper',
        textContent: this.props.helper,
      });
      this.element.appendChild(this.helperElement);
    }
  }

  private updateStyles(): void {
    const size = this.props.size || 'md';
    addClasses(this.selectElement!, `breeze-select--${size}`);
    
    const variant = this.props.variant || 'outline';
    addClasses(this.selectElement!, `breeze-select--${variant}`);
    
    if (this.props.disabled) {
      addClasses(this.selectElement!, 'breeze-select--disabled');
    }
    
    if (this.props.error) {
      addClasses(this.selectElement!, 'breeze-select--error');
    }
  }

  private setupEvents(): void {
    if (this.props.onChange) {
      this.selectElement!.addEventListener('change', (event) => {
        const value = (event.target as HTMLSelectElement).value;
        this.props.onChange!(value, event);
      });
    }
  }

  getValue(): string {
    return this.selectElement?.value || '';
  }

  setValue(value: string): void {
    if (this.selectElement) {
      this.selectElement.value = value;
    }
  }
}

/**
 * Factory functions
 */
export const createInput = (props: InputProps = {}) => {
  return ComponentFactory.create(Input, 'input', props);
};

export const createTextarea = (props: any = {}) => {
  return ComponentFactory.create(Textarea, 'input', props);
};

export const createSelect = (props: any = {}) => {
  return ComponentFactory.create(Select, 'input', props);
};
