---
name: review
description: >
  Full code review of recent changes or specified files.
  Use when the user asks for a review, wants a quality check,
  or before opening a PR.
---

# Code Review Skill

Review the specified files or recent changes (check git diff if not specified).

Work through these areas in order:

## 1. Security
- Unvalidated input, injection risks, exposed secrets, insecure patterns
- Flag anything in .claude/rules/security.md

## 2. Correctness
- Logic errors, edge cases not handled, off-by-one errors
- Error paths that silently fail

## 3. Performance
- N+1 queries, unnecessary loops, missing indexes (if DB involved)
- Obvious memory leaks or heavy synchronous operations

## 4. Code Style & Maintainability
- Adherence to .claude/rules/code-style.md
- Functions that are too long or do too many things
- Unclear naming

## 5. Test Coverage
- Are the changes tested? Are edge cases covered?
- Per .claude/rules/testing.md

## Output Format
Summarise findings as:
- 🔴 Must fix — blocks PR / causes bugs
- 🟡 Should fix — technical debt, style, minor issues
- 🟢 Nice to have — suggestions, not blocking

End with a one-line overall verdict.
