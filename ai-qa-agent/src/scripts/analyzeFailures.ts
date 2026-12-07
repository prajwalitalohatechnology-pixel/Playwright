import "dotenv/config";

import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";

import { analyzeFailure } from "../agents/failureAnalysisAgent.js";
import {
  ManualTestSuiteSchema,
  type ManualTestCase
} from "../types/testCase.js";
import {
  BugReportCollectionSchema
} from "../types/bugReport.js";

interface PlaywrightAttachment {
  name?: string;
  contentType?: string;
  path?: string;
}

interface PlaywrightResult {
  status?: string;
  duration?: number;
  error?: {
    message?: string;
    stack?: string;
  };
  errors?: Array<{
    message?: string;
    stack?: string;
    location?: {
      file?: string;
      line?: number;
      column?: number;
    };
  }>;
  attachments?: PlaywrightAttachment[];
  retry?: number;
}

interface PlaywrightTest {
  status?: string;
  projectName?: string;
  results?: PlaywrightResult[];
}

interface PlaywrightSpec {
  title?: string;
  file?: string;
  tests?: PlaywrightTest[];
}

interface PlaywrightSuite {
  title?: string;
  specs?: PlaywrightSpec[];
  suites?: PlaywrightSuite[];
}

interface PlaywrightJsonReport {
  suites?: PlaywrightSuite[];
  stats?: {
    unexpected?: number;
  };
}

const REPORT_PATH = path.resolve(
  "test-results/automation-results.json"
);

const MANUAL_TEST_CASES_PATH = path.resolve(
  "test-cases/generated/manual-test-cases.json"
);

const OUTPUT_DIRECTORY = path.resolve("test-results/bug-reports");

function extractTestCaseId(
  title: string,
  file?: string
): string | undefined {
  const text = `${title} ${file ?? ""}`;
  const match = text.match(/TC[_-]?\d+/i);

  return match?.[0].replace("-", "_").toUpperCase();
}

function collectFailedTests(
  suites: PlaywrightSuite[]
): Array<{
  testCaseId: string;
  testTitle: string;
  evidence: {
    errorMessage: string;
    stackTrace?: string;
    testTitle: string;
    screenshotPaths: string[];
    executionStatus: string;
  };
}> {
  const failures: Array<{
    testCaseId: string;
    testTitle: string;
    evidence: {
      errorMessage: string;
      stackTrace?: string;
      testTitle: string;
      screenshotPaths: string[];
      executionStatus: string;
    };
  }> = [];

  function visitSuite(suite: PlaywrightSuite): void {
    for (const spec of suite.specs ?? []) {
      for (const test of spec.tests ?? []) {
        // Only analyze tests that ultimately failed.
        if (test.status !== "unexpected") {
          continue;
        }

        const results = test.results ?? [];
        const finalResult = results[results.length - 1];

        if (!finalResult) {
          console.warn(
            `Skipping "${spec.title}": no execution result was found.`
          );
          continue;
        }

        const testCaseId = extractTestCaseId(
          spec.title ?? "",
          spec.file
        );

        if (!testCaseId) {
          console.warn(
            `Skipping "${spec.title}": could not identify its test case ID.`
          );
          continue;
        }

        const errorMessages = [
          finalResult.error?.message,
          ...(finalResult.errors ?? []).map(
            (error) => error.message
          )
        ].filter(Boolean);

        const stackTrace = [
          finalResult.error?.stack,
          ...(finalResult.errors ?? []).map(
            (error) => error.stack
          )
        ].filter(Boolean).join("\n\n");

        const screenshotPaths = (
          finalResult.attachments ?? []
        )
          .filter(
            (attachment) =>
              attachment.contentType === "image/png" ||
              attachment.contentType === "image/jpeg"
          )
          .map((attachment) => attachment.path)
          .filter((filePath): filePath is string =>
            Boolean(filePath)
          );

        failures.push({
          testCaseId,
          testTitle: spec.title ?? "Untitled test",
          evidence: {
            errorMessage:
              errorMessages.join("\n\n") ||
              "Playwright reported a failure without an error message.",
            stackTrace: stackTrace || undefined,
            testTitle: spec.title ?? "Untitled test",
            screenshotPaths,
            executionStatus: finalResult.status ?? "unknown"
          }
        });
      }
    }

    for (const childSuite of suite.suites ?? []) {
      visitSuite(childSuite);
    }
  }

  for (const suite of suites) {
    visitSuite(suite);
  }

  return failures;
}

function redactSensitiveTestData(
  testCase: ManualTestCase
): ManualTestCase {
  return {
    ...testCase,
    testData: testCase.testData.map((value) =>
      value.replace(
        /((?:password|token|secret|api[_-]?key)\s*[:=]\s*)\S+/gi,
        "$1[REDACTED]"
      )
    )
  };
}

