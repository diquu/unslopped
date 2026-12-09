# unslopped

[English](README.md) | Español

<img src="https://skills.sh/b/diquu/unslopped" alt="Skills" height="28">

Una skill que hay que cargar antes de cualquier texto que lea una persona, incluido todo lo que acaba en git, más un checker que hace fallar la corrida cuando un borrador todavía huele a generado.

Las reglas ya estaban aquí, repartidas en seis skills. Dos cosas fallaban. Nada las hacía cumplir, así que una lista de prohibidos en un segundo fichero quedaba sin leer y una prohibición como "nunca digas esa palabra" no dejaba nada que escribir en su lugar. Y los fallos que importaban no eran de estilo: un cuerpo de PR afirmando que un service worker se había revisado a mano cuando nunca se había ejecutado.

## instalación

```
npx skills add diquu/unslopped -g
```

El `-g` importa. Sin él, la CLI elige el alcance desde tu directorio actual, así que ejecutarla dentro de un repo deja la skill en `.agents/skills/` de ese repo y escribe un `skills-lock.json` al lado.

Funciona en opencode, Claude Code, Cursor, Codex y el resto de agentes que conoce la CLI. Se instala en `~/.agents/skills/unslopped`, y opencode carga esa ruta al arrancar junto con `AGENTS.md`. Reinicia después de instalar.

`npx skills update` reporta esta skill como no instalada, porque la instalación no aterriza en `skills-lock.json`. Para refrescar, ejecuta otra vez el comando de instalación.

¿Prefieres el repo a mano? Copia la carpeta a `~/.config/opencode/skills/unslopped`. Una sola copia: dos instalaciones de la misma skill aparecen en la lista de skills del agente con el mismo nombre.

Para correr el checker en GitHub Actions en vez de a mano, copia `examples/github-action.yml` en tu repo como `.github/workflows/prose-check.yml`. Instala la skill en el runner y revisa `README.md` en cada pull request. `node examples/verify.mjs` ejercita el mismo patrón de invocación contra el checker de este repo y afirma salida 0 en texto limpio y salida 1 en slop.

## estructura

La skill vive en `skills/unslopped/`, que es el layout que indexa el registro.

```
skills/unslopped/
├── SKILL.md                the gate, the invention rule, the prose rules, routing
├── references/banned.md    vocabulary and what to write instead (generated)
├── references/patterns.md  the prose tells with before/after, per area
├── references/git.md       commits, READMEs, repo descriptions, PRs, releases, branches, issues
├── scripts/vocab.mjs       the vocabulary, the single source
├── scripts/slop.mjs        the checker
├── scripts/gen-banned.mjs  writes references/banned.md from the table
├── scripts/score.mjs       grades an eval directory against assertions
├── scripts/hook.mjs        the pre-commit gate
├── tests/run.mjs           the suite that keeps the rules alive
├── tests/fixtures/         bad drafts the checker has to fail, and the ones that pass
└── evals/evals.json        the prompts, including the ones that should not trigger
```

## uso

Desde la raíz del repo:

```
node skills/unslopped/scripts/slop.mjs README.md
node skills/unslopped/scripts/slop.mjs --stdin < draft.txt
node skills/unslopped/scripts/slop.mjs --strict README.md
node skills/unslopped/scripts/slop.mjs --json README.md
node skills/unslopped/scripts/slop.mjs --commit .git/COMMIT_EDITMSG
node skills/unslopped/scripts/slop.mjs docs/
node skills/unslopped/scripts/score.mjs <workspace-dir>
```

Desde la copia instalada, la ruta es `~/.agents/skills/unslopped/scripts/slop.mjs`.

| flag | qué hace |
| --- | --- |
| `--stdin` | lee el borrador desde la entrada estándar |
| `--strict` | aplica el vocabulario también a los ficheros que son en sí mismos ficheros de reglas |
| `--commit` | el fichero es un mensaje de commit, no prosa |
| `--json` | salida en un formato que una máquina puede leer, para CI |
| `--quiet` | imprime solo el conteo |
| `--list-rules` | imprime los ids de reglas y sale |

