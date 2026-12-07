# @jacetools/copy-sorter

A CLI tool that copies and sorts files into year-month folders based on file metadata (date taken for photos/videos, or file modification date as fallback).

## Installation & Running

### Option 1: Use with npx (Recommended - No Installation)

```bash
npx @jacetools/copy-sorter [sourceFolder] [targetFolder]
```

This requires no installation and always runs the latest version.

> ⚠️ **Note**: This only works after the package is published to npm. For development before publishing, use Option 3.

### Option 2: Install Globally (After Publishing)

```bash
npm install -g @jacetools/copy-sorter
```

Then run:
```bash
copy-sorter [sourceFolder] [targetFolder]
```

### Option 3: Local Development (Before Publishing)

For developers working on the monorepo locally:

```bash
# From monorepo root (jace-tools/)
npm install              # Install once
npm run build           # Build after code changes

# Run in development mode
npm run -w packages/copy-sorter dev -- [sourceFolder] [targetFolder]

# Or run built version
node packages/copy-sorter/dist/bin/cli.js [sourceFolder] [targetFolder]
```

## Usage

### Interactive Mode (Recommended for First Time)

If you don't provide arguments, the tool will prompt you:

```bash
# Using npx (after publishing)
npx @jacetools/copy-sorter

# Or in local development
npm run -w packages/copy-sorter dev
```

Output:
```
No source folder provided.
Enter source folder path: /path/to/photos
No target folder provided.
Enter target folder path: /path/to/sorted-photos

📁 Starting file sort operation...

Source: /path/to/photos
Target: /path/to/sorted-photos

[100%] Processing: last-file.jpg
✓ Success: 42 files copied
✗ Failed: 0 files
```

### Command Line Mode

Provide both source and target as arguments:

```bash
# Copy and sort files
npx @jacetools/copy-sorter ~/Pictures ~/Pictures-Sorted

# Show detailed output
npx @jacetools/copy-sorter ~/Pictures ~/Pictures-Sorted --verbose
```

### With Verbose Output

The `--verbose` or `-v` flag shows details for each file processed:

```bash
npx @jacetools/copy-sorter ~/Photos ~/Photos-Sorted --verbose
```

Output:
```
[100%] Processing: photo-2024-01-15.jpg
✓ Success: 42 files copied
✗ Failed: 2 files

Details:
✓ photo-2024-01-15.jpg → 2024-01/photo-2024-01-15.jpg
✓ video-2024-01-20.mp4 → 2024-01/video-2024-01-20.mp4
✓ image-2024-02-10.jpg → 2024-02/image-2024-02-10.jpg
✗ corrupted-file.jpg - Could not extract date from file
✗ unknown.bin - Could not extract date from file
```

## Folder Structure

Your files will be organized into folders with the format `YYYY-MM`:

**Before:**
```
Photos/
├── photo1.jpg
├── photo2.jpg
├── video1.mp4
├── image.png
└── ...
```

**After:**
```
Photos-Sorted/
├── 2024-01/
│   ├── photo1.jpg
│   ├── video1.mp4
│   └── ...
├── 2024-02/
│   ├── photo2.jpg
│   └── ...
└── 2024-12/
    ├── image.png
    └── ...
```

The tool creates year-month folders and copies files into them based on when they were taken (or modified).

## Features

- 📁 **Recursive Scanning** - Walks through folder trees to find all files
- 📸 **Smart Date Extraction** - Reads EXIF data from photos and metadata from videos
- 📅 **Fallback Support** - Uses file modification date if metadata unavailable
- 🔄 **Copy Only** - Copies files instead of moving them (originals stay safe)
- ✨ **Interactive Prompts** - Asks for paths if not provided on command line
- 📊 **Progress Tracking** - Shows percentage progress during processing
- 🎨 **Colored Output** - Easy-to-read terminal output with colors
- 🛡️ **Error Handling** - Reports which files failed and why

## Supported Metadata Fields

The tool checks for dates in this order:

1. **DateTimeOriginal** - Date photo was taken (photos)
2. **CreateDate** - File creation date
3. **ModifyDate** - File modification date
4. **FileModifyDate** - File system modification time
5. **DateTime** - Generic date/time field

If none of these are available, it uses the file's last modification time.

## Path Handling

The tool supports multiple path formats:

```bash
# Absolute paths
npx @jacetools/copy-sorter /Users/jace/Pictures /Users/jace/Pictures-Sorted

# Home directory shorthand (~ expands to your home)
npx @jacetools/copy-sorter ~/Pictures ~/Pictures-Sorted

# Relative paths (relative to current working directory)
npx @jacetools/copy-sorter ./local-photos ./sorted-photos

# Drag-and-drop (quoted paths are automatically handled)
npx @jacetools/copy-sorter '/Users/jace/Pictures' '/Users/jace/Pictures-Sorted'
```

**Important**: 
- Absolute paths (starting with `/`) work from anywhere
- Home path (`~/...`) is expanded to your home directory
- Relative paths are resolved from your current working directory, NOT from the project location
- **Drag-and-drop paths** (with quotes) are automatically stripped and handled correctly
- Files are always copied to the absolute path provided, never appended to the project directory

## Supported File Types

Works best with:
- **Photos**: JPEG, PNG, RAW, TIFF (EXIF data)
- **Videos**: MP4, MOV, AVI, MKV (metadata)
- **Other Media**: WebP, GIF, etc.

For other file types without metadata, it uses the file modification date.

## Examples

### Example 1: Sort Your Photos Collection

```bash
npx @jacetools/copy-sorter ~/Pictures ~/Pictures-Organized
```

Sorts all photos in `~/Pictures` into year-month folders in `~/Pictures-Organized`.

### Example 2: Organize Screenshots and Downloads

```bash
npx @jacetools/copy-sorter ~/Downloads ~/Downloads-Organized --verbose
```

Copies all files from Downloads and organizes them by date, with detailed output.

### Example 3: Process a Specific Event Folder

```bash
npx @jacetools/copy-sorter ~/Photo-Backups/Vacation-2024 ~/Vacation-Sorted
```

Organizes photos from a specific event into year-month folders.

## Troubleshooting

### "Could not extract date from file"

This happens when:
- File has no metadata (try with a photo instead)
- Metadata is corrupted
- File is not a supported format

**Solution**: The tool will still use the file's modification date.

### "Invalid source directory"

**Solution**: Make sure the path exists and is a directory:
```bash
# Check if directory exists
ls ~/your-path

# Or use absolute path
npx @jacetools/copy-sorter /Users/username/Pictures ~/Pictures-Sorted
```

### Some files are skipped

The tool shows how many failed. Run with `--verbose` to see which files and why.

**Common reasons**:
- Files already exist in target (tool doesn't overwrite)
- Permission issues
- Corrupted files

## Development

### For Tool Contributors

```bash
# Clone the monorepo
cd /path/to/jace-tools

# Install and build
npm install
npm run build

# Run in development mode with auto-reload
npm run -w packages/copy-sorter dev -- [sourceFolder] [targetFolder]

# Test the built version
node packages/copy-sorter/dist/bin/cli.js --help
```

### Project Structure

```
packages/copy-sorter/
├── src/
│   └── index.ts          # FileSorter class (main logic)
├── bin/
│   └── cli.ts            # CLI interface
├── dist/                 # Compiled JavaScript (after npm run build)
├── package.json          # Package configuration
├── tsconfig.json         # TypeScript configuration
└── README.md             # This file
```

## See Also

- [JaceTools Monorepo Guide](../../README.md) - Guide to adding new tools
- [Main Project Repository](https://github.com/your-username/jace-tools)

## License

MIT

