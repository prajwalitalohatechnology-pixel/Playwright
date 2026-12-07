import time
import json
import os
import re

from dotenv import load_dotenv
from agno.agent import Agent
from agno.models.google import Gemini

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-3.8-flash")

if not GEMINI_API_KEY:
    raise RuntimeError(
        "GEMINI_API_KEY is missing. Check your .env file."
    )

test_case_agent = Agent(
    name="Manual Test Case Generator",
    model=Gemini(
        id=GEMINI_MODEL,
        api_key=GEMINI_API_KEY,
    ),
    instructions=[
        "You are an experienced QA automation and manual testing engineer.",
        "Analyze the Jira requirement and acceptance criteria carefully.",
        "Generate positive, negative, boundary, UI, functional and regression test cases.",
        "Assign High, Medium or Low priority.",
        "Identify missing requirements as open questions.",
        "Do not invent application behavior or unsupported requirements.",
        "Generate clear, executable test steps.",
        "Use sequential test case IDs: TC_001, TC_002, TC_003, etc.",
        "Return valid JSON only. Do not include Markdown.",
        """
        Follow this exact JSON structure:
        {
          "requirementSummary": "string",
          "openQuestions": ["string"],
          "testCases": [
            {
              "id": "TC_001",
              "title": "string",
              "category": "Positive",
              "priority": "High",
              "preconditions": ["string"],
              "steps": [
                {
                  "stepNumber": 1,
                  "action": "string",
                  "expectedResult": "string"
                }
              ],
              "testData": ["string"],
              "expectedResult": "string"
            }
          ]
        }
        """,
        "Allowed categories: Positive, Negative, Boundary, UI, Functional, Regression.",
        "Allowed priorities: High, Medium, Low.",
        "Do not add extra JSON properties.",
    ],
    markdown=False,
)


def validate_manual_suite(data: dict) -> None:
    """Validate generated test cases against the TypeScript Zod schema."""

    if not isinstance(data, dict):
        raise ValueError("Generated output must be a JSON object.")

    required_suite_fields = {
        "requirementSummary",
        "openQuestions",
        "testCases",
    }

    if set(data.keys()) != required_suite_fields:
        raise ValueError("Invalid manual test suite structure.")

    if not isinstance(data["requirementSummary"], str):
        raise ValueError("requirementSummary must be a string.")

    if not isinstance(data["openQuestions"], list) or not all(
        isinstance(item, str) for item in data["openQuestions"]
    ):
        raise ValueError("openQuestions must be an array of strings.")

    if not isinstance(data["testCases"], list):
        raise ValueError("testCases must be an array.")

    allowed_categories = {
        "Positive", "Negative", "Boundary",
        "UI", "Functional", "Regression",
    }

    allowed_priorities = {"High", "Medium", "Low"}

    required_case_fields = {
        "id", "title", "category", "priority",
        "preconditions", "steps", "testData", "expectedResult",
    }

    for case in data["testCases"]:
        if not isinstance(case, dict):
            raise ValueError("Each test case must be an object.")

        if set(case.keys()) != required_case_fields:
            raise ValueError(
                f"Invalid fields in test case: {case.get('id', 'Unknown')}"
            )

        if case["category"] not in allowed_categories:
            raise ValueError(
                f"Invalid category in {case['id']}: {case['category']}"
            )

        if case["priority"] not in allowed_priorities:
            raise ValueError(
                f"Invalid priority in {case['id']}: {case['priority']}"
            )

        for field in ("id", "title", "expectedResult"):
            if not isinstance(case[field], str):
                raise ValueError(f"{field} must be a string.")

        for field in ("preconditions", "testData"):
            if not isinstance(case[field], list) or not all(
                isinstance(item, str) for item in case[field]
            ):
                raise ValueError(f"{field} must be an array of strings.")

        if not isinstance(case["steps"], list):
            raise ValueError("steps must be an array.")

        for step in case["steps"]:
            if not isinstance(step, dict):
                raise ValueError("Each step must be an object.")

            if set(step.keys()) != {
                "stepNumber", "action", "expectedResult"
            }:
                raise ValueError("Invalid test step structure.")

            if (
                not isinstance(step["stepNumber"], int)
                or isinstance(step["stepNumber"], bool)
            ):
                raise ValueError("stepNumber must be an integer.")

            if not isinstance(step["action"], str):
                raise ValueError("Step action must be a string.")

            if not isinstance(step["expectedResult"], str):
                raise ValueError("Step expectedResult must be a string.")



def generate_manual_tests(issue_text: str) -> dict:
    """Generate and validate manual test cases with retry for temporary API errors."""

    max_attempts = 3

    for attempt in range(1, max_attempts + 1):
        print(
            f"Using Gemini model: {GEMINI_MODEL} "
            f"(attempt {attempt}/{max_attempts})"
        )

        try:
            response = test_case_agent.run(
                f"""
                Generate manual test cases for the following Jira requirement.

                {issue_text}
                """
            )

            content = response.content

            if isinstance(content, dict):
                data = content
            elif isinstance(content, str) and content.strip():
                cleaned = content.strip()
                cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned)
                cleaned = re.sub(r"\s*```$", "", cleaned)
                data = json.loads(cleaned)
            else:
                raise ValueError("Gemini returned an empty response.")

            # Detect API errors before validating the test suite.
            if isinstance(data, dict) and "error" in data:
                error = data["error"]
                error_text = json.dumps(error).lower()

                if (
                    "503" in error_text
                    or "unavailable" in error_text
                    or "high demand" in error_text
                ):
                    raise RuntimeError(
                        f"Gemini temporarily unavailable: {error}"
                    )

                raise RuntimeError(f"Gemini API error: {error}")

            validate_manual_suite(data)
            return data

        except Exception as error:
            error_text = str(error).lower()

            is_temporary = (
                "503" in error_text
                or "unavailable" in error_text
                or "high demand" in error_text
            )

            if is_temporary and attempt < max_attempts:
                wait_seconds = attempt * 5
                print(
                    f"Gemini is temporarily unavailable. "
                    f"Retrying in {wait_seconds} seconds..."
                )
                time.sleep(wait_seconds)
                continue

            if is_temporary:
                raise RuntimeError(
                    "Gemini remained unavailable after "
                    f"{max_attempts} attempts. Please try again later."
                ) from error

            raise

    raise RuntimeError("Gemini test generation failed.")