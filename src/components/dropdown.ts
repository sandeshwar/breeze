/**
 * Dropdown component
 */

import { BaseComponent, ComponentFactory } from './base.js';
import { createElement, addClasses, removeClasses } from '../utils/dom.js';

export interface DropdownProps {
  items: Array<{
    value: string;
    label: string;
    disabled?: boolean;
    icon?: string;
    divider?: boolean;
  }>;
  placeholder?: string;
  value?: string;
  disabled?: boolean;
  searchable?: boolean;
  clearable?: boolean;
  maxHeight?: number;
  position?: 'bottom' | 'top' | 'auto';
  onChange?: (value: string, item: any) => void;
  onOpen?: () => void;
  onClose?: () => void;
  className?: string;
  style?: Partial<CSSStyleDeclaration>;
}

/**
 * Dropdown component
 */
export class Dropdown extends BaseComponent<DropdownProps> {
  private triggerElement?: HTMLElement;
  private menuElement?: HTMLElement;
  private searchInput?: HTMLInputElement;
  private isOpen = false;
  private selectedItem?: any;
  private filteredItems = [...this.props.items];

  constructor(props: DropdownProps) {
    super('div', props);
  }

  protected render(): void {
    addClasses(this.element, 'breeze-dropdown');
    
    this.createTrigger();
    this.createMenu();
    this.updateSelectedValue();
    this.setupEvents();
    super.render();
  }

  private createTrigger(): void {
    this.triggerElement = createElement('button', {
      type: 'button',
      className: 'breeze-dropdown__trigger',
      disabled: this.props.disabled || false,
    });
    
    const triggerContent = createElement('div', {
      className: 'breeze-dropdown__trigger-content',
    });
    
    const selectedText = createElement('span', {
      className: 'breeze-dropdown__selected-text',
      textContent: this.props.placeholder || 'Select an option',
    });
    
    const arrow = createElement('span', {
      className: 'breeze-dropdown__arrow',
      innerHTML: `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="6,9 12,15 18,9"></polyline>
        </svg>
      `,
    });
    
    triggerContent.appendChild(selectedText);
    triggerContent.appendChild(arrow);
    this.triggerElement.appendChild(triggerContent);
    this.element.appendChild(this.triggerElement);
  }

  private createMenu(): void {
    this.menuElement = createElement('div', {
      className: 'breeze-dropdown__menu',
    });
    
    if (this.props.maxHeight) {
      this.menuElement.style.maxHeight = `${this.props.maxHeight}px`;
    }
    
    // Create search input if searchable
    if (this.props.searchable) {
      this.createSearchInput();
    }
    
    // Create menu items
    this.createMenuItems();
    
    this.element.appendChild(this.menuElement);
  }

  private createSearchInput(): void {
    const searchContainer = createElement('div', {
      className: 'breeze-dropdown__search',
    });
    
    this.searchInput = createElement('input', {
      type: 'text',
      className: 'breeze-dropdown__search-input',
      placeholder: 'Search...',
    }) as HTMLInputElement;
    
    searchContainer.appendChild(this.searchInput);
    this.menuElement!.appendChild(searchContainer);
  }

  private createMenuItems(): void {
    const itemsContainer = createElement('div', {
      className: 'breeze-dropdown__items',
    });
    
    this.filteredItems.forEach((item, _index) => {
      if (item.divider) {
        const divider = createElement('div', {
          className: 'breeze-dropdown__divider',
        });
        itemsContainer.appendChild(divider);
      } else {
        const menuItem = createElement('button', {
          type: 'button',
          className: 'breeze-dropdown__item',
          disabled: item.disabled || false,
        });
        
        if (item.icon) {
          const icon = createElement('span', {
            className: 'breeze-dropdown__item-icon',
            innerHTML: item.icon,
          });
          menuItem.appendChild(icon);
        }
        
        const label = createElement('span', {
          className: 'breeze-dropdown__item-label',
          textContent: item.label,
        });
        menuItem.appendChild(label);
        
        // Add selected indicator
        if (this.props.value === item.value) {
          addClasses(menuItem, 'breeze-dropdown__item--selected');
          const checkIcon = createElement('span', {
            className: 'breeze-dropdown__item-check',
            innerHTML: `
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="20,6 9,17 4,12"></polyline>
              </svg>
            `,
          });
          menuItem.appendChild(checkIcon);
        }
        
        menuItem.addEventListener('click', () => this.selectItem(item));
        itemsContainer.appendChild(menuItem);
      }
    });
    
    this.menuElement!.appendChild(itemsContainer);
  }

