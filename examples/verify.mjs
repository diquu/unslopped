#!/usr/bin/env node
// Verifica el patron de invocacion del ejemplo de GitHub Action contra el
// checker de este repo: un texto limpio sale 0 y uno con slop sale 1.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const repo = dirname(here);
const candidates = [
  join(repo, 'skills', 'unslopped', 'scripts', 'slop.mjs'),
  join(process.env.HOME ?? '', '.agents', 'skills', 'unslopped', 'scripts', 'slop.mjs'),
];
const checker = candidates.find((p) => existsSync(p));
if (!checker) {
  console.error('checker not found in this repo or in ~/.agents/skills');
  process.exit(2);
}

const cases = [
  ['clean', 'Release notes for version 1.2.3 are in the changelog.\n', 0],
  ['slop', 'delve into this seamless robust update\n', 1],
];

for (const [label, text, want] of cases) {
  const dir = mkdtempSync(join(tmpdir(), 'slop-example-'));
  try {
    writeFileSync(join(dir, 'README.md'), text);
    const r = spawnSync(process.execPath, [checker, 'README.md'], { encoding: 'utf8', cwd: dir });
    console.log(`${label}: exit ${r.status} (want ${want})`);
    if (r.status !== want) process.exitCode = 1;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
