/**
 * Form component with validation
 */

import { BaseComponent, ComponentFactory } from './base.js';
import { createElement, addClasses, removeClasses } from '../utils/dom.js';

export interface FormField {
  name: string;
  label: string;
  type: 'text' | 'email' | 'password' | 'number' | 'textarea' | 'select' | 'checkbox' | 'radio';
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  options?: Array<{ value: string; label: string }>;
  validation?: {
    pattern?: string;
    minLength?: number;
    maxLength?: number;
    min?: number;
    max?: number;
    custom?: (value: any) => boolean | string;
  };
  defaultValue?: any;
}

export interface FormProps {
  fields: FormField[];
  values?: Record<string, any>;
  onSubmit?: (values: Record<string, any>) => void;
  onChange?: (values: Record<string, any>) => void;
  onFieldChange?: (name: string, value: any) => void;
  onValidation?: (errors: Record<string, string>) => void;
  submitText?: string;
  resetText?: string;
  showReset?: boolean;
  layout?: 'vertical' | 'horizontal' | 'inline';
  className?: string;
  style?: Partial<CSSStyleDeclaration>;
}

/**
 * Form component
 */
export class Form extends BaseComponent<FormProps> {
  private formElement?: HTMLFormElement;
  private fieldElements = new Map<string, HTMLElement>();
  private errorElements = new Map<string, HTMLElement>();
  private currentValues: Record<string, any> = {};
  private errors: Record<string, string> = {};

  constructor(props: FormProps) {
    super('div', props);
  }

  protected render(): void {
    addClasses(this.element, 'breeze-form');
    
    this.updateLayout();
    this.createForm();
    this.setupEvents();
    super.render();
  }

  private updateLayout(): void {
    const layout = this.props.layout || 'vertical';
    addClasses(this.element, `breeze-form--${layout}`);
  }

  private createForm(): void {
    this.formElement = createElement('form', {
      className: 'breeze-form__form',
    }) as HTMLFormElement;
    
    // Create fields
    this.props.fields.forEach(field => {
      this.createField(field);
    });
    
    // Create actions
    this.createActions();
    
    this.element.appendChild(this.formElement);
  }

  private createField(field: FormField): void {
    const fieldContainer = createElement('div', {
      className: 'breeze-form__field',
    });
    
    // Create label
    if (field.type !== 'checkbox' && field.type !== 'radio') {
      const label = createElement('label', {
        className: 'breeze-form__label',
        htmlFor: `field-${field.name}`,
        textContent: field.label,
      });
      
      if (field.required) {
        const requiredIndicator = createElement('span', {
          className: 'breeze-form__required',
          textContent: '*',
        });
        label.appendChild(requiredIndicator);
      }
      
      fieldContainer.appendChild(label);
    }
    
    // Create input
    const inputElement = this.createInput(field);
    fieldContainer.appendChild(inputElement);
    
    // Create error message
    const errorElement = createElement('div', {
      className: 'breeze-form__error',
    });
    fieldContainer.appendChild(errorElement);
    
    this.fieldElements.set(field.name, inputElement);
    this.errorElements.set(field.name, errorElement);
    
    // Set default value
    const defaultValue = this.props.values?.[field.name] ?? field.defaultValue;
    if (defaultValue !== undefined) {
      this.setFieldValue(field.name, defaultValue);
    }
    
    this.formElement!.appendChild(fieldContainer);
  }

