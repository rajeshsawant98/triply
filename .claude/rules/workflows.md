# Development Workflows

## Standard Feature Workflow
For any task involving more than ~3 files or 30 minutes of work:
1. **Update tasks** — move the task to 🔴 In Progress in `.claude/docs/tasks.md` BEFORE writing any code
2. **Explore** — read the relevant existing code before touching anything
3. **Plan** — write out the approach (use Plan Mode or save to .claude/docs/plans/)
4. **Implement** — make changes incrementally, not all at once
5. **Test** — run tests, fix failures before moving on
6. **Review** — run /review on changed files
7. **Commit** — run /commit for a clean semantic commit message

## Bug Fix Workflow
1. Reproduce the bug — confirm you can trigger it
2. Identify root cause — don't fix symptoms
3. Write a failing test that captures the bug
4. Fix the code so the test passes
5. Check .claude/docs/problems-solved.md — log it if it's non-obvious

## Refactor Workflow
1. Confirm existing tests pass before starting
2. Make one change at a time — keep tests green throughout
3. Never refactor and add features in the same commit

## Context Management
- Scope each session to ONE feature or task
- Before context gets full: run /session-save, then /clear
- To resume: tell Claude "read .claude/docs/session-logs/[latest file] and continue"
- Never rely on auto-compaction to preserve important decisions — write them down

## Git Discipline
- Always work on a feature branch — never commit directly to main
- Use /rewind the moment Claude goes off track — don't try to patch a bad path
- Run /commit after each logical unit of work, not at end of day
