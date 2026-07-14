"""
CustomerMind Report Generator

Utility to batch-process multiple input files through CustomerMind
and generate comparison reports.

Usage:
    python generate_reports.py <input_dir> <output_dir>

This script:
1. Reads all .txt and .md files from the input directory.
2. Generates a manifest of files to process.
3. Outputs a processing checklist for manual execution with Claude.

Note: This script does NOT call Claude directly. It prepares the
batch processing workflow for manual execution.
"""

import sys
import json
from pathlib import Path
from datetime import datetime


def scan_inputs(input_dir: Path) -> list[dict]:
    """Scan input directory for processable files."""
    files = []
    for ext in ["*.txt", "*.md", "*.json"]:
        for filepath in sorted(input_dir.glob(ext)):
            content = filepath.read_text(encoding="utf-8")
            word_count = len(content.split())
            line_count = len(content.splitlines())

            # Estimate data quality
            if word_count < 50:
                quality = "Low"
            elif word_count < 200:
                quality = "Medium"
            else:
                quality = "High"

            files.append({
                "filename": filepath.name,
                "path": str(filepath),
                "words": word_count,
                "lines": line_count,
                "estimated_quality": quality,
            })
    return files


def generate_manifest(files: list[dict], output_dir: Path) -> None:
    """Generate a processing manifest."""
    manifest = {
        "generated": datetime.now().isoformat(),
        "total_files": len(files),
        "files": files,
    }

    manifest_path = output_dir / "processing_manifest.json"
    manifest_path.write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    print(f"Manifest written to: {manifest_path}")


def generate_checklist(files: list[dict], output_dir: Path) -> None:
    """Generate a processing checklist in Markdown."""
    lines = [
        "# CustomerMind Batch Processing Checklist",
        "",
        f"Generated: {datetime.now().isoformat()}",
        f"Total files: {len(files)}",
        "",
        "## Files to process",
        "",
    ]

    for i, f in enumerate(files, 1):
        lines.append(
            f"- [ ] **{i}. {f['filename']}** — "
            f"{f['words']} words, "
            f"estimated quality: {f['estimated_quality']}"
        )

    lines.extend([
        "",
        "## Processing instructions",
        "",
        "For each file above:",
        "",
        "1. Open Claude with the CustomerMind system prompt loaded.",
        "2. Paste the contents of the input file.",
        "3. Save the output report to the output directory.",
        "4. Run `python scripts/validate_outputs.py <output_file>` to validate.",
        "5. Run `python scripts/score_quality.py <output_file>` to score.",
        "6. Mark the checkbox above when complete.",
    ])

    checklist_path = output_dir / "processing_checklist.md"
    checklist_path.write_text("\n".join(lines), encoding="utf-8")
    print(f"Checklist written to: {checklist_path}")


def main():
    if len(sys.argv) < 3:
        print("Usage: python generate_reports.py <input_dir> <output_dir>")
        sys.exit(1)

    input_dir = Path(sys.argv[1])
    output_dir = Path(sys.argv[2])

    if not input_dir.exists():
        print(f"Error: Input directory '{input_dir}' not found.")
        sys.exit(1)

    output_dir.mkdir(parents=True, exist_ok=True)

    files = scan_inputs(input_dir)

    if not files:
        print(f"No processable files found in '{input_dir}'.")
        sys.exit(1)

    print(f"Found {len(files)} file(s) to process:")
    for f in files:
        print(f"  - {f['filename']} ({f['words']} words, quality: {f['estimated_quality']})")
    print()

    generate_manifest(files, output_dir)
    generate_checklist(files, output_dir)

    print("\nDone. Review the checklist and process files with CustomerMind.")


if __name__ == "__main__":
    main()
