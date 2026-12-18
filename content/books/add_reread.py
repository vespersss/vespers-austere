
from pathlib import Path

# Use the folder containing this Python script
FOLDER = Path(__file__).parent

for file in FOLDER.glob("*.md"):
    content = file.read_text(encoding="utf-8")
    lines = content.splitlines(keepends=True)

    # Check for YAML front matter
    if not lines or lines[0].strip() != "---":
        continue

    # Find closing YAML delimiter
    closing = next(
        (i for i, line in enumerate(lines[1:], 1)
         if line.strip() == "---"),
        None
    )

    if closing is None:
        continue

    # Skip files that already have reread property
    if any(line.strip().startswith("reread:") for line in lines[1:closing]):
        continue

    # Add reread: true
    newline = "\r\n" if lines[0].endswith("\r\n") else "\n"
    lines.insert(closing, f"reread: true{newline}")

    file.write_text("".join(lines), encoding="utf-8")
    print(f"Updated: {file.name}")

print("Done!")
