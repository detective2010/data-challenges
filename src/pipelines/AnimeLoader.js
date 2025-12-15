import path from 'path';
import { CsvHandler } from '../utils/CsvHandler.js';

/**
 * Anime Loader - Loads transformed anime data into CSV storage
 * Part of the ETL pipeline for Challenge 3
 */
export class AnimeLoader {
  constructor(options = {}) {
    this.outputDir = options.outputDir || './output';
    this.csvPath = options.csvPath || path.join(this.outputDir, 'anime_data.csv');
  }

  /**
   * Load data to CSV file
   */
  load(data) {
    console.log(`\nLoading ${data.length} records to CSV: ${this.csvPath}`);

    const headers = [
      'title',
      'release_date',
      'release_year',
      'episodes',
      'studio',
      'type',
      'status',
      'score',
      'genres',
      'years_since_release',
      'url'
    ];

    const rows = data.map(item => [
      item.title,
      item.releaseDate,
      item.releaseYear || '',
      item.episodes || '',
      item.studio,
      item.type,
      item.status,
      item.score || '',
      item.genres,
      item.yearsSinceRelease || '',
      item.url || ''
    ]);

    CsvHandler.writeWithHeaders(this.csvPath, headers, rows);
    console.log(`CSV file created successfully!`);

    // Display summary
    console.log('\nTop 5 anime by score:');
    const sorted = [...data]
      .filter(d => d.score !== null)
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);

    sorted.forEach((anime, idx) => {
      console.log(`  ${idx + 1}. ${anime.title} (${anime.score}) - ${anime.studio} [${anime.releaseYear}]`);
    });

    return this.csvPath;
  }
}
