import { DataTypeIdentifier } from '../utils/DataTypeIdentifier.js';
import { CsvHandler } from '../utils/CsvHandler.js';

/**
 * Data File Processor - Parses and identifies data types from files
 * Reusable across Challenge 2 and Challenge 3
 */
export class DataFileProcessor {
  constructor(options = {}) {
    this.inputPath = options.inputPath;
    this.printToConsole = options.printToConsole ?? true;
    this.bufferSize = options.bufferSize || 64 * 1024; // 64KB chunks
  }


  /**
   * Process an individual item
   */
  processItem(rawValue, index) {
    const result = DataTypeIdentifier.identify(rawValue);

    if (this.printToConsole) {
      // Format output based on type
      let displayValue = result.value;

      if (result.type === 'alphanumeric') {
        // Show original with spaces for alphanumeric, then trimmed
        const original = result.originalValue;
        const leadingSpaces = original.length - original.trimStart().length;
        const trailingSpaces = original.length - original.trimEnd().length;

        if (leadingSpaces > 0 || trailingSpaces > 0) {
          console.log(
            `[${index + 1}] Type: ${result.type.toUpperCase()} | ` +
            `Original: "${original}" (${leadingSpaces} leading, ${trailingSpaces} trailing spaces) | ` +
            `Cleaned: "${displayValue}"`
          );
        } else {
          console.log(`[${index + 1}] Type: ${result.type.toUpperCase()} | Value: "${displayValue}"`);
        }
      } else if (result.type === 'alphabetical') {
        console.log(`[${index + 1}] Type: ${result.type.toUpperCase()} | Value: "${displayValue}"`);
      } else {
        console.log(`[${index + 1}] Type: ${result.type.toUpperCase()} | Value: ${displayValue}`);
      }
    }

    return result;
  }

  /**
   * Process the entire file
   */
  async process() {
    console.log(`Processing file: ${this.inputPath}`);
    console.log(`File size: ${CsvHandler.getFileSizeMB(this.inputPath).toFixed(2)}MB`);
    console.log('-'.repeat(60));

    const startTime = Date.now();
    const content = CsvHandler.readFile(this.inputPath);

    const stats = {
      alphabetical: 0,
      integer: 0,
      real_number: 0,
      alphanumeric: 0,
      unknown: 0,
      total: 0
    };

    const results = [];

    CsvHandler.parseValues(content, (item, index) => {
      const result = this.processItem(item, index);
      results.push(result);
      stats[result.type]++;
      stats.total++;
    });

    const elapsed = (Date.now() - startTime) / 1000;

    console.log('\n' + '='.repeat(60));
    console.log('PROCESSING SUMMARY');
    console.log('='.repeat(60));
    console.log(`Total items processed: ${stats.total.toLocaleString()}`);
    console.log(`Alphabetical strings: ${stats.alphabetical.toLocaleString()}`);
    console.log(`Integers: ${stats.integer.toLocaleString()}`);
    console.log(`Real numbers: ${stats.real_number.toLocaleString()}`);
    console.log(`Alphanumeric strings: ${stats.alphanumeric.toLocaleString()}`);
    if (stats.unknown > 0) {
      console.log(`Unknown types: ${stats.unknown.toLocaleString()}`);
    }
    console.log(`Time elapsed: ${elapsed.toFixed(2)}s`);

    return { stats, results, elapsedSeconds: elapsed };
  }

  /**
   * Process file with limited console output (for large files)
   */
  async processSample(sampleSize = 100) {
    console.log(`Processing file (showing first ${sampleSize} items): ${this.inputPath}`);
    console.log(`File size: ${CsvHandler.getFileSizeMB(this.inputPath).toFixed(2)}MB`);
    console.log('-'.repeat(60));

    const startTime = Date.now();
    const content = CsvHandler.readFile(this.inputPath);

    const stats = {
      alphabetical: 0,
      integer: 0,
      real_number: 0,
      alphanumeric: 0,
      unknown: 0,
      total: 0
    };

    let printedCount = 0;
    const originalPrintSetting = this.printToConsole;

    CsvHandler.parseValues(content, (item, index) => {
      // Only print first N items
      this.printToConsole = printedCount < sampleSize;

      const result = DataTypeIdentifier.identify(item);

      if (this.printToConsole) {
        this.processItem(item, index);
        printedCount++;

        if (printedCount === sampleSize) {
          console.log('\n... (continuing to process remaining items silently) ...\n');
        }
      }

      stats[result.type]++;
      stats.total++;
    });

    this.printToConsole = originalPrintSetting;

    const elapsed = (Date.now() - startTime) / 1000;

    console.log('\n' + '='.repeat(60));
    console.log('PROCESSING SUMMARY');
    console.log('='.repeat(60));
    console.log(`Total items processed: ${stats.total.toLocaleString()}`);
    console.log(`Alphabetical strings: ${stats.alphabetical.toLocaleString()}`);
    console.log(`Integers: ${stats.integer.toLocaleString()}`);
    console.log(`Real numbers: ${stats.real_number.toLocaleString()}`);
    console.log(`Alphanumeric strings: ${stats.alphanumeric.toLocaleString()}`);
    if (stats.unknown > 0) {
      console.log(`Unknown types: ${stats.unknown.toLocaleString()}`);
    }
    console.log(`Time elapsed: ${elapsed.toFixed(2)}s`);

    return { stats, elapsedSeconds: elapsed };
  }
}
