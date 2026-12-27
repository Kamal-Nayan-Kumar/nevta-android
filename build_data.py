"""Rebuild data.js from the original Markdown tables. Python 3, no dependencies."""
from pathlib import Path
import json

ROOT = Path(__file__).resolve().parent


def parse_table(path):
    lines = path.read_text(encoding="utf-8-sig").splitlines()
    year = path.stem.split("_")[-1]
    if path.stem.replace("_", "-") not in lines[2] or "नकद" not in lines[4] or "उपहार" not in lines[4]:
        raise ValueError(f"{path}: unexpected date or header")
    records = []
    for lineno, line in enumerate(lines[6:], 7):
        if not line.strip():
            continue
        parts = line.strip().split("|")
        if len(parts) != 7 or parts[0] or parts[-1]:
            raise ValueError(f"{path}:{lineno}: expected a five-column table row")
        no, name, village, cash, gifts = [
            "" if s.strip() == "—" else s.strip() for s in parts[1:-1]
        ]
        if no != str(len(records) + 1) or not name or (cash and not cash.isdecimal()):
            raise ValueError(f"{path}:{lineno}: check number, name or amount")
        # Preserve repeated names and even identical entries as independent source rows.
        records.append(dict(id=f"{year}-{no}", year=year, name=name, village=village,
                            cash=cash, gifts=gifts, no=no))
    if not records:
        raise ValueError(f"{path}: empty table")
    return records


def main():
    source = ROOT / "upload"
    if not source.exists():
        source = ROOT / "examples"
        print("Demo build with fictional records")
    rows = []
    for filename in ("10_01_2024.md", "15_06_2025.md"):
        table = parse_table(source / filename)
        rows.extend(table)
        print(filename, len(table), "rows,", sum(int(r["cash"] or 0) for r in table), "recorded INR")
    payload = json.dumps(rows, ensure_ascii=False, separators=(",", ":")).replace("<", r"\u003c")
    (ROOT / "data.js").write_text(f"const demoBuild = {json.dumps(source.name == 'examples')};\nconst rows = " + payload + ";\n", encoding="utf-8")


if __name__ == "__main__":
    main()
