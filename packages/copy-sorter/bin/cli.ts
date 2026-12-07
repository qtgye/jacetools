#!/usr/bin/env node

import * as readline from "readline";
import * as path from "path";
import * as fs from "fs/promises";
import * as os from "os";
import chalk from "chalk";
import { Command } from "commander";
import { FileSorter } from "../src/index.js";

const program = new Command();

interface CLIOptions {
  verbose?: boolean;
}

async function askQuestion(question: string): Promise<string> {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer);
    });
  });
}

async function validatePath(inputPath: string, type: string): Promise<string> {
  // Remove surrounding quotes if present (from drag-and-drop or pasted paths)
  let cleanPath = inputPath.trim();
  if ((cleanPath.startsWith('"') && cleanPath.endsWith('"')) ||
      (cleanPath.startsWith("'") && cleanPath.endsWith("'"))) {
    cleanPath = cleanPath.slice(1, -1);
  }

  // Expand ~ to home directory using os.homedir() (cross-platform, handles all contexts)
  const expandedPath = cleanPath.startsWith("~")
    ? cleanPath.replace("~", os.homedir())
    : cleanPath;

  const absolutePath = path.resolve(expandedPath);

  if (type === "source") {
    try {
      const stats = await fs.stat(absolutePath);
      if (!stats.isDirectory()) {
        throw new Error("Path is not a directory");
      }
      return absolutePath;
    } catch (error) {
      throw new Error(
        `Invalid source directory: ${error instanceof Error ? error.message : String(error)}`
      );
    }
  } else if (type === "target") {
    // For target, we just need a valid path, the directory will be created
    return absolutePath;
  }

  throw new Error("Invalid path type");
}

async function main() {
  program
    .name("copy-sorter")
    .description("Copy and sort files into year-month folders based on metadata")
    .version("1.0.0")
    .argument(
      "[sourceFolder]",
      "Source folder containing files to sort"
    )
    .argument("[targetFolder]", "Target folder to sort files into")
    .option("-v, --verbose", "Show detailed progress")
    .action(async (sourceFolder: string | undefined, targetFolder: string | undefined, options: CLIOptions) => {
      try {
        let source = sourceFolder;
        let target = targetFolder;

        // Ask for source if not provided
        if (!source) {
          console.log(chalk.cyan("No source folder provided."));
          source = await askQuestion(chalk.yellow("Enter source folder path: "));
          if (!source) {
            console.error(chalk.red("Error: Source folder path is required"));
            process.exit(1);
          }
        }

        // Ask for target if not provided
        if (!target) {
          console.log(chalk.cyan("No target folder provided."));
          target = await askQuestion(chalk.yellow("Enter target folder path: "));
          if (!target) {
            console.error(chalk.red("Error: Target folder path is required"));
            process.exit(1);
          }
        }

        // Validate paths
        source = await validatePath(source, "source");
        target = await validatePath(target, "target");

        console.log(chalk.blue("\n📁 Starting file sort operation...\n"));
        console.log(chalk.gray(`Source: ${source}`));
        console.log(chalk.gray(`Target: ${target}\n`));

        const sorter = new FileSorter();
        let lastUpdate = Date.now();

        const result = await sorter.copyAndSort(source, target, (processed, total, file) => {
          // Show progress every 500ms to avoid too much output
          if (Date.now() - lastUpdate > 500 || processed === total) {
            const percent = Math.round((processed / total) * 100);
            process.stdout.write(
              `\r${chalk.gray(`[${percent}%]`)} Processing: ${file}`
            );
            lastUpdate = Date.now();
          }
        });

        console.log("\n");
        console.log(chalk.green(`✓ Success: ${result.success} files copied`));
        console.log(chalk.red(`✗ Failed: ${result.failed} files`));

        if (options.verbose && result.details.length > 0) {
          console.log(chalk.gray("\nDetails:"));
          result.details.forEach((detail) => console.log(chalk.gray(detail)));
        }

        if (result.failed > 0) {
          process.exit(1);
        }
      } catch (error) {
        console.error(
          chalk.red(
            `Error: ${error instanceof Error ? error.message : String(error)}`
          )
        );
        process.exit(1);
      }
    });

  await program.parseAsync(process.argv);
}

main().catch((error) => {
  console.error(chalk.red(`Fatal error: ${error.message}`));
  process.exit(1);
});
