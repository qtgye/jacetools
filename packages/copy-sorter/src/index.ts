import * as fs from "fs/promises";
import * as path from "path";
import { exiftool, ExifDateTime } from "exiftool-vendored";

interface FileInfo {
  filePath: string;
  date?: Date;
  error?: string;
}

export class FileSorter {
  async extractDateFromFile(filePath: string): Promise<Date | undefined> {
    try {
      const metadata = await exiftool.read(filePath);
      
      // Try common date fields in order of preference
      const dateField =
        metadata.DateTimeOriginal ||
        metadata.CreateDate ||
        metadata.ModifyDate ||
        metadata.FileModifyDate ||
        metadata.DateTime;

      if (dateField) {
        // exiftool-vendored returns dates as Date objects or ExifDateTime
        if (dateField instanceof Date) {
          return dateField;
        }
        // ExifDateTime has a toDate() method or can be used directly
        if (dateField instanceof ExifDateTime) {
          return dateField.toDate ? dateField.toDate() : new Date(String(dateField));
        }
        // Fallback: try to parse as string
        const dateStr = String(dateField);
        const parsed = new Date(dateStr);
        if (!isNaN(parsed.getTime())) {
          return parsed;
        }
      }

      return undefined;
    } catch (error) {
      console.warn(`Could not extract metadata from ${filePath}:`, error);
      return undefined;
    }
  }

  async getFileDate(filePath: string): Promise<Date | undefined> {
    // Try metadata extraction first (for media files)
    const metadataDate = await this.extractDateFromFile(filePath);
    if (metadataDate) {
      return metadataDate;
    }

    // Fallback to file modification time
    try {
      const stats = await fs.stat(filePath);
      return new Date(stats.mtime);
    } catch (error) {
      console.warn(`Could not get file stats for ${filePath}:`, error);
      return undefined;
    }
  }

  formatDateFolder(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    return `${year}-${month}`;
  }

  async walkDirectory(dirPath: string): Promise<string[]> {
    const files: string[] = [];

    async function traverse(dir: string) {
      try {
        const entries = await fs.readdir(dir, { withFileTypes: true });

        for (const entry of entries) {
          const fullPath = path.join(dir, entry.name);

          if (entry.isSymbolicLink()) {
            console.warn(`⚠️  Skipping symlink: ${fullPath}`);
            continue;
          }

          if (entry.isDirectory()) {
            await traverse(fullPath);
          } else if (entry.isFile()) {
            files.push(fullPath);
          }
        }
      } catch (error) {
        console.error(`Error reading directory ${dir}:`, error);
      }
    }

    await traverse(dirPath);
    return files;
  }

  async copyAndSort(
    sourceDir: string,
    targetDir: string,
    onProgress?: (processed: number, total: number, file: string) => void
  ): Promise<{ success: number; failed: number; details: string[] }> {
    // Validate source directory
    try {
      const sourceStats = await fs.stat(sourceDir);
      if (!sourceStats.isDirectory()) {
        throw new Error("Source path is not a directory");
      }
    } catch (error) {
      throw new Error(`Invalid source directory: ${error}`);
    }

    // Create target directory if it doesn't exist
    await fs.mkdir(targetDir, { recursive: true });

    const files = await this.walkDirectory(sourceDir);
    const details: string[] = [];
    let successCount = 0;
    let failedCount = 0;

    for (let i = 0; i < files.length; i++) {
      const sourceFile = files[i];
      const relativePath = path.relative(sourceDir, sourceFile);

      if (onProgress) {
        onProgress(i + 1, files.length, relativePath);
      }

      try {
        const fileDate = await this.getFileDate(sourceFile);
        
        if (!fileDate) {
          throw new Error("Could not extract date from file");
        }

        const folderName = this.formatDateFolder(fileDate);
        const targetFolder = path.join(targetDir, folderName);
        const fileName = path.basename(sourceFile);
        const targetFile = path.join(targetFolder, fileName);

        // Create folder if it doesn't exist
        await fs.mkdir(targetFolder, { recursive: true });

        // Copy file
        await fs.copyFile(sourceFile, targetFile);
        successCount++;
        details.push(`✓ ${relativePath} → ${folderName}/${fileName}`);
      } catch (error) {
        failedCount++;
        details.push(
          `✗ ${relativePath} - ${error instanceof Error ? error.message : String(error)}`
        );
      }
    }

    return { success: successCount, failed: failedCount, details };
  }
}
