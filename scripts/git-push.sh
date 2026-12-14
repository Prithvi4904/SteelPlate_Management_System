
#!/bin/bash

set -e

echo "===== Git Automation Started ====="

# 1. Identify current branch
BRANCH=$(git branch --show-current)
echo "Current branch: $BRANCH"

# 2. Protect main branch
if [ "$BRANCH" = "main" ]; then
    echo "ERROR: Direct push to main is not allowed!"
    exit 1
fi

# 3. Validate commit message
if [ -z "$1" ]; then
    echo "Usage: ./scripts/git-push.sh 'commit message'"
    exit 1
fi

# 4. Stage only intentional files
echo "Enter files to stage (space-separated):"
read -r FILES

if [ -z "$FILES" ]; then
    echo "No files selected. Exiting."
    exit 1
fi

git add -- $FILES

# 5. Check staged changes
if git diff --cached --quiet; then
    echo "No staged changes found."
    exit 0
fi

# 6. Commit
git commit -m "$1"

# 7. Push
git push -u origin "$BRANCH"

echo "===== Automation Completed Successfully ====="
