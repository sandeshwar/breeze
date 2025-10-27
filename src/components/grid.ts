/**
 * Grid component
 */

import { BaseComponent, ComponentFactory } from './base.js';
import { createElement, addClasses } from '../utils/dom.js';

export interface GridItem {
  id: string;
  content: string | HTMLElement;
  span?: {
    cols?: number;
    rows?: number;
  };
  start?: {
    col?: number;
    row?: number;
  };
}

export interface GridProps {
  items: GridItem[];
  columns?: number | 'auto' | 'minmax' | 'fit';
  rows?: number | 'auto' | 'minmax';
  gap?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
  autoFlow?: 'row' | 'column' | 'dense' | 'row dense' | 'column dense';
  responsive?: boolean;
  breakpoints?: {
    sm?: number;
    md?: number;
    lg?: number;
    xl?: number;
  };
  className?: string;
  style?: Partial<CSSStyleDeclaration>;
}

/**
 * Grid component
 */
export class Grid extends BaseComponent<GridProps> {
  private gridElement?: HTMLElement;

  constructor(props: GridProps) {
    super('div', props);
  }

  protected render(): void {
    addClasses(this.element, 'breeze-grid');
    
    this.updateColumns();
    this.updateRows();
    this.updateGap();
    this.updateAutoFlow();
    this.updateResponsive();
    this.createGrid();
    super.render();
  }

  private updateColumns(): void {
    const columns = this.props.columns || 'auto';
    
    if (typeof columns === 'number') {
      this.element.style.gridTemplateColumns = `repeat(${columns}, 1fr)`;
      addClasses(this.element, `breeze-grid--${columns}-cols`);
    } else if (columns === 'auto') {
      this.element.style.gridTemplateColumns = 'repeat(auto-fit, minmax(200px, 1fr))';
      addClasses(this.element, 'breeze-grid--auto-cols');
    } else if (columns === 'minmax') {
      this.element.style.gridTemplateColumns = 'repeat(auto-fit, minmax(250px, 1fr))';
      addClasses(this.element, 'breeze-grid--minmax-cols');
    } else if (columns === 'fit') {
      this.element.style.gridTemplateColumns = 'repeat(auto-fill, minmax(200px, 1fr))';
      addClasses(this.element, 'breeze-grid--fit-cols');
    }
  }

  private updateRows(): void {
    const rows = this.props.rows || 'auto';
    
    if (typeof rows === 'number') {
      this.element.style.gridTemplateRows = `repeat(${rows}, 1fr)`;
      addClasses(this.element, `breeze-grid--${rows}-rows`);
    } else if (rows === 'auto') {
      this.element.style.gridTemplateRows = 'auto';
      addClasses(this.element, 'breeze-grid--auto-rows');
    } else if (rows === 'minmax') {
      this.element.style.gridTemplateRows = 'repeat(auto-fit, minmax(150px, 1fr))';
      addClasses(this.element, 'breeze-grid--minmax-rows');
    }
  }

  private updateGap(): void {
    const gap = this.props.gap || 'md';
    addClasses(this.element, `breeze-grid--gap-${gap}`);
  }

  private updateAutoFlow(): void {
    const autoFlow = this.props.autoFlow || 'row';
    this.element.style.gridAutoFlow = autoFlow;
    addClasses(this.element, `breeze-grid--flow-${autoFlow.replace(' ', '-')}`);
  }

  private updateResponsive(): void {
    if (this.props.responsive) {
      addClasses(this.element, 'breeze-grid--responsive');
      
      // Add responsive styles based on breakpoints
      const breakpoints = this.props.breakpoints || {
        sm: 576,
        md: 768,
        lg: 992,
        xl: 1200,
      };
      
      // Apply responsive grid styles
      this.applyResponsiveStyles(breakpoints);
    }
  }

  private applyResponsiveStyles(breakpoints: NonNullable<GridProps['breakpoints']>): void {
    // Create responsive styles
    const style = createElement('style', {
      textContent: `
        @media (max-width: ${breakpoints.sm}px) {
          .breeze-grid--responsive {
            grid-template-columns: repeat(1, 1fr) !important;
          }
        }
        
        @media (min-width: ${breakpoints.sm}px) and (max-width: ${breakpoints.md}px) {
          .breeze-grid--responsive {
            grid-template-columns: repeat(2, 1fr) !important;
          }
        }
        
        @media (min-width: ${breakpoints.md}px) and (max-width: ${breakpoints.lg}px) {
          .breeze-grid--responsive {
            grid-template-columns: repeat(3, 1fr) !important;
          }
        }
        
        @media (min-width: ${breakpoints.lg}px) {
          .breeze-grid--responsive {
            grid-template-columns: repeat(4, 1fr) !important;
          }
        }
      `,
    });
    
    document.head.appendChild(style);
  }

  private createGrid(): void {
    this.gridElement = createElement('div', {
      className: 'breeze-grid__container',
    });
    
    this.props.items.forEach(item => {
      this.createGridItem(item);
    });
    
    this.element.appendChild(this.gridElement);
  }

