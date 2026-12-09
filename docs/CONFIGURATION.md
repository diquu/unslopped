# Configuration

`slop.config.json` is read from the current working directory only. There is no upward search from the file being checked and no lookup in the checker install directory, so run the checker from the project root that holds the config.

## Keys

| Key | Type | Default |
| --- | --- | --- |
| `allowCaps` | string array | `[]` |
| `ignore` | string array | `[]` |
| `commitPrefixes` | string array | conventional list below |

Unknown keys are ignored silently. Invalid JSON exits with code 2 and a message naming `slop.config.json`.

### `allowCaps`

Extra uppercase tokens the caps rule accepts, exact token match, unioned with the built-in allow list in `scripts/vocab.mjs` (`CAPS_ALLOW`).

### `ignore`

Glob patterns matched against the path relative to the working directory, with `/` separators. `*` matches within one segment, `?` matches one character, `**` matches across segments, and `**/` also matches zero leading directories. Ignored patterns apply to files collected from path targets. Standard input has no path, so ignores do not apply there.

### `commitPrefixes`

Replaces the default list entirely when present. It does not extend it. The defaults are:

```
feat, fix, chore, docs, style, refactor, perf, test, build, ci, revert
```

To add your own prefix, repeat the defaults and add yours.

## Example

This is the example the test suite exercises. In a directory with this config:

```json
{ "allowCaps": ["K8S"], "ignore": ["skipme.md"] }
```

and these files:

- `nota.md` containing `El clusor K8S no se configura todavia.`
- `skipme.md` containing `Comprehensive and seamless.`

running the checker with `--json` on that directory exits 0 with no findings: `K8S` is allowed by config, and `skipme.md` is ignored.
