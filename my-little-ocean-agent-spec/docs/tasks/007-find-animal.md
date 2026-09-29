# Task 007 — Find an Animal

## Goal

Implement the first lightweight educational activity.

## Round

Present a target animal using visual emphasis and, when audio is available, an optional spoken name.

Show 2–3 large animal choices.

## Feedback

Target selection:

- playful success animation
- bubbles/sparkles
- positive sound where available

Other selection:

- neutral playful wiggle/reaction
- no harsh error sound
- no penalty
- child can immediately try again

## Requirements

- no timer
- no score requirement
- no reading dependency
- large touch targets
- do not require audio
- reuse registered animals rather than duplicating animal metadata

## Acceptance criteria

- rounds can be generated safely
- selecting the target succeeds
- selecting another animal does not punish or lock the child
- relevant deterministic round/evaluation logic is tested
- relevant checks/build pass