function createMarkdownReport(
  collection: ReturnType<
    typeof BugReportCollectionSchema.parse
  >
): string {
  const lines: string[] = [
    "# AI QA Agent – Failure Analysis Report",
    "",
    `Generated: ${collection.generatedAt}`,
    "",
    `Total failures analyzed: ${collection.totalFailures}`,
    ""
  ];

  if (collection.bugReports.length === 0) {
    lines.push("No failed tests were found.");
    return lines.join("\n");
  }

  for (const [index, bug] of collection.bugReports.entries()) {
    lines.push(
      `## ${index + 1}. ${bug.issue}`,
      "",
      `- **Test case:** ${bug.testCaseId} – ${bug.testCaseTitle}`,
      `- **Classification:** ${bug.failureClassification}`,
      `- **Severity:** ${bug.severity}`,
      `- **Priority:** ${bug.priority}`,
      `- **Confidence:** ${(bug.confidence * 100).toFixed(0)}%`,
      "",
      "### Description",
      bug.description,
      "",
      "### Steps to Reproduce",
      ...bug.stepsToReproduce.map(
        (step, stepIndex) => `${stepIndex + 1}. ${step}`
      ),
      "",
      "### Actual Result",
      bug.actualResult,
      "",
      "### Expected Result",
      bug.expectedResult,
      "",
      "### Error Message",
      "```text",
      bug.errorMessage,
      "```",
      "",
      "### Probable Root Cause",
      bug.probableRootCause,
      "",
      "### Recommended Action",
      bug.recommendedAction,
      "",
      "### Evidence",
      ...bug.evidence.map((item) => `- ${item}`),
      ""
    );
  }

  return lines.join("\n");
}

async function main(): Promise<void> {
  console.log("Starting AI failure analysis...");

  const reportContent = await readFile(REPORT_PATH, "utf-8");
  const playwrightReport = JSON.parse(
    reportContent
  ) as PlaywrightJsonReport;

  const manualSuiteContent = await readFile(
    MANUAL_TEST_CASES_PATH,
    "utf-8"
  );

  const manualSuite = ManualTestSuiteSchema.parse(
    JSON.parse(manualSuiteContent)
  );

  const failures = collectFailedTests(
    playwrightReport.suites ?? []
  );

  const unexpectedCount =
    playwrightReport.stats?.unexpected ?? failures.length;

  console.log(
    `Playwright unexpected tests: ${unexpectedCount}`
  );
  console.log(
    `Failed tests with analyzable details: ${failures.length}`
  );

  if (unexpectedCount > failures.length) {
    console.warn(
      `The report marks ${unexpectedCount} unexpected test(s), but only ${failures.length} failure detail(s) could be extracted.`
    );
  }

  if (unexpectedCount === 0) {
  console.log("No failed tests to analyze.");

  const collection = BugReportCollectionSchema.parse({
    generatedAt: new Date().toISOString(),
    totalFailures: 0,
    bugReports: []
  });

  await mkdir(OUTPUT_DIRECTORY, { recursive: true });

  await writeFile(
    path.join(OUTPUT_DIRECTORY, "bug-reports.json"),
    JSON.stringify(collection, null, 2),
    "utf-8"
  );

  await writeFile(
    path.join(OUTPUT_DIRECTORY, "bug-reports.md"),
    createMarkdownReport(collection),
    "utf-8"
  );

  console.log("Empty bug reports generated successfully.");
  return;
}

  if (failures.length === 0) {
    throw new Error(
      "Playwright reports unexpected tests, but no failure details could be extracted. Check the JSON report format."
    );
  }

  const bugReports = [];

  for (const failure of failures) {
    console.log(
      `Analyzing ${failure.testCaseId}: ${failure.testTitle}`
    );

    const matchingTestCase = manualSuite.testCases.find(
      (testCase) =>
        testCase.id.toUpperCase() ===
        failure.testCaseId.toUpperCase()
    );

    if (!matchingTestCase) {
      console.warn(
        `Manual test case ${failure.testCaseId} was not found. Skipping.`
      );
      continue;
    }

    const safeTestCase =
      redactSensitiveTestData(matchingTestCase);

    const bugReport = await analyzeFailure(
      safeTestCase,
      failure.evidence
    );

    bugReports.push(bugReport);

    console.log(
      `Analysis completed: ${failure.testCaseId}`
    );
  }

  const collection = BugReportCollectionSchema.parse({
    generatedAt: new Date().toISOString(),
    totalFailures: failures.length,
    bugReports
  });

  await mkdir(OUTPUT_DIRECTORY, { recursive: true });

  const jsonOutput = path.join(
    OUTPUT_DIRECTORY,
    "bug-reports.json"
  );

  const markdownOutput = path.join(
    OUTPUT_DIRECTORY,
    "bug-reports.md"
  );

  await writeFile(
    jsonOutput,
    JSON.stringify(collection, null, 2),
    "utf-8"
  );

  await writeFile(
    markdownOutput,
    createMarkdownReport(collection),
    "utf-8"
  );

  console.log("\nFailure analysis completed.");
  console.log(`JSON report: ${jsonOutput}`);
  console.log(`Markdown report: ${markdownOutput}`);
}

main().catch((error: unknown) => {
  console.error("Failure analysis could not be completed:");

  if (error instanceof Error) {
    console.error(error.message);
  } else {
    console.error(error);
  }

  process.exitCode = 1;
});
