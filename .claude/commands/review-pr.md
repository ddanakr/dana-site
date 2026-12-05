---
description: Run the independent pr-reviewer subagent on the current branch
argument-hint: "[base-branch, default main]"
---

Review the current branch against the base branch `$ARGUMENTS` (use `main` if empty).

1. Run `git status` and `git diff <base>...HEAD --stat` to see the scope.
2. Delegate the review to the `pr-reviewer` subagent. Pass it the base branch name and tell it to read `SPECS.md` and `AGENTS.md` first. Do not review the code yourself and do not soften its findings.
3. Show the subagent's full report unchanged.
4. Then list, as a checklist, every Blocker and Major finding and propose a fix for each. Wait for my confirmation before changing any file.
5. After fixes, run the review again and show the new verdict.
