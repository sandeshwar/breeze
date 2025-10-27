/**
 * List component
 */

import { BaseComponent, ComponentFactory } from './base.js';
import { createElement, addClasses, removeClasses } from '../utils/dom.js';

export interface ListItem {
  id: string;
  content: string | HTMLElement;
  disabled?: boolean;
  selected?: boolean;
  icon?: string;
  avatar?: string;
  actions?: Array<{
    label: string;
    onClick: (item: ListItem) => void;
    icon?: string;
  }>;
}

export interface ListProps {
  items: ListItem[];
  variant?: 'default' | 'bordered' | 'striped';
  size?: 'sm' | 'md' | 'lg';
  selectable?: boolean;
  multiSelect?: boolean;
  hoverable?: boolean;
  sortable?: boolean;
  emptyText?: string;
  onItemClick?: (item: ListItem, event: MouseEvent) => void;
  onSelectionChange?: (selectedItems: ListItem[]) => void;
  onReorder?: (items: ListItem[]) => void;
  className?: string;
  style?: Partial<CSSStyleDeclaration>;
}

/**
 * List component
 */
export class List extends BaseComponent<ListProps> {
  private listElement?: HTMLElement;
  private selectedItems = new Set<string>();
  private draggedItem?: HTMLElement;

  constructor(props: ListProps) {
    super('div', props);
  }

  protected render(): void {
    addClasses(this.element, 'breeze-list');
    
    this.updateVariant();
    this.updateSize();
    this.updateInteractions();
    this.createList();
    this.setupEvents();
    super.render();
  }

  private updateVariant(): void {
    const variant = this.props.variant || 'default';
    addClasses(this.element, `breeze-list--${variant}`);
  }

  private updateSize(): void {
    const size = this.props.size || 'md';
    addClasses(this.element, `breeze-list--${size}`);
  }

  private updateInteractions(): void {
    if (this.props.hoverable) {
      addClasses(this.element, 'breeze-list--hoverable');
    }
    
    if (this.props.selectable) {
      addClasses(this.element, 'breeze-list--selectable');
    }
    
    if (this.props.sortable) {
      addClasses(this.element, 'breeze-list--sortable');
    }
  }

  private createList(): void {
    this.listElement = createElement('div', {
      className: 'breeze-list__container',
    });
    
    if (this.props.items.length === 0) {
      this.createEmptyState();
    } else {
      this.props.items.forEach((item, index) => {
        this.createListItem(item, index);
      });
    }
    
    this.element.appendChild(this.listElement);
  }

  private createEmptyState(): void {
    const emptyState = createElement('div', {
      className: 'breeze-list__empty',
      textContent: this.props.emptyText || 'No items to display',
    });
    
    this.listElement!.appendChild(emptyState);
  }

  private createListItem(item: ListItem, index: number): void {
    const listItem = createElement('div', {
      className: 'breeze-list__item',
      draggable: this.props.sortable || false,
    });
    
    if (item.disabled) {
      addClasses(listItem, 'breeze-list__item--disabled');
    }
    
    if (item.selected || this.selectedItems.has(item.id)) {
      addClasses(listItem, 'breeze-list__item--selected');
      this.selectedItems.add(item.id);
    }
    
    // Create drag handle if sortable
    if (this.props.sortable) {
      const dragHandle = createElement('div', {
        className: 'breeze-list__drag-handle',
        innerHTML: `
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="9" cy="12" r="1"></circle>
            <circle cx="9" cy="5" r="1"></circle>
            <circle cx="9" cy="19" r="1"></circle>
            <circle cx="15" cy="12" r="1"></circle>
            <circle cx="15" cy="5" r="1"></circle>
            <circle cx="15" cy="19" r="1"></circle>
          </svg>
        `,
      });
      listItem.appendChild(dragHandle);
    }
    
    // Create selection checkbox if selectable
    if (this.props.selectable) {
      const checkbox = createElement('input', {
        type: this.props.multiSelect ? 'checkbox' : 'radio',
        className: 'breeze-list__checkbox',
        checked: item.selected || this.selectedItems.has(item.id),
      }) as HTMLInputElement;
      
      checkbox.addEventListener('change', (e) => {
        e.stopPropagation();
        this.handleSelection(item, (e.target as HTMLInputElement).checked);
      });
      
      listItem.appendChild(checkbox);
    }
    
    // Create item content
    const content = createElement('div', {
      className: 'breeze-list__item-content',
    });
    
    // Add icon or avatar
    if (item.icon) {
      const icon = createElement('span', {
        className: 'breeze-list__item-icon',
        innerHTML: item.icon,
      });
      content.appendChild(icon);
    } else if (item.avatar) {
      const avatar = createElement('img', {
        className: 'breeze-list__item-avatar',
        src: item.avatar,
        alt: '',
      });
      content.appendChild(avatar);
    }
    
    // Add main content
    const mainContent = createElement('div', {
      className: 'breeze-list__item-main',
    });
    
    if (typeof item.content === 'string') {
      mainContent.textContent = item.content;
    } else if (item.content instanceof HTMLElement) {
      mainContent.appendChild(item.content);
    }
    
    content.appendChild(mainContent);
    
    // Add actions
    if (item.actions && item.actions.length > 0) {
      const actions = createElement('div', {
        className: 'breeze-list__item-actions',
      });
      
      item.actions.forEach(action => {
        const actionButton = createElement('button', {
          type: 'button',
          className: 'breeze-list__action',
          title: action.label,
          innerHTML: action.icon || `<span>${action.label}</span>`,
        });
        
        actionButton.addEventListener('click', (e) => {
          e.stopPropagation();
          action.onClick(item);
        });
        
        actions.appendChild(actionButton);
      });
      
      content.appendChild(actions);
    }
    
    listItem.appendChild(content);
    
    // Add click handler
    if (!item.disabled) {
      listItem.addEventListener('click', (e) => {
        this.handleItemClick(item, e);
      });
    }
    
    // Add drag events if sortable
    if (this.props.sortable) {
      this.setupDragEvents(listItem, index);
    }
    
    this.listElement!.appendChild(listItem);
  }

