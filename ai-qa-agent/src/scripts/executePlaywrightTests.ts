
import "dotenv/config";

import {
  spawn
} from "node:child_process";

import {
  mkdir,
  readFile,
  unlink,
  access
} from "node:fs/promises";

import {
  resolve
} from "node:path";

interface ExecutionStats {
  expected?: number;
  unexpected?: number;
  skipped?: number;
  flaky?: number;
}

interface TestExecutionSummary {
  total: number;
  passed: number;
  failed: number;
  skipped: number;
  flaky: number;
}

function extractStats(
  report: unknown
): TestExecutionSummary {

  const data = report as {
    stats?: ExecutionStats;
  };

  const stats = data.stats ?? {};

  const passed = stats.expected ?? 0;
  const failed = stats.unexpected ?? 0;
  const skipped = stats.skipped ?? 0;
  const flaky = stats.flaky ?? 0;

  return {
    total: passed + failed + skipped + flaky,
    passed,
    failed,
    skipped,
    flaky
  };

}

async function main(): Promise<void> {

  console.log("\n================================");
  console.log(" AI QA AUTOMATIC TEST EXECUTION ");
  console.log("================================\n");

  // STEP 1: Read optional test case ID

  const testCaseId = process.argv[2];

  let testFile: string | undefined;

  if (testCaseId) {

    const safeId = testCaseId.replace(
      /[^a-zA-Z0-9_-]/g,
      "_"
    );

    testFile = `tests/${safeId}-login.spec.ts`;

    await access(resolve(testFile));

    console.log(`Selected test: ${testCaseId}`);

  } else {

    console.log("Selected tests: ALL");

  }

  // STEP 2: Define report locations

  const resultsDirectory = resolve(
    "test-results"
  );

  const artifactsDirectory = resolve(
    "test-results/artifacts"
  );

  const jsonReportPath = resolve(
    "test-results/automation-results.json"
  );

  await mkdir(resultsDirectory, {
    recursive: true
  });

  await mkdir(artifactsDirectory, {
    recursive: true
  });

  // STEP 3: Remove previous JSON report

  await unlink(jsonReportPath).catch(
    (error: NodeJS.ErrnoException) => {

      if (error.code !== "ENOENT") {
        throw error;
      }

    }
  );

  // STEP 4: Locate Playwright CLI

  const playwrightCli = resolve(
    "node_modules/@playwright/test/cli.js"
  );

  await access(playwrightCli);

  // STEP 5: Prepare execution arguments

  const args = [
    playwrightCli,
    "test",
    "--reporter=list,json",
    "--output=test-results/artifacts"
  ];

  if (testFile) {
    args.push(testFile);
  }

  // STEP 6: Execute Playwright

  console.log("\nStarting Playwright execution...\n");

  const execution = spawn(
    process.execPath,
    args,
    {
      cwd: process.cwd(),
      shell: false,
      stdio: "inherit",
      env: {
        ...process.env,
        PLAYWRIGHT_JSON_OUTPUT_FILE: jsonReportPath
      }
    }
  );

  const exitCode = await new Promise<number>(
    (resolveExit, reject) => {

      execution.once("error", reject);

      execution.once("close", (code) => {
        resolveExit(code ?? 1);
      });

    }
  );

  // STEP 7: Read JSON execution report

  console.log("\nReading execution report...");

  let reportContent: string;

  try {

    reportContent = await readFile(
      jsonReportPath,
      "utf-8"
    );

  } catch {

    throw new Error(
      "Execution report was not generated. Check Playwright output."
    );

  }

  const report: unknown = JSON.parse(
    reportContent
  );

  // STEP 8: Extract test statistics

  const summary = extractStats(report);

  console.log("\n================================");
  console.log(" TEST EXECUTION SUMMARY ");
  console.log("================================");

  console.log(`Total tests : ${summary.total}`);

  console.log(`Passed      : ${summary.passed}`);

  console.log(`Failed      : ${summary.failed}`);

  console.log(`Skipped     : ${summary.skipped}`);

  console.log(`Flaky       : ${summary.flaky}`);

  console.log("\nJSON report:");

  console.log(jsonReportPath);

  console.log("\nHTML report:");

  console.log("playwright-report/index.html");

  console.log("\nScreenshots and other artifacts:");

  console.log(artifactsDirectory);

  // STEP 9: Return execution status

  if (exitCode !== 0 || summary.failed > 0) {

    console.log("\nTEST EXECUTION FAILED.");

    process.exitCode = 1;

    return;

  }

  console.log("\nALL SELECTED TESTS PASSED.");

}

main().catch((error: unknown) => {

  console.error("\nExecution Error:");

  console.error(
    error instanceof Error
      ? error.message
      : error
  );

  process.exitCode = 1;

});
