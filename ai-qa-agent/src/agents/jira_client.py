
import os
import base64
import httpx
from dotenv import load_dotenv

load_dotenv()

BASE_URL = os.environ["JIRA_BASE_URL"].rstrip("/")
EMAIL = os.environ["JIRA_EMAIL"]
TOKEN = os.environ["JIRA_API_TOKEN"]

credentials = base64.b64encode(
    f"{EMAIL}:{TOKEN}".encode()
).decode()

HEADERS = {
    "Authorization": f"Basic {credentials}",
    "Accept": "application/json",
    "Content-Type": "application/json",
}


def get_issue(issue_key: str) -> dict:
    """Fetch Jira issue details."""
    url = f"{BASE_URL}/rest/api/3/issue/{issue_key}"

    response = httpx.get(
        url,
        headers=HEADERS,
        params={
            "fields": "summary,description,issuetype,labels,priority"
        },
        timeout=30,
    )

    response.raise_for_status()
    return response.json()


def adf_to_text(node) -> str:
    """Extract readable text from Jira ADF."""
    if not node:
        return ""

    if isinstance(node, str):
        return node

    if isinstance(node, list):
        return " ".join(adf_to_text(item) for item in node)

    if isinstance(node, dict):
        text = node.get("text", "")
        children = adf_to_text(node.get("content", []))
        return f"{text} {children}".strip()

    return ""


def create_bug(
    summary: str,
    description: str,
    original_issue: str,
) -> dict:
    """Create a Jira Bug linked to the original story."""

    project_key = os.environ["JIRA_PROJECT_KEY"]

    payload = {
        "fields": {
            "project": {"key": project_key},
            "summary": summary,
            "issuetype": {"name": "Bug"},
            "description": {
                "type": "doc",
                "version": 1,
                "content": [
                    {
                        "type": "paragraph",
                        "content": [
                            {
                                "type": "text",
                                "text": description,
                            }
                        ],
                    }
                ],
            },
            "labels": ["AI-Generated"],
            "issuelinks": [],
        }
    }

    response = httpx.post(
        f"{BASE_URL}/rest/api/3/issue",
        headers=HEADERS,
        json=payload,
        timeout=30,
    )

    response.raise_for_status()
    bug = response.json()

    # Link the bug to the original story.
    link_payload = {
        "type": {"name": "Relates"},
        "inwardIssue": {"key": original_issue},
        "outwardIssue": {"key": bug["key"]},
    }

    httpx.post(
        f"{BASE_URL}/rest/api/3/issueLink",
        headers=HEADERS,
        json=link_payload,
        timeout=30,
    ).raise_for_status()

    return bug
