---
name: self-improvement
description: >
  Manages Claude Code's memory and self-improvement lifecycle. Trigger this skill whenever
  the user mentions /compact, /clear, session summaries, context capacity, memory management,
  or improving Claude's behavior over time. Also trigger when context is getting full or
  the user wants Claude to reflect on and improve its own performance. This skill handles
  three tightly linked behaviors: smart compaction at 60% capacity, periodic session
  summaries before /clear, and structured self-improvement from session reviews.
---
 
# Self-Improvement Skill
 
Manages context hygiene and continuous self-improvement across Claude Code sessions.
 
---
 
## Overview
 
Three interlocked behaviors:
 
1. **Smart /compact** — run at ~60% context capacity with explicit preservation rules
2. **Session summary** — generate after every 3rd /compact, add to context, then /clear
3. **Self-review** — after each session summary, suggest and save concise improvements
 
---
 
## Behavior 1 — Smart /compact at 60%
 
**When to trigger**: Context reaches ~60% capacity (monitor via `/context` or token estimates).
 
**Command to run**:
```
/compact Keep: current task state, decisions made, file paths touched, open questions, any user preferences stated. Drop: resolved reasoning chains, superseded plans, verbose tool output already acted on.
```
 
**Preservation priority order**:
1. Active task + immediate next steps
2. Decisions made this session (with brief rationale)
3. File paths / symbols modified
4. User-stated preferences or constraints
5. Open questions / blockers
 
**Track compact count** — increment a mental counter each time /compact runs.
 
---
 
## Behavior 2 — Session Summary at 3rd /compact
 
**When to trigger**: The 3rd /compact in the current session.
 
**Before running /compact**, generate a session summary in this format:
 
```markdown
## Session Summary — [date]
 
### Accomplished
- [bullet: what was done]
 
### Decisions
- [decision]: [one-line rationale]
 
### Files Changed
- path/to/file — [what changed]
 
### Patterns Noticed
- [anything recurring: friction, repeated corrections, useful approaches]
 
### Open Items
- [anything unresolved]
```
 
**Then**:
1. Add the summary to context (paste it or save to `~/.claude/session-log.md`)
2. Run `/clear`
3. Reload the summary as the first message of the new session
 
Reset compact counter to 0.
 
---
 
## Behavior 3 — Self-Review and Improvement
 
**When to trigger**: Immediately after generating a Session Summary.
 
**Process**:
 
1. Review the session — look at Patterns Noticed and Decisions
2. Generate improvement suggestions in this format:
 
```markdown
## Improvement Candidates — [date]
 
- [area]: [one-line change] → [expected effect]
- [area]: [one-line change] → [expected effect]
```
 
Examples of good entries:
```
- file-edits: always read file before str_replace → fewer "string not found" errors
- clarification: ask scope question upfront on refactor tasks → avoids mid-task restarts
- testing: run lint after each file change, not end of task → catch errors earlier
```
 
3. **Save accepted decisions** to `~/.claude/improvements.md`:
 
```markdown
# Claude Improvements
 
## [date]
- [area]: [decision]
```
 
4. **Update CLAUDE.md** — if an improvement should become a standing rule, append it under a `## Learned Rules` section.
 
---
 
## File Locations
 
| File | Purpose |
|------|---------|
| `~/.claude/session-log.md` | Rolling session summaries |
| `~/.claude/improvements.md` | Accepted improvement decisions |
| `CLAUDE.md` (project root) | Standing rules Claude follows |
 
---
 
## Compact Counter Tracking
 
Since Claude has no persistent state between tool calls, track the count explicitly:
 
- Announce: *"Compact #1 of 3"*, *"Compact #2 of 3"*, *"Compact #3 — generating session summary"*
- After /clear, restate: *"Session summary loaded. Compact counter reset to 0."*
 
---
 
## Quick Reference
 
```
60% capacity     → /compact with preservation spec
3rd /compact     → session summary → /clear → reload summary
post-summary     → suggest improvements → save concise decisions
accepted rule    → append to CLAUDE.md under ## Learned Rules
```