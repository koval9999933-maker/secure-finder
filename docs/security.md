# NEXUS EVOLUTION AI — Security Baseline

## Non-negotiable safeguards

1. No autonomous spending, subscriptions, purchases, or financial transfers.
2. No publishing, customer outreach, or external commitments without owner approval.
3. No self-modification of production code or security policy.
4. No destructive database or filesystem actions without explicit approval and a recoverable backup.
5. No secrets in source control, prompts, logs, or client-side code.
6. Least privilege for every agent, connector, and runtime.

## Credentials

- Store credentials only in an approved secret manager or protected environment configuration.
- Never commit API keys, passwords, access tokens, private keys, or personal account data.
- Use separate credentials for development and production.
- Rotate credentials if exposure is suspected.

## Evolution safety

Candidate changes must run in an isolated branch or sandbox. Tests must compare the candidate against a known baseline. A failed test rejects the candidate. A successful test only makes it eligible for owner review; it does not authorize deployment.

## Audit requirements

Record actor, task ID, timestamp, action category, target, policy decision, approval reference, outcome, and relevant cost. Avoid storing secrets or unnecessary personal data in logs.

## Recovery

Before schema or production changes: verify backup availability, record the current version, prepare a rollback plan, and require owner approval for destructive operations.
