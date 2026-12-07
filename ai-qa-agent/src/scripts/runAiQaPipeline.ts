import { spawnSync } from "node:child_process";

const npmCommand =
  process.platform === "win32" ? "npm.cmd" : "npm";

function runCommand(
  description: string,
  args: string[],
  continueOnFailure = false
): boolean {
  console.log(`\n========== ${description} ==========\n`);

  const result = spawnSync(npmCommand, args, {
    stdio: "inherit",
    shell: process.platform === "win32"
  });

  const success = result.status === 0;

  if (!success) {
    console.error(`\n${description} failed.`);

    if (!continueOnFailure) {
      process.exitCode = 1;
    }
  }

  return success;
}

async function main(): Promise<void> {
  console.log("Starting AI QA Pipeline...");

  // Step 1: Execute tests.
  // Continue even if tests fail because failures need analysis.
  const testsPassed = runCommand(
    "STEP 1 - PLAYWRIGHT EXECUTION",
    ["run", "execute:tests"],
    true
  );

  // Step 2: Analyze failures.
  const analysisPassed = runCommand(
    "STEP 2 - AI FAILURE ANALYSIS",
    ["run", "analyze:failures"]
  );

  if (!analysisPassed) {
    throw new Error(
      "Failure analysis did not complete. Jira creation skipped."
    );
  }

  // Step 3: Create Jira bugs.
  const jiraPassed = runCommand(
    "STEP 3 - JIRA BUG CREATION",
    ["run", "jira:create-bug"]
  );

  console.log("\n========== PIPELINE SUMMARY ==========");

  console.log(
    `Playwright execution: ${testsPassed ? "Completed successfully" : "Completed with test failures"}`
  );

  console.log(
    `AI failure analysis: ${analysisPassed ? "Completed" : "Failed"}`
  );

  console.log(
    `Jira integration: ${jiraPassed ? "Completed" : "Failed"}`
  );

  if (!jiraPassed) {
    process.exitCode = 1;
  }

  console.log("\nAI QA Pipeline finished.");
}

main().catch((error: unknown) => {
  console.error(
    error instanceof Error ? error.message : error
  );

  process.exitCode = 1;
});
