/**
 * Reusable Data Type Identifier utility class
 * Used across Challenge 2 and 3 for consistent type detection
 */
export class DataTypeIdentifier {
  /**
   * Check if string contains only alphabetical characters
   */
  static isAlphabetical(str) {
    if (typeof str !== 'string') return false;
    return /^[a-zA-Z]+$/.test(str);
  }

  /**
   * Check if value is an integer (whole number)
   */
  static isInteger(value) {
    if (typeof value === 'number') {
      return Number.isInteger(value);
    }
    if (typeof value === 'string') {
      const trimmed = value.trim();
      // Match optional negative sign followed by digits
      if (!/^-?\d+$/.test(trimmed)) return false;
      const num = parseInt(trimmed, 10);
      return !isNaN(num) && num.toString() === trimmed;
    }
    return false;
  }

  /**
   * Check if value is a real number (has decimal point)
   */
  static isRealNumber(value) {
    if (typeof value === 'number') {
      return !Number.isInteger(value);
    }
    if (typeof value === 'string') {
      const trimmed = value.trim();
      // Must contain a decimal point and be a valid number
      if (!/^-?\d+\.\d+$/.test(trimmed)) return false;
      const num = parseFloat(trimmed);
      return !isNaN(num);
    }
    return false;
  }

  /**
   * Check if string is alphanumeric (contains both letters and numbers)
   */
  static isAlphanumeric(str) {
    if (typeof str !== 'string') return false;
    const trimmed = str.trim();
    // Must contain at least one letter and one digit
    const hasLetter = /[a-zA-Z]/.test(trimmed);
    const hasDigit = /\d/.test(trimmed);
    const onlyAlphanumeric = /^[a-zA-Z0-9]+$/.test(trimmed);
    return hasLetter && hasDigit && onlyAlphanumeric;
  }

  /**
   * Identify the data type of a value
   * @returns {object} { type: string, value: any, originalValue: any }
   */
  static identify(value) {
    const originalValue = value;

    // Handle numbers directly
    if (typeof value === 'number') {
      if (Number.isInteger(value)) {
        return { type: 'integer', value, originalValue };
      } else {
        return { type: 'real_number', value, originalValue };
      }
    }

    // Handle strings
    if (typeof value === 'string') {
      const trimmed = value.trim();

      // Check if it's a number string
      if (this.isInteger(trimmed)) {
        return { type: 'integer', value: parseInt(trimmed, 10), originalValue };
      }

      if (this.isRealNumber(trimmed)) {
        return { type: 'real_number', value: parseFloat(trimmed), originalValue };
      }

      // Check if alphanumeric (must check before alphabetical)
      if (this.isAlphanumeric(trimmed)) {
        return { type: 'alphanumeric', value: trimmed, originalValue };
      }

      // Check if purely alphabetical
      if (this.isAlphabetical(trimmed)) {
        return { type: 'alphabetical', value: trimmed, originalValue };
      }

      // Unknown type
      return { type: 'unknown', value: trimmed, originalValue };
    }

    return { type: 'unknown', value, originalValue };
  }

  /**
   * Process and identify multiple values
   */
  static identifyAll(values) {
    return values.map(value => this.identify(value));
  }
}
