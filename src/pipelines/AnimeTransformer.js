import { DataTypeIdentifier } from '../utils/DataTypeIdentifier.js';

/**
 * Anime Transformer - Cleans and transforms scraped anime data
 * Part of the ETL pipeline for Challenge 3
 * Reuses DataTypeIdentifier from Challenge 2
 */
export class AnimeTransformer {
  constructor(options = {}) {
    this.currentYear = options.currentYear || new Date().getFullYear();

    // Studio name standardization mapping
    this.studioMappings = {
      'Bones': 'Bones',
      'BONES': 'Bones',
      'MAPPA': 'MAPPA',
      'Mappa': 'MAPPA',
      'Wit Studio': 'Wit Studio',
      'WIT STUDIO': 'Wit Studio',
      'Madhouse': 'Madhouse',
      'MADHOUSE': 'Madhouse',
      'Kyoto Animation': 'Kyoto Animation',
      'KyoAni': 'Kyoto Animation',
      'A-1 Pictures': 'A-1 Pictures',
      'A1 Pictures': 'A-1 Pictures',
      'ufotable': 'ufotable',
      'Ufotable': 'ufotable',
      'Toei Animation': 'Toei Animation',
      'Toei': 'Toei Animation',
      'Production I.G': 'Production I.G',
      'Production IG': 'Production I.G',
      'Sunrise': 'Sunrise',
      'SUNRISE': 'Sunrise',
      'Pierrot': 'Pierrot',
      'Studio Pierrot': 'Pierrot',
      'CloverWorks': 'CloverWorks',
      'Cloverworks': 'CloverWorks',
      'CoMix Wave Films': 'CoMix Wave Films',
      'Comix Wave Films': 'CoMix Wave Films',
      'Gainax': 'Gainax',
      'GAINAX': 'Gainax',
      'Trigger': 'Trigger',
      'TRIGGER': 'Trigger',
      'Studio Trigger': 'Trigger',
      'Shaft': 'Shaft',
      'SHAFT': 'Shaft',
      'White Fox': 'White Fox',
      'Whitefox': 'White Fox',
      'J.C.Staff': 'J.C.Staff',
      'JC Staff': 'J.C.Staff',
      'P.A.Works': 'P.A.Works',
      'PA Works': 'P.A.Works',
    };
  }

  /**
   * Standardize studio names
   */
  standardizeStudio(studio) {
    if (!studio) return null;

    // Split multiple studios and standardize each
    const studios = studio.split(',').map(s => s.trim());
    const standardized = studios.map(s => {
      return this.studioMappings[s] || s;
    });

    return standardized.join(', ');
  }

  /**
   * Calculate years since release
   */
  calculateYearsSinceRelease(releaseYear) {
    if (!releaseYear || typeof releaseYear !== 'number') return null;
    return this.currentYear - releaseYear;
  }

  /**
   * Handle missing values with defaults
   */
  handleMissingValues(data) {
    return {
      title: data.title || 'Unknown Title',
      releaseDate: data.releaseDate || 'Unknown',
      releaseYear: data.releaseYear || null,
      episodes: data.episodes || null,
      studio: data.studio || 'Unknown Studio',
      type: data.type || 'Unknown',
      status: data.status || 'Unknown',
      score: data.score || null,
      genres: data.genres || 'Unknown',
      url: data.url || null
    };
  }

  /**
   * Clean and validate data using DataTypeIdentifier
   */
  cleanData(data) {
    const cleaned = { ...data };

    // Validate and clean episodes
    if (cleaned.episodes !== null) {
      const identified = DataTypeIdentifier.identify(cleaned.episodes);
      if (identified.type === 'integer') {
        cleaned.episodes = identified.value;
      } else {
        cleaned.episodes = null;
      }
    }

    // Validate and clean score
    if (cleaned.score !== null) {
      const identified = DataTypeIdentifier.identify(cleaned.score);
      if (identified.type === 'integer' || identified.type === 'real_number') {
        cleaned.score = parseFloat(identified.value.toFixed(2));
      } else {
        cleaned.score = null;
      }
    }

    // Clean title - trim whitespace
    if (cleaned.title) {
      cleaned.title = cleaned.title.trim();
    }

    // Clean genres
    if (cleaned.genres) {
      cleaned.genres = cleaned.genres.trim();
    }

    return cleaned;
  }

  /**
   * Transform a single anime record
   */
  transformOne(rawData) {
    // Step 1: Handle missing values
    let data = this.handleMissingValues(rawData);

    // Step 2: Clean and validate data
    data = this.cleanData(data);

    // Step 3: Standardize studio names
    data.studio = this.standardizeStudio(data.studio);

    // Step 4: Add calculated field - years since release
    data.yearsSinceRelease = this.calculateYearsSinceRelease(data.releaseYear);

    return data;
  }

  /**
   * Transform all anime records
   */
  transform(rawDataArray) {
    console.log(`\nTransforming ${rawDataArray.length} anime records...`);

    const transformed = rawDataArray.map((data, index) => {
      const result = this.transformOne(data);
      console.log(`[${index + 1}] Transformed: ${result.title} (${result.yearsSinceRelease || 'N/A'} years old)`);
      return result;
    });

    // Summary statistics
    const withEpisodes = transformed.filter(d => d.episodes !== null).length;
    const withScore = transformed.filter(d => d.score !== null).length;
    const withYear = transformed.filter(d => d.releaseYear !== null).length;

    console.log(`\nTransformation Summary:`);
    console.log(`  Total records: ${transformed.length}`);
    console.log(`  With episodes: ${withEpisodes}`);
    console.log(`  With score: ${withScore}`);
    console.log(`  With release year: ${withYear}`);

    return transformed;
  }
}
