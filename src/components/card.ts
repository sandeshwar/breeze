/**
 * Card component
 */

import { BaseComponent, ComponentFactory } from './base.js';
import { createElement, addClasses, removeClasses } from '../utils/dom.js';

export interface CardProps {
  title?: string;
  subtitle?: string;
  image?: string;
  imageAlt?: string;
  footer?: string | HTMLElement;
  variant?: 'default' | 'outlined' | 'elevated' | 'filled';
  size?: 'sm' | 'md' | 'lg';
  hoverable?: boolean;
  clickable?: boolean;
  loading?: boolean;
  onClick?: (event: MouseEvent) => void;
  className?: string;
  style?: Partial<CSSStyleDeclaration>;
}

/**
 * Card component
 */
export class Card extends BaseComponent<CardProps> {
  private headerElement?: HTMLElement;
  private bodyElement?: HTMLElement;
  private footerElement?: HTMLElement;
  private imageElement?: HTMLElement;
  private loadingElement?: HTMLElement;

  constructor(props: CardProps = {}, ...children: (string | Node)[]) {
    super('div', props, ...children);
  }

  protected render(): void {
    addClasses(this.element, 'breeze-card');
    
    this.updateVariant();
    this.updateSize();
    this.updateInteractions();
    this.createImage();
    this.createHeader();
    this.createBody();
    this.createFooter();
    this.createLoadingOverlay();
    this.setupEvents();
    super.render();
  }

  private updateVariant(): void {
    const variant = this.props.variant || 'default';
    addClasses(this.element, `breeze-card--${variant}`);
  }

  private updateSize(): void {
    const size = this.props.size || 'md';
    addClasses(this.element, `breeze-card--${size}`);
  }

  private updateInteractions(): void {
    if (this.props.hoverable) {
      addClasses(this.element, 'breeze-card--hoverable');
    }
    
    if (this.props.clickable) {
      addClasses(this.element, 'breeze-card--clickable');
    }
    
    if (this.props.loading) {
      addClasses(this.element, 'breeze-card--loading');
    }
  }

  private createImage(): void {
    if (this.props.image) {
      this.imageElement = createElement('div', {
        className: 'breeze-card__image',
      });
      
      const img = createElement('img', {
        src: this.props.image,
        alt: this.props.imageAlt || '',
        className: 'breeze-card__img',
      });
      
      this.imageElement.appendChild(img);
      this.element.appendChild(this.imageElement);
    }
  }

  private createHeader(): void {
    if (this.props.title || this.props.subtitle) {
      this.headerElement = createElement('div', {
        className: 'breeze-card__header',
      });
      
      if (this.props.title) {
        const title = createElement('h3', {
          className: 'breeze-card__title',
          textContent: this.props.title,
        });
        this.headerElement.appendChild(title);
      }
      
      if (this.props.subtitle) {
        const subtitle = createElement('p', {
          className: 'breeze-card__subtitle',
          textContent: this.props.subtitle,
        });
        this.headerElement.appendChild(subtitle);
      }
      
      this.element.appendChild(this.headerElement);
    }
  }

  private createBody(): void {
    this.bodyElement = createElement('div', {
      className: 'breeze-card__body',
    });
    
    this.children.forEach(child => {
      if (typeof child === 'string') {
        this.bodyElement!.appendChild(document.createTextNode(child));
      } else if (child instanceof Node) {
        this.bodyElement!.appendChild(child);
      }
    });
    
    this.element.appendChild(this.bodyElement);
  }

  private createFooter(): void {
    if (this.props.footer) {
      this.footerElement = createElement('div', {
        className: 'breeze-card__footer',
      });
      
      if (typeof this.props.footer === 'string') {
        this.footerElement.textContent = this.props.footer;
      } else if (this.props.footer instanceof HTMLElement) {
        this.footerElement.appendChild(this.props.footer);
      }
      
      this.element.appendChild(this.footerElement);
    }
  }

  private createLoadingOverlay(): void {
    if (this.props.loading) {
      this.loadingElement = createElement('div', {
        className: 'breeze-card__loading-overlay',
        innerHTML: `
          <div class="breeze-card__loading-spinner">
            <svg class="breeze-spinner" viewBox="0 0 24 24">
              <circle class="breeze-spinner__circle" cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2"/>
            </svg>
          </div>
        `,
      });
      this.element.appendChild(this.loadingElement);
    }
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
    
    if (loading) {
      addClasses(this.element, 'breeze-card--loading');
      this.createLoadingOverlay();
    } else {
      removeClasses(this.element, 'breeze-card--loading');
      if (this.loadingElement) {
        this.loadingElement.remove();
        this.loadingElement = undefined;
      }
    }
  }

  /**
   * Update card title
   */
  setTitle(title: string): void {
    this.props.title = title;
    
    if (title) {
      if (!this.headerElement) {
        this.headerElement = createElement('div', {
          className: 'breeze-card__header',
        });
        this.element.insertBefore(this.headerElement, this.bodyElement!);
      }
      
      let titleElement = this.headerElement.querySelector('.breeze-card__title');
      if (!titleElement) {
        titleElement = createElement('h3', {
          className: 'breeze-card__title',
        });
        this.headerElement.insertBefore(titleElement, this.headerElement.firstChild);
      }
      titleElement.textContent = title;
    } else if (this.headerElement) {
      const titleElement = this.headerElement.querySelector('.breeze-card__title');
      if (titleElement) {
        titleElement.remove();
      }
      
      // Remove header if empty
      if (this.headerElement.children.length === 0) {
        this.headerElement.remove();
        this.headerElement = undefined;
      }
    }
  }

