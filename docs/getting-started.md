# Getting Started with Breeze

Breeze is a modern, developer-first, and highly performant web library for building reactive user interfaces. This guide will help you get up and running quickly.

## Installation

### Package Manager

Install Breeze using your preferred package manager:

```bash
# npm
npm install breeze-web

# yarn
yarn add breeze-web

# pnpm
pnpm add breeze-web
```

### CDN

You can also use Breeze directly from a CDN:

```html
<!-- ES Module -->
<script type="module">
  import { Breeze, createSignal, Button } from 'https://cdn.skypack.dev/breeze-web';
</script>

<!-- UMD -->
<script src="https://cdn.skypack.dev/breeze-web/dist/breeze.umd.js"></script>
```

## Quick Start

### Basic Example

Here's a simple counter application to get you started:

```typescript
import { Breeze, createSignal, createEffect, Button } from 'breeze-web';

// Initialize Breeze
const breeze = new Breeze();

// Create reactive state
const count = createSignal(0);

// Create effect to react to changes
createEffect(() => {
  console.log(`Count is: ${count.value}`);
});

// Create a button
const button = new Button({
  onClick: () => {
    count.value++;
  }
}, `Count: ${count.value}`);

// Mount to DOM
document.body.appendChild(button.getElement());
```

### Reactivity in Action

Breeze's reactivity system is built around signals:

```typescript
import { createSignal, computed, createEffect } from 'breeze-web';

// Create signals
const firstName = createSignal('John');
const lastName = createSignal('Doe');

// Create computed values
const fullName = computed(() => `${firstName.value} ${lastName.value}`);

// Create effects
createEffect(() => {
  document.title = fullName.value;
});

// Update signals
firstName.value = 'Jane'; // Title becomes "Jane Doe"
lastName.value = 'Smith'; // Title becomes "Jane Smith"
```

## Core Concepts

### Signals

Signals are the foundation of Breeze's reactivity system:

```typescript
import { createSignal } from 'breeze-web';

// Create a signal with initial value
const count = createSignal(0);

// Get value
console.log(count.value); // 0

// Set value
count.value = 1;

// Subscribe to changes
const unsubscribe = count.subscribe((value) => {
  console.log('Count changed:', value);
});

// Unsubscribe when done
unsubscribe();
```

### Computed Values

Computed values automatically update when their dependencies change:

```typescript
import { createSignal, computed } from 'breeze-web';

const price = createSignal(100);
const quantity = createSignal(2);
const tax = createSignal(0.1);

const total = computed(() => {
  return price.value * quantity.value * (1 + tax.value);
});

console.log(total.value); // 220

price.value = 150; // total automatically updates
console.log(total.value); // 330
```

### Effects

Effects run side effects when signals change:

```typescript
import { createSignal, createEffect } from 'breeze-web';

const theme = createSignal('light');

createEffect(() => {
  document.body.className = `theme-${theme.value}`;
});

createEffect(() => {
  localStorage.setItem('theme', theme.value);
});

theme.value = 'dark'; // Both effects run
```

## Components

Breeze provides a comprehensive component library:

### Button Component

```typescript
import { Button } from 'breeze-web';

const button = new Button({
  variant: 'primary',
  size: 'md',
  disabled: false,
  onClick: () => console.log('Clicked!')
}, 'Click me');

document.body.appendChild(button.getElement());
```

### Modal Component

```typescript
import { Modal } from 'breeze-web';

const modal = new Modal({
  title: 'Hello World',
  closable: true,
  onClose: () => console.log('Modal closed')
}, 'Modal content');

modal.open();
```

### Form Component

```typescript
import { Form } from 'breeze-web';

const form = new Form({
  fields: [
    {
      name: 'email',
      label: 'Email',
      type: 'email',
      required: true,
      validation: {
        pattern: '^[^@]+@[^@]+\\.[^@]+$'
      }
    },
    {
      name: 'password',
      label: 'Password',
      type: 'password',
      required: true,
      validation: {
        minLength: 8
      }
    }
  ],
  onSubmit: (values) => {
    console.log('Form submitted:', values);
  }
});

document.body.appendChild(form.getElement());
```

## Utilities

Breeze includes extensive utility functions:

### Array Utilities

```typescript
import { unique, groupBy, sortBy, chunk } from 'breeze-web';

const numbers = [1, 2, 3, 2, 1, 4];
const uniqueNumbers = unique(numbers); // [1, 2, 3, 4]

const people = [
  { name: 'John', age: 30 },
  { name: 'Jane', age: 25 }
];
const groupedByAge = groupBy(people, 'age');

const sorted = sortBy(people, 'age');
const chunks = chunk([1, 2, 3, 4, 5, 6], 2); // [[1, 2], [3, 4], [5, 6]]
```

### DOM Utilities

```typescript
import { createElement, addClasses, querySelector } from 'breeze-web';

// Create elements
const button = createElement('button', {
  className: 'btn',
  type: 'button'
}, 'Click me');

// Manipulate classes
addClasses(button, 'btn-primary', 'btn-lg');

// Query elements
const element = querySelector('#my-element');
```

### Performance Monitoring

```typescript
import { 
  createPerformanceMonitor,
  createFunctionProfiler,
  createWebVitalsCollector
} from 'breeze-web';

// Monitor performance
const monitor = createPerformanceMonitor();
monitor.startRecording();

// Profile functions
const profiler = createFunctionProfiler();
const optimizedFunction = profiler.profile('myFunction', (data) => {
  // Your function logic
});

// Collect web vitals
const vitals = createWebVitalsCollector();
const metrics = vitals.getVitals();
const assessment = vitals.assessPerformance();
```

## TypeScript Support

Breeze is built with TypeScript and provides excellent type safety:

```typescript
import { createSignal, Button } from 'breeze-web';

// Typed signals
const count = createSignal<number>(0);
const name = createSignal<string>('');

// Typed components
const button = new Button({
  onClick: (event: MouseEvent) => {
    console.log('Clicked!', event);
  }
});

// Type inference works automatically
const doubled = computed(() => count.value * 2); // inferred as number
```

## Next Steps

Now that you have the basics, explore these topics:

- [Component Library](./components.md) - Learn about all available components
- [Reactive Patterns](./reactive-patterns.md) - Advanced reactivity patterns
- [Performance Optimization](./performance.md) - Making your apps faster
- [API Reference](./api.md) - Complete API documentation
- [Examples](../examples/) - Real-world examples and demos

## Community

- [GitHub Repository](https://github.com/your-org/breeze) - Report issues and contribute
- [Discord Server](https://discord.gg/breeze) - Chat with the community
- [Twitter](https://twitter.com/breezejs) - Follow for updates

## License

MIT © [Your Name](https://github.com/your-username)