  private setupEvents(): void {
    // Trigger click
    this.triggerElement!.addEventListener('click', () => this.toggle());
    
    // Search input
    if (this.searchInput) {
      this.searchInput.addEventListener('input', (e) => {
        const query = (e.target as HTMLInputElement).value.toLowerCase();
        this.filterItems(query);
      });
    }
    
    // Close on outside click
    document.addEventListener('click', (e) => {
      if (!this.element.contains(e.target as Node)) {
        this.close();
      }
    });
    
    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
      if (this.isOpen) {
        this.handleKeyNavigation(e);
      }
    });
  }

  private filterItems(query: string): void {
    if (!query) {
      this.filteredItems = [...this.props.items];
    } else {
      this.filteredItems = this.props.items.filter(item => 
        !item.divider && item.label.toLowerCase().includes(query)
      );
    }
    
    this.refreshMenuItems();
  }

  private refreshMenuItems(): void {
    const itemsContainer = this.menuElement!.querySelector('.breeze-dropdown__items');
    if (itemsContainer) {
      itemsContainer.remove();
    }
    
    this.createMenuItems();
  }

  private selectItem(item: any): void {
    if (item.disabled || item.divider) return;
    
    this.selectedItem = item;
    this.updateSelectedValue();
    this.props.onChange?.(item.value, item);
    this.close();
  }

  private updateSelectedValue(): void {
    const selectedText = this.triggerElement!.querySelector('.breeze-dropdown__selected-text') as HTMLElement;
    
    if (this.selectedItem) {
      selectedText.textContent = this.selectedItem.label;
    } else if (this.props.value) {
      const item = this.props.items.find(i => i.value === this.props.value);
      if (item) {
        selectedText.textContent = item.label;
        this.selectedItem = item;
      }
    } else {
      selectedText.textContent = this.props.placeholder || 'Select an option';
    }
  }

  private handleKeyNavigation(e: KeyboardEvent): void {
    const items = Array.from(this.menuElement!.querySelectorAll('.breeze-dropdown__item:not(:disabled)')) as HTMLElement[];
    const currentIndex = items.findIndex(item => item.classList.contains('breeze-dropdown__item--selected'));
    
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        const nextIndex = currentIndex < items.length - 1 ? currentIndex + 1 : 0;
        this.highlightItem(items[nextIndex]);
        break;
        
      case 'ArrowUp':
        e.preventDefault();
        const prevIndex = currentIndex > 0 ? currentIndex - 1 : items.length - 1;
        this.highlightItem(items[prevIndex]);
        break;
        
      case 'Enter':
        e.preventDefault();
        if (currentIndex >= 0) {
          items[currentIndex].click();
        }
        break;
        
      case 'Escape':
        e.preventDefault();
        this.close();
        break;
    }
  }

  private highlightItem(item: HTMLElement): void {
    // Remove previous highlight
    this.menuElement!.querySelectorAll('.breeze-dropdown__item--highlighted').forEach(el => {
      el.classList.remove('breeze-dropdown__item--highlighted');
    });
    
    // Add highlight to current item
    item.classList.add('breeze-dropdown__item--highlighted');
    item.scrollIntoView({ block: 'nearest' });
  }

  /**
   * Open dropdown
   */
  open(): void {
    if (this.isOpen || this.props.disabled) return;
    
    this.isOpen = true;
    addClasses(this.element, 'breeze-dropdown--open');
    
    // Position menu
    this.positionMenu();
    
    // Focus search input if exists
    if (this.searchInput) {
      this.searchInput.focus();
    }
    
    this.props.onOpen?.();
  }

  /**
   * Close dropdown
   */
  close(): void {
    if (!this.isOpen) return;
    
    this.isOpen = false;
    removeClasses(this.element, 'breeze-dropdown--open');
    
    // Clear search
    if (this.searchInput) {
      this.searchInput.value = '';
      this.filterItems('');
    }
    
    this.props.onClose?.();
  }

  /**
   * Toggle dropdown open state
   */
  toggle(): void {
    if (this.isOpen) {
      this.close();
    } else {
      this.open();
    }
  }

  private positionMenu(): void {
    const rect = this.triggerElement!.getBoundingClientRect();
    const menuHeight = this.menuElement!.offsetHeight;
    const viewportHeight = window.innerHeight;
    
    let position = this.props.position || 'bottom';
    
    if (position === 'auto') {
      const spaceBelow = viewportHeight - rect.bottom;
      const spaceAbove = rect.top;
      
      position = spaceBelow >= menuHeight || spaceBelow > spaceAbove ? 'bottom' : 'top';
    }
    
    if (position === 'top') {
      addClasses(this.element, 'breeze-dropdown--top');
      this.menuElement!.style.bottom = '100%';
      this.menuElement!.style.top = 'auto';
    } else {
      removeClasses(this.element, 'breeze-dropdown--top');
      this.menuElement!.style.top = '100%';
      this.menuElement!.style.bottom = 'auto';
    }
  }

  /**
   * Get selected value
   */
  getValue(): string | undefined {
    return this.selectedItem?.value;
  }

  /**
   * Set selected value
   */
  setValue(value: string): void {
    const item = this.props.items.find(i => i.value === value);
    if (item) {
      this.selectedItem = item;
      this.updateSelectedValue();
      this.refreshMenuItems();
    }
  }

  /**
   * Clear selection
   */
  clear(): void {
    this.selectedItem = undefined;
    this.updateSelectedValue();
    this.refreshMenuItems();
  }

  /**
   * Check if dropdown is open
   */
  isDropdownOpen(): boolean {
    return this.isOpen;
  }
}

/**
 * Factory function
 */
export const createDropdown = (props: DropdownProps): Dropdown => {
  return ComponentFactory.create(Dropdown, 'dropdown', props);
};
