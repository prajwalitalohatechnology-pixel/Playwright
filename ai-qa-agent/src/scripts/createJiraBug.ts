import "dotenv/config";

import { readFile } from "node:fs/promises";
import path from "node:path";

interface BugReport {
  testCaseId: string;
  testCaseTitle: string;
  issue: string;
  description: string;
  stepsToReproduce: string[];
  actualResult: string;
  expectedResult: string;
  errorMessage: string;
  failureClassification: string;
  severity: string;
  priority: string;
  probableRootCause: string;
  recommendedAction: string;
  confidence: number;
  evidence: string[];
}

interface BugReportCollection {
  generatedAt: string;
  totalFailures: number;
  bugReports: BugReport[];
}

const JIRA_BASE_URL = process.env.JIRA_BASE_URL;
const JIRA_EMAIL = process.env.JIRA_EMAIL;
const JIRA_API_TOKEN = process.env.JIRA_API_TOKEN;
const JIRA_PROJECT_KEY = process.env.JIRA_PROJECT_KEY;

function validateConfiguration(): void {
  const missing = [
    ["JIRA_BASE_URL", JIRA_BASE_URL],
    ["JIRA_EMAIL", JIRA_EMAIL],
    ["JIRA_API_TOKEN", JIRA_API_TOKEN],
    ["JIRA_PROJECT_KEY", JIRA_PROJECT_KEY]
  ]
    .filter(([, value]) => !value)
    .map(([key]) => key);

  if (missing.length > 0) {
    throw new Error(
      `Missing Jira environment variables: ${missing.join(", ")}`
    );
  }
}

function toAdf(description: string) {
  return {
    type: "doc",
    version: 1,
    content: description.split("\n").map((line) => ({
      type: "paragraph",
      content: [
        {
          type: "text",
          text: line || " "
        }
      ]
    }))
  };
}

async function createJiraIssue(
  bug: BugReport
): Promise<string> {
  const description = [
    `Test Case: ${bug.testCaseId}`,
    `Test Title: ${bug.testCaseTitle}`,
    "",
    "Description:",
    bug.description,
    "",
    "Steps to Reproduce:",
    ...bug.stepsToReproduce.map(
      (step, index) => `${index + 1}. ${step}`
    ),
    "",
    "Actual Result:",
    bug.actualResult,
    "",
    "Expected Result:",
    bug.expectedResult,
    "",
    "Error Message:",
    bug.errorMessage,
    "",
    "Failure Classification:",
    bug.failureClassification,
    "",
    "Severity:",
    bug.severity,
    "",
    "Priority:",
    bug.priority,
    "",
    "Probable Root Cause:",
    bug.probableRootCause,
    "",
    "Recommended Action:",
    bug.recommendedAction,
    "",
    "AI Confidence:",
    `${(bug.confidence * 100).toFixed(0)}%`,
    "",
    "Evidence:",
    ...bug.evidence.map((item) => `- ${item}`)
  ].join("\n");

  const credentials = Buffer.from(
    `${JIRA_EMAIL}:${JIRA_API_TOKEN}`
  ).toString("base64");

  const response = await fetch(
    `${JIRA_BASE_URL!.replace(/\/$/, "")}/rest/api/3/issue`,
    {
      method: "POST",
      headers: {
        Authorization: `Basic ${credentials}`,
        Accept: "application/json",
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        fields: {
          project: {
            key: JIRA_PROJECT_KEY
          },
          summary: `[${bug.testCaseId}] ${bug.issue}`.slice(0, 255),
          description: toAdf(description),
          issuetype: {
            name: "Bug"
          },
          labels: [
            "ai-qa-agent",
            bug.testCaseId.toLowerCase(),
            bug.failureClassification
          ]
        }
      })
    }
  );

  const responseBody = await response.text();

  if (!response.ok) {
    throw new Error(
      `Jira API error (${response.status}): ${responseBody}`
    );
  }

  const result = JSON.parse(responseBody) as {
    key: string;
    self: string;
  };

  return result.key;
}

async function main(): Promise<void> {
  validateConfiguration();

  const reportPath = path.resolve(
    "test-results/bug-reports/bug-reports.json"
  );

  const content = await readFile(reportPath, "utf-8");

  const collection = JSON.parse(
    content
  ) as BugReportCollection;

  if (!collection.bugReports?.length) {
    console.log("No bug reports available to create in Jira.");
    return;
  }

  console.log(
    `Found ${collection.bugReports.length} bug report(s).`
  );

  for (const bug of collection.bugReports) {
    console.log(`Creating Jira issue for ${bug.testCaseId}...`);

    const issueKey = await createJiraIssue(bug);

    console.log(
      `Created Jira issue: ${JIRA_BASE_URL!.replace(/\/$/, "")}/browse/${issueKey}`
    );
  }

  console.log("Jira bug creation completed.");
}

main().catch((error: unknown) => {
  console.error("Jira bug creation failed:");

  console.error(
    error instanceof Error ? error.message : error
  );

  process.exitCode = 1;
});
