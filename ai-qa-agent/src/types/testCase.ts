
import { z } from "zod";

export const ManualTestCaseSchema = z.object({
  id: z.string(),

  title: z.string(),

  category: z.enum([
    "Positive",
    "Negative",
    "Boundary",
    "UI",
    "Functional",
    "Regression"
  ]),

  priority: z.enum([
    "High",
    "Medium",
    "Low"
  ]),

  preconditions: z.array(z.string()),

  steps: z.array(
    z.object({
      stepNumber: z.number(),
      action: z.string(),
      expectedResult: z.string()
    })
  ),

  testData: z.array(z.string()),

  expectedResult: z.string()
});

export const ManualTestSuiteSchema = z.object({
  requirementSummary: z.string(),

  openQuestions: z.array(z.string()),

  testCases: z.array(ManualTestCaseSchema)
});

export type ManualTestCase = z.infer<
  typeof ManualTestCaseSchema
>;

export type ManualTestSuite = z.infer<
  typeof ManualTestSuiteSchema
>;
