import dotenv from "dotenv";

dotenv.config();

async function testJiraConnection() {
  try {
    const credentials = Buffer.from(
      `${process.env.JIRA_EMAIL!}:${process.env.JIRA_API_TOKEN!}`
    ).toString("base64");
    const response = await fetch(
      `${process.env.JIRA_BASE_URL}/rest/api/3/project/${process.env.JIRA_PROJECT_KEY}`,
      { headers: { Authorization: `Basic ${credentials}` } }
    );

    const project = await response.json();
    if (!response.ok) {
      throw new Error(project.message || response.statusText);
    }

    console.log("Jira Connected Successfully!");
    console.log("Project Name:", project.name);
    console.log("Project Key:", project.key);

  } catch (error: any) {
    console.error("Jira Connection Failed:", error.response?.data || error.message);
  }
}

testJiraConnection();