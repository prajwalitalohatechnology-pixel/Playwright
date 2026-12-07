
import "dotenv/config";

import {
  readFile,
  writeFile,
  mkdir,
  mkdtemp,
  rm,
  access
} from "node:fs/promises";

import { resolve, join } from "node:path";
import { tmpdir } from "node:os";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

import { ManualTestSuiteSchema } from "../types/testCase.js";

const execFileAsync = promisify(execFile);

interface AutomationResult {
  testCode: string;
  notes: string[];
}

function validateGeneratedCode(testCode: string): void {
  const dangerousPatterns = [
    /\beval\s*\(/,
    /\bnew\s+Function\s*\(/,
    /\bchild_process\b/,
    /\bexecSync\s*\(/,
    /\bspawnSync\s*\(/,
    /\bfetch\s*\(/,
    /from\s+["']node:fs["']/
  ];

  for (const pattern of dangerousPatterns) {
    if (pattern.test(testCode)) {
      throw new Error(
        `Generated code failed safety validation: ${pattern}`
      );
    }
  }

  const requiredPatterns = [
    /from\s+["']@playwright\/test["']/,
    /from\s+["']\.\.\/\.\.\/src\/pages\/LoginPage\.js["']/,
    /from\s+["']\.\.\/\.\.\/src\/fixtures\/testData\.js["']/,
    /new\s+LoginPage\s*\(/,
    /test\s*\(/,
    /expect\s*\(/,
    /inventoryHeading\s*\(/
  ];

  for (const pattern of requiredPatterns) {
    if (!pattern.test(testCode)) {
      throw new Error(
        `Generated test is missing a required Playwright element: ${pattern}`
      );
    }
  }

  if (!testCode.includes("loginTestData.validUser")) {
    throw new Error(
      "Generated test must use loginTestData.validUser."
    );
  }
}

async function main(): Promise<void> {
  console.log("\n================================");
  console.log(" PLAYWRIGHT AUTOMATION AI AGENT ");
  console.log("================================\n");

  const projectRoot = process.cwd();

  const jsonPath = resolve(
    projectRoot,
    "test-cases/generated/manual-test-cases.json"
  );

  const suiteContent = await readFile(jsonPath, "utf-8");

  const suite = ManualTestSuiteSchema.parse(
    JSON.parse(suiteContent)
  );

  const testCaseId = process.argv[2];

  if (!testCaseId) {
    console.log("Available test cases:\n");

    for (const item of suite.testCases) {
      console.log(`${item.id} - ${item.title}`);
    }

    console.log(
      "\nUsage: npm run generate:automation -- TC_003"
    );
    return;
  }

  const selectedTestCase = suite.testCases.find(
    item => item.id === testCaseId
  );

  if (!selectedTestCase) {
    throw new Error(`Test case ${testCaseId} was not found.`);
  }

  console.log(
    `Selected: ${selectedTestCase.id} - ${selectedTestCase.title}`
  );

  // Read existing source files. Do not modify them.
  const pageObjectPath = resolve(
    projectRoot,
    "src/pages/LoginPage.ts"
  );

  const fixturePath = resolve(
    projectRoot,
    "src/fixtures/testData.ts"
  );

  const [pageObjectSource, fixtureSource] = await Promise.all([
    readFile(pageObjectPath, "utf-8"),
    readFile(fixturePath, "utf-8")
  ]);

  // Verify that the existing page object has the expected methods.
  for (const method of [
    "open",
    "login",
    "inventoryHeading"
  ]) {
    if (!pageObjectSource.includes(`${method}(`)) {
      throw new Error(
        `Existing LoginPage is missing method: ${method}`
      );
    }
  }

  // Use the Python virtual environment.
  const pythonPath = resolve(
    projectRoot,
    ".venv/Scripts/python.exe"
  );

  const pythonScriptPath = resolve(
    projectRoot,
    "src/agents/automation_generator.py"
  );

  await Promise.all([
    access(pythonPath),
    access(pythonScriptPath)
  ]);

  // Create temporary input/output files.
  const tempDirectory = await mkdtemp(
    join(tmpdir(), "ai-qa-automation-")
  );

  try {
    const inputPath = join(tempDirectory, "input.json");
    const outputPath = join(tempDirectory, "output.json");

    const payload = {
      testCase: selectedTestCase,
      pageObjectSource,
      fixtureSource
    };

    await writeFile(
      inputPath,
      JSON.stringify(payload, null, 2),
      "utf-8"
    );

    console.log("\nCalling Python Agno/Gemini agent...");

    await execFileAsync(
      pythonPath,
      [
        pythonScriptPath,
        "--input",
        inputPath,
        "--output",
        outputPath
      ],
      {
        cwd: projectRoot,
        timeout: 180000,
        maxBuffer: 1024 * 1024
      }
    );

    const outputContent = await readFile(
      outputPath,
      "utf-8"
    );

    const generated = JSON.parse(
      outputContent
    ) as AutomationResult;

    if (
      typeof generated.testCode !== "string" ||
      !Array.isArray(generated.notes) ||
      !generated.notes.every(note => typeof note === "string")
    ) {
      throw new Error("Invalid response from Python automation agent.");
    }

    // Validate generated code before saving.
    validateGeneratedCode(generated.testCode);

    // Save under a separate folder. Never overwrite existing tests.
    const safeId = selectedTestCase.id.replace(
      /[^a-zA-Z0-9_-]/g,
      "_"
    );

    const generatedDirectory = resolve(
      projectRoot,
      "tests/generated"
    );

    await mkdir(generatedDirectory, {
      recursive: true
    });

    const testFilePath = resolve(
      generatedDirectory,
      `${safeId}-login.spec.ts`
    );

    // wx prevents accidental overwriting on repeated runs.
    await writeFile(
      testFilePath,
      generated.testCode,
      {
        encoding: "utf-8",
        flag: "wx"
      }
    );

    console.log("\nGeneration notes:");

    for (const note of generated.notes) {
      console.log(`- ${note}`);
    }

    console.log("\n================================");
    console.log(" AUTOMATION GENERATION COMPLETED");
    console.log("================================");

    console.log("\nGenerated file:");
    console.log(testFilePath);

    console.log("\nExisting LoginPage.ts was not modified.");
    console.log("Existing test files were not modified.");
    console.log("Review the generated test before execution.");
    console.log("The generated test has NOT been executed.");

  } finally {
    await rm(tempDirectory, {
      recursive: true,
      force: true
    });
  }
}

main().catch((error: unknown) => {
  console.error("\nAutomation Generation Error:");

  console.error(
    error instanceof Error
      ? error.message
      : error
  );

  process.exitCode = 1;
});
