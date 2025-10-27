/**
 * Modal component with overlay and various animations
 */

import { BaseComponent, ComponentFactory } from './base.js';
import { createElement, addClasses, removeClasses } from '../utils/dom.js';

export interface ModalProps {
  open?: boolean;
  closable?: boolean;
  closeOnEscape?: boolean;
  closeOnOverlayClick?: boolean;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  centered?: boolean;
  showHeader?: boolean;
  showFooter?: boolean;
  title?: string;
  footer?: string | HTMLElement;
  backdrop?: boolean;
  backdropBlur?: boolean;
  animation?: 'fade' | 'slide' | 'zoom' | 'flip';
  duration?: number;
  onClose?: () => void;
  onOpen?: () => void;
  onBeforeClose?: () => boolean | Promise<boolean>;
  onAfterOpen?: () => void;
  onAfterClose?: () => void;
  className?: string;
  style?: Partial<CSSStyleDeclaration>;
}

/**
 * Modal component
 */
export class Modal extends BaseComponent<ModalProps> {
  private overlayElement?: HTMLElement;
  private modalElement?: HTMLElement;
  private headerElement?: HTMLElement;
  private contentElement?: HTMLElement;
  private footerElement?: HTMLElement;
  private closeButton?: HTMLElement;
  private isOpen = false;
  private isAnimating = false;
  private previousFocus?: HTMLElement;

  constructor(props: ModalProps = {}, ...children: (string | Node)[]) {
    super('div', props, ...children);
  }

  protected render(): void {
    this.createOverlay();
    this.createModal();
    this.createHeader();
    this.createContent();
    this.createFooter();
    this.updateStyles();
    this.setupEvents();
    this.updateOpenState();
    super.render();
  }

  private createOverlay(): void {
    this.overlayElement = createElement('div', {
      className: 'breeze-modal__overlay',
    });
    this.element.appendChild(this.overlayElement);
  }

  private createModal(): void {
    this.modalElement = createElement('div', {
      className: 'breeze-modal',
    });
    this.element.appendChild(this.modalElement);
  }

  private createHeader(): void {
    if (this.props.showHeader !== false && (this.props.title || this.props.closable !== false)) {
      this.headerElement = createElement('div', {
        className: 'breeze-modal__header',
      });
      
      if (this.props.title) {
        const titleElement = createElement('h2', {
          className: 'breeze-modal__title',
          textContent: this.props.title,
        });
        this.headerElement.appendChild(titleElement);
      }
      
      if (this.props.closable !== false) {
        this.closeButton = createElement('button', {
          type: 'button',
          className: 'breeze-modal__close',
          innerHTML: `
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          `,
        });
        this.headerElement.appendChild(this.closeButton);
      }
      
      this.modalElement!.appendChild(this.headerElement);
    }
  }

  private createContent(): void {
    this.contentElement = createElement('div', {
      className: 'breeze-modal__content',
    });
    
    this.children.forEach(child => {
      if (typeof child === 'string') {
        this.contentElement!.appendChild(document.createTextNode(child));
      } else if (child instanceof Node) {
        this.contentElement!.appendChild(child);
      }
    });
    
    this.modalElement!.appendChild(this.contentElement);
  }

  private createFooter(): void {
    if (this.props.showFooter === true || this.props.footer) {
      this.footerElement = createElement('div', {
        className: 'breeze-modal__footer',
      });
      
      if (typeof this.props.footer === 'string') {
        this.footerElement.textContent = this.props.footer;
      } else if (this.props.footer instanceof HTMLElement) {
        this.footerElement.appendChild(this.props.footer);
      }
      
      this.modalElement!.appendChild(this.footerElement);
    }
  }

  private updateStyles(): void {
    const size = this.props.size || 'md';
    addClasses(this.modalElement!, `breeze-modal--${size}`);
    
    if (this.props.centered) {
      addClasses(this.modalElement!, 'breeze-modal--centered');
    }
    
    if (this.props.backdrop === false) {
      addClasses(this.overlayElement!, 'breeze-modal__overlay--hidden');
    }
    
    if (this.props.backdropBlur) {
      addClasses(this.overlayElement!, 'breeze-modal__overlay--blur');
    }
    
    const animation = this.props.animation || 'fade';
    addClasses(this.modalElement!, `breeze-modal--${animation}`);
    
    if (this.props.duration) {
      this.modalElement!.style.transitionDuration = `${this.props.duration}ms`;
      this.overlayElement!.style.transitionDuration = `${this.props.duration}ms`;
    }
  }

  private setupEvents(): void {
    // Close button
    if (this.closeButton) {
      this.closeButton.addEventListener('click', () => this.close());
    }
    
    // Overlay click
    if (this.props.closeOnOverlayClick !== false) {
      this.overlayElement!.addEventListener('click', (event) => {
        if (event.target === this.overlayElement) {
          this.close();
        }
      });
    }
    
    // Escape key
    if (this.props.closeOnEscape !== false) {
      document.addEventListener('keydown', this.handleEscapeKey);
    }
    
    // Trap focus within modal
    document.addEventListener('keydown', this.handleFocusTrap);
  }

