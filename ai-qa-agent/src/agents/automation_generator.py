
import argparse
import json
import os
import re
import time
from pathlib import Path

from dotenv import load_dotenv
from agno.agent import Agent
from agno.models.google import Gemini

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-3.8-flash")

if not GEMINI_API_KEY:
    raise RuntimeError("GEMINI_API_KEY is missing. Check your .env file.")

automation_agent = Agent(
    name="Playwright Automation Generator",
    model=Gemini(
        id=GEMINI_MODEL,
        api_key=GEMINI_API_KEY,
    ),
    instructions=[
        "You are an expert Playwright TypeScript automation engineer.",
        "Generate one Playwright test spec for the supplied manual test case.",
        "Use the existing Page Object Model and test data provided.",
        "Do not generate or modify any Page Object Model.",
        "Do not invent locators, application behavior, or requirements.",
        "Use Playwright Test imports and web-first assertions.",
        "Do not use fixed waits.",
        "Use the supplied test data fixture instead of hardcoding credentials.",
        "Use the supplied LoginPage methods.",
        "Include meaningful test names.",
        "Return valid JSON only, without Markdown fences.",
        """
        Required JSON structure:
        {
          "testCode": "complete TypeScript test file as a string",
          "notes": ["generation note"]
        }
        """,
    ],
    markdown=False,
)


def generate_code(payload: dict) -> dict:
    prompt = f"""
Generate a Playwright TypeScript test for this approved manual test case.

MANUAL TEST CASE:
{json.dumps(payload["testCase"], indent=2)}

EXISTING PAGE OBJECT SOURCE:
{payload["pageObjectSource"]}

EXISTING TEST DATA SOURCE:
{payload["fixtureSource"]}

IMPORTANT:
- Import LoginPage from '../../src/pages/LoginPage.js'.
- Import loginTestData from '../../src/fixtures/testData.js'.
- Use loginTestData.validUser.
- Use LoginPage.open(), LoginPage.login(), and LoginPage.inventoryHeading().
- Assert that the inventory heading is visible after login.
- Do not create another LoginPage class.
- Do not modify existing source files.
- Generate only the test spec.
- Return the exact required JSON structure.
"""

    for attempt in range(1, 4):
        try:
            print(
                f"Using Gemini model: {GEMINI_MODEL} "
                f"(attempt {attempt}/3)"
            )

            response = automation_agent.run(prompt)
            content = response.content

            if isinstance(content, dict):
                result = content
            elif isinstance(content, str) and content.strip():
                cleaned = content.strip()
                cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned)
                cleaned = re.sub(r"\s*```$", "", cleaned)
                result = json.loads(cleaned)
            else:
                raise ValueError("Gemini returned an empty response.")

            if not isinstance(result, dict):
                raise ValueError("Gemini output must be a JSON object.")

            required_keys = {"testCode", "notes"}

            if not required_keys.issubset(result.keys()):
                raise ValueError(
                    f"Invalid automation response structure. "
                    f"Expected keys: {required_keys}. "
                    f"Received keys: {list(result.keys())}"
                )

            if not isinstance(result["testCode"], str):
                raise ValueError("testCode must be a string.")

            return result

        except Exception as error:
            error_text = str(error).lower()
            temporary = any(
                phrase in error_text
                for phrase in ("503", "unavailable", "high demand")
            )

            if temporary and attempt < 3:
                wait_seconds = attempt * 5
                print(f"Temporary Gemini error. Retrying in {wait_seconds}s...")
                time.sleep(wait_seconds)
                continue

            raise

    raise RuntimeError("Automation generation failed.")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--input", required=True)
    parser.add_argument("--output", required=True)
    args = parser.parse_args()

    input_path = Path(args.input)
    output_path = Path(args.output)

    payload = json.loads(input_path.read_text(encoding="utf-8"))

    for field in ("testCase", "pageObjectSource", "fixtureSource"):
        if field not in payload:
            raise ValueError(f"Missing input field: {field}")

    result = generate_code(payload)

    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(
        json.dumps(result, indent=2),
        encoding="utf-8",
    )

    print("Automation code generated successfully.")
    print(f"Output: {output_path}")


if __name__ == "__main__":
    main()
