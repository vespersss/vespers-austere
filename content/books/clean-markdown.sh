#!/bin/bash

FOLDER="${1:?Usage: $0 /path/to/markdown/folder}"

if [ ! -d "$FOLDER" ]; then
    echo "Error: Folder does not exist: $FOLDER"
    exit 1
fi

find "$FOLDER" -maxdepth 1 -type f -name "*.md" -print0 |
while IFS= read -r -d '' file; do
    awk '
        NR == 1 && /^---[[:space:]]*$/ {
            print
            in_yaml=1
            next
        }
        in_yaml {
            print
            if (NR > 1 && /^---[[:space:]]*$/) exit
        }
    ' "$file" > "$file.tmp" && mv "$file.tmp" "$file"

    echo "Processed: $file"
done

echo "Done."
