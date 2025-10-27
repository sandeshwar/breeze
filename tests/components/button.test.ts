/**
 * Button component tests
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Button, ButtonGroup, IconButton } from '../../src/components/button.js';

describe('Button Component', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  describe('Button', () => {
    it('should create button with default props', () => {
      const button = new Button();
      const element = button.getElement();
      
      expect(element).toBeInTheDocument();
      expect(element.tagName).toBe('BUTTON');
      expect(element).toHaveClass('breeze-button');
      expect(element).toHaveClass('breeze-button--primary');
      expect(element).toHaveClass('breeze-button--md');
    });

    it('should create button with custom text', () => {
      const button = new Button({}, 'Click me');
      const element = button.getElement();
      
      expect(element.textContent).toContain('Click me');
    });

    it('should apply variant classes', () => {
      const variants = ['primary', 'secondary', 'outline', 'ghost', 'danger'] as const;
      
      variants.forEach(variant => {
        const button = new Button({ variant });
        const element = button.getElement();
        
        expect(element).toHaveClass(`breeze-button--${variant}`);
      });
    });

    it('should apply size classes', () => {
      const sizes = ['sm', 'md', 'lg'] as const;
      
      sizes.forEach(size => {
        const button = new Button({ size });
        const element = button.getElement();
        
        expect(element).toHaveClass(`breeze-button--${size}`);
      });
    });

    it('should handle disabled state', () => {
      const button = new Button({ disabled: true });
      const element = button.getElement();
      
      expect(element).toHaveClass('breeze-button--disabled');
      expect(element).toBeDisabled();
    });

    it('should handle loading state', () => {
      const button = new Button({ loading: true });
      const element = button.getElement();
      
      expect(element).toHaveClass('breeze-button--loading');
      expect(element.querySelector('.breeze-button__spinner')).toBeInTheDocument();
    });

    it('should handle icon', () => {
      const icon = '<svg></svg>';
      const button = new Button({ icon });
      const element = button.getElement();
      
      const iconElement = element.querySelector('.breeze-button__icon');
      expect(iconElement).toBeInTheDocument();
      expect(iconElement?.innerHTML).toBe(icon);
    });

    it('should handle icon position', () => {
      const icon = '<svg></svg>';
      const button = new Button({ icon, iconPosition: 'right' }, 'Text');
      const element = button.getElement();
      
      const content = element.querySelector('.breeze-button__content');
      const text = content?.querySelector('.breeze-button__text');
      const iconElement = content?.querySelector('.breeze-button__icon');
      
      expect(text?.nextSibling).toBe(iconElement);
    });

    it('should handle click events', () => {
      const handleClick = vi.fn();
      const button = new Button({ onClick: handleClick });
      const element = button.getElement();
      
      element.click();
      expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it('should update button props', () => {
      const button = new Button({ variant: 'primary' });
      button.update({ variant: 'secondary' });
      
      const element = button.getElement();
      expect(element).toHaveClass('breeze-button--secondary');
      expect(element).not.toHaveClass('breeze-button--primary');
    });

    it('should set loading state dynamically', () => {
      const button = new Button();
      button.setLoading(true);
      
      const element = button.getElement();
      expect(element).toHaveClass('breeze-button--loading');
      
      button.setLoading(false);
      expect(element).not.toHaveClass('breeze-button--loading');
    });

    it('should set disabled state dynamically', () => {
      const button = new Button();
      button.setDisabled(true);
      
      const element = button.getElement();
      expect(element).toBeDisabled();
      expect(element).toHaveClass('breeze-button--disabled');
    });

    it('should handle clearable button', () => {
      const button = new Button({ clearable: true });
      const element = button.getElement();
      
      expect(element).toHaveClass('breeze-button--clearable');
    });
  });

  describe('ButtonGroup', () => {
    it('should create button group', () => {
      const button1 = new Button({}, 'Button 1');
      const button2 = new Button({}, 'Button 2');
      const group = new ButtonGroup({}, button1, button2);
      
      const element = group.getElement();
      expect(element).toBeInTheDocument();
      expect(element).toHaveClass('breeze-button-group');
      expect(element.children).toHaveLength(2);
    });

    it('should apply vertical layout', () => {
      const button1 = new Button();
      const button2 = new Button();
      const group = new ButtonGroup({ vertical: true }, button1, button2);
      
      const element = group.getElement();
      expect(element).toHaveClass('breeze-button-group--vertical');
    });

    it('should apply gap classes', () => {
      const button1 = new Button();
      const button2 = new Button();
      const group = new ButtonGroup({ gap: 'lg' }, button1, button2);
      
      const element = group.getElement();
      expect(element).toHaveClass('breeze-button-group--gap-lg');
    });

    it('should add button to group', () => {
      const button1 = new Button();
      const group = new ButtonGroup({}, button1);
      
      const button2 = new Button();
      group.addButton(button2);
      
      const element = group.getElement();
      expect(element.children).toHaveLength(2);
    });

    it('should remove button from group', () => {
      const button1 = new Button();
      const button2 = new Button();
      const group = new ButtonGroup({}, button1, button2);
      
      group.removeButton(button1);
      
      const element = group.getElement();
      expect(element.children).toHaveLength(1);
    });

    it('should get all buttons', () => {
      const button1 = new Button();
      const button2 = new Button();
      const group = new ButtonGroup({}, button1, button2);
      
      const buttons = group.getButtons();
      expect(buttons).toHaveLength(2);
      expect(buttons[0]).toBe(button1);
      expect(buttons[1]).toBe(button2);
    });
  });

  describe('IconButton', () => {
    it('should create icon button', () => {
      const icon = '<svg></svg>';
      const button = new IconButton({ icon });
      const element = button.getElement();
      
      expect(element).toBeInTheDocument();
      expect(element).toHaveClass('breeze-icon-button');
      expect(element.querySelector('.breeze-icon-button__icon')).toBeInTheDocument();
    });

    it('should apply size classes', () => {
      const sizes = ['sm', 'md', 'lg'] as const;
      
      sizes.forEach(size => {
        const button = new IconButton({ icon: '<svg></svg>', size });
        const element = button.getElement();
        
        expect(element).toHaveClass(`breeze-icon-button--${size}`);
      });
    });

    it('should apply variant classes', () => {
      const variants = ['primary', 'secondary', 'outline', 'ghost'] as const;
      
      variants.forEach(variant => {
        const button = new IconButton({ icon: '<svg></svg>', variant });
        const element = button.getElement();
        
        expect(element).toHaveClass(`breeze-icon-button--${variant}`);
      });
    });

    it('should handle tooltip', () => {
      const button = new IconButton({ 
        icon: '<svg></svg>',
        tooltip: 'Click me'
      });
      const element = button.getElement();
      
      expect(element.getAttribute('title')).toBe('Click me');
      expect(element).toHaveClass('breeze-icon-button--has-tooltip');
    });

    it('should handle screen reader text', () => {
      const button = new IconButton({ 
        icon: '<svg></svg>'
      }, 'Close');
      const element = button.getElement();
      
      const srText = element.querySelector('.breeze-sr-only');
      expect(srText).toBeInTheDocument();
      expect(srText?.textContent).toBe('Close');
    });

    it('should handle click events', () => {
      const handleClick = vi.fn();
      const button = new IconButton({ 
        icon: '<svg></svg>',
        onClick: handleClick
      });
      const element = button.getElement();
      
      element.click();
      expect(handleClick).toHaveBeenCalledTimes(1);
    });
  });
});