  private createInput(field: FormField): HTMLElement {
    switch (field.type) {
      case 'textarea':
        return createElement('textarea', {
          id: `field-${field.name}`,
          name: field.name,
          placeholder: field.placeholder,
          required: field.required || false,
          disabled: field.disabled || false,
          className: 'breeze-form__input breeze-form__textarea',
        });
        
      case 'select':
        const select = createElement('select', {
          id: `field-${field.name}`,
          name: field.name,
          required: field.required || false,
          disabled: field.disabled || false,
          className: 'breeze-form__input breeze-form__select',
        }) as HTMLSelectElement;
        
        if (field.placeholder) {
          const placeholderOption = createElement('option', {
            value: '',
            textContent: field.placeholder,
            disabled: true,
            selected: true,
          });
          select.appendChild(placeholderOption);
        }
        
        field.options?.forEach(option => {
          const optionElement = createElement('option', {
            value: option.value,
            textContent: option.label,
          });
          select.appendChild(optionElement);
        });
        
        return select;
        
      case 'checkbox':
        const checkboxContainer = createElement('div', {
          className: 'breeze-form__checkbox-container',
        });
        
        const checkbox = createElement('input', {
          type: 'checkbox',
          id: `field-${field.name}`,
          name: field.name,
          required: field.required || false,
          disabled: field.disabled || false,
          className: 'breeze-form__checkbox',
        }) as HTMLInputElement;
        
        const checkboxLabel = createElement('label', {
          htmlFor: `field-${field.name}`,
          className: 'breeze-form__checkbox-label',
          textContent: field.label,
        });
        
        if (field.required) {
          const requiredIndicator = createElement('span', {
            className: 'breeze-form__required',
            textContent: '*',
          });
          checkboxLabel.appendChild(requiredIndicator);
        }
        
        checkboxContainer.appendChild(checkbox);
        checkboxContainer.appendChild(checkboxLabel);
        
        return checkboxContainer;
        
      case 'radio':
        const radioContainer = createElement('div', {
          className: 'breeze-form__radio-container',
        });
        
        field.options?.forEach((option, index) => {
          const radioOptionContainer = createElement('div', {
            className: 'breeze-form__radio-option',
          });
          
          const radio = createElement('input', {
            type: 'radio',
            id: `field-${field.name}-${index}`,
            name: field.name,
            value: option.value,
            required: field.required || false,
            disabled: field.disabled || false,
            className: 'breeze-form__radio',
          }) as HTMLInputElement;
          
          const radioLabel = createElement('label', {
            htmlFor: `field-${field.name}-${index}`,
            className: 'breeze-form__radio-label',
            textContent: option.label,
          });
          
          radioOptionContainer.appendChild(radio);
          radioOptionContainer.appendChild(radioLabel);
          radioContainer.appendChild(radioOptionContainer);
        });
        
        return radioContainer;
        
      default:
        return createElement('input', {
          type: field.type,
          id: `field-${field.name}`,
          name: field.name,
          placeholder: field.placeholder,
          required: field.required || false,
          disabled: field.disabled || false,
          className: 'breeze-form__input',
        }) as HTMLInputElement;
    }
  }

  private createActions(): void {
    const actionsContainer = createElement('div', {
      className: 'breeze-form__actions',
    });
    
    // Submit button
    const submitButton = createElement('button', {
      type: 'submit',
      className: 'breeze-button breeze-button--primary',
      textContent: this.props.submitText || 'Submit',
    });
    
    actionsContainer.appendChild(submitButton);
    
    // Reset button
    if (this.props.showReset) {
      const resetButton = createElement('button', {
        type: 'button',
        className: 'breeze-button breeze-button--secondary',
        textContent: this.props.resetText || 'Reset',
      });
      
      resetButton.addEventListener('click', () => this.reset());
      actionsContainer.appendChild(resetButton);
    }
    
    this.formElement!.appendChild(actionsContainer);
  }

  private setupEvents(): void {
    // Form submit
    this.formElement!.addEventListener('submit', (e) => {
      e.preventDefault();
      this.handleSubmit();
    });
    
    // Field changes
    this.fieldElements.forEach((element, name) => {
      const input = element.querySelector('input, textarea, select') as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
      
      if (input) {
        input.addEventListener('input', () => {
          this.handleFieldChange(name);
        });
        
        input.addEventListener('change', () => {
          this.handleFieldChange(name);
          this.validateField(name);
        });
        
        input.addEventListener('blur', () => {
          this.validateField(name);
        });
      }
    });
  }

  private handleFieldChange(name: string): void {
    const value = this.getFieldValue(name);
    this.currentValues[name] = value;
    this.props.onFieldChange?.(name, value);
    this.props.onChange?.(this.currentValues);
  }

  private handleSubmit(): void {
    if (this.validate()) {
      this.props.onSubmit?.(this.currentValues);
    }
  }

  /**
   * Validate all fields
   */
  validate(): boolean {
    let isValid = true;
    this.errors = {};
    
    this.props.fields.forEach(field => {
      if (!this.validateField(field.name)) {
        isValid = false;
      }
    });
    
    this.props.onValidation?.(this.errors);
    return isValid;
  }

  /**
   * Validate specific field
   */
  validateField(name: string): boolean {
    const field = this.props.fields.find(f => f.name === name);
    if (!field) return true;
    
    const value = this.getFieldValue(name);
    let error = '';
    
    // Required validation
    if (field.required && (!value || (Array.isArray(value) && value.length === 0))) {
      error = `${field.label} is required`;
    }
    
    // Type-specific validation
    if (!error && value) {
      switch (field.type) {
        case 'email':
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
            error = 'Please enter a valid email address';
          }
          break;
          
        case 'number':
          const numValue = Number(value);
          if (isNaN(numValue)) {
            error = 'Please enter a valid number';
          } else {
            if (field.validation?.min !== undefined && numValue < field.validation.min) {
              error = `Minimum value is ${field.validation.min}`;
            }
            if (field.validation?.max !== undefined && numValue > field.validation.max) {
              error = `Maximum value is ${field.validation.max}`;
            }
          }
          break;
      }
    }
    
