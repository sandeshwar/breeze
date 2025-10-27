/**
 * High-performance validation utilities
 */

/**
 * Check if value is a string
 */
export function isString(value: any): value is string {
  return typeof value === 'string';
}

/**
 * Check if value is a number
 */
export function isNumber(value: any): value is number {
  return typeof value === 'number' && !isNaN(value);
}

/**
 * Check if value is a boolean
 */
export function isBoolean(value: any): value is boolean {
  return typeof value === 'boolean';
}

/**
 * Check if value is a function
 */
export function isFunction(value: any): value is Function {
  return typeof value === 'function';
}

/**
 * Check if value is an object
 */
export function validateObject(value: any): value is Record<string, any> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

/**
 * Check if value is an array
 */
export function validateArray(value: any): value is any[] {
  return Array.isArray(value);
}

/**
 * Check if value is null
 */
export function isNull(value: any): value is null {
  return value === null;
}

/**
 * Check if value is undefined
 */
export function isUndefined(value: any): value is undefined {
  return value === undefined;
}

/**
 * Check if value is null or undefined
 */
export function isNullOrUndefined(value: any): value is null | undefined {
  return value === null || value === undefined;
}

/**
 * Check if value is a date
 */
export function isDate(value: any): value is Date {
  return value instanceof Date && !isNaN(value.getTime());
}

/**
 * Check if value is a regular expression
 */
export function isRegExp(value: any): value is RegExp {
  return value instanceof RegExp;
}

/**
 * Check if value is an error
 */
export function isError(value: any): value is Error {
  return value instanceof Error;
}

/**
 * Check if value is a promise
 */
export function isPromise(value: any): value is Promise<any> {
  return value instanceof Promise || (validateObject(value) && isFunction(value.then));
}

/**
 * Check if value is empty
 */
export function isEmpty(value: any): boolean {
  if (value == null) return true;
  if (validateArray(value) || isString(value)) return value.length === 0;
  if (validateObject(value)) return Object.keys(value).length === 0;
  return false;
}

/**
 * Check if value is not empty
 */
export function isNotEmpty(value: any): boolean {
  return !isEmpty(value);
}

/**
 * Check if value is an integer
 */
export function isInteger(value: any): value is number {
  return isNumber(value) && Number.isInteger(value);
}

/**
 * Check if value is a float
 */
export function isFloat(value: any): value is number {
  return isNumber(value) && !Number.isInteger(value);
}

/**
 * Check if value is positive
 */
export function isPositive(value: any): value is number {
  return isNumber(value) && value > 0;
}

/**
 * Check if value is negative
 */
export function isNegative(value: any): value is number {
  return isNumber(value) && value < 0;
}

/**
 * Check if value is zero
 */
export function isZero(value: any): value is number {
  return isNumber(value) && value === 0;
}

/**
 * Check if value is even
 */
export function isEven(value: any): value is number {
  return isInteger(value) && value % 2 === 0;
}

/**
 * Check if value is odd
 */
export function isOdd(value: any): value is number {
  return isInteger(value) && value % 2 !== 0;
}

/**
 * Check if string is a valid email
 */
export function isEmail(value: any): value is string {
  if (!isString(value)) return false;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(value);
}

/**
 * Check if string is a valid URL
 */
export function isUrl(value: any): value is string {
  if (!isString(value)) return false;
  try {
    new URL(value);
    return true;
  } catch {
    return false;
  }
}

/**
 * Check if string is a valid UUID
 */
export function isUuid(value: any): value is string {
  if (!isString(value)) return false;
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(value);
}

/**
 * Check if string is a valid hex color
 */
export function isHexColor(value: any): value is string {
  if (!isString(value)) return false;
  const hexColorRegex = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
  return hexColorRegex.test(value);
}

/**
 * Check if string is a valid JSON
 */
export function isJson(value: any): value is string {
  if (!isString(value)) return false;
  try {
    JSON.parse(value);
    return true;
  } catch {
    return false;
  }
}