Un directorio se recorre, y solo se leen ficheros `.md`, `.mdx`, `.markdown`, `.txt` y `.rst`. Se saltan `node_modules`, `.git`, `dist`, `build`, `out`, `vendor` y similares.

Códigos de salida: `0` limpio, `1` hay hallazgos, `2` la corrida no pudo hacerse (fichero ausente, opción mala, config ilegible). La diferencia entre `1` y `2` importa en CI, donde `1` es un build rojo y `2` es un script roto.

`--strict` fuerza las reglas de vocabulario sobre los ficheros que son en sí mismos ficheros de reglas, que es como se revisan en lint el resto de skills de tu configuración. La lista de vocabulario queda exenta en todos los modos: nombra cada palabra prohibida porque ese es su trabajo.

## la puerta en un commit

Las reglas de `references/git.md` que se pueden mirar, ahora se miran. `--commit` lee un mensaje de commit y se queja de un asunto en mayúsculas, un asunto de más de 72 caracteres, un asunto que solo dice "fix a bug", un asunto que necesita la palabra "and", un cuerpo que lista los ficheros cambiados, "no breaking changes", y una issue cerrada en el cuerpo pero no nombrada en el asunto. Las reglas de vocabulario también aplican al mensaje.

Para que la puerta corra en cada commit de un repo:

```
git config core.hooksPath .githooks
```

El hook revisa los ficheros de texto en el índice y el mensaje. Sale con `1` e imprime qué hay que corregir.

## configuración del proyecto

Un proyecto puede decir qué significan sus siglas. `slop.config.json` en el directorio de trabajo:

```json
{
  "allowCaps": ["K8S", "ORM"],
  "ignore": ["docs/generated/**"],
  "commitPrefixes": ["feat", "fix", "chore"]
}
```

`allowCaps` añade siglas a la lista que pasa sin explicación. `ignore` descarta rutas de la corrida. `commitPrefixes` son los prefijos que puede llevar un asunto, y la lista por defecto es la habitual.

## qué caza el checker

Guiones largos y `--`, palabras y frases prohibidas en inglés y en español, aperturas de chatbot, aperturas preparadas, residuo de chat, admisiones de límite de conocimiento, "not X but Y" en ambos idiomas, banners de sección en código, emoji, etiquetas en negrita en ítems de lista, siglas en mayúsculas sin explicar, trailers `Co-Authored-By` que nombran un modelo, y una afirmación de que la suite está en verde cuando el fichero no nombra ningún comando.

Esa última necesita un comando al lado. "All tests pass." en un fichero que también ejecuta `npm test` es una afirmación con evidencia, y el checker la deja en paz. La misma frase en un fichero sin ningún comando queda marcada.

## qué no caza, y las cuatro rondas que lo probaron

Lenguaje de ventas, autoridad prestada, maquillaje de trascendencia, encabezados que repiten su primera línea, código que lee como una plantilla, y cualquier afirmación sobre tu proyecto que nadie verificó. Esos necesitan la pasada a mano de `patterns.md` y `git.md`.

Cuatro rondas A/B, diez subagentes por ronda como máximo, sobre sus propios proyectos:

| ronda | prompt | resultado |
| --- | --- | --- |
| 1 | notas de release | 104 palabras pasaron a 50. El borrador sin skill inventó dos detalles del changelog |
| 1 | página de aterrizaje | 366 palabras pasaron a 220. El borrador sin skill afirmó que las listas se habían probado contra sitios reales y que la extensión mostraba cada petición bloqueada |
| 2 | descripción del repo | el borrador sin skill callaba que History guarda visitas, no tiempo de atención |
| 3 | cinco superficies de git | cero diferencia en el checker. Diez salidas, todas limpias, con skill y sin skill |
| 4 | dos evals con la respuesta quitada del prompt | ninguna diferencia medible, y el commit con skill se negó a escribir un mensaje porque el diff no estaba |

La ronda 3 es la importante. El defecto del modelo ante metadatos de git ya es bastante bueno, las reglas mecánicas cazan casi nada de eso, y un eval cuyo prompt entrega la advertencia solo mide si el modelo se repite. Lo que la skill sí arregló, en las cuatro rondas:

