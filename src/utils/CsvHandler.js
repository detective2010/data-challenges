import fs from 'fs';
import path from 'path';
import { createReadStream, createWriteStream } from 'fs';

/**
 * CSV Handler utility class
 * General-purpose CSV read/write operations for all challenges
 */
export class CsvHandler {
  /**
   * Ensure a directory exists
   */
  static ensureDir(dirPath) {
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
    }
  }

  /**
   * Escape a CSV cell value (handles commas, quotes, newlines)
   */
  static escapeCell(cell) {
    if (cell === null || cell === undefined) {
      return '';
    }
    const str = String(cell);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  }

  /**
   * Parse a CSV line handling quoted values
   */
  static parseLine(line) {
    const values = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];

      if (inQuotes) {
        if (char === '"') {
          if (line[i + 1] === '"') {
            current += '"';
            i++;
          } else {
            inQuotes = false;
          }
        } else {
          current += char;
        }
      } else {
        if (char === '"') {
          inQuotes = true;
        } else if (char === ',') {
          values.push(current.trim());
          current = '';
        } else {
          current += char;
        }
      }
    }
    values.push(current.trim());

    return values;
  }

  /**
   * Write structured CSV with headers
   * @param {string} filePath - Output file path
   * @param {string[]} headers - Column headers
   * @param {Array<Array>} rows - Array of row arrays
   */
  static writeWithHeaders(filePath, headers, rows) {
    this.ensureDir(path.dirname(filePath));

    const csvContent = [
      headers.map(h => this.escapeCell(h)).join(','),
      ...rows.map(row => row.map(cell => this.escapeCell(cell)).join(','))
    ].join('\n');

    fs.writeFileSync(filePath, csvContent, 'utf8');
  }

  /**
   * Read structured CSV with headers
   * @param {string} filePath - Input file path
   * @returns {Array<Object>} Array of objects with header keys
   */
  static readWithHeaders(filePath) {
    const content = fs.readFileSync(filePath, 'utf8');
    const lines = content.split('\n').filter(line => line.trim());

    if (lines.length === 0) return [];

    const headers = this.parseLine(lines[0]);
    const rows = [];

    for (let i = 1; i < lines.length; i++) {
      const values = this.parseLine(lines[i]);
      const row = {};
      headers.forEach((header, index) => {
        row[header] = values[index] || '';
      });
      rows.push(row);
    }

    return rows;
  }

  /**
   * Write simple comma-separated values (no headers)
   * @param {string} filePath - Output file path
   * @param {Array} values - Array of values to write
   */
  static writeValues(filePath, values) {
    this.ensureDir(path.dirname(filePath));
    const content = values.map(v => this.escapeCell(v)).join(',');
    fs.writeFileSync(filePath, content, 'utf8');
  }

  /**
   * Read simple comma-separated values (no headers)
   * @param {string} filePath - Input file path
   * @returns {string[]} Array of values
   */
  static readValues(filePath) {
    const content = fs.readFileSync(filePath, 'utf8');
    return this.parseLine(content);
  }

  /**
   * Create a write stream for large CSV files
   * @param {string} filePath - Output file path
   * @returns {WriteStream} Node.js write stream
   */
  static createWriteStream(filePath) {
    this.ensureDir(path.dirname(filePath));
    return createWriteStream(filePath, { encoding: 'utf8' });
  }

  /**
   * Create a read stream for large CSV files
   * @param {string} filePath - Input file path
   * @returns {ReadStream} Node.js read stream
   */
  static createReadStream(filePath) {
    return createReadStream(filePath, { encoding: 'utf8' });
  }

  /**
   * Stream write values with comma separator (for large files)
   * @param {WriteStream} stream - Write stream
   * @param {any} value - Value to write
   * @param {boolean} isFirst - Whether this is the first value
   */
  static streamWriteValue(stream, value, isFirst = false) {
    const separator = isFirst ? '' : ',';
    stream.write(separator + this.escapeCell(value));
  }

  /**
   * Parse comma-separated content by streaming through characters
   * @param {string} content - CSV content
   * @param {Function} onItem - Callback for each item (value, index)
   * @returns {number} Total item count
   */
  static parseValues(content, onItem) {
    let buffer = '';
    let itemCount = 0;
    let inQuotes = false;

    for (const char of content) {
      if (inQuotes) {
        if (char === '"') {
          inQuotes = false;
        } else {
          buffer += char;
        }
      } else {
        if (char === '"') {
          inQuotes = true;
        } else if (char === ',') {
          if (buffer.length > 0) {
            onItem(buffer, itemCount);
            itemCount++;
          }
          buffer = '';
        } else {
          buffer += char;
        }
      }
    }

    // Don't forget the last item
    if (buffer.length > 0) {
      onItem(buffer, itemCount);
      itemCount++;
    }

    return itemCount;
  }

  /**
   * Read raw file content
   * @param {string} filePath - Input file path
   * @returns {string} File content
   */
  static readFile(filePath) {
    return fs.readFileSync(filePath, 'utf8');
  }

  /**
   * Check if file exists
   */
  static exists(filePath) {
    return fs.existsSync(filePath);
  }

  /**
   * Delete file if it exists
   */
  static deleteIfExists(filePath) {
    if (this.exists(filePath)) {
      fs.unlinkSync(filePath);
    }
  }

  /**
   * Get file size in bytes
   */
  static getFileSize(filePath) {
    return fs.statSync(filePath).size;
  }

  /**
   * Get file size in MB
   */
  static getFileSizeMB(filePath) {
    return this.getFileSize(filePath) / (1024 * 1024);
  }
}
