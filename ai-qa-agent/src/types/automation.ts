
import { z } from "zod";

export const AutomationOutputSchema = z.object({

  pageObjectCode: z.string().min(1),

  testCode: z.string().min(1),

  notes: z.array(z.string())

});

export type AutomationOutput = z.infer<
  typeof AutomationOutputSchema
>;
