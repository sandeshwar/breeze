/**
 * Tabs component
 */

import { BaseComponent, ComponentFactory } from './base.js';
import { createElement, addClasses, removeClasses } from '../utils/dom.js';

export interface TabItem {
  id: string;
  label: string;
  content: string | HTMLElement;
  disabled?: boolean;
  icon?: string;
  badge?: string;
}

export interface TabsProps {
  items: TabItem[];
  activeId?: string;
  variant?: 'default' | 'pills' | 'underline';
  vertical?: boolean;
  justified?: boolean;
  onChange?: (activeId: string, item: TabItem) => void;
  className?: string;
  style?: Partial<CSSStyleDeclaration>;
}

/**
 * Tabs component
 */
export class Tabs extends BaseComponent<TabsProps> {
  private tabListElement?: HTMLElement;
  private tabContentElement?: HTMLElement;
  private activeTabId?: string;

  constructor(props: TabsProps) {
    super('div', props);
  }

  protected render(): void {
    addClasses(this.element, 'breeze-tabs');
    
    this.updateVariant();
    this.updateLayout();
    this.createTabList();
    this.createTabContent();
    this.setActiveTab(this.props.activeId || this.props.items[0]?.id);
    this.setupEvents();
    super.render();
  }

  private updateVariant(): void {
    const variant = this.props.variant || 'default';
    addClasses(this.element, `breeze-tabs--${variant}`);
  }

  private updateLayout(): void {
    if (this.props.vertical) {
      addClasses(this.element, 'breeze-tabs--vertical');
    }
    
    if (this.props.justified) {
      addClasses(this.element, 'breeze-tabs--justified');
    }
  }

  private createTabList(): void {
    this.tabListElement = createElement('div', {
      className: 'breeze-tabs__list',
      role: 'tablist',
    });
    
    this.props.items.forEach((item, _index) => {
      const tabButton = createElement('button', {
        type: 'button',
        className: 'breeze-tabs__tab',
        role: 'tab',
        id: `tab-${item.id}`,
        'aria-controls': `panel-${item.id}` as any,
        'aria-selected': 'false',
        disabled: item.disabled || false,
      } as any);
      
      // Add icon if specified
      if (item.icon) {
        const icon = createElement('span', {
          className: 'breeze-tabs__tab-icon',
          innerHTML: item.icon,
        });
        tabButton.appendChild(icon);
      }
      
      // Add label
      const label = createElement('span', {
        className: 'breeze-tabs__tab-label',
        textContent: item.label,
      });
      tabButton.appendChild(label);
      
      // Add badge if specified
      if (item.badge) {
        const badge = createElement('span', {
          className: 'breeze-tabs__tab-badge',
          textContent: item.badge,
        });
        tabButton.appendChild(badge);
      }
      
      tabButton.addEventListener('click', () => this.setActiveTab(item.id));
      this.tabListElement!.appendChild(tabButton);
    });
    
    this.element.appendChild(this.tabListElement);
  }

  private createTabContent(): void {
    this.tabContentElement = createElement('div', {
      className: 'breeze-tabs__content',
    });
    
    this.props.items.forEach(item => {
      const panel = createElement('div', {
        className: 'breeze-tabs__panel',
        role: 'tabpanel',
        id: `panel-${item.id}`,
        'aria-labelledby': `tab-${item.id}` as any,
        hidden: true,
      } as any);
      
      if (typeof item.content === 'string') {
        panel.textContent = item.content;
      } else if (item.content instanceof HTMLElement) {
        panel.appendChild(item.content);
      }
      
      this.tabContentElement!.appendChild(panel);
    });
    
    this.element.appendChild(this.tabContentElement);
  }

  private setupEvents(): void {
    // Keyboard navigation
    this.tabListElement!.addEventListener('keydown', (e) => {
      this.handleKeyNavigation(e);
    });
  }

  private handleKeyNavigation(e: KeyboardEvent): void {
    const tabs = Array.from(this.tabListElement!.querySelectorAll('.breeze-tabs__tab:not(:disabled)')) as HTMLElement[];
    const currentIndex = tabs.findIndex(tab => tab.getAttribute('aria-selected') === 'true');
    
    let nextIndex: number;
    
    switch (e.key) {
      case 'ArrowLeft':
      case 'ArrowUp':
        e.preventDefault();
        nextIndex = currentIndex > 0 ? currentIndex - 1 : tabs.length - 1;
        tabs[nextIndex].focus();
        tabs[nextIndex].click();
        break;
        
      case 'ArrowRight':
      case 'ArrowDown':
        e.preventDefault();
        nextIndex = currentIndex < tabs.length - 1 ? currentIndex + 1 : 0;
        tabs[nextIndex].focus();
        tabs[nextIndex].click();
        break;
        
      case 'Home':
        e.preventDefault();
        tabs[0].focus();
        tabs[0].click();
        break;
        
      case 'End':
        e.preventDefault();
        tabs[tabs.length - 1].focus();
        tabs[tabs.length - 1].click();
        break;
    }
  }

