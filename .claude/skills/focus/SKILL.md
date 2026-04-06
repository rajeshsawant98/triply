---
name: focus
description: >
  Scope the current session to a specific task or feature from .claude/docs/tasks.md.
  Use when the user says "focus on X", "let's work on Y", or passes a task name
  or number as an argument. Keeps the full task list intact — only changes what
  Claude is actively working on.
---

# Focus Skill

The user wants to work on a specific task this session. Do not touch anything outside its scope.

## Step 1 — Identify the target task

If the user passed an argument (e.g. /focus authentication or /focus 3):
- Match it against tasks in .claude/docs/tasks.md by name, keyword, or number
- If ambiguous, list the matches and ask the user to confirm which one

If no argument was given:
- Read .claude/docs/tasks.md and list all incomplete tasks grouped by section
- Ask the user to pick one before continuing

## Step 2 — Read context for this task only

Read the files relevant to the chosen task:
- CLAUDE.md — for stack, commands, conventions
- .claude/docs/plans/initial-architecture.md — for how this task fits the overall design
- .claude/docs/problems-solved.md — for any known pitfalls related to this area
- Any existing source files directly related to this task (don't read the whole codebase)

Do NOT read or summarise unrelated parts of the PRD or task list. Stay scoped.

## Step 3 — Set the session scope

Declare the scope clearly:

  Session scope: [task name]

  What I'll do:
  - [concrete step 1]
  - [concrete step 2]

  What I won't touch this session:
  - [unrelated area 1]

  Shall I start?

Wait for the user to confirm before writing any code.

## Step 4 — Move the task to In Progress

Update .claude/docs/tasks.md:
- Move the chosen task to the 🔴 In Progress section
- Leave everything else exactly as-is

## Step 5 — Implement, scoped

Follow the Standard Feature Workflow from .claude/rules/workflows.md:
1. Explore relevant existing code
2. Plan the implementation (save to .claude/docs/plans/[task-slug].md if non-trivial)
3. Implement incrementally
4. Run tests after each logical change
5. Run /review on changed files when done

Hard rules for this session:
- Only modify files directly needed for this task
- If you discover something broken in an unrelated area, log it as a new task — don't fix it now
- If the task turns out larger than expected, stop and tell the user

## Step 6 — Close out the task

When the task is complete:
1. Move it to ✅ Done in .claude/docs/tasks.md with today's date
2. Move the next logical task to 🟡 Up Next if it isn't already
3. Log any non-obvious problems to .claude/docs/problems-solved.md
4. Run /commit
5. Ask: "Task complete. Want to move on to the next task, or end the session?"
