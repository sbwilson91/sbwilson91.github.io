#!/usr/bin/env bash
# Keep one GitHub issue per check in step with its latest report.
#   report-issue.sh "<issue title>" <report.md>
# A non-empty report opens the issue (or updates the open one). An empty report closes the open issue, if any.
# Needs GH_TOKEN with issues: write. Used by .github/workflows/checks.yml.
set -euo pipefail
title="$1"; body="$2"
num=$(gh issue list --state open --limit 100 --json number,title --jq ".[] | select(.title == \"$title\") | .number" | head -n 1)
if [ -s "$body" ]; then
  if [ -n "$num" ]; then gh issue edit "$num" --body-file "$body" >/dev/null; echo "Updated issue #$num"
  else gh issue create --title "$title" --body-file "$body"; fi
elif [ -n "$num" ]; then
  gh issue close "$num" --comment "Nothing to report this week, so closing." >/dev/null; echo "Closed issue #$num"
else
  echo "Nothing to report"
fi
