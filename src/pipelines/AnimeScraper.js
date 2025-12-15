import puppeteer from 'puppeteer';

/**
 * Anime Scraper using Puppeteer - Extracts anime data from MyAnimeList
 * Part of the ETL pipeline for Challenge 3
 */
export class AnimeScraper {
  constructor(options = {}) {
    this.baseUrl = options.baseUrl || 'https://myanimelist.net';
    this.delay = options.delay || 2000; // Delay between requests to be respectful
    this.headless = options.headless ?? true;
    this.browser = null;
    this.page = null;
  }

  /**
   * Sleep for specified milliseconds
   */
  async sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Initialize the browser
   */
  async init() {
    console.log('Launching Puppeteer browser...');
    this.browser = await puppeteer.launch({
      headless: this.headless,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    this.page = await this.browser.newPage();

    // Set user agent to avoid being blocked
    await this.page.setUserAgent(
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
    );

    // Set viewport
    await this.page.setViewport({ width: 1920, height: 1080 });
  }

  /**
   * Close the browser
   */
  async close() {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
      this.page = null;
    }
  }

  /**
   * Navigate to a page and wait for content
   */
  async navigateTo(url) {
    try {
      await this.page.goto(url, {
        waitUntil: 'networkidle2',
        timeout: 30000
      });
      return true;
    } catch (error) {
      console.error(`Failed to navigate to ${url}: ${error.message}`);
      return false;
    }
  }

  /**
   * Extract anime details from a MAL anime page
   */
  async parseAnimeDetails(url) {
    const success = await this.navigateTo(url);
    if (!success) return null;

    await this.sleep(1000); // Wait for dynamic content

    const details = await this.page.evaluate(() => {
      // Extract title - try multiple selectors
      const titleEl = document.querySelector('h1.title-name strong') ||
                      document.querySelector('h1.title-name') ||
                      document.querySelector('h1 span[itemprop="name"]') ||
                      document.querySelector('.title-name') ||
                      document.querySelector('h1');
      const title = titleEl ? titleEl.textContent.trim() : 'Unknown';

      // Helper to find info by label in sidebar
      const findInfo = (label) => {
        const sidebar = document.querySelector('.leftside');
        if (!sidebar) return null;

        const spans = sidebar.querySelectorAll('span');
        for (const span of spans) {
          if (span.textContent.includes(label + ':')) {
            const parent = span.parentElement;
            let text = parent.textContent.replace(label + ':', '').trim();
            return text || null;
          }
        }
        return null;
      };

      // Extract aired date
      const airedText = findInfo('Aired');
      let releaseDate = null;
      let releaseYear = null;

      if (airedText) {
        const yearMatch = airedText.match(/(\d{4})/);
        if (yearMatch) {
          releaseYear = parseInt(yearMatch[1]);
          releaseDate = airedText.split(' to ')[0].trim();
        }
      }

      // Extract episodes
      let episodesText = findInfo('Episodes');
      let episodes = null;
      if (episodesText && episodesText !== 'Unknown') {
        episodes = parseInt(episodesText) || null;
      }

      // Extract studio(s)
      const studios = [];
      const studioSection = document.querySelector('.leftside');
      if (studioSection) {
        const spans = studioSection.querySelectorAll('span');
        for (const span of spans) {
          if (span.textContent.includes('Studios:') || span.textContent.includes('Studio:')) {
            const links = span.parentElement.querySelectorAll('a');
            links.forEach(link => {
              if (link.textContent.trim()) {
                studios.push(link.textContent.trim());
              }
            });
            break;
          }
        }
      }

      // Extract type
      const type = findInfo('Type');

      // Extract status
      const status = findInfo('Status');

      // Extract score
      let score = null;
      const scoreEl = document.querySelector('span[itemprop="ratingValue"]') ||
                      document.querySelector('.score-label');
      if (scoreEl) {
        const scoreText = scoreEl.textContent.trim();
        if (scoreText && scoreText !== 'N/A') {
          score = parseFloat(scoreText) || null;
        }
      }

      // Extract genres
      const genres = [];
      document.querySelectorAll('span[itemprop="genre"]').forEach(el => {
        genres.push(el.textContent.trim());
      });

      return {
        title,
        releaseDate,
        releaseYear,
        episodes,
        studio: studios.join(', ') || null,
        type,
        status,
        score,
        genres: genres.join(', ') || null
      };
    });

    return { ...details, url };
  }

  /**
   * Get top anime list from MAL
   */
  async getTopAnimeList(limit = 25) {
    console.log(`\nFetching top ${limit} anime from MyAnimeList...`);

    const animeList = [];
    const perPage = 50;
    let offset = 0;

    while (animeList.length < limit) {
      const url = `${this.baseUrl}/topanime.php?limit=${offset}`;
      console.log(`Fetching page: ${url}`);

      const success = await this.navigateTo(url);
      if (!success) break;

      await this.sleep(1500);

      const pageAnime = await this.page.evaluate(() => {
        const results = [];
        const rows = document.querySelectorAll('.ranking-list, tr.ranking-list');

        rows.forEach(row => {
          // Try multiple selectors for title link
          const titleLink = row.querySelector('.title a.hoverinfo_trigger') ||
                           row.querySelector('.title a') ||
                           row.querySelector('td.title a') ||
                           row.querySelector('a[href*="/anime/"]');
          if (titleLink) {
            results.push({
              title: titleLink.textContent.trim(),
              url: titleLink.href
            });
          }
        });

        return results;
      });

      animeList.push(...pageAnime);
      console.log(`  Found ${pageAnime.length} anime on this page (total: ${animeList.length})`);

      offset += perPage;

      if (animeList.length >= limit) break;
      await this.sleep(this.delay);
    }

    return animeList.slice(0, limit);
  }

  /**
   * Scrape detailed information for a list of anime
   */
  async scrapeAnimeDetails(animeList) {
    console.log(`\nScraping details for ${animeList.length} anime...`);
    const results = [];

    for (let i = 0; i < animeList.length; i++) {
      const anime = animeList[i];
      console.log(`[${i + 1}/${animeList.length}] Scraping: ${anime.title}`);

      const details = await this.parseAnimeDetails(anime.url);
      if (details) {
        // Use title from list if detail page extraction failed
        if (!details.title || details.title === 'Unknown') {
          details.title = anime.title;
        }
        results.push(details);
        console.log(`  -> ${details.title}: Episodes: ${details.episodes || 'N/A'}, Studio: ${details.studio || 'N/A'}, Year: ${details.releaseYear || 'N/A'}`);
      }

      await this.sleep(this.delay);
    }

    return results;
  }

  /**
   * Full extraction process
   */
  async extract(limit = 25) {
    try {
      await this.init();
      const animeList = await this.getTopAnimeList(limit);
      const detailedData = await this.scrapeAnimeDetails(animeList);
      return detailedData;
    } finally {
      await this.close();
    }
  }
}
