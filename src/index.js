/**
 * Data Challenges - Main Entry Point
 *
 * This module exports all reusable components that can be used
 * across challenges and in new projects.
 *
 * BONUS CHALLENGE: Reusable Architecture
 * The utilities (RandomGenerator, DataTypeIdentifier, FileHandler)
 * are designed to be reusable across all challenges.
 */

// Utilities - Reusable across all challenges
export { RandomGenerator } from './utils/RandomGenerator.js';
export { DataTypeIdentifier } from './utils/DataTypeIdentifier.js';
export { FileHandler } from './utils/FileHandler.js';

// Generators - Challenge 1
export { DataFileGenerator } from './generators/DataFileGenerator.js';

// Processors - Challenge 2
export { DataFileProcessor } from './processors/DataFileProcessor.js';

// Pipelines - Challenge 3
export { AnimeScraper } from './pipelines/AnimeScraper.js';
export { AnimeTransformer } from './pipelines/AnimeTransformer.js';
export { AnimeLoader } from './pipelines/AnimeLoader.js';
