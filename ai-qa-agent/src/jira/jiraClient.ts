
import "dotenv/config";

function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing Jira environment variable: ${name}`);
  }
  return value;
}

const jiraBaseUrl = requiredEnv("JIRA_BASE_URL");
const jiraEmail = requiredEnv("JIRA_EMAIL");
const jiraApiToken = requiredEnv("JIRA_API_TOKEN");

const authToken = Buffer.from(
  `${jiraEmail}:${jiraApiToken}`
).toString("base64");

export async function jiraRequest(
  endpoint: string,
  method = "GET",
  body?: unknown
) {
  const response = await fetch(
    `${jiraBaseUrl.replace(/\/$/, "")}/rest/api/3/${endpoint}`,
    {
      method,
      headers: {
        Authorization: `Basic ${authToken}`,
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    }
  );

  const responseText = await response.text();

  if (!response.ok) {
    throw new Error(
      `Jira API Error ${response.status}: ${responseText}`
    );
  }

  return responseText ? JSON.parse(responseText) : null;
}