  private setupDragEvents(item: HTMLElement, _index: number): void {
    item.addEventListener('dragstart', (e) => {
      this.draggedItem = item;
      addClasses(item, 'breeze-list__item--dragging');
      e.dataTransfer!.effectAllowed = 'move';
    });
    
    item.addEventListener('dragend', () => {
      removeClasses(item, 'breeze-list__item--dragging');
      this.draggedItem = undefined;
    });
    
    item.addEventListener('dragover', (e) => {
      e.preventDefault();
      e.dataTransfer!.dropEffect = 'move';
      
      if (this.draggedItem && this.draggedItem !== item) {
        const rect = item.getBoundingClientRect();
        const midpoint = rect.top + rect.height / 2;
        
        if (e.clientY < midpoint) {
          item.parentNode!.insertBefore(this.draggedItem, item);
        } else {
          item.parentNode!.insertBefore(this.draggedItem, item.nextSibling);
        }
        
        this.updateItemsOrder();
      }
    });
    
    item.addEventListener('drop', (e) => {
      e.preventDefault();
    });
  }

  private handleItemClick(item: ListItem, event: MouseEvent): void {
    if (this.props.selectable && !this.props.multiSelect) {
      // Single select mode
      this.selectedItems.clear();
      this.selectedItems.add(item.id);
      this.updateSelectionUI();
      this.props.onSelectionChange?.([item]);
    }
    
    this.props.onItemClick?.(item, event);
  }

  private handleSelection(item: ListItem, selected: boolean): void {
    if (selected) {
      this.selectedItems.add(item.id);
    } else {
      this.selectedItems.delete(item.id);
    }
    
    this.updateSelectionUI();
    
    const selectedItems = this.props.items.filter(i => this.selectedItems.has(i.id));
    this.props.onSelectionChange?.(selectedItems);
  }

  private updateSelectionUI(): void {
    const items = this.listElement!.querySelectorAll('.breeze-list__item');
    const checkboxes = this.listElement!.querySelectorAll('.breeze-list__checkbox') as NodeListOf<HTMLInputElement>;
    
    items.forEach((item, index) => {
      const checkbox = checkboxes[index];
      if (checkbox) {
        // Find the corresponding item
        const itemElement = this.props.items[index];
        const isSelected = this.selectedItems.has(itemElement.id);
        
        checkbox.checked = isSelected;
        
        if (isSelected) {
          addClasses(item as HTMLElement, 'breeze-list__item--selected');
        } else {
          removeClasses(item as HTMLElement, 'breeze-list__item--selected');
        }
      }
    });
  }

  private updateItemsOrder(): void {
    const items = Array.from(this.listElement!.querySelectorAll('.breeze-list__item'));
    const newOrder: ListItem[] = [];
    
    items.forEach(item => {
      const index = Array.from(this.listElement!.children).indexOf(item);
      if (index >= 0 && index < this.props.items.length) {
        newOrder.push(this.props.items[index]);
      }
    });
    
    this.props.items = newOrder;
    this.props.onReorder?.(newOrder);
  }

  private setupEvents(): void {
    // Keyboard navigation
    this.listElement!.addEventListener('keydown', (e) => {
      this.handleKeyNavigation(e);
    });
  }

