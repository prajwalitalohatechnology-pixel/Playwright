
import json
import sys

from pathlib import Path

from jira_client import get_issue, adf_to_text
from test_generator import generate_manual_tests


def save_manual_tests(issue_key: str, manual_tests: dict) -> None:
    """Save generated manual test cases as JSON and Markdown."""

    output_folder = Path("test-cases/generated")
    output_folder.mkdir(parents=True, exist_ok=True)

    json_path = output_folder / "manual-test-cases.json"
    markdown_path = output_folder / "manual-test-cases.md"

    # Save JSON
    json_path.write_text(
        json.dumps(manual_tests, indent=2, ensure_ascii=False),
        encoding="utf-8",
    )

    # Build Markdown
    lines = [
        f"# Manual Test Cases - {issue_key}",
        "",
        "## Requirement Summary",
        "",
        manual_tests["requirementSummary"],
        "",
        "## Open Questions",
        "",
    ]

    if manual_tests["openQuestions"]:
        lines.extend(
            f"- {question}"
            for question in manual_tests["openQuestions"]
        )
    else:
        lines.append("No open questions identified.")

    lines.extend(["", "## Test Cases", ""])

    for case in manual_tests["testCases"]:
        lines.extend([
            f"### {case['id']} - {case['title']}",
            "",
            f"- Category: {case['category']}",
            f"- Priority: {case['priority']}",
            "",
            "**Preconditions**",
            "",
        ])

        lines.extend(
            f"- {item}" for item in case["preconditions"]
        )

        lines.extend(["", "**Test Data**", ""])

        lines.extend(
            f"- {item}" for item in case["testData"]
        )

        lines.extend(["", "**Test Steps**", ""])

        for step in case["steps"]:
            lines.append(
                f"{step['stepNumber']}. {step['action']}"
            )
            lines.append(
                f"   Expected: {step['expectedResult']}"
            )
            lines.append("")

        lines.extend([
            "**Final Expected Result**",
            "",
            case["expectedResult"],
            "",
            "---",
            "",
        ])

    markdown_path.write_text(
        "\n".join(lines),
        encoding="utf-8",
    )

    print("\nGenerated files:")
    print(json_path)
    print(markdown_path)


def run_qa_agent(issue_key: str) -> dict:
    print("\n=================================")
    print("       AGNO AI QA AGENT          ")
    print("=================================")

    # Step 1: Fetch Jira issue
    print(f"\nFetching Jira issue: {issue_key}")

    issue = get_issue(issue_key)
    fields = issue["fields"]

    summary = fields.get("summary", "")
    description = adf_to_text(fields.get("description"))

    issue_text = f"""
Jira Issue: {issue_key}

Summary:
{summary}

Description and Acceptance Criteria:
{description}
"""

    print("Jira issue fetched successfully.")

    # Step 2: Generate manual test cases
    print("\nAgno is generating manual test cases...")

    manual_tests = generate_manual_tests(issue_text)

    print(
        f"Generated {len(manual_tests['testCases'])} manual test cases."
    )

    # Step 3: Save generated test cases
    save_manual_tests(issue_key, manual_tests)

    print("\nManual test generation completed successfully.")

    return manual_tests


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print(
            "Usage: python src/agents/main.py <JIRA_ISSUE_KEY>"
        )
        sys.exit(1)

    issue_key = sys.argv[1].strip().upper()

    try:
        run_qa_agent(issue_key)
    except Exception as error:
        print(f"\nAI QA Agent Error: {error}")
        sys.exit(1)