  /**
   * Set active tab by ID
   */
  setActiveTab(tabId: string): void {
    const item = this.props.items.find(i => i.id === tabId);
    if (!item || item.disabled) return;
    
    // Update tab buttons
    this.tabListElement!.querySelectorAll('.breeze-tabs__tab').forEach(tab => {
      const isActive = tab.getAttribute('aria-controls') === `panel-${tabId}`;
      tab.setAttribute('aria-selected', isActive ? 'true' : 'false');
      
      if (isActive) {
        addClasses(tab as HTMLElement, 'breeze-tabs__tab--active');
      } else {
        removeClasses(tab as HTMLElement, 'breeze-tabs__tab--active');
      }
    });
    
    // Update panels
    this.tabContentElement!.querySelectorAll('.breeze-tabs__panel').forEach(panel => {
      const isActive = panel.id === `panel-${tabId}`;
      (panel as HTMLElement).hidden = !isActive;
      
      if (isActive) {
        addClasses(panel as HTMLElement, 'breeze-tabs__panel--active');
      } else {
        removeClasses(panel as HTMLElement, 'breeze-tabs__panel--active');
      }
    });
    
    this.activeTabId = tabId;
    this.props.onChange?.(tabId, item);
  }

  /**
   * Get active tab ID
   */
  getActiveTab(): string | undefined {
    return this.activeTabId;
  }

  /**
   * Get active tab item
   */
  getActiveTabItem(): TabItem | undefined {
    return this.props.items.find(item => item.id === this.activeTabId);
  }

  /**
   * Add new tab
   */
  addTab(item: TabItem, index?: number): void {
    const insertIndex = index !== undefined ? index : this.props.items.length;
    this.props.items.splice(insertIndex, 0, item);
    
    // Re-render tabs
    this.tabListElement!.remove();
    this.tabContentElement!.remove();
    this.createTabList();
    this.createTabContent();
    this.setupEvents();
    
    // Set active tab if none is active
    if (!this.activeTabId) {
      this.setActiveTab(item.id);
    }
  }

  /**
   * Remove tab by ID
   */
  removeTab(tabId: string): void {
    const index = this.props.items.findIndex(item => item.id === tabId);
    if (index === -1) return;
    
    this.props.items.splice(index, 1);
    
    // If removing active tab, activate another tab
    if (this.activeTabId === tabId) {
      const nextTab = this.props.items[index] || this.props.items[index - 1] || this.props.items[0];
      if (nextTab) {
        this.activeTabId = nextTab.id;
      }
    }
    
    // Re-render tabs
    this.tabListElement!.remove();
    this.tabContentElement!.remove();
    this.createTabList();
    this.createTabContent();
    this.setupEvents();
    
    // Set active tab
    if (this.activeTabId) {
      this.setActiveTab(this.activeTabId);
    }
  }

  /**
   * Update tab item
   */
  updateTab(tabId: string, updates: Partial<TabItem>): void {
    const index = this.props.items.findIndex(item => item.id === tabId);
    if (index === -1) return;
    
    this.props.items[index] = { ...this.props.items[index], ...updates };
    
    // Re-render tabs
    this.tabListElement!.remove();
    this.tabContentElement!.remove();
    this.createTabList();
    this.createTabContent();
    this.setupEvents();
    
    // Restore active tab
    if (this.activeTabId) {
      this.setActiveTab(this.activeTabId);
    }
  }

  /**
   * Enable/disable tab
   */
  setTabDisabled(tabId: string, disabled: boolean): void {
    this.updateTab(tabId, { disabled });
  }

  /**
   * Update tab badge
   */
  setTabBadge(tabId: string, badge?: string): void {
    this.updateTab(tabId, { badge });
  }

  /**
   * Get all tab items
   */
  getTabs(): TabItem[] {
    return [...this.props.items];
  }

  /**
   * Get tab count
   */
  getTabCount(): number {
    return this.props.items.length;
  }
}

/**
 * Factory function
 */
export const createTabs = (props: TabsProps): Tabs => {
  return ComponentFactory.create(Tabs, 'tabs', props);
};
