
import "dotenv/config";

import {
  readFile,
  writeFile,
  mkdir
} from "node:fs/promises";

import { resolve } from "node:path";

import {
  generateManualTestCases
} from "../agents/manualTestingAgent.js";

async function main() {

  console.log("=================================");
  console.log("       AI QA TESTING AGENT       ");
  console.log("=================================");

  // Step 1: Read requirement document
  const requirementPath = resolve(
    "test-cases/requirements/sample-requirement.md"
  );

  const requirement = await readFile(
    requirementPath,
    "utf-8"
  );

  console.log("\nRequirement loaded successfully.");

  // Step 2: Generate manual test cases
  console.log("\nAI is analyzing the requirement...");

  const result = await generateManualTestCases(
    requirement
  );

  console.log("\nManual test cases generated!");
  console.log("Total test cases:", result.testCases.length);

  // Step 3: Create output folder
  const outputFolder = resolve(
    "test-cases/generated"
  );

  await mkdir(outputFolder, {
    recursive: true
  });

  // Step 4: Save JSON output
  const jsonPath = resolve(
    outputFolder,
    "manual-test-cases.json"
  );

  await writeFile(
    jsonPath,
    JSON.stringify(result, null, 2),
    "utf-8"
  );

  // Step 5: Convert output to Markdown
  const markdown = `
# AI Generated Manual Test Cases

## Requirement Summary

${result.requirementSummary}

## Open Questions

${result.openQuestions.length
  ? result.openQuestions.map(q => `- ${q}`).join("\n")
  : "No open questions identified."}

## Test Cases

${result.testCases.map(testCase => `
### ${testCase.id} - ${testCase.title}

- Category: ${testCase.category}
- Priority: ${testCase.priority}

**Preconditions**

${testCase.preconditions.map(p => `- ${p}`).join("\n")}

**Test Data**

${testCase.testData.map(d => `- ${d}`).join("\n")}

**Test Steps**

${testCase.steps.map(step =>
  `${step.stepNumber}. ${step.action}\n   Expected: ${step.expectedResult}`
).join("\n\n")}

**Final Expected Result**

${testCase.expectedResult}

---
`).join("\n")}
`;

  // Step 6: Save Markdown output
  const markdownPath = resolve(
    outputFolder,
    "manual-test-cases.md"
  );

  await writeFile(
    markdownPath,
    markdown,
    "utf-8"
  );

  console.log("\n=================================");
  console.log("       GENERATION COMPLETED      ");
  console.log("=================================");

  console.log("\nGenerated files:");
  console.log(jsonPath);
  console.log(markdownPath);
}

main().catch((error: unknown) => {

  console.error("\nAI QA Agent Error:");

  if (error instanceof Error) {
    console.error(error.message);
  } else {
    console.error(error);
  }

  process.exitCode = 1;
});