  /**
   * Update card subtitle
   */
  setSubtitle(subtitle: string): void {
    this.props.subtitle = subtitle;
    
    if (subtitle) {
      if (!this.headerElement) {
        this.headerElement = createElement('div', {
          className: 'breeze-card__header',
        });
        this.element.insertBefore(this.headerElement, this.bodyElement!);
      }
      
      let subtitleElement = this.headerElement.querySelector('.breeze-card__subtitle');
      if (!subtitleElement) {
        subtitleElement = createElement('p', {
          className: 'breeze-card__subtitle',
        });
        this.headerElement.appendChild(subtitleElement);
      }
      subtitleElement.textContent = subtitle;
    } else if (this.headerElement) {
      const subtitleElement = this.headerElement.querySelector('.breeze-card__subtitle');
      if (subtitleElement) {
        subtitleElement.remove();
      }
      
      // Remove header if empty
      if (this.headerElement.children.length === 0) {
        this.headerElement.remove();
        this.headerElement = undefined;
      }
    }
  }

  /**
   * Update card image
   */
  setImage(src: string, alt?: string): void {
    this.props.image = src;
    this.props.imageAlt = alt;
    
    if (src) {
      if (!this.imageElement) {
        this.imageElement = createElement('div', {
          className: 'breeze-card__image',
        });
        this.element.insertBefore(this.imageElement, this.headerElement || this.bodyElement!);
      }
      
      const img = this.imageElement.querySelector('.breeze-card__img') as HTMLImageElement;
      if (img) {
        img.src = src;
        img.alt = alt || '';
      } else {
        const newImg = createElement('img', {
          src,
          alt: alt || '',
          className: 'breeze-card__img',
        });
        this.imageElement.appendChild(newImg);
      }
    } else if (this.imageElement) {
      this.imageElement.remove();
      this.imageElement = undefined;
    }
  }

  /**
   * Update card footer
   */
  setFooter(footer: string | HTMLElement): void {
    this.props.footer = footer;
    
    if (footer) {
      if (!this.footerElement) {
        this.footerElement = createElement('div', {
          className: 'breeze-card__footer',
        });
        this.element.appendChild(this.footerElement);
      }
      
      this.footerElement.innerHTML = '';
      if (typeof footer === 'string') {
        this.footerElement.textContent = footer;
      } else if (footer instanceof HTMLElement) {
        this.footerElement.appendChild(footer);
      }
    } else if (this.footerElement) {
      this.footerElement.remove();
      this.footerElement = undefined;
    }
  }

  /**
   * Update card body content
   */
  setBodyContent(...children: (string | Node)[]): void {
    this.children = children;
    if (this.bodyElement) {
      this.bodyElement.innerHTML = '';
      children.forEach(child => {
        if (typeof child === 'string') {
          this.bodyElement!.appendChild(document.createTextNode(child));
        } else if (child instanceof Node) {
          this.bodyElement!.appendChild(child);
        }
      });
    }
  }
}

/**
 * Card grid component
 */
export class CardGrid extends BaseComponent<{
  columns?: number;
  gap?: 'sm' | 'md' | 'lg';
  responsive?: boolean;
  className?: string;
  style?: Partial<CSSStyleDeclaration>;
}> {
  private cards: Card[] = [];

  constructor(props: any = {}, ...children: Card[]) {
    super('div', props, ...children.map(card => card.element));
    this.cards = children;
  }

  protected render(): void {
    addClasses(this.element, 'breeze-card-grid');
    
    const columns = this.props.columns || 3;
    addClasses(this.element, `breeze-card-grid--${columns}-columns`);
    
    const gap = this.props.gap || 'md';
    addClasses(this.element, `breeze-card-grid--gap-${gap}`);
    
    if (this.props.responsive) {
      addClasses(this.element, 'breeze-card-grid--responsive');
    }
    
    // Add cards
    this.cards.forEach(card => {
      this.element.appendChild(card.getElement());
    });
    
    super.render();
  }

  /**
   * Add card to grid
   */
  addCard(card: Card): void {
    this.cards.push(card);
    this.element.appendChild(card.getElement());
  }

  /**
   * Remove card from grid
   */
  removeCard(card: Card): void {
    const index = this.cards.indexOf(card);
    if (index > -1) {
      this.cards.splice(index, 1);
      card.getElement().remove();
    }
  }

  /**
   * Get all cards
   */
  getCards(): Card[] {
    return [...this.cards];
  }
}

/**
 * Factory functions
 */
export const createCard = (props: CardProps = {}, ...children: (string | Node)[]) => {
  return ComponentFactory.create(Card, 'card', props, ...children);
};

export const createCardGrid = (props: any = {}, ...cards: Card[]): CardGrid => {
  return ComponentFactory.create(CardGrid, 'card', props, ...cards.map(card => card.element));
};
