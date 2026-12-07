
import { jiraRequest } from "./jiraClient.js";

interface JiraBug {
  summary: string;
  description: string;
}

export async function createJiraBug(bug: JiraBug) {
  const projectKey = process.env.JIRA_PROJECT_KEY;

  if (!projectKey) {
    throw new Error("JIRA_PROJECT_KEY is missing");
  }

  const issueData = {
    fields: {
      project: {
        key: projectKey,
      },
      summary: bug.summary,
      issuetype: {
        name: "Bug",
      },
      description: {
        type: "doc",
        version: 1,
        content: [
          {
            type: "paragraph",
            content: [
              {
                type: "text",
                text: bug.description,
              },
            ],
          },
        ],
      },
    },
  };

  const result = await jiraRequest(
    "issue",
    "POST",
    issueData
  );

  console.log("Jira Bug Created Successfully!");
  console.log("Issue Key:", result.key);
  console.log(
    "Issue URL:",
    `${process.env.JIRA_BASE_URL}/browse/${result.key}`
  );

  return result;
}
