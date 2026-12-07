
import { z } from "zod";

export const BugReportSchema = z.object({

  testCaseId: z.string(),

  testCaseTitle: z.string(),

  issue: z.string(),

  description: z.string(),

  stepsToReproduce: z.array(
    z.string()
  ),

  actualResult: z.string(),

  expectedResult: z.string(),

  errorMessage: z.string(),

  failureClassification: z.enum([
    "application_bug",
    "automation_issue",
    "test_data_issue",
    "environment_issue",
    "assertion_issue",
    "unknown"
  ]),

  severity: z.enum([
    "Critical",
    "High",
    "Medium",
    "Low"
  ]),

  priority: z.enum([
    "P1",
    "P2",
    "P3",
    "P4"
  ]),

  probableRootCause: z.string(),

  recommendedAction: z.string(),

  confidence: z.number().min(0).max(1),

  evidence: z.array(z.string())

});

export const BugReportCollectionSchema = z.object({

  generatedAt: z.string(),

  totalFailures: z.number().int().min(0),

  bugReports: z.array(BugReportSchema)

});

export type BugReport =
  z.infer<typeof BugReportSchema>;

export type BugReportCollection =
  z.infer<typeof BugReportCollectionSchema>;
