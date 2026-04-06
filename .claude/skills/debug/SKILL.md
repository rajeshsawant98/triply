---
name: debug
description: >
  Structured root-cause debugging. Use when there's a bug, error,
  unexpected behaviour, or failing test to investigate.
---

# Debug Skill

## Step 1 — Understand the symptom
- What is the exact error message or unexpected behaviour?
- When does it happen? Always, or under specific conditions?
- What was the last change before this started?

## Step 2 — Reproduce it
- Confirm you can trigger the issue before trying to fix it
- Identify the minimal case that reproduces the problem

## Step 3 — Trace the root cause
- Follow the execution path from the entry point to where it breaks
- Don't fix the first thing that looks wrong — find the actual root cause
- Check .claude/docs/problems-solved.md for any similar past issues

## Step 4 — Propose fix options
- List 2-3 possible fixes with trade-offs
- Prefer the fix that addresses root cause over symptom treatment

## Step 5 — Fix + verify
- Implement the fix
- Confirm the original reproduction case no longer triggers the bug
- Run the full test suite

## Step 6 — Log it
- Add the problem + solution to .claude/docs/problems-solved.md
- If it reveals a gap in rules or workflow, flag it
