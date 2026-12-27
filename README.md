# Bitburner scripts

TypeScript scripts for [Bitburner](https://github.com/bitburner-official/bitburner-src). The game runs `.ts` natively,
so there is no build step: files under `src/` are synced to `home` as they are.

## Setup

```sh
nix develop        # or: direnv allow
```

The dev shell provides Node, the linters, the commit hooks and `BitburnerGoFilesync`.

## Syncing to the game

1. Run `BitburnerGoFilesync` from the repo root (it reads `config.toml`).
2. In the game: **Options → Remote API**, port **12525**, **Connect**.
3. Changed files sync automatically. To push everything at once, run `sync confirm` at the tool's prompt, after the
   game has connected.

On connect, the tool also refreshes `NetscriptDefinitions.d.ts` from the game.

## Checks

```sh
npm run lint        # eslint
npm run typecheck   # tsc --noEmit
nix flake check     # all commit hooks
```

## How it works

See the knowledge bundle in [`.okf/`](.okf/index.md).