    // Pattern validation
    if (!error && value && field.validation?.pattern) {
      const regex = new RegExp(field.validation.pattern);
      if (!regex.test(value)) {
        error = 'Invalid format';
      }
    }
    
    // Length validation
    if (!error && value && typeof value === 'string') {
      if (field.validation?.minLength && value.length < field.validation.minLength) {
        error = `Minimum length is ${field.validation.minLength} characters`;
      }
      if (field.validation?.maxLength && value.length > field.validation.maxLength) {
        error = `Maximum length is ${field.validation.maxLength} characters`;
      }
    }
    
    // Custom validation
    if (!error && field.validation?.custom) {
      const customResult = field.validation.custom(value);
      if (customResult === false) {
        error = 'Invalid value';
      } else if (typeof customResult === 'string') {
        error = customResult;
      }
    }
    
    // Update error display
    this.setFieldError(name, error);
    
    if (error) {
      this.errors[name] = error;
      return false;
    }
    
    delete this.errors[name];
    return true;
  }

  private setFieldError(name: string, error: string): void {
    const errorElement = this.errorElements.get(name);
    const fieldElement = this.fieldElements.get(name);
    
    if (errorElement) {
      if (error) {
        errorElement.textContent = error;
        addClasses(fieldElement!, 'breeze-form__field--error');
      } else {
        errorElement.textContent = '';
        removeClasses(fieldElement!, 'breeze-form__field--error');
      }
    }
  }

  /**
   * Get field value
   */
  getFieldValue(name: string): any {
    const fieldElement = this.fieldElements.get(name);
    if (!fieldElement) return undefined;
    
    const input = fieldElement.querySelector('input, textarea, select') as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
    
    if (!input) return undefined;
    
    if (input.type === 'checkbox') {
      return (input as HTMLInputElement).checked;
    } else if (input.type === 'radio') {
      const checkedRadio = fieldElement.querySelector('input[type="radio"]:checked') as HTMLInputElement;
      return checkedRadio?.value;
    } else {
      return input.value;
    }
  }

  /**
   * Set field value
   */
  setFieldValue(name: string, value: any): void {
    const fieldElement = this.fieldElements.get(name);
    if (!fieldElement) return;
    
    const input = fieldElement.querySelector('input, textarea, select') as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
    
    if (!input) return;
    
    if (input.type === 'checkbox') {
      (input as HTMLInputElement).checked = Boolean(value);
    } else if (input.type === 'radio') {
      const radio = fieldElement.querySelector(`input[type="radio"][value="${value}"]`) as HTMLInputElement;
      if (radio) radio.checked = true;
    } else {
      input.value = String(value);
    }
    
    this.currentValues[name] = value;
  }

  /**
   * Get all form values
   */
  getValues(): Record<string, any> {
    const values: Record<string, any> = {};
    
    this.props.fields.forEach(field => {
      values[field.name] = this.getFieldValue(field.name);
    });
    
    return values;
  }

  /**
   * Set all form values
   */
  setValues(values: Record<string, any>): void {
    Object.entries(values).forEach(([name, value]) => {
      this.setFieldValue(name, value);
    });
  }

  /**
   * Reset form
   */
  reset(): void {
    this.formElement?.reset();
    this.currentValues = {};
    this.errors = {};
    
    // Clear all errors
    this.errorElements.forEach(errorElement => {
      errorElement.textContent = '';
    });
    
    this.fieldElements.forEach(fieldElement => {
      removeClasses(fieldElement, 'breeze-form__field--error');
    });
    
    // Set default values
    this.props.fields.forEach(field => {
      if (field.defaultValue !== undefined) {
        this.setFieldValue(field.name, field.defaultValue);
      }
    });
  }

  /**
   * Clear all errors
   */
  clearErrors(): void {
    this.errors = {};
    
    this.errorElements.forEach(errorElement => {
      errorElement.textContent = '';
    });
    
    this.fieldElements.forEach(fieldElement => {
      removeClasses(fieldElement, 'breeze-form__field--error');
    });
  }

  /**
   * Get form errors
   */
  getErrors(): Record<string, string> {
    return { ...this.errors };
  }
}

/**
 * Factory function
 */
export const createForm = (props: FormProps): Form => {
  return ComponentFactory.create(Form, 'form', props);
};