/**
 * Check if value is a valid phone number (basic validation)
 */
export function isPhoneNumber(value: any): value is string {
  if (!isString(value)) return false;
  const phoneRegex = /^\+?[\d\s\-\(\)]+$/;
  return phoneRegex.test(value) && value.replace(/\D/g, '').length >= 10;
}

/**
 * Check if string contains only letters
 */
export function isAlpha(value: any): value is string {
  if (!isString(value)) return false;
  const alphaRegex = /^[A-Za-z]+$/;
  return alphaRegex.test(value);
}

/**
 * Check if string contains only letters and numbers
 */
export function isAlphanumeric(value: any): value is string {
  if (!isString(value)) return false;
  const alphanumericRegex = /^[A-Za-z0-9]+$/;
  return alphanumericRegex.test(value);
}

/**
 * Check if string contains only numbers
 */
export function isNumeric(value: any): value is string {
  if (!isString(value)) return false;
  const numericRegex = /^[0-9]+$/;
  return numericRegex.test(value);
}

/**
 * Check if value is within range
 */
export function isInRange(value: any, min: number, max: number): value is number {
  return isNumber(value) && value >= min && value <= max;
}

/**
 * Check if string length is within range
 */
export function isLengthInRange(value: any, min: number, max: number): value is string {
  return isString(value) && value.length >= min && value.length <= max;
}

/**
 * Check if array length is within range
 */
export function isArrayLengthInRange(value: any, min: number, max: number): value is any[] {
  return validateArray(value) && value.length >= min && value.length <= max;
}

/**
 * Check if value matches a regular expression
 */
export function matchesRegex(value: any, regex: RegExp): value is string {
  return isString(value) && regex.test(value);
}

/**
 * Check if object has all required keys
 */
export function hasKeys<T extends Record<string, any>>(
  value: any,
  keys: (keyof T)[]
): value is T {
  return validateObject(value) && keys.every(key => key in value);
}

/**
 * Check if object has at least one of the specified keys
 */
export function hasAnyKey<T extends Record<string, any>>(
  value: any,
  keys: (keyof T)[]
): value is T {
  return validateObject(value) && keys.some(key => key in value);
}

/**
 * Check if all values in array pass a predicate
 */
export function arrayEvery<T>(
  value: any,
  predicate: (item: T) => boolean
): value is T[] {
  return validateArray(value) && value.every(predicate);
}

/**
 * Check if some values in array pass a predicate
 */
export function arraySome<T>(
  value: any,
  predicate: (item: T) => boolean
): value is T[] {
  return validateArray(value) && value.some(predicate);
}

/**
 * Check if value is a valid credit card number (Luhn algorithm)
 */
export function isCreditCard(value: any): value is string {
  if (!isString(value)) return false;
  
  const sanitized = value.replace(/\D/g, '');
  if (sanitized.length < 13 || sanitized.length > 19) return false;
  
  let sum = 0;
  let isEven = false;
  
  for (let i = sanitized.length - 1; i >= 0; i--) {
    let digit = parseInt(sanitized[i], 10);
    
    if (isEven) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }
    
    sum += digit;
    isEven = !isEven;
  }
  
  return sum % 10 === 0;
}

/**
 * Check if string is a valid IP address
 */
export function isIpAddress(value: any): value is string {
  if (!isString(value)) return false;
  const ipRegex = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
  return ipRegex.test(value);
}

/**
 * Check if string is a valid MAC address
 */
export function isMacAddress(value: any): value is string {
  if (!isString(value)) return false;
  const macRegex = /^([0-9A-Fa-f]{2}[:-]){5}([0-9A-Fa-f]{2})$/;
  return macRegex.test(value);
}

/**
 * Check if value is a valid base64 string
 */
export function isBase64(value: any): value is string {
  if (!isString(value)) return false;
  const base64Regex = /^[A-Za-z0-9+/]*={0,2}$/;
  return base64Regex.test(value);
}
