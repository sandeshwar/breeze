/**
 * Toast notification component
 */

import { BaseComponent, ComponentFactory } from './base.js';
import { createElement, addClasses, removeClasses } from '../utils/dom.js';

export interface ToastProps {
  message: string;
  type?: 'success' | 'error' | 'warning' | 'info';
  duration?: number;
  persistent?: boolean;
  action?: {
    label: string;
    onClick: () => void;
  };
  onClose?: () => void;
  className?: string;
  style?: Partial<CSSStyleDeclaration>;
}

/**
 * Toast component
 */
export class Toast extends BaseComponent<ToastProps> {
  private timeoutId?: NodeJS.Timeout;
  private closeButton?: HTMLElement;
  private actionButton?: HTMLElement;

  constructor(props: ToastProps) {
    super('div', props);
  }

  protected render(): void {
    addClasses(this.element, 'breeze-toast');
    
    this.createContent();
    this.createCloseButton();
    this.createActionButton();
    this.updateTypeClasses();
    this.setupEvents();
    
    if (this.props.duration && !this.props.persistent) {
      this.scheduleAutoHide();
    }
    
    super.render();
  }

  private createContent(): void {
    const content = createElement('div', {
      className: 'breeze-toast__content',
    });
    
    const message = createElement('div', {
      className: 'breeze-toast__message',
      textContent: this.props.message,
    });
    
    content.appendChild(message);
    this.element.appendChild(content);
  }

  private createCloseButton(): void {
    if (!this.props.persistent) {
      this.closeButton = createElement('button', {
        type: 'button',
        className: 'breeze-toast__close',
        innerHTML: `
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        `,
      });
      
      this.element.appendChild(this.closeButton);
    }
  }

  private createActionButton(): void {
    if (this.props.action) {
      this.actionButton = createElement('button', {
        type: 'button',
        className: 'breeze-toast__action',
        textContent: this.props.action.label,
      });
      
      this.element.appendChild(this.actionButton);
    }
  }

  private updateTypeClasses(): void {
    const type = this.props.type || 'info';
    addClasses(this.element, `breeze-toast--${type}`);
  }

  private setupEvents(): void {
    if (this.closeButton) {
      this.closeButton.addEventListener('click', () => this.hide());
    }
    
    if (this.actionButton) {
      this.actionButton.addEventListener('click', () => {
        this.props.action!.onClick();
        this.hide();
      });
    }
    
    // Pause auto-hide on hover
    if (this.props.duration && !this.props.persistent) {
      this.element.addEventListener('mouseenter', () => this.pauseAutoHide());
      this.element.addEventListener('mouseleave', () => this.resumeAutoHide());
    }
  }

  private scheduleAutoHide(): void {
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
    }
    
    this.timeoutId = setTimeout(() => {
      this.hide();
    }, this.props.duration || 5000);
  }

  private pauseAutoHide(): void {
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
      this.timeoutId = undefined;
    }
  }

  private resumeAutoHide(): void {
    if (this.props.duration && !this.props.persistent) {
      this.scheduleAutoHide();
    }
  }

  /**
   * Show toast
   */
  show(): void {
    addClasses(this.element, 'breeze-toast--visible');
  }

  /**
   * Hide toast
   */
  hide(): void {
    removeClasses(this.element, 'breeze-toast--visible');
    
    setTimeout(() => {
      this.props.onClose?.();
      this.destroy();
    }, 300);
  }

  /**
   * Update toast message
   */
  updateMessage(message: string): void {
    this.props.message = message;
    const messageElement = this.element.querySelector('.breeze-toast__message');
    if (messageElement) {
      messageElement.textContent = message;
    }
  }

  /**
   * Update toast type
   */
  updateType(type: ToastProps['type']): void {
    // Remove all type classes
    ['success', 'error', 'warning', 'info'].forEach(t => {
      this.element.classList.remove(`breeze-toast--${t}`);
    });
    
    this.props.type = type;
    this.updateTypeClasses();
  }

  destroy(): void {
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
    }
    super.destroy();
  }
}

/**
 * Toast container for managing multiple toasts
 */
export class ToastContainer {
  private container: HTMLElement;
  private toasts: Toast[] = [];
  private maxToasts = 5;

  constructor(options: {
    position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left' | 'top-center' | 'bottom-center';
    maxToasts?: number;
  } = {}) {
    this.container = createElement('div', {
      className: 'breeze-toast-container',
    });
    
    const position = options.position || 'top-right';
    addClasses(this.container, `breeze-toast-container--${position}`);
    
    this.maxToasts = options.maxToasts || 5;
    
    document.body.appendChild(this.container);
  }

