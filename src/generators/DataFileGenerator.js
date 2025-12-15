import { RandomGenerator } from '../utils/RandomGenerator.js';
import { CsvHandler } from '../utils/CsvHandler.js';

/**
 * Data File Generator - Creates large files with random data
 * Reusable across Challenge 1 and potentially Challenge 3
 */
export class DataFileGenerator {
  constructor(options = {}) {
    this.targetSizeMB = options.targetSizeMB || 10;
    this.maxItems = options.maxItems || null; // If set, limits total items generated
    this.outputPath = options.outputPath || './output/random_data.txt';
    this.batchSize = options.batchSize || 1000; // Items per batch write
  }

  /**
   * Generate a random data item as string
   */
  generateItem() {
    const item = RandomGenerator.randomDataItem();
    return typeof item === 'number' ? item.toString() : item;
  }

  /**
   * Generate the data file
   */
  async generate() {
    const targetSizeBytes = this.targetSizeMB * 1024 * 1024;

    console.log(`Starting data generation...`);
    console.log(`Target size: ${this.targetSizeMB}MB (${targetSizeBytes} bytes)`);
    console.log(`Output file: ${this.outputPath}`);

    // Delete existing file
    CsvHandler.deleteIfExists(this.outputPath);

    const writeStream = CsvHandler.createWriteStream(this.outputPath);
    let currentSize = 0;
    let itemCount = 0;
    let isFirst = true;

    const startTime = Date.now();

    return new Promise((resolve, reject) => {
      const writeChunk = () => {
        let batch = '';
        let batchItems = 0;

        const itemLimit = this.maxItems ? this.maxItems : Infinity;
        while (batchItems < this.batchSize && currentSize < targetSizeBytes && itemCount < itemLimit) {
          const item = this.generateItem();
          const separator = isFirst ? '' : ',';
          const chunk = separator + item;

          batch += chunk;
          currentSize += Buffer.byteLength(chunk, 'utf8');
          itemCount++;
          batchItems++;
          isFirst = false;

          if (currentSize >= targetSizeBytes) break;
        }

        if (batch) {
          const canContinue = writeStream.write(batch);
          if (!canContinue) {
            writeStream.once('drain', writeChunk);
            return;
          }
        }

        const shouldContinue = currentSize < targetSizeBytes && (!this.maxItems || itemCount < this.maxItems);
        if (shouldContinue) {
          setImmediate(writeChunk);
        } else {
          writeStream.end(() => {
            const elapsed = (Date.now() - startTime) / 1000;
            const actualSize = CsvHandler.getFileSizeMB(this.outputPath);

            console.log(`\nGeneration complete!`);
            console.log(`Items generated: ${itemCount.toLocaleString()}`);
            console.log(`Actual file size: ${actualSize.toFixed(2)}MB`);
            console.log(`Time elapsed: ${elapsed.toFixed(2)}s`);

            resolve({
              itemCount,
              fileSizeMB: actualSize,
              elapsedSeconds: elapsed,
              outputPath: this.outputPath
            });
          });
        }
      };

      writeStream.on('error', reject);
      writeChunk();
    });
  }
}
