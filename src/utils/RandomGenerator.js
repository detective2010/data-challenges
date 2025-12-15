/**
 * Reusable Random Generator utility class
 * Used across Challenge 1, 2, and 3 for consistent random data generation
 */
export class RandomGenerator {
  static ALPHABETS = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
  static ALPHANUMERIC = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

  /**
   * Generate a random integer between min and max (inclusive)
   */
  static randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  /**
   * Generate a random real number between min and max with specified decimals
   */
  static randomReal(min, max, decimals = 2) {
    const num = Math.random() * (max - min) + min;
    return parseFloat(num.toFixed(decimals));
  }

  /**
   * Generate a random alphabetical string
   */
  static randomAlphabetical(length = null) {
    const len = length || this.randomInt(3, 15);
    let result = '';
    for (let i = 0; i < len; i++) {
      result += this.ALPHABETS.charAt(this.randomInt(0, this.ALPHABETS.length - 1));
    }
    return result;
  }

  /**
   * Generate a random alphanumeric string with optional padding
   */
  static randomAlphanumeric(length = null, addPadding = false) {
    const len = length || this.randomInt(3, 15);
    let result = '';

    // Ensure at least one letter and one number for true alphanumeric
    result += this.ALPHABETS.charAt(this.randomInt(0, this.ALPHABETS.length - 1));
    result += this.randomInt(0, 9).toString();

    for (let i = 2; i < len; i++) {
      result += this.ALPHANUMERIC.charAt(this.randomInt(0, this.ALPHANUMERIC.length - 1));
    }

    // Shuffle the result
    result = result.split('').sort(() => Math.random() - 0.5).join('');

    if (addPadding) {
      const totalSpaces = this.randomInt(1, 10);
      const leadingSpaces = this.randomInt(0, totalSpaces);
      const trailingSpaces = totalSpaces - leadingSpaces;
      result = ' '.repeat(leadingSpaces) + result + ' '.repeat(trailingSpaces);
    }

    return result;
  }

  /**
   * Generate a random data item of any type
   */
  static randomDataItem() {
    const type = this.randomInt(1, 4);

    switch (type) {
      case 1: // Alphabetical string
        return this.randomAlphabetical();
      case 2: // Integer
        return this.randomInt(-100000, 100000);
      case 3: // Real number
        return this.randomReal(-100000, 100000, this.randomInt(1, 6));
      case 4: // Alphanumeric with padding
        return this.randomAlphanumeric(null, true);
      default:
        return this.randomAlphabetical();
    }
  }

  /**
   * Pick a random item from an array
   */
  static randomChoice(array) {
    return array[this.randomInt(0, array.length - 1)];
  }
}