  private handleEscapeKey = (event: KeyboardEvent): void => {
    if (event.key === 'Escape' && this.isOpen) {
      this.close();
    }
  };

  private handleFocusTrap = (event: KeyboardEvent): void => {
    if (event.key === 'Tab' && this.isOpen) {
      const focusableElements = this.getFocusableElements();
      
      if (focusableElements.length === 0) return;
      
      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];
      
      if (event.shiftKey) {
        if (document.activeElement === firstElement) {
          event.preventDefault();
          lastElement.focus();
        }
      } else {
        if (document.activeElement === lastElement) {
          event.preventDefault();
          firstElement.focus();
        }
      }
    }
  };

  private getFocusableElements(): HTMLElement[] {
    if (!this.modalElement) return [];
    
    const selector = [
      'button:not([disabled])',
      'input:not([disabled])',
      'select:not([disabled])',
      'textarea:not([disabled])',
      'a[href]',
      '[tabindex]:not([tabindex="-1"])',
    ].join(', ');
    
    return Array.from(this.modalElement.querySelectorAll(selector)) as HTMLElement[];
  }

  private updateOpenState(): void {
    if (this.props.open) {
      this.open();
    } else {
      this.close();
    }
  }

  /**
   * Open modal
   */
  async open(): Promise<void> {
    if (this.isOpen || this.isAnimating) return;
    
    this.isAnimating = true;
    
    // Store previous focus
    this.previousFocus = document.activeElement as HTMLElement;
    
    // Add to DOM if not already
    if (!document.body.contains(this.element)) {
      document.body.appendChild(this.element);
    }
    
    // Show modal
    addClasses(this.element, 'breeze-modal--open');
    addClasses(this.overlayElement!, 'breeze-modal__overlay--visible');
    addClasses(this.modalElement!, 'breeze-modal--visible');
    
    // Prevent body scroll
    document.body.style.overflow = 'hidden';
    
    // Focus first focusable element
    const focusableElements = this.getFocusableElements();
    if (focusableElements.length > 0) {
      focusableElements[0].focus();
    }
    
    this.isOpen = true;
    this.props.onOpen?.();
    
    // Wait for animation
    await new Promise(resolve => setTimeout(resolve, this.props.duration || 300));
    
    this.isAnimating = false;
    this.props.onAfterOpen?.();
  }

  /**
   * Close modal
   */
  async close(): Promise<void> {
    if (!this.isOpen || this.isAnimating) return;
    
    this.isAnimating = true;
    
    // Check before close
    if (this.props.onBeforeClose) {
      const canClose = await this.props.onBeforeClose();
      if (!canClose) {
        this.isAnimating = false;
        return;
      }
    }
    
    // Hide modal
    removeClasses(this.modalElement!, 'breeze-modal--visible');
    removeClasses(this.overlayElement!, 'breeze-modal__overlay--visible');
    
    // Wait for animation
    await new Promise(resolve => setTimeout(resolve, this.props.duration || 300));
    
    // Remove from DOM
    removeClasses(this.element, 'breeze-modal--open');
    
    // Restore body scroll
    document.body.style.overflow = '';
    
    // Restore focus
    if (this.previousFocus) {
      this.previousFocus.focus();
    }
    
    this.isOpen = false;
    this.props.onClose?.();
    
    this.isAnimating = false;
    this.props.onAfterClose?.();
  }

  /**
   * Toggle modal open state
   */
  toggle(): void {
    if (this.isOpen) {
      this.close();
    } else {
      this.open();
    }
  }

  /**
   * Check if modal is open
   */
  isModalOpen(): boolean {
    return this.isOpen;
  }

  /**
   * Update modal content
   */
  updateContent(...children: (string | Node)[]): void {
    this.children = children;
    if (this.contentElement) {
      this.contentElement.innerHTML = '';
      children.forEach(child => {
        if (typeof child === 'string') {
          this.contentElement!.appendChild(document.createTextNode(child));
        } else if (child instanceof Node) {
          this.contentElement!.appendChild(child);
        }
      });
    }
  }

  /**
   * Update modal title
   */
  updateTitle(title: string): void {
    this.props.title = title;
    if (this.headerElement) {
      const titleElement = this.headerElement.querySelector('.breeze-modal__title');
      if (titleElement) {
        titleElement.textContent = title;
      } else if (title) {
        const newTitleElement = createElement('h2', {
          className: 'breeze-modal__title',
          textContent: title,
        });
        this.headerElement.insertBefore(newTitleElement, this.headerElement.firstChild);
      }
    }
  }

  /**
   * Destroy modal and clean up
   */
  destroy(): void {
    document.removeEventListener('keydown', this.handleEscapeKey);
    document.removeEventListener('keydown', this.handleFocusTrap);
    
    if (this.isOpen) {
      this.close();
    }
    
    super.destroy();
  }
}

