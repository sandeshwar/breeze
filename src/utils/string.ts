/**
 * High-performance string utilities
 */

/**
 * Convert string to camelCase
 */
export function camelCase(str: string): string {
  return str
    .replace(/(?:^\w|[A-Z]|\b\w)/g, (word, index) => {
      return index === 0 ? word.toLowerCase() : word.toUpperCase();
    })
    .replace(/\s+/g, '')
    .replace(/[-_]/g, '');
}

/**
 * Convert string to PascalCase
 */
export function pascalCase(str: string): string {
  return str
    .replace(/(?:^\w|[A-Z]|\b\w)/g, (word) => {
      return word.toUpperCase();
    })
    .replace(/\s+/g, '')
    .replace(/[-_]/g, '');
}

/**
 * Convert string to snake_case
 */
export function snakeCase(str: string): string {
  return str
    .replace(/\W+/g, ' ')
    .split(/ |\B(?=[A-Z])/)
    .map(word => word.toLowerCase())
    .join('_');
}

/**
 * Convert string to kebab-case
 */
export function kebabCase(str: string): string {
  return str
    .replace(/\W+/g, ' ')
    .split(/ |\B(?=[A-Z])/)
    .map(word => word.toLowerCase())
    .join('-');
}

/**
 * Capitalize first letter of string
 */
export function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

/**
 * Capitalize first letter of each word
 */
export function titleCase(str: string): string {
  return str.replace(/\w\S*/g, (txt) => {
    return txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase();
  });
}

/**
 * Convert string to lowercase
 */
export function lowerCase(str: string): string {
  return str.toLowerCase();
}

/**
 * Convert string to uppercase
 */
export function upperCase(str: string): string {
  return str.toUpperCase();
}

/**
 * Check if string is empty or whitespace
 */
export function isStringEmpty(str: string): boolean {
  return str.trim().length === 0;
}

/**
 * Check if string is not empty
 */
export function isStringNotEmpty(str: string): boolean {
  return str.trim().length > 0;
}

/**
 * Trim whitespace from both ends
 */
export function trim(str: string): string {
  return str.trim();
}

/**
 * Trim whitespace from left side
 */
export function trimStart(str: string): string {
  return str.trimStart();
}

/**
 * Trim whitespace from right side
 */
export function trimEnd(str: string): string {
  return str.trimEnd();
}

/**
 * Pad string to specified length
 */
export function padStart(str: string, length: number, fillString = ' '): string {
  return str.padStart(length, fillString);
}

/**
 * Pad string to specified length
 */
export function padEnd(str: string, length: number, fillString = ' '): string {
  return str.padEnd(length, fillString);
}

/**
 * Repeat string n times
 */
export function repeat(str: string, n: number): string {
  return str.repeat(n);
}

/**
 * Reverse string
 */
export function reverse(str: string): string {
  return str.split('').reverse().join('');
}

/**
 * Truncate string to specified length
 */
export function truncate(str: string, length: number, suffix = '...'): string {
  if (str.length <= length) return str;
  return str.slice(0, length - suffix.length) + suffix;
}

/**
 * Check if string contains substring
 */
export function contains(str: string, substring: string): boolean {
  return str.includes(substring);
}

/**
 * Check if string starts with substring
 */
export function startsWith(str: string, substring: string): boolean {
  return str.startsWith(substring);
}

/**
 * Check if string ends with substring
 */
export function endsWith(str: string, substring: string): boolean {
  return str.endsWith(substring);
}

/**
 * Extract substring between two delimiters
 */
export function between(str: string, start: string, end: string): string {
  const startIndex = str.indexOf(start);
  if (startIndex === -1) return '';
  
  const endIndex = str.indexOf(end, startIndex + start.length);
  if (endIndex === -1) return '';
  
  return str.slice(startIndex + start.length, endIndex);
}

/**
 * Remove all whitespace from string
 */
export function removeWhitespace(str: string): string {
  return str.replace(/\s/g, '');
}

/**
 * Remove all non-alphanumeric characters
 */
export function removeNonAlphaNumeric(str: string): string {
  return str.replace(/[^a-zA-Z0-9]/g, '');
}

/**
 * Escape HTML special characters
 */
export function escapeHtml(str: string): string {
  const htmlEscapes: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  };
  
  return str.replace(/[&<>"']/g, (match) => htmlEscapes[match]);
}

/**
 * Unescape HTML special characters
 */
export function unescapeHtml(str: string): string {
  const htmlUnescapes: Record<string, string> = {
    '&amp;': '&',
    '&lt;': '<',
    '&gt;': '>',
    '&quot;': '"',
    '&#39;': "'"
  };
  
  return str.replace(/&(?:amp|lt|gt|quot|#39);/g, (match) => htmlUnescapes[match]);
}

/**
 * Split string into words
 */
export function words(str: string, pattern = /[^, ]+/g): string[] {
  return str.match(pattern) || [];
}

/**
 * Count words in string
 */
export function countWords(str: string): number {
  return words(str).length;
}

/**
 * Count characters in string (excluding whitespace)
 */
export function countChars(str: string): number {
  return removeWhitespace(str).length;
}

/**
 * Generate random string
 */
export function random(length = 10, chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'): string {
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

/**
 * Generate slug from string
 */
export function slug(str: string): string {
  return kebabCase(str).toLowerCase();
}

/**
 * Format string with template variables
 */
export function template(str: string, data: Record<string, any>): string {
  return str.replace(/\{\{(\w+)\}\}/g, (match, key) => {
    return data[key] !== undefined ? String(data[key]) : match;
  });
}

/**
 * Abbreviate string
 */
export function abbreviate(str: string, length = 3): string {
  if (str.length <= length) return str;
  return str.slice(0, length).toUpperCase();
}
