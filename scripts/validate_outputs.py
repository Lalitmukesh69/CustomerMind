"""
CustomerMind Output Validator

Validates that a CustomerMind output report conforms to the Output Contract.
Checks for required sections, evidence linking, and forbidden language.

Usage:
    python validate_outputs.py <report_file.md>
"""

import sys
import re
from pathlib import Path


REQUIRED_SECTIONS = [
    "Executive Summary",
    "Community Sentiment Baseline",
    "Pain Intelligence",
    "Customer Language Glossary",
    "Jobs-To-Be-Done Matrix",
    "Deployable Messaging Assets",
    "Business Opportunities",
    "Strategic Recommendations",
    "Confidence & Evidence Summary",
    "Action Items",
]

FORBIDDEN_WORDS = [
    "delve", "tapestry", "revolutionize", "transformative", "elevate",
    "unlock", "empower", "leverage", "streamline", "robust", "seamless",
    "cutting-edge", "furthermore", "moreover", "supercharge", "skyrocket",
    "comprehensive ecosystem", "imagine a world", "it is important to note",
    "in today's fast-paced", "let's face it", "here's the thing",
    "serves as", "stands as", "research suggests", "experts agree",
    "unlock your true potential", "navigate", "demystify", "turbocharge",
    "catapult", "spearhead", "let's unpack", "real talk",
    "foster", "augment", "harness", "multifaceted", "pivotal",
    "beacon", "symphony", "realm",
]


def validate_sections(content: str) -> list[str]:
    """Check that all required sections exist in the report."""
    errors = []
    for section in REQUIRED_SECTIONS:
        # Case-insensitive search for section headers
        pattern = re.compile(re.escape(section), re.IGNORECASE)
        if not pattern.search(content):
            errors.append(f"MISSING SECTION: '{section}' not found in report.")
    return errors


def validate_forbidden_language(content: str) -> list[str]:
    """Check for forbidden words and phrases."""
    errors = []
    content_lower = content.lower()
    for word in FORBIDDEN_WORDS:
        if word.lower() in content_lower:
            # Find the line number
            for i, line in enumerate(content.split("\n"), 1):
                if word.lower() in line.lower():
                    errors.append(
                        f"FORBIDDEN LANGUAGE: '{word}' found on line {i}: "
                        f"{line.strip()[:80]}..."
                    )
                    break
    return errors


def validate_evidence(content: str) -> list[str]:
    """Check that pain points have supporting quotes."""
    errors = []
    # Find pain sections
    pain_pattern = re.compile(r"Pain\s+#?\d+", re.IGNORECASE)
    pain_matches = list(pain_pattern.finditer(content))

    if not pain_matches:
        errors.append("WARNING: No pain points found in report.")
        return errors

    # Check each pain section for quotes (italicized blockquotes)
    quote_pattern = re.compile(r'>\s*\*".*?"\*')
    for match in pain_matches:
        # Get text from this pain to the next pain or end
        start = match.start()
        end = len(content)
        for next_match in pain_matches:
            if next_match.start() > start:
                end = next_match.start()
                break
        section = content[start:end]

        quotes = quote_pattern.findall(section)
        if len(quotes) < 1:
            errors.append(
                f"WEAK EVIDENCE: {match.group()} has no supporting quotes."
            )

    return errors


def validate_statistics(content: str) -> list[str]:
    """Check for fabricated precise statistics."""
    errors = []
    # Match patterns like "43.2%" or "67.8% of users"
    precise_stat = re.compile(r"\d+\.\d+%")
    matches = precise_stat.finditer(content)
    for match in matches:
        line_num = content[:match.start()].count("\n") + 1
        errors.append(
            f"FAKE STATISTIC: Precise percentage '{match.group()}' "
            f"found on line {line_num}. Use descriptive estimates only."
        )
    return errors


def main():
    if len(sys.argv) < 2:
        print("Usage: python validate_outputs.py <report_file.md>")
        sys.exit(1)

    filepath = Path(sys.argv[1])
    if not filepath.exists():
        print(f"Error: File '{filepath}' not found.")
        sys.exit(1)

    content = filepath.read_text(encoding="utf-8")
    print(f"Validating: {filepath.name}")
    print(f"Length: {len(content)} characters, {len(content.split(chr(10)))} lines")
    print("-" * 60)

    all_errors = []
    all_errors.extend(validate_sections(content))
    all_errors.extend(validate_forbidden_language(content))
    all_errors.extend(validate_evidence(content))
    all_errors.extend(validate_statistics(content))

    if all_errors:
        print(f"\nFOUND {len(all_errors)} ISSUE(S):\n")
        for i, error in enumerate(all_errors, 1):
            print(f"  {i}. {error}")
        print(f"\nResult: FAIL ({len(all_errors)} issues)")
        sys.exit(1)
    else:
        print("\nAll checks passed.")
        print("Result: PASS")
        sys.exit(0)


if __name__ == "__main__":
    main()
