---
name: commit
description: >
  Stage changed files and create a clean semantic commit message.
  Use when the user says "commit", "save my work", or after finishing a task.
allowed-tools: Bash(git diff:*), Bash(git add:*), Bash(git commit:*), Bash(git push:*)
---

# Commit Skill

1. Run git diff --staged and git diff to see what changed
2. Run git add on all modified and relevant new files
   - Skip: .env files, generated files, build artefacts, node_modules
3. Write a semantic commit message in this format:
   type(scope): short description under 72 chars

   - bullet point of key change 1
   - bullet point of key change 2

   Where type is one of: feat, fix, refactor, chore, docs, test, style
4. Commit and push to current branch
5. Confirm what was committed and the commit hash
