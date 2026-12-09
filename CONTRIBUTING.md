# Contributing

Node 18 or newer.

## Run the checks

```
npm test
npm run lint
npm run banned:check
```

All three should pass before you open a pull request. Paste the commands and their output in the pull request description.

## The word table

Edit `skills/unslopped/scripts/vocab.mjs`, then run `npm run banned` and commit the regenerated `skills/unslopped/references/banned.md` with your change. The test suite fails when the committed file and the generated one differ.

## Scope

Keep a pull request to one change. A fix to a checker rule and a change to the word table belong in separate pull requests unless the second is required by the first.

## Commit hook

`node scripts/install-hook.mjs` sets `core.hooksPath` to this repo's `.githooks`. Add `--dry-run` to preview the change without writing anything, and `--uninstall` to remove it again. Uninstall refuses to touch a `core.hooksPath` that points somewhere else.
