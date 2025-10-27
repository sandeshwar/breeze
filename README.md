# Breeze

A modern, developer-first, and highly performant web library for building reactive user interfaces.

## Features

- 🚀 **High Performance**: Optimized for speed with minimal overhead
- 🎯 **Developer First**: Intuitive API with excellent TypeScript support
- ⚡ **Reactive State Management**: Built-in signals, stores, and effects
- 🎨 **Component Library**: Modern UI components with extensive customization
- 🛠️ **Utility Functions**: Comprehensive DOM, array, object, and string utilities
- 📊 **Performance Monitoring**: Built-in performance tracking and optimization tools
- 🧪 **Fully Tested**: Comprehensive test suite with Vitest
- 📦 **Tree Shakable**: Only bundle what you use
- 🔧 **Modern Tooling**: Built with TypeScript, Vite, and modern development practices

## Installation

```bash
npm install breeze-web
# or
yarn add breeze-web
# or
pnpm add breeze-web
```

## Quick Start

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

## Core Concepts

### Reactive State Management

Breeze provides a powerful reactive state management system:

#### Signals

```typescript
import { createSignal } from 'breeze-web';

// Create a signal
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

#### Computed Signals

```typescript
import { createSignal, computed } from 'breeze-web';

const firstName = createSignal('John');
const lastName = createSignal('Doe');

const fullName = computed(() => `${firstName.value} ${lastName.value}`);

console.log(fullName.value); // "John Doe"

firstName.value = 'Jane';
console.log(fullName.value); // "Jane Doe"
```

#### Effects

```typescript
import { createSignal, createEffect } from 'breeze-web';

const theme = createSignal('light');

createEffect(() => {
  document.body.className = `theme-${theme.value}`;
});

theme.value = 'dark'; // Body class becomes "theme-dark"
```

### Component System

Breeze includes a comprehensive component library:

#### Button Component

```typescript
import { Button } from 'breeze-web';

const button = new Button({
  variant: 'primary',
  size: 'md',
  onClick: () => console.log('Clicked!')
}, 'Click me');

document.body.appendChild(button.getElement());
```

#### Modal Component

```typescript
import { Modal } from 'breeze-web';

const modal = new Modal({
  title: 'Hello World',
  closable: true,
  onClose: () => console.log('Modal closed')
}, 'Modal content');

modal.open();
```

#### Form Component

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
    }
  ],
  onSubmit: (values) => {
    console.log('Form submitted:', values);
  }
});

document.body.appendChild(form.getElement());
```

### Utility Functions

Breeze provides extensive utility functions:

#### DOM Utilities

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

#### Array Utilities

```typescript
import { 
  unique, 
  groupBy, 
  chunk, 
  shuffle, 
  sample 
} from 'breeze-web';

const numbers = [1, 2, 3, 4, 5, 1, 2, 3];

// Remove duplicates
const uniqueNumbers = unique(numbers); // [1, 2, 3, 4, 5]

// Group by property
const people = [
  { name: 'John', age: 30 },
  { name: 'Jane', age: 25 },
  { name: 'Bob', age: 30 }
];
const groupedByAge = groupBy(people, 'age');

// Chunk array
const chunks = chunk([1, 2, 3, 4, 5, 6], 2); // [[1, 2], [3, 4], [5, 6]]

// Sample random element
const randomElement = sample([1, 2, 3, 4, 5]);
```

### Performance Monitoring

Breeze includes built-in performance monitoring:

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

## API Reference

### Core

- `Breeze` - Main library class
- `createSignal()` - Create reactive signals
- `createStore()` - Create reactive stores
- `computed()` - Create computed values
- `createEffect()` - Create reactive effects

### Components

- `Button` - Button component with variants
- `Input` - Input component with validation
- `Modal` - Modal dialog component
- `Toast` - Toast notification component
- `Form` - Form component with validation
- `List` - List component with selection
- `Grid` - Grid layout component
- And many more...

### Utilities

- DOM manipulation utilities
- Array utilities
- Object utilities
- String utilities
- Function utilities
- Validation utilities
- Async utilities

### Performance

- Performance monitoring
- Function profiling
- Memory tracking
- Web vitals collection
- Optimization utilities

## Development

### Setup

```bash
# Clone the repository
git clone https://github.com/your-org/breeze.git
cd breeze

# Install dependencies
npm install

# Start development server
npm run dev

# Run tests
npm test

# Build library
npm run build
```

### Project Structure

```
breeze/
├── src/
│   ├── breeze.ts          # Main library class
│   ├── components/        # UI components
│   ├── reactive/          # Reactive state management
│   ├── utils/             # Utility functions
│   ├── performance/       # Performance tools
│   └── types/             # TypeScript definitions
├── tests/                 # Test files
├── docs/                  # Documentation
└── examples/              # Example projects
```

### Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

MIT © [Your Name](https://github.com/your-username)

## Acknowledgments

- Inspired by modern reactive frameworks
- Built with love for the developer community
- Thanks to all contributors
