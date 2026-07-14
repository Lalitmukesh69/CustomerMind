"""
CustomerMind Quality Scorer

Scores a CustomerMind report against the evaluation rubric.
Outputs a structured JSON score report.

Usage:
    python score_quality.py <report_file.md>
"""

import sys
import re
import json
from pathlib import Path
from datetime import date


CRITERIA = {
    "accuracy": {"weight": 2, "description": "No claims without supporting community text."},
    "evidence_anchoring": {"weight": 1, "description": "Every major insight has ≥1 direct quote."},
    "business_value": {"weight": 1, "description": "Recommendations are specific and implementable."},
    "customer_understanding": {"weight": 1, "description": "JTBD correctly reflects stated user needs."},
    "authenticity": {"weight": 1, "description": "Zero AI cliches. Reads like a senior analyst briefing."},
    "reasoning_quality": {"weight": 1, "description": "Root causes identified beyond surface complaints."},
    "overall_quality": {"weight": 1, "description": "Report is actionable, well-structured, evidence-dense."},
}

FORBIDDEN_WORDS = [
    "delve", "tapestry", "revolutionize", "transformative", "elevate",
    "unlock", "empower", "leverage", "streamline", "robust", "seamless",
    "cutting-edge", "furthermore", "moreover", "supercharge", "skyrocket",
]


def count_quotes(content: str) -> int:
    """Count the number of evidence quotes in the report."""
    pattern = re.compile(r'>\s*\*".*?"\*')
    return len(pattern.findall(content))


def count_pain_points(content: str) -> int:
    """Count identified pain points."""
    pattern = re.compile(r"Pain\s+#?\d+", re.IGNORECASE)
    return len(pattern.findall(content))


def count_recommendations(content: str) -> int:
    """Count strategic recommendations."""
    pattern = re.compile(r"^\s*-\s+.*?because", re.MULTILINE | re.IGNORECASE)
    return len(pattern.findall(content))


def count_forbidden(content: str) -> int:
    """Count forbidden language occurrences."""
    count = 0
    content_lower = content.lower()
    for word in FORBIDDEN_WORDS:
        count += content_lower.count(word.lower())
    return count


def count_jtbd(content: str) -> int:
    """Count JTBD entries."""
    pattern = re.compile(r"When I\s+\[", re.IGNORECASE)
    return len(pattern.findall(content))


def score_report(content: str) -> dict:
    """Generate a quality score for the report."""
    quotes = count_quotes(content)
    pains = count_pain_points(content)
    recommendations = count_recommendations(content)
    forbidden = count_forbidden(content)
    jtbd = count_jtbd(content)

    scores = {}

    # Accuracy: based on quote-to-pain ratio
    if pains > 0 and quotes >= pains * 2:
        scores["accuracy"] = 5
    elif pains > 0 and quotes >= pains:
        scores["accuracy"] = 4
    elif pains > 0 and quotes > 0:
        scores["accuracy"] = 3
    else:
        scores["accuracy"] = 2

    # Evidence anchoring
    if quotes >= 10:
        scores["evidence_anchoring"] = 5
    elif quotes >= 5:
        scores["evidence_anchoring"] = 4
    elif quotes >= 2:
        scores["evidence_anchoring"] = 3
    else:
        scores["evidence_anchoring"] = 2

    # Business value
    if recommendations >= 5:
        scores["business_value"] = 5
    elif recommendations >= 3:
        scores["business_value"] = 4
    elif recommendations >= 1:
        scores["business_value"] = 3
    else:
        scores["business_value"] = 2

    # Customer understanding
    if jtbd >= 3:
        scores["customer_understanding"] = 5
    elif jtbd >= 2:
        scores["customer_understanding"] = 4
    elif jtbd >= 1:
        scores["customer_understanding"] = 3
    else:
        scores["customer_understanding"] = 2

    # Authenticity
    if forbidden == 0:
        scores["authenticity"] = 5
    elif forbidden <= 2:
        scores["authenticity"] = 4
    elif forbidden <= 5:
        scores["authenticity"] = 3
    else:
        scores["authenticity"] = 2

    # Reasoning quality: based on root cause mentions
    root_causes = len(re.findall(r"root cause", content, re.IGNORECASE))
    if root_causes >= 3:
        scores["reasoning_quality"] = 5
    elif root_causes >= 2:
        scores["reasoning_quality"] = 4
    elif root_causes >= 1:
        scores["reasoning_quality"] = 3
    else:
        scores["reasoning_quality"] = 2

    # Overall quality: average of others
    avg = sum(scores.values()) / len(scores)
    scores["overall_quality"] = min(5, round(avg))

    # Calculate aggregate (with weights)
    aggregate = sum(
        scores[k] * CRITERIA[k]["weight"] for k in CRITERIA
    )
    max_possible = sum(5 * v["weight"] for v in CRITERIA.values())

    passed = all(s >= 4 for s in scores.values())

    return {
        "date": str(date.today()),
        "metrics": {
            "quotes_found": quotes,
            "pain_points": pains,
            "recommendations": recommendations,
            "forbidden_words": forbidden,
            "jtbd_entries": jtbd,
        },
        "scores": scores,
        "aggregate": aggregate,
        "max_possible": max_possible,
        "pass": passed,
    }


def main():
    if len(sys.argv) < 2:
        print("Usage: python score_quality.py <report_file.md>")
        sys.exit(1)

    filepath = Path(sys.argv[1])
    if not filepath.exists():
        print(f"Error: File '{filepath}' not found.")
        sys.exit(1)

    content = filepath.read_text(encoding="utf-8")
    result = score_report(content)
    result["test_case"] = filepath.stem

    print(json.dumps(result, indent=2))

    if result["pass"]:
        print(f"\nResult: PASS (Aggregate: {result['aggregate']}/{result['max_possible']})")
    else:
        failing = [k for k, v in result["scores"].items() if v < 4]
        print(f"\nResult: FAIL — Failing criteria: {', '.join(failing)}")
        sys.exit(1)


if __name__ == "__main__":
    main()
