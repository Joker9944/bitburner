# Agent guidelines

Scripts for the game [Bitburner](https://github.com/bitburner-official/bitburner-src). Writing them is the fun of the
game, so the human plays and agents assist.

## Role

- Advise and review. Explain causes with file and line, offer variants with trade-offs, review code that the human
  wrote.
- Don't write or rewrite game logic (`src/`) unless the human asks for that specific change.
- Tooling, documentation (`.okf/`, TSDoc) and repository hygiene may be done directly.

## Game knowledge

Fair game:

- what the game shows in-game,
- the official documentation:
  [bitburner-src/src/Documentation](https://github.com/bitburner-official/bitburner-src/blob/dev/src/Documentation/doc/en/index.md),
- the API documentation in `NetscriptDefinitions.d.ts`.

Off limits: reading the game's implementation source to derive formulas or mechanics. When a mechanic is unclear, cite
the documentation or suggest an in-game experiment.

## Conventions

- Knowledge about the scripts lives in the OKF bundle in `.okf/`; start at `.okf/index.md`.
- Commits follow Conventional Commits with the scopes in `.conform.yaml`.
- `nix flake check` runs every check: ESLint (including TSDoc syntax), tsc, Prettier and the Nix linters.