  private handleKeyNavigation(e: KeyboardEvent): void {
    if (!this.props.selectable) return;
    
    const items = Array.from(this.listElement!.querySelectorAll('.breeze-list__item:not(.breeze-list__item--disabled)')) as HTMLElement[];
    const currentIndex = items.findIndex(item => 
      item.classList.contains('breeze-list__item--selected')
    );
    
    let nextIndex: number;
    
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        nextIndex = currentIndex < items.length - 1 ? currentIndex + 1 : 0;
        this.selectItemByIndex(nextIndex);
        break;
        
      case 'ArrowUp':
        e.preventDefault();
        nextIndex = currentIndex > 0 ? currentIndex - 1 : items.length - 1;
        this.selectItemByIndex(nextIndex);
        break;
        
      case 'Enter':
      case ' ':
        e.preventDefault();
        if (currentIndex >= 0) {
          const item = this.props.items[currentIndex];
          this.handleItemClick(item, new MouseEvent('click'));
        }
        break;
    }
  }

  private selectItemByIndex(index: number): void {
    const items = this.listElement!.querySelectorAll('.breeze-list__item');
    const item = items[index] as HTMLElement;
    
    if (item) {
      // Remove previous selection
      items.forEach(i => removeClasses(i as HTMLElement, 'breeze-list__item--selected'));
      
      // Add selection to current item
      addClasses(item, 'breeze-list__item--selected');
      
      // Update checkbox
      const checkbox = item.querySelector('.breeze-list__checkbox') as HTMLInputElement;
      if (checkbox) {
        checkbox.checked = true;
      }
      
      // Update selected items
      this.selectedItems.clear();
      this.selectedItems.add(this.props.items[index].id);
      
      const selectedItems = [this.props.items[index]];
      this.props.onSelectionChange?.(selectedItems);
    }
  }

  /**
   * Add item to list
   */
  addItem(item: ListItem, index?: number): void {
    const insertIndex = index !== undefined ? index : this.props.items.length;
    this.props.items.splice(insertIndex, 0, item);
    
    // Re-render list
    this.listElement!.remove();
    this.createList();
  }

  /**
   * Remove item from list
   */
  removeItem(itemId: string): void {
    const index = this.props.items.findIndex(item => item.id === itemId);
    if (index === -1) return;
    
    this.props.items.splice(index, 1);
    this.selectedItems.delete(itemId);
    
    // Re-render list
    this.listElement!.remove();
    this.createList();
  }

  /**
   * Update item in list
   */
  updateItem(itemId: string, updates: Partial<ListItem>): void {
    const index = this.props.items.findIndex(item => item.id === itemId);
    if (index === -1) return;
    
    this.props.items[index] = { ...this.props.items[index], ...updates };
    
    // Re-render list
    this.listElement!.remove();
    this.createList();
  }

  /**
   * Select item by ID
   */
  selectItem(itemId: string): void {
    if (!this.props.multiSelect) {
      this.selectedItems.clear();
    }
    this.selectedItems.add(itemId);
    this.updateSelectionUI();
    
    const selectedItems = this.props.items.filter(item => this.selectedItems.has(item.id));
    this.props.onSelectionChange?.(selectedItems);
  }

  /**
   * Deselect item by ID
   */
  deselectItem(itemId: string): void {
    this.selectedItems.delete(itemId);
    this.updateSelectionUI();
    
    const selectedItems = this.props.items.filter(item => this.selectedItems.has(item.id));
    this.props.onSelectionChange?.(selectedItems);
  }

  /**
   * Select all items
   */
  selectAll(): void {
    if (!this.props.multiSelect) return;
    
    this.props.items.forEach(item => {
      if (!item.disabled) {
        this.selectedItems.add(item.id);
      }
    });
    
    this.updateSelectionUI();
    
    const selectedItems = this.props.items.filter(item => this.selectedItems.has(item.id));
    this.props.onSelectionChange?.(selectedItems);
  }

  /**
   * Deselect all items
   */
  deselectAll(): void {
    this.selectedItems.clear();
    this.updateSelectionUI();
    this.props.onSelectionChange?.([]);
  }

  /**
   * Get selected items
   */
  getSelectedItems(): ListItem[] {
    return this.props.items.filter(item => this.selectedItems.has(item.id));
  }

  /**
   * Get all items
   */
  getItems(): ListItem[] {
    return [...this.props.items];
  }

  /**
   * Clear all items
   */
  clear(): void {
    this.props.items = [];
    this.selectedItems.clear();
    
    // Re-render list
    this.listElement!.remove();
    this.createList();
  }
}

/**
 * Factory function
 */
export const createList = (props: ListProps): List => {
  return ComponentFactory.create(List, 'list', props);
};