  /**
   * Show toast
   */
  show(props: ToastProps): Toast {
    // Remove oldest toast if max reached
    if (this.toasts.length >= this.maxToasts) {
      const oldestToast = this.toasts.shift()!;
      oldestToast.hide();
    }
    
    const toast = new Toast(props);
    this.toasts.push(toast);
    
    this.container.appendChild(toast.getElement());
    
    // Trigger animation
    requestAnimationFrame(() => {
      toast.show();
    });
    
    // Remove from array when hidden
    const originalOnClose = props.onClose;
    props.onClose = () => {
      originalOnClose?.();
      const index = this.toasts.indexOf(toast);
      if (index > -1) {
        this.toasts.splice(index, 1);
      }
    };
    
    return toast;
  }

  /**
   * Show success toast
   */
  success(message: string, options?: Omit<ToastProps, 'message' | 'type'>): Toast {
    return this.show({ message, type: 'success', ...options });
  }

  /**
   * Show error toast
   */
  error(message: string, options?: Omit<ToastProps, 'message' | 'type'>): Toast {
    return this.show({ message, type: 'error', ...options });
  }

  /**
   * Show warning toast
   */
  warning(message: string, options?: Omit<ToastProps, 'message' | 'type'>): Toast {
    return this.show({ message, type: 'warning', ...options });
  }

  /**
   * Show info toast
   */
  info(message: string, options?: Omit<ToastProps, 'message' | 'type'>): Toast {
    return this.show({ message, type: 'info', ...options });
  }

  /**
   * Clear all toasts
   */
  clear(): void {
    this.toasts.forEach(toast => toast.hide());
    this.toasts = [];
  }

  /**
   * Destroy container
   */
  destroy(): void {
    this.clear();
    this.container.remove();
  }
}

/**
 * Global toast manager
 */
class ToastManager {
  private static instance: ToastManager;
  private container?: ToastContainer;

  static getInstance(): ToastManager {
    if (!ToastManager.instance) {
      ToastManager.instance = new ToastManager();
    }
    return ToastManager.instance;
  }

  /**
   * Initialize toast manager
   */
  init(options?: ConstructorParameters<typeof ToastContainer>[0]): void {
    if (!this.container) {
      this.container = new ToastContainer(options);
    }
  }

  /**
   * Show toast
   */
  show(props: ToastProps): Toast {
    this.ensureInitialized();
    return this.container!.show(props);
  }

  /**
   * Show success toast
   */
  success(message: string, options?: Omit<ToastProps, 'message' | 'type'>): Toast {
    this.ensureInitialized();
    return this.container!.success(message, options);
  }

  /**
   * Show error toast
   */
  error(message: string, options?: Omit<ToastProps, 'message' | 'type'>): Toast {
    this.ensureInitialized();
    return this.container!.error(message, options);
  }

  /**
   * Show warning toast
   */
  warning(message: string, options?: Omit<ToastProps, 'message' | 'type'>): Toast {
    this.ensureInitialized();
    return this.container!.warning(message, options);
  }

  /**
   * Show info toast
   */
  info(message: string, options?: Omit<ToastProps, 'message' | 'type'>): Toast {
    this.ensureInitialized();
    return this.container!.info(message, options);
  }

  /**
   * Clear all toasts
   */
  clear(): void {
    if (this.container) {
      this.container.clear();
    }
  }

  /**
   * Destroy toast manager
   */
  destroy(): void {
    if (this.container) {
      this.container.destroy();
      this.container = undefined;
    }
  }

  private ensureInitialized(): void {
    if (!this.container) {
      this.init();
    }
  }
}

/**
 * Factory functions
 */
export const createToast = (props: ToastProps): Toast => {
  return ComponentFactory.create(Toast, 'toast', props);
};

export const createToastContainer = (options?: ConstructorParameters<typeof ToastContainer>[0]): ToastContainer => {
  return new ToastContainer(options);
};

/**
 * Global toast functions
 */
export const toast = {
  show: (props: ToastProps) => ToastManager.getInstance().show(props),
  success: (message: string, options?: Omit<ToastProps, 'message' | 'type'>) => 
    ToastManager.getInstance().success(message, options),
  error: (message: string, options?: Omit<ToastProps, 'message' | 'type'>) => 
    ToastManager.getInstance().error(message, options),
  warning: (message: string, options?: Omit<ToastProps, 'message' | 'type'>) => 
    ToastManager.getInstance().warning(message, options),
  info: (message: string, options?: Omit<ToastProps, 'message' | 'type'>) => 
    ToastManager.getInstance().info(message, options),
  clear: () => ToastManager.getInstance().clear(),
  init: (options?: ConstructorParameters<typeof ToastContainer>[0]) => 
    ToastManager.getInstance().init(options),
  destroy: () => ToastManager.getInstance().destroy(),
};
