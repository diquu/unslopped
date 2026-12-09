#!/usr/bin/env node
// Instala o retira la puerta de commit de este repo.
//
//   node scripts/install-hook.mjs            fija core.hooksPath a .githooks
//   node scripts/install-hook.mjs --dry-run  imprime el plan sin escribir nada
//   node scripts/install-hook.mjs --uninstall quita hooksPath solo si apunta aqui
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';

function git(args, cwd) {
  return execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();
}

const USAGE = `usage: node scripts/install-hook.mjs [--dry-run] [--uninstall]

  (sin flags)   fija core.hooksPath a <repo>/.githooks
  --dry-run     imprime el plan sin escribir nada
  --uninstall   retira core.hooksPath solo si apunta a este repo
`;

function main(argv) {
  if (argv.includes('--help') || argv.includes('-h')) {
    console.log(USAGE);
    return 0;
  }
  const unknown = argv.filter((a) => a !== '--dry-run' && a !== '--uninstall');
  if (unknown.length) {
    console.error(`opcion desconocida: ${unknown[0]}\n\n${USAGE}`);
    return 2;
  }
  const dryRun = argv.includes('--dry-run');
  const uninstall = argv.includes('--uninstall');

  let root;
  try {
    root = git(['rev-parse', '--show-toplevel'], process.cwd());
  } catch {
    console.error('no se esta en un repositorio de git');
    return 2;
  }

  const hookDir = join(root, '.githooks');
  const hookFile = join(hookDir, 'pre-commit');

  let current = null;
  try {
    current = git(['config', '--get', 'core.hooksPath'], root) || null;
  } catch {
    current = null;
  }

  const samePath = (a, b) => {
    const norm = (p) => {
      const r = resolve(root, p);
      return process.platform === 'win32' ? r.toLowerCase() : r;
    };
    return norm(a) === norm(b);
  };

  if (uninstall) {
    if (!current) {
      console.log('core.hooksPath no estaba configurado');
      return 0;
    }
    if (!samePath(current, hookDir)) {
      console.error(`core.hooksPath apunta a ${current}, no lo toco`);
      return 1;
    }
    if (dryRun) {
      console.log('plan: git config --unset core.hooksPath');
      return 0;
    }
    git(['config', '--unset', 'core.hooksPath'], root);
    console.log('hooksPath retirado');
    return 0;
  }

  if (!existsSync(hookFile)) {
    console.error(`falta ${hookFile}`);
    return 1;
  }
  if (dryRun) {
    console.log(`plan: git config core.hooksPath ${hookDir}`);
    console.log('plan: el hook ya esta en .githooks/pre-commit');
    return 0;
  }
  git(['config', 'core.hooksPath', hookDir], root);
  console.log(`hooksPath configurado en ${hookDir}`);
  return 0;
}

process.exit(main(process.argv.slice(2)));