  private createGridItem(item: GridItem): void {
    const gridItem = createElement('div', {
      className: 'breeze-grid__item',
    });
    
    // Apply grid positioning
    if (item.span) {
      if (item.span.cols) {
        gridItem.style.gridColumn = `span ${item.span.cols}`;
        addClasses(gridItem, `breeze-grid__item--span-${item.span.cols}-cols`);
      }
      if (item.span.rows) {
        gridItem.style.gridRow = `span ${item.span.rows}`;
        addClasses(gridItem, `breeze-grid__item--span-${item.span.rows}-rows`);
      }
    }
    
    if (item.start) {
      if (item.start.col) {
        gridItem.style.gridColumnStart = `${item.start.col}`;
        addClasses(gridItem, `breeze-grid__item--start-col-${item.start.col}`);
      }
      if (item.start.row) {
        gridItem.style.gridRowStart = `${item.start.row}`;
        addClasses(gridItem, `breeze-grid__item--start-row-${item.start.row}`);
      }
    }
    
    // Add content
    if (typeof item.content === 'string') {
      gridItem.textContent = item.content;
    } else if (item.content instanceof HTMLElement) {
      gridItem.appendChild(item.content);
    }
    
    this.gridElement!.appendChild(gridItem);
  }

  /**
   * Add item to grid
   */
  addItem(item: GridItem, index?: number): void {
    const insertIndex = index !== undefined ? index : this.props.items.length;
    this.props.items.splice(insertIndex, 0, item);
    
    // Re-render grid
    this.gridElement!.remove();
    this.createGrid();
  }

  /**
   * Remove item from grid
   */
  removeItem(itemId: string): void {
    const index = this.props.items.findIndex(item => item.id === itemId);
    if (index === -1) return;
    
    this.props.items.splice(index, 1);
    
    // Re-render grid
    this.gridElement!.remove();
    this.createGrid();
  }

  /**
   * Update item in grid
   */
  updateItem(itemId: string, updates: Partial<GridItem>): void {
    const index = this.props.items.findIndex(item => item.id === itemId);
    if (index === -1) return;
    
    this.props.items[index] = { ...this.props.items[index], ...updates };
    
    // Re-render grid
    this.gridElement!.remove();
    this.createGrid();
  }

  /**
   * Set grid columns
   */
  setColumns(columns: GridProps['columns']): void {
    this.props.columns = columns;
    this.updateColumns();
  }

  /**
   * Set grid rows
   */
  setRows(rows: GridProps['rows']): void {
    this.props.rows = rows;
    this.updateRows();
  }

  /**
   * Set grid gap
   */
  setGap(gap: GridProps['gap']): void {
    this.props.gap = gap;
    this.updateGap();
  }

  /**
   * Set auto flow
   */
  setAutoFlow(autoFlow: GridProps['autoFlow']): void {
    this.props.autoFlow = autoFlow;
    this.updateAutoFlow();
  }

  /**
   * Get all items
   */
  getItems(): GridItem[] {
    return [...this.props.items];
  }

  /**
   * Get item by ID
   */
  getItem(itemId: string): GridItem | undefined {
    return this.props.items.find(item => item.id === itemId);
  }

  /**
   * Clear all items
   */
  clear(): void {
    this.props.items = [];
    
    // Re-render grid
    this.gridElement!.remove();
    this.createGrid();
  }
}

/**
 * Masonry grid component
 */
export class MasonryGrid extends BaseComponent<{
  items: Array<{
    id: string;
    content: string | HTMLElement;
    height?: number;
  }>;
  columns?: number;
  gap?: 'sm' | 'md' | 'lg';
  className?: string;
  style?: Partial<CSSStyleDeclaration>;
}> {
  private columnElements: HTMLElement[] = [];

  constructor(props: any) {
    super('div', props);
  }

  protected render(): void {
    addClasses(this.element, 'breeze-masonry-grid');
    
    const gap = this.props.gap || 'md';
    addClasses(this.element, `breeze-masonry-grid--gap-${gap}`);
    
    this.createMasonryGrid();
    super.render();
  }

  private createMasonryGrid(): void {
    const columns = this.props.columns || 3;
    
    // Create column containers
    this.columnElements = [];
    for (let i = 0; i < columns; i++) {
      const column = createElement('div', {
        className: 'breeze-masonry-grid__column',
      });
      this.columnElements.push(column);
      this.element.appendChild(column);
    }
    
    // Distribute items across columns
    this.distributeItems();
  }

  private distributeItems(): void {
    const columns = this.columnElements.length;
    
    // Clear existing items
    this.columnElements.forEach(column => {
      column.innerHTML = '';
    });
    
    // Distribute items to shortest column
    this.props.items.forEach((item, index) => {
      const columnIndex = index % columns;
      const column = this.columnElements[columnIndex];
      
      const itemElement = createElement('div', {
        className: 'breeze-masonry-grid__item',
      });
      
      if (item.height) {
        itemElement.style.height = `${item.height}px`;
      }
      
      if (typeof item.content === 'string') {
        itemElement.textContent = item.content;
      } else if (item.content instanceof HTMLElement) {
        itemElement.appendChild(item.content);
      }
      
      column.appendChild(itemElement);
    });
  }

  /**
   * Add item to masonry grid
   */
  addItem(item: any): void {
    this.props.items.push(item);
    this.distributeItems();
  }

  /**
   * Remove item from masonry grid
   */
  removeItem(itemId: string): void {
    const index = this.props.items.findIndex(item => item.id === itemId);
    if (index === -1) return;
    
    this.props.items.splice(index, 1);
    this.distributeItems();
  }

  /**
   * Redistribute items
   */
  redistribute(): void {
    this.distributeItems();
  }
}

/**
 * Factory functions
 */
export const createGrid = (props: GridProps): Grid => {
  return ComponentFactory.create(Grid, 'grid', props);
};

export const createMasonryGrid = (props: any): MasonryGrid => {
  return ComponentFactory.create(MasonryGrid, 'grid', props);
};
