import fs from 'fs';
import path from 'path';
import { createReadStream, createWriteStream } from 'fs';
import readline from 'readline';

/**
 * Reusable File Handler utility class
 * Used across all challenges for consistent file operations
 */
export class FileHandler {
  /**
   * Ensure a directory exists
   */
  static ensureDir(dirPath) {
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
    }
  }

  /**
   * Write content to a file (overwrite)
   */
  static writeFile(filePath, content) {
    this.ensureDir(path.dirname(filePath));
    fs.writeFileSync(filePath, content, 'utf8');
  }

  /**
   * Append content to a file
   */
  static appendFile(filePath, content) {
    this.ensureDir(path.dirname(filePath));
    fs.appendFileSync(filePath, content, 'utf8');
  }

  /**
   * Read entire file content
   */
  static readFile(filePath) {
    return fs.readFileSync(filePath, 'utf8');
  }

  /**
   * Get file size in bytes
   */
  static getFileSize(filePath) {
    const stats = fs.statSync(filePath);
    return stats.size;
  }

  /**
   * Get file size in MB
   */
  static getFileSizeMB(filePath) {
    return this.getFileSize(filePath) / (1024 * 1024);
  }

  /**
   * Create a write stream for large files
   */
  static createWriteStream(filePath) {
    this.ensureDir(path.dirname(filePath));
    return createWriteStream(filePath, { encoding: 'utf8' });
  }

  /**
   * Create a read stream for large files
   */
  static createReadStream(filePath) {
    return createReadStream(filePath, { encoding: 'utf8' });
  }

  /**
   * Read file line by line (for large files)
   */
  static async readLineByLine(filePath, callback) {
    const fileStream = createReadStream(filePath);
    const rl = readline.createInterface({
      input: fileStream,
      crlfDelay: Infinity
    });

    for await (const line of rl) {
      await callback(line);
    }
  }

  /**
   * Check if file exists
   */
  static exists(filePath) {
    return fs.existsSync(filePath);
  }

  /**
   * Delete a file if it exists
   */
  static deleteIfExists(filePath) {
    if (this.exists(filePath)) {
      fs.unlinkSync(filePath);
    }
  }

  /**
   * Write data to CSV file
   */
  static writeCSV(filePath, headers, rows) {
    const csvContent = [
      headers.join(','),
      ...rows.map(row =>
        row.map(cell => {
          // Escape cells that contain commas or quotes
          if (typeof cell === 'string' && (cell.includes(',') || cell.includes('"') || cell.includes('\n'))) {
            return `"${cell.replace(/"/g, '""')}"`;
          }
          return cell;
        }).join(',')
      )
    ].join('\n');

    this.writeFile(filePath, csvContent);
  }

  /**
   * Read CSV file and return as array of objects
   */
  static readCSV(filePath) {
    const content = this.readFile(filePath);
    const lines = content.split('\n').filter(line => line.trim());

    if (lines.length === 0) return [];

    const headers = lines[0].split(',').map(h => h.trim());
    const rows = [];

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',');
      const row = {};
      headers.forEach((header, index) => {
        row[header] = values[index]?.trim() || '';
      });
      rows.push(row);
    }

    return rows;
  }
}
