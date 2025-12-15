/**
 * Challenge 2: Data Processing
 * Ingests the file from Challenge 1, parses each object,
 * identifies its data type, and prints to console
 *
 * For alphanumeric strings, removes leading/trailing spaces
 */

import path from 'path';
import { fileURLToPath } from 'url';
import { DataFileProcessor } from './processors/DataFileProcessor.js';
import { FileHandler } from './utils/FileHandler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function main() {
  console.log('='.repeat(60));
  console.log('CHALLENGE 2: Data Processing');
  console.log('='.repeat(60));

  const inputPath = path.join(__dirname, '../output/random_data.csv');

  // Check if input file exists
  if (!FileHandler.exists(inputPath)) {
    console.error(`Error: Input file not found at ${inputPath}`);
    console.error('Please run Challenge 1 first: npm run challenge1');
    process.exit(1);
  }

  const processor = new DataFileProcessor({
    inputPath,
    printToConsole: true
  });

  try {
    // Use sample processing to avoid flooding console with millions of lines
    // Change to process() if you want full output
    const result = await processor.processSample(50);
    return result;
  } catch (error) {
    console.error('Error during processing:', error.message);
    process.exit(1);
  }
}

main();
