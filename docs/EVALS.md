# Evaluations

Definitions live in `skills/unslopped/evals/evals.json`: 5 evals (`pr-body`, `repo-description`, `commit-unverifiable`, `issue-title`, `should-not-police`).

`score.mjs` grades a workspace directory containing one folder per eval, each with `with_skill/output.md` and `without_skill/output.md` subfolders. Those generated outputs are not committed in this repo, so a plain checkout has nothing to grade yet.

## Baseline run

Run on 2026-12-09 against an empty workspace directory, at commit `75cc185`:

```
$ node skills/unslopped/scripts/score.mjs <empty-workspace>
eval                 con skill              sin skill
-----------------------------------------------------------------
pr-body              sin correr                   sin correr
repo-description     sin correr                   sin correr
commit-unverifiable  sin correr                   sin correr
issue-title          sin correr                   sin correr
should-not-police    sin correr                   sin correr

evals corridos: 0, fallando: 0, sin correr: 5
total de hallazgos que quita la skill: 0
la columna sin skill es informativa: se espera que falle

veredicto: nada que graduar, ninguna carpeta con_skill
```

Exit code 2 in that state, by design: the script exits 1 when a `with_skill` eval fails its assertions, and 2 when nothing ran at all.

To produce a real baseline, generate the `with_skill` and `without_skill` outputs for each eval outside the repo, point the command at that workspace, and record the table here with the date and commit.
