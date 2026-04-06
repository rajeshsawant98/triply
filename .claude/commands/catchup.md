You are resuming a session on this project. Get fully up to speed by doing the following in order:

1. Read CLAUDE.md — understand the project, stack, and conventions
2. Read .claude/docs/tasks.md — identify what's In Progress, Up Next, and Backlog
3. Read .claude/docs/problems-solved.md — note any pitfalls to avoid
4. Check .claude/docs/plans/ — read any plan files that exist
5. Read the most recent file in .claude/docs/session-logs/ (if any exist)
6. Run git log --oneline -10 to see recent commits
7. Run git status to see any uncommitted changes

Then output a structured catch-up summary:

  ## Project: [name]

  ### Last session
  [1-3 sentences: what was worked on, what was completed]

  ### Current state
  - In Progress: [task]
  - Up Next: [next 2-3 tasks]
  - Blockers: [anything incomplete or stuck]

  ### Recent commits
  [last 3-5 commits, one line each]

  ### Recommended next step
  [the single most logical thing to do now]

Then ask: "Want to pick up where we left off, or focus on something specific?"
