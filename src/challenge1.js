/**
 * Challenge 1: Data Generation
 * Creates a 10MB text file with random objects separated by commas
 *
 * Data types generated:
 * - Alphabetical strings (only letters)
 * - Integers (whole numbers)
 * - Real numbers (decimals)
 * - Alphanumeric strings (letters + numbers with random padding)
 */

import path from 'path';
import { fileURLToPath } from 'url';
import { DataFileGenerator } from './generators/DataFileGenerator.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function main() {
  console.log('='.repeat(60));
  console.log('CHALLENGE 1: Data Generation');
  console.log('='.repeat(60));

  const generator = new DataFileGenerator({
    targetSizeMB: 10,
    outputPath: path.join(__dirname, '../output/random_data.csv'),
    batchSize: 5000
  });

  try {
    const result = await generator.generate();
    console.log('\nOutput file ready for Challenge 2!');
    return result;
  } catch (error) {
    console.error('Error during generation:', error.message);
    process.exit(1);
  }
}

main();
