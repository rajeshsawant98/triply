# Hooks

Claude Code hooks run shell commands automatically at trigger points
(before/after edits, on file save, etc).

## How to add a hook
Edit .claude/settings.json and add under hooks:

{
  "hooks": {
    "postToolUse": [
      {
        "matcher": "Write|Edit",
        "hooks": [
          { "type": "command", "command": "npm run lint --fix $FILE" }
        ]
      }
    ]
  }
}

## Suggested hooks for this project
- Auto-lint on save: run your linter/formatter after every file edit
- Auto-test on save: run the test file matching the edited file

## Common hook triggers
- PreToolUse  — before Claude runs a tool
- PostToolUse — after Claude runs a tool
- Stop        — when Claude finishes a response
