# Security Rules

## Absolute Rules (never break these)
- Never hardcode secrets, API keys, tokens, or passwords — use env vars
- Never log sensitive data (passwords, tokens, PII, card numbers)
- Never commit .env files — always .gitignore them
- Never trust user input — validate and sanitise everything
- Never disable SSL/TLS verification, even in dev

## Code Practices
- Sanitise all inputs before use in queries, shell commands, or file paths
- Use parameterised queries — never string-interpolate SQL
- Check for directory traversal when handling user-supplied file paths
- Review any use of eval, exec, shell=True, dangerouslySetInnerHTML

## Dependencies
- Flag any new dependency additions — check for known CVEs if possible
- Prefer established, maintained packages over obscure ones

## When Running /review
- Always flag: unvalidated input, hardcoded secrets, SQL injection risk,
  insecure deserialization, exposed internal error messages
