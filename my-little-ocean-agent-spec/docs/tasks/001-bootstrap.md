# Task 001 — Bootstrap

## Goal

Create the first runnable project.

## Scope

Use TypeScript, Phaser 3 and Vite.

Primary target devices are iPad and iPhone.

Create only what is necessary for:

- boot/loading scene as needed
- reef scene
- placeholder underwater background
- placeholder player fish
- touch-first follow-finger movement
- WASD/arrow movement as a development fallback
- responsive landscape sizing

## Requirements

- respect safe areas in the page/app layout
- do not add a virtual joystick
- do not add gamepad support
- no backend
- no final art
- no unnecessary architectural layers
- document install, dev, test and build commands
- add reasonable linting/formatting
- add a test setup appropriate for later deterministic logic

Use current stable, compatible dependencies and pin them.

## Acceptance criteria

- local development command starts the game
- production build succeeds
- tests/checks available at this stage pass
- pointer/touch movement works in browser emulation
- keyboard fallback works
- resizing does not obviously break the landscape scene
