# Data Challenges - Node.js

A comprehensive data processing project featuring random data generation, type identification, and an anime ETL pipeline using Puppeteer.

## Project Structure

```
data-challenges/
├── src/
│   ├── utils/                  # Reusable utilities (Bonus Challenge)
│   │   ├── RandomGenerator.js  # Random data generation
│   │   ├── DataTypeIdentifier.js # Type detection & validation
│   │   └── FileHandler.js      # File I/O operations
│   ├── generators/
│   │   └── DataFileGenerator.js # Challenge 1 implementation
│   ├── processors/
│   │   └── DataFileProcessor.js # Challenge 2 implementation
│   ├── pipelines/
│   │   ├── AnimeScraper.js     # ETL Extract (Puppeteer)
│   │   ├── AnimeTransformer.js # ETL Transform
│   │   └── AnimeLoader.js      # ETL Load (CSV)
│   ├── challenge1.js           # Run Challenge 1
│   ├── challenge2.js           # Run Challenge 2
│   ├── challenge3.js           # Run Challenge 3
│   └── index.js                # Main exports
├── output/                     # Generated files
├── package.json
└── README.md
```

## Installation

```bash
cd C:/mohanadworkspace/data-challenges
npm install
```

## Running the Challenges

### Challenge 1: Data Generation
Creates a 10MB text file with random comma-separated values.

```bash
npm run challenge1
```

**Output:** `output/random_data.txt`

Data types generated:
- Alphabetical strings (only letters)
- Integers (whole numbers)
- Real numbers (decimals)
- Alphanumeric strings (with random leading/trailing spaces)

### Challenge 2: Data Processing
Parses the generated file and identifies each data type.

```bash
npm run challenge2
```

**Output:** Console output showing each item with its identified type.

### Challenge 3: Anime Data Pipeline (ETL)
Scrapes MyAnimeList using Puppeteer, transforms the data, and loads it.

```bash
npm run challenge3
```

**Output:** `output/anime_data.csv`

**Data Points Collected:**
- Title
- Release Date
- Number of Episodes
- Studio
- Score
- Genres
- Type (TV, Movie, OVA)
- Status

**Transformations Applied:**
- Missing value handling
- Studio name standardization
- Calculated field: Years since release

### Run All Challenges
```bash
npm run all
```

## Bonus: Reusable Architecture

The codebase is designed with reusability in mind. The utilities in `src/utils/` are shared across all challenges:

### RandomGenerator
```javascript
import { RandomGenerator } from './src/index.js';

// Generate random values
RandomGenerator.randomInt(1, 100);
RandomGenerator.randomReal(0, 1, 2);
RandomGenerator.randomAlphabetical(10);
RandomGenerator.randomAlphanumeric(8, true); // with padding
RandomGenerator.randomDataItem(); // random type
```

### DataTypeIdentifier
```javascript
import { DataTypeIdentifier } from './src/index.js';

// Identify data types
DataTypeIdentifier.identify('hello');     // { type: 'alphabetical', value: 'hello' }
DataTypeIdentifier.identify('123');       // { type: 'integer', value: 123 }
DataTypeIdentifier.identify('3.14');      // { type: 'real_number', value: 3.14 }
DataTypeIdentifier.identify('  abc123 '); // { type: 'alphanumeric', value: 'abc123' }
```

### FileHandler
```javascript
import { FileHandler } from './src/index.js';

// File operations
FileHandler.writeFile(path, content);
FileHandler.readFile(path);
FileHandler.writeCSV(path, headers, rows);
FileHandler.getFileSizeMB(path);
```

## Extending for New Use Cases

The architecture allows easy extension:

```javascript
import {
  RandomGenerator,
  DataTypeIdentifier,
  FileHandler
} from './src/index.js';

// Create a custom data generator
class CustomGenerator {
  generate() {
    const items = [];
    for (let i = 0; i < 1000; i++) {
      items.push(RandomGenerator.randomDataItem());
    }
    return items;
  }
}

// Process and identify types
const generator = new CustomGenerator();
const data = generator.generate();
const identified = DataTypeIdentifier.identifyAll(data);

// Save results
FileHandler.writeFile('./output/custom.json', JSON.stringify(identified, null, 2));
```

## Notes

- Challenge 3 uses Puppeteer with headless Chrome
- MyAnimeList scraping includes delays to be respectful to the server
- All challenges handle edge cases and provide detailed console output
