/**
 * Challenge 3: Anime Data Pipeline
 * Full ETL pipeline using Puppeteer to scrape MyAnimeList
 *
 * Extract: Scrape anime data from MyAnimeList (title, episodes, studio, release date, score, genres)
 * Transform: Clean data, standardize studio names, calculate years since release
 * Load: Store in CSV file
 */

import path from 'path';
import { fileURLToPath } from 'url';
import { AnimeScraper } from './pipelines/AnimeScraper.js';
import { AnimeTransformer } from './pipelines/AnimeTransformer.js';
import { AnimeLoader } from './pipelines/AnimeLoader.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function main() {
  console.log('='.repeat(60));
  console.log('CHALLENGE 3: Anime Data Pipeline (ETL)');
  console.log('='.repeat(60));

  const startTime = Date.now();
  const outputDir = path.join(__dirname, '../output');

  // Configuration
  const ANIME_LIMIT = 15; // Number of anime to scrape (adjust as needed)

  try {
    // ========================================
    // EXTRACT: Scrape data from MyAnimeList
    // ========================================
    console.log('\n' + '='.repeat(40));
    console.log('PHASE 1: EXTRACT');
    console.log('='.repeat(40));

    const scraper = new AnimeScraper({
      delay: 2500, // Be respectful to the server
      headless: true // Set to false to see browser
    });

    const rawData = await scraper.extract(ANIME_LIMIT);
    console.log(`\nExtracted ${rawData.length} anime records`);

    if (rawData.length === 0) {
      console.error('No data extracted. Exiting.');
      process.exit(1);
    }

    // ========================================
    // TRANSFORM: Clean and process data
    // ========================================
    console.log('\n' + '='.repeat(40));
    console.log('PHASE 2: TRANSFORM');
    console.log('='.repeat(40));

    const transformer = new AnimeTransformer();
    const transformedData = transformer.transform(rawData);

    // ========================================
    // LOAD: Store data in CSV
    // ========================================
    console.log('\n' + '='.repeat(40));
    console.log('PHASE 3: LOAD');
    console.log('='.repeat(40));

    const loader = new AnimeLoader({
      outputDir,
      csvPath: path.join(outputDir, 'anime_data.csv')
    });

    const csvPath = loader.load(transformedData);

    // ========================================
    // SUMMARY
    // ========================================
    const elapsed = (Date.now() - startTime) / 1000;

    console.log('\n' + '='.repeat(60));
    console.log('PIPELINE COMPLETE');
    console.log('='.repeat(60));
    console.log(`Total records processed: ${transformedData.length}`);
    console.log(`CSV output: ${csvPath}`);
    console.log(`Total time: ${elapsed.toFixed(2)}s`);

    // Show final data sample
    console.log('\n--- Sample Output ---');
    transformedData.slice(0, 3).forEach((anime, idx) => {
      console.log(`\n${idx + 1}. ${anime.title}`);
      console.log(`   Release: ${anime.releaseDate} (${anime.yearsSinceRelease} years ago)`);
      console.log(`   Episodes: ${anime.episodes || 'N/A'}`);
      console.log(`   Studio: ${anime.studio}`);
      console.log(`   Score: ${anime.score || 'N/A'}`);
      console.log(`   Genres: ${anime.genres}`);
    });

    return { transformedData, csvPath };

  } catch (error) {
    console.error('\nPipeline error:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

main();