- una afirmación de verificación fabricada en un cuerpo de PR
- una justificación inventada pegada a números reales: "the margin of 2000 leaves room for your own rules"
- salida que deriva al inglés ante una petición en español
- un cuerpo de PR que abre con su propio título como línea de asunto
- una tautología espejo: "the ones that must not be the ones lost"

También introdujo dos fallos propios, ambos corregidos ya en `git.md`: un cuerpo de PR 2,6 veces más largo que la base, y una afirmación de que el checker no se había ejecutado contra las dos listas de filtros cuando sí se había ejecutado.

## tests

```
npm test
```

`tests/run.mjs` es la suite. Sostiene el checker contra los números de este README, y cuando una regla deja de funcionar dice cuál, en vez de imprimir un total que se movió sin motivo visible.

`tests/fixtures/slop.md`, `pr-body.md` y `release-notes.md` son los defectos de la IA. El checker tiene que hacer fallar los tres, y el contrato es el conteo por regla, no el total: 25 hallazgos en el primero, 7 en el segundo y 12 en el tercero. Una regla que deja de disparar cambia uno de esos números y la suite lo nombra.

`tests/fixtures/wrong-shapes.md` pasa el checker a propósito. Se lee bien y sigue estando mal, que es la parte que necesita juicio. Su "Tests are all passing and the change is ready to merge" va junto a un comando real y su salida, y el commit que sigue admite que no se ejecutó nada en la sesión.

`tests/fixtures/clean.md` es el otro lado: prosa que tiene que seguir limpia, para que una regla que empiece a gritar a frases normales haga fallar la suite.

`tests/fixtures/tests-with-command.md` y `tests-without-command.md` son la misma frase con y sin el comando al lado. El par es lo que prueba que la regla de verificación discrimina, en vez de marcar cada mención a una suite de tests.

`tests/fixtures/commit-bad.txt` y `commit-good.txt` hacen lo mismo con los mensajes de commit. El malo lleva los defectos por defecto: un asunto en mayúsculas, un cuerpo que lista los ficheros, "no breaking changes", una afirmación de que la suite está en verde, una issue cerrada en el cuerpo y un trailer de coautoría. El bueno es un commit que dice qué cambió y por qué.

La suite también cubre las partes fáciles de romper y difíciles de notar: un fichero ausente tiene que salir con `2` y un mensaje en vez de un stack trace, un directorio tiene que recorrese, un fichero vacío tiene que leerse sin romperse, la salida JSON tiene que parsear, la puerta de pre-commit tiene que bloquear un commit malo en un repo real, y `score.mjs` tiene que poder fallar.

`npm run banned` reescribe `references/banned.md` desde la tabla de `scripts/vocab.mjs`. La suite falla cuando el fichero commiteado y el generado difieren, así que la lista del documento y la del checker no pueden separarse.

## deriva resuelta

`anti-ai-slop-writing/references/banned-words.md` solía ser una segunda copia de la lista de vocabulario, y `no-fluff-review` apuntaba a ella. Ambas apuntan ahora aquí y la copia ya no existe. Si vuelve a aparecer una segunda lista, una de las dos va a derivar.

El mismo riesgo estaba dentro de este repo: `references/banned.md` era una copia escrita a mano de la lista dentro de `scripts/slop.mjs`, y ya había derivado. El script tenía ocho palabras que el documento no mencionaba, y el documento tenía una frase que el script nunca buscaba. Ahora hay una sola lista, en `scripts/vocab.mjs`, y el documento se genera desde ella.

## créditos

Las marcas no son mías. Vienen de [Signs of AI writing](https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing) de Wikipedia y de revisiones de prosa de modelos, ambas CC BY-SA 4.0, parafraseadas y no copiadas. Las convenciones de git vienen de las skills `commit-messages` y `readme-and-prs` que antes cubrían esta superficie por separado.

## licencia

MIT.

Share-alike aplica si copias texto sustancial de Wikipedia en esta carpeta o en cualquier cosa que distribuyas desde ella. La atribución de arriba se queda en ambos casos.
