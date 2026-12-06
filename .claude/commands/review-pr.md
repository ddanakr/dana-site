---
description: Run the independent pr-reviewer subagent on the current branch
argument-hint: "[base-branch, default main]"
---

Review the current branch against the base branch `$ARGUMENTS` (use `main` if empty).

1. Run `git status` and `git diff <base>...HEAD --stat` to see the scope.
2. Delegate the review to the `pr-reviewer` subagent. Pass it the base branch name and tell it to read `SPECS.md` and `AGENTS.md` first. Do not review the code yourself and do not soften its findings.
3. Show the subagent's full report unchanged.
4. Follow the "Review loop" rule in `AGENTS.md` section 4 without waiting for confirmation: fix every Blocker and Major, and any Minor that takes a few minutes; defer Nits, polish and suggestions. Stop and ask only when a fix would change visible texts or content, requirements in `SPECS.md`, the visual design direction, dependencies or the PR scope.
5. Run the review at most twice per PR. After the second review fix only new Blockers or Majors, then stop and report, even if Minor findings remain. Log every finding as accepted, corrected, deferred or rejected with a one-line reason.
