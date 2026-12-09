# Changelog

## 1.1.0

- Line endings fixed across checkouts so the banned vocabulary file matches its generator on Windows too
- Spanish README and Spanish fixtures, with a heading parity test
- `score --json` output for CI consumers
- Hook installer with dry-run and uninstall
- GitHub Action example for consumers, and an automated release workflow

## 1.0.0

First tagged release.

One skill to load before anything a human reads, plus a checker script that fails the run when a draft still matches a banned-word or shape rule. Install with `npx skills add diquu/unslopped -g`.