/**
 * Modal manager for handling multiple modals
 */
export class ModalManager {
  private static instance: ModalManager;
  private activeModals: Modal[] = [];

  static getInstance(): ModalManager {
    if (!ModalManager.instance) {
      ModalManager.instance = new ModalManager();
    }
    return ModalManager.instance;
  }

  /**
   * Register modal
   */
  register(modal: Modal): void {
    this.activeModals.push(modal);
  }

  /**
   * Unregister modal
   */
  unregister(modal: Modal): void {
    const index = this.activeModals.indexOf(modal);
    if (index > -1) {
      this.activeModals.splice(index, 1);
    }
  }

  /**
   * Close all modals
   */
  closeAll(): void {
    this.activeModals.forEach(modal => modal.close());
  }

  /**
   * Get topmost modal
   */
  getTopModal(): Modal | undefined {
    return this.activeModals[this.activeModals.length - 1];
  }

  /**
   * Check if any modal is open
   */
  hasOpenModal(): boolean {
    return this.activeModals.some(modal => modal.isModalOpen());
  }
}

/**
 * Confirmation modal
 */
export class ConfirmModal extends Modal {
  private onConfirm?: () => void;
  private onCancel?: () => void;

  constructor(options: {
    title?: string;
    message?: string;
    confirmText?: string;
    cancelText?: string;
    confirmVariant?: 'primary' | 'danger';
    onConfirm?: () => void;
    onCancel?: () => void;
  } = {}) {
    const footer = createElement('div', {
      className: 'breeze-modal__actions',
    });
    
    const cancelButton = createElement('button', {
      type: 'button',
      className: 'breeze-button breeze-button--secondary',
      textContent: options.cancelText || 'Cancel',
    });
    
    const confirmButton = createElement('button', {
      type: 'button',
      className: `breeze-button breeze-button--${options.confirmVariant || 'primary'}`,
      textContent: options.confirmText || 'Confirm',
    });
    
    footer.appendChild(cancelButton);
    footer.appendChild(confirmButton);
    
    super({
      title: options.title || 'Confirm',
      closable: false,
      closeOnEscape: true,
      closeOnOverlayClick: false,
      showFooter: true,
      footer,
    }, options.message || '');
    
    this.onConfirm = options.onConfirm;
    this.onCancel = options.onCancel;
    
    cancelButton.addEventListener('click', () => this.handleCancel());
    confirmButton.addEventListener('click', () => this.handleConfirm());
  }

  private handleConfirm(): void {
    this.onConfirm?.();
    this.close();
  }

  private handleCancel(): void {
    this.onCancel?.();
    this.close();
  }
}

/**
 * Alert modal
 */
export class AlertModal extends Modal {
  constructor(options: {
    title?: string;
    message?: string;
    buttonText?: string;
    buttonVariant?: 'primary' | 'secondary' | 'danger';
    onButtonClick?: () => void;
  } = {}) {
    const footer = createElement('div', {
      className: 'breeze-modal__actions',
    });
    
    const button = createElement('button', {
      type: 'button',
      className: `breeze-button breeze-button--${options.buttonVariant || 'primary'}`,
      textContent: options.buttonText || 'OK',
    });
    
    footer.appendChild(button);
    
    super({
      title: options.title || 'Alert',
      closable: false,
      closeOnEscape: true,
      closeOnOverlayClick: false,
      showFooter: true,
      footer,
    }, options.message || '');
    
    button.addEventListener('click', () => {
      options.onButtonClick?.();
      this.close();
    });
  }
}

/**
 * Factory functions
 */
export const createModal = (props: ModalProps = {}, ...children: (string | Node)[]) => {
  return ComponentFactory.create(Modal, 'modal', props, ...children);
};

export const createConfirmModal = (options: any = {}) => {
  return new ConfirmModal(options);
};

export const createAlertModal = (options: any = {}) => {
  return new AlertModal(options);
};

/**
 * Utility functions
 */
export const confirm = (options: Parameters<typeof createConfirmModal>[0]): Promise<boolean> => {
  return new Promise((resolve) => {
    const modal = createConfirmModal({
      ...options,
      onConfirm: () => {
        options.onConfirm?.();
        resolve(true);
      },
      onCancel: () => {
        options.onCancel?.();
        resolve(false);
      },
    });
    modal.open();
  });
};

export const alert = (options: Parameters<typeof createAlertModal>[0]): Promise<void> => {
  return new Promise((resolve) => {
    const modal = createAlertModal({
      ...options,
      onButtonClick: () => {
        options.onButtonClick?.();
        resolve();
      },
    });
    modal.open();
  });
};
