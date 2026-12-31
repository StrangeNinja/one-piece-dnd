# Integración con Mesa de Combate

Guía para conectar otra aplicación (por ejemplo, un panel nuevo para el DM) con los datos de **Mesa de Combate** sin leer el código. Todo lo que aparece aquí está tomado del código publicado el 08-11-2026 (`index.html`, `dm.html` y `firestore.rules`). Si el código cambia, esta guía puede quedar desactualizada: ante una duda, manda el código.

---

## 1. Qué es y dónde está

**Mesa de Combate** es una app web para celular que reemplaza las hojas de personaje en combate, para una mesa privada del sistema *Dungeons & Devil Fruits* (homebrew de One Piece sobre D&D 5e). Cada jugador inicia sesión, ve su personaje y resuelve su turno: tiradas, críticos, recursos, reacciones, PV, estados, inventario y subida de nivel. El DM tiene la vista **Mesa** (dentro de la misma app) y un panel de combate aparte (`dm.html`) con iniciativa, turnos y PV de enemigos.

| Qué | Dónde |
|---|---|
| App de los jugadores | https://strangeninja.github.io/one-piece-dnd/ |
| Panel de combate del DM | https://strangeninja.github.io/one-piece-dnd/dm.html |
| Repositorio (público) | https://github.com/StrangeNinja/one-piece-dnd (rama `main`) |

No hay servidor propio, build ni dependencias: son páginas estáticas en GitHub Pages que hablan directo con Firebase (Authentication y Firestore) desde el navegador.

### Archivos

| Archivo | Contenido | ¿Publicado? |
|---|---|---|
| `index.html` | Toda la app de los jugadores (HTML, CSS y JS en un solo archivo). Usa `ficha.js` (personajes y motor de niveles). Incluye la sincronización con Firestore y el lector de Libros. La vista Mesa del DM es solo una tarjeta que lleva a `dm.html`. | Sí |
| `dm.html` | **Panel del DM** (ver 4.23): Inicio, Combate, Tripulación, Mundo, Bandeja, Diario y libros y Pantalla de la mesa. Publica `combat/live` y `combat/dm`. | Sí |
| `ficha.js` | Lo que comparten `index.html` y `dm.html`: `CHARS` (personajes), `levelSrc` y `buildChar` (motor de niveles), `merge` (limpia el estado), `cleanProg` (limpia `progress`), los textos de la subida de nivel, los requisitos de Haki y los formularios de objetos por tipo (`itForm`). Va después de `conjuros.js`, `progresion.js` y `haki.js`. | Sí |
| `tomo.css` | Las cuatro paletas (variables CSS), las tipografías y los componentes del Tomo (`.bev`, `.card`, `.chip`, `.seg`, `.sheet`…). Lo cargan `index.html`, `dm.html` y `mesa.html`. | Sí |
| `glosario.js` | Objeto global `GLOSS` (`[{en, es}]`): solo los términos aprobados de `glosario.md`; lo genera `scripts/glosario.mjs`. Lo usa el recuadro En el glosario del lector de Libros. | Sí |
| `conjuros.js` | Objeto global `SPELLS`: conjuros (mecánicas de 5e, resúmenes propios en español e inglés). Campos explicados al inicio del archivo. | Sí |
| `haki.js` | Objeto global `HAKI`: 74 avances de Haki (color, rareza, nivel, requisitos, uso, resumen). Lo usa la tienda de prestigio. | Sí |
| `progresion.js` | `PCLASS`, `PSUB`, `FEATS`, `PROG_NOTES`: progresión de clases y subclases hasta nivel 20, dotes y lo que no se pudo determinar. Lo usa la subida de nivel. | Sí |
| `explicaciones.js` | Objeto global `EXPL`: explicaciones largas de estadísticas, estados y rasgos, en los dos idiomas. También `CONDITION_RULES` (cada estado: `sum`, `dm`, `end`, `act` y sus efectos `fx` como datos) y `CONDITION_EXH` (agotamiento por nivel); lo cargan `index.html` y `dm.html`. | Sí |
| `mesa.html` | Pantalla de mesa (solo lectura, para una tele o tableta en horizontal): orden de iniciativa, PV de los jugadores, franjas de estado de los enemigos, lo último del combate, reloj de turno y la crónica al terminar. Lee `combat/live` y `combat/chronicle`. | Sí |
| `entregas.js` | `grantPatch`, `prestPatch`, `petPatch` y `petBest` (Fluffy se va o vuelve): arman el cambio de `progress` para una entrega o un cambio de prestigio. Los usa `dm.html` (Tripulación y Recompensas). | Sí |
| `prestigio.js` | Celebración del prestigio (`prAnnounce`, `prOnCron`, `prShow`, mensajes `prMsgSave`), insignia del récord de daño (`thClean`, `thHtml`) y resultados del combate (`rkClean`, `rkOpen`). Lo cargan `index.html`, `dm.html` y `mesa.html`; trae sus propios estilos. | Sí |
| `scripts/books-split.mjs` | Script de Node que corre a mano en la PC del DM: divide `libros/*.txt` en páginas y escribe `libros/paginas/<libro>.json` (que el DM sube desde `dm.html`). No contiene texto de los libros. | Sí |
| `libros/` y `libros/paginas/` | Texto de los libros y las páginas generadas. **Nunca** se publican (ni en git, ni en `sw.js`, ni en una URL pública); solo llegan a Firestore (`books`), que leen las cuentas de jugadores y el DM. | **No** |
| `sw.js` | Service worker: guarda las páginas para abrirlas sin conexión (ver 7, Despliegue). | Sí |
| `manifest.json`, `imagenes/icono/` | Ícono e información de la app instalable ("Mesa de Combate", nombre corto "Mesa"). | Sí |
| `imagenes/` | Por personaje: `<id>-retrato.jpg` (384 px), `<id>-mini.jpg` (96 px) y `<id>-cartel.jpg` (756×1008). `<id>` es la clave del personaje (`udon`, `codel`, `kalgo`, `sungsopp`, `ryuga`). | Sí |
| `imagenes/armas/` | Fotos de armas `<personaje>-<arma>.jpg` (por ejemplo `udon-sc.jpg`, `ryuga-coloso.jpg`; claves en su `README.md`). La app muestra Ver arma solo si la imagen existe. | Sí (las `.jpg`; el README no) |
| `personajes/*.md` | Una ficha por personaje (`<nombre>.md`, `<nombre>-fruta.md`, `<nombre>-rol.md`) con los datos y las decisiones del DM. Es la fuente de verdad desde la que se arma `CHARS`. | **No** (solo en la PC del DM) |
| `firestore.rules` | Copia de las reglas publicadas en la consola de Firebase (ver sección 6). | **No** (copiadas abajo) |
| `INTEGRACION.md` | Este documento. | Sí |

El `.gitignore` es una **lista de permitidos**: todo se ignora salvo lo que aparece ahí. Un archivo nuevo que deba publicarse hay que agregarlo a esa lista. **Nunca publicar `libros/`** (texto de libros con derechos de autor).

Las imágenes se pueden usar desde otra app con su URL completa, por ejemplo `https://strangeninja.github.io/one-piece-dnd/imagenes/kalgo-mini.jpg`. Si falta una, la app muestra la inicial del nombre.

---

## 2. Firebase

- **Proyecto**: `one-piece-dnd`, plan gratuito Spark.
- **Firestore**: base `(default)` en `southamerica-west1` (Santiago), modo producción.
- **SDK que usa la app**: Firebase JS modular **10.12.2**, cargado desde `https://www.gstatic.com/firebasejs/10.12.2/firebase-{app,auth,firestore}.js`, con caché local persistente (`persistentLocalCache` + `persistentMultipleTabManager`) para funcionar sin conexión.

### Configuración

Es pública (está en el código de las dos páginas); lo que protege los datos son las reglas de Firestore y el inicio de sesión.

```js
const firebaseConfig = {
  apiKey: "AIzaSyBjywHbBPsTBVvWtOXbKhjQDf4kmbEc-MU",
  authDomain: "one-piece-dnd.firebaseapp.com",
  projectId: "one-piece-dnd",
  storageBucket: "one-piece-dnd.firebasestorage.app",
  messagingSenderId: "629290049992",
  appId: "1:629290049992:web:6fe9f692bb47c8878460fd"
};
```

### Inicio de sesión

Métodos activados en Authentication:

1. **Google** (ventana emergente).
2. **Correo y contraseña**: crear cuenta (nombre, correo, contraseña de al menos 8 caracteres), iniciar sesión y recuperar contraseña (`sendPasswordResetEmail`).

El inicio de sesión es **obligatorio** en la app de los jugadores. `dm.html` funciona sin sesión (solo en el teléfono), pero para publicar turnos y leer los PV en vivo necesita una sesión de DM.

**Dominios autorizados**: si la nueva app se publica en otro dominio que no sea `strangeninja.github.io`, hay que agregarlo en Firebase → Authentication → Settings → Authorized domains, o el inicio de sesión con Google fallará.

### Cuenta del DM

- No hay un campo "rol" en el usuario. Una cuenta es **DM** si existe el documento `admins/{uid}` (el contenido no importa: las reglas solo miran si existe).
- Ese documento lo crea el DM **a mano** en la consola de Firestore (colección `admins`, id = su `uid` de Authentication). Nadie puede crearlo desde una app.
- Cómo lo detectan las apps: al iniciar sesión hacen `getDoc(doc(db, "admins", uid))`; si `exists()`, es DM. Las reglas solo dejan leer el propio documento, así que un jugador recibe "no existe" o un error de permisos (las dos cosas significan "no es DM").
- Con sesión de DM, `index.html` abre la vista **Mesa** (no una ficha) y `dm.html` sincroniza el combate con la nube.

---

## 3. Modelo de datos de Firestore

Colecciones que existen: `admins`, `players`, `state`, `progress` y `combat`. **No hay otras**: las solicitudes de compra, entregas del DM, avisos de caídos, efectos y avances de tiempo viven como campos dentro de esos documentos. Cualquier colección nueva está **bloqueada** por las reglas actuales (no tiene `match`) hasta que se agregue una regla.

**Ids de personaje** (se usan en `state/{id}`, `progress/{id}`, `players.char`, imágenes y `combat/live`): `udon`, `codel`, `kalgo`, `sungsopp`, `ryuga`.

**Fechas**: salvo donde se indica, son números en milisegundos desde 1970 (`Date.now()`), no `Timestamp` de Firestore.

**Textos bilingües**: algunos campos pueden ser un texto simple o un objeto `{es, en}`. Hay que aceptar las dos formas.

### 3.1 `admins/{uid}`

| Campo | Tipo | Significado |
|---|---|---|
| (ninguno obligatorio) | — | Basta con que el documento exista. |

- **Escribe**: nadie desde la app; el DM en la consola.
- **Lee**: solo el propio usuario (`get`).

### 3.2 `players/{uid}`

Una cuenta por jugador. El id es el `uid` de Authentication.

| Campo | Tipo | Significado |
|---|---|---|
| `name` | string | Nombre de la cuenta (`displayName` de Google o el nombre escrito al crear la cuenta de correo). |
| `email` | string | Correo de la cuenta. |
| `char` | string o `null` | Personaje asignado (`udon`, `codel`…). `null` = "Sin asignar". Solo el DM lo cambia. |
| `look` | objeto (opcional) | Apariencia y preferencias: `{pal, mode, dice, lang, quick}`. Ver abajo. |

`look`:

| Campo | Valores | Significado |
|---|---|---|
| `pal` | `"tomo"`, `"grand"`, `"bandera"`, `"paja"` | Paleta: Tomo oscuro (predeterminada desde el 29-12-2026), Grand Line, Bandera pirata, Sombrero de paja. Las cuatro definen las mismas variables CSS: `--bg --surface --surface-2 --sunken --line --ink --muted --accent --accent-ink --gold` y las familias `--dmg --heal --temp --turn` con `-ink`, `-tint` y `-tint-2`. |
| `mode` | `"auto"`, `"day"`, `"night"` | Modo claro u oscuro. |
| `dice` | `"fis"`, `"dig"` | Dados físicos (la app muestra la receta) o digitales (la app tira). Predeterminado `"fis"`. |
| `lang` | `"es"`, `"en"` | Idioma. Predeterminado `"es"`. |
| `quick` | boolean | Uso rápido de ataques sin límite. Predeterminado `false`. |

Ejemplo:

```json
{
  "name": "Jugador de Kalgo",
  "email": "jugador@example.com",
  "char": "kalgo",
  "look": { "pal": "grand", "mode": "auto", "dice": "fis", "lang": "es", "quick": false }
}
```

- **Escribe**:
  - La app del jugador lo **crea** la primera vez que inicia sesión (si no existe y la lectura no viene de caché): `{name, email, char: null}`.
  - El jugador (o el DM en su propio documento) actualiza **solo** `look` cada vez que cambia la apariencia (`setDoc` con `merge`).
  - El DM cambia `char` desde Tripulación → Cuentas (`updateDoc(players/{uid}, {char})`).
- **Lee**: el propio jugador (escucha su documento: cuando cambia `char`, abre esa ficha) y el DM (escucha toda la colección para la lista de cuentas).

### 3.3 `state/{personaje}`

El **estado completo** del personaje en juego. Lo escribe el teléfono de su jugador cada vez que algo cambia. **No** incluye el prestigio ni el nivel (están en `progress`).

Campos principales (la app ignora o corrige cualquier campo desconocido o de tipo incorrecto al leer):

| Campo | Tipo | Significado |
|---|---|---|
| `hp` | número | PV actuales. |
| `temp` | número | PV temporales (no se acumulan: queda el más alto). |
| `maxHp` | número | PV máximos **calculados** por la app al nivel actual. Úsalo en lugar de los PV de la hoja. |
| `conds` | string[] | Estados activos, con su nombre en **español** (ver lista abajo). |
| `exh` | número 0–6 | Nivel de agotamiento. |
| `ds` | `{ok, ko}` | Salvaciones de muerte: éxitos y fallos (0–3). |
| `dead` | boolean | Falló "No abandonaré mis sueños" o quedó sin vida. |
| `dream` | número | Puntos de sueño que le quedan. |
| `dlog` | objeto[] | Historial de los puntos de sueño (30-12-2026), el más nuevo primero, hasta 60: `{at, n, t, sess?}`. `n` = −1 al gastar, +N al recuperar; `t` = en qué se usó ("+1d6 (4) al ataque · Katana principal"), en el idioma del teléfono; `sess` = número de la sesión, si se sabe. Quien ya tenía personaje empieza sin historial. |
| `lvl` | número | Nivel que el teléfono ya aplicó (evita aplicar dos veces una subida). |
| `res` | `{idRecurso: número}` | Usos que quedan de cada recurso (ids en `CHARS[...].resources`). |
| `sr` | `{idEspecial: número}` | Usos de reacciones especiales (`contra`, `bloqueo`, `proyectil`, `paso`). |
| `used` | `{clave: boolean}` | Rasgos de "una vez por descanso" ya usados. |
| `turn` | objeto | Economía del turno: `a` (acción), `b` (acción adicional), `r` (reacción) como 1/0, `sr` (reacciones especiales que quedan en la ronda), `atk` (golpes que quedan) y banderas del turno (`attacked`, `hurt`, `exec`, `sneak`…). |
| `turnEnded` | boolean | Ya terminó su turno (el DM lo pasó a otro). |
| `fx` | objeto[] | Efectos con duración del jugador (ver 4.4). |
| `conc` | `{id, lvl}` | Concentración activa: id del conjuro o `"f:<técnica>"` de fruta; `""` si no hay. |
| `slots` | número[] | Espacios de conjuro que quedan por nivel (solo lanzadores). |
| `spells` | `{c: string[], p: string[]}` | Trucos y conjuros preparados (ids de `SPELLS`). |
| `fore` | `{v, u}[]` | Presagios de Vistazo al futuro (Codel): valor y si se usó. |
| `sea` | boolean | Kairoseki activo (anula la fruta). |
| `seaT` | número 0–2 | Kairoseki temporal del DM: finales de turno que faltan para quitarlo solo (0 = no se quita solo). |
| `clog` | objeto[] | Crónica del combate de este personaje (máx. 200; ver 4.11). |
| `ccid` | string | `cid` del combate al que pertenece `clog`. |
| `concN` | string | Nombre de lo que concentra (solo para mostrarlo en `dm.html`; la app no lo lee). |
| `hitAck` | objeto o `null` | Respuesta al último ataque del DM (ver 4.12): `{id, res, dmg, ac, pet, at}`. `res`: `"hit"`, `"miss"`, `"deflected"`, `"halved"` o `"void"` (el jugador tocó "El DM se equivocó"). |
| `rx` | `{leave, cast, allyRoll, energy}` | Nombres de las reacciones que el personaje tiene listas ahora para cada disparador (ver 4.14). Lo escribe el teléfono en cada guardado. |
| `eu` | número 0–6 | Euforia de la Hoja del Coloso (solo Ryuga): 0–1 Chispa, 2–3 Llama, 4–5 Tormenta, 6 Dragón. |
| `wield` | `"kanabo"` o `"coloso"` | Arma a dos manos que empuña Ryuga. |
| `lit` | boolean | La hoja está encendida (el kairoseki o el agua la apagan). |
| `bladeOff` | número 0–2 | Finales de turno que faltan para que la hoja vuelva tras Hoja colosal. |
| `colInv` | boolean | La hoja ya se agregó al inventario (migración, una vez). |
| `frenzy`, `trans`, `muscle`, `form`, `formOpts`, `humanHp`, `float`, `stageAC`, `advNext`, `hard`, `mw`, `swapHands` | varios | Estados propios de rasgos: frenesí, Sulong, Músculos de Haki (`"def"`/`"atk"`/`""`), forma Zoan, Paso de nube, Endurecimiento, arma de mochi, armas cambiadas de mano (`swapHands`), etc. |
| `fury` | string[] | Técnicas de furia conocidas (Bruiser). `furyDone`: último desbloqueo del DM ya usado. |
| `comp` | `{hp, temp, heads, tf, turnDmg}` | Mascota (Fluffy, en `state/sungsopp`). Vacío `{}` si no hay mascota. |
| `inv` | `{money, items[]}` | Inventario. `money` en berries (entero ≥ 0). Cada objeto: `{id, n, q, note, eq, w?, k?}` (nombre texto o `{es,en}`, cantidad, nota, equipado, arma enlazada, clave de consumible). Los objetos agregados por tipo llevan más campos: ver 4.22. |
| `ilog` | objeto[] | Historial del inventario (últimos 60): `{at, by, t, note}`. `by` es el nombre del personaje o `"DM"`. |
| `gotG` | string[] | Ids de las entregas del DM (`progress.grants`) ya aplicadas en este personaje. |
| `hid` | string[] | Tarjetas que el jugador ocultó. |
| `aided` | string[] | A quién curó con Primeros auxilios desde el último descanso. |
| `log` | string[] | Historial de la ficha (texto con `<b>` permitido; lo demás se borra). |
| `hurt` | boolean | Recibió daño desde que empezó su último turno. |
| `by` | string | `uid` de quien escribió (el jugador o el DM). |
| `at` | **Timestamp de Firestore** | `serverTimestamp()` de la última escritura. |

Estados (`conds`), en español → inglés: Agarrado (Grappled), Apresado (Restrained), Asustado (Frightened), Aturdido (Stunned), Cegado (Blinded), Derribado (Prone), Ensordecido (Deafened), Envenenado (Poisoned), Hechizado (Charmed), Incapacitado (Incapacitated), Invisible (Invisible), Paralizado (Paralyzed). Cualquier otro texto se descarta.

Ejemplo (recortado):

```json
{
  "hp": 52, "temp": 7, "maxHp": 75, "lvl": 7,
  "conds": ["Derribado"], "exh": 0,
  "ds": { "ok": 0, "ko": 0 }, "dead": false, "dream": 7,
  "res": { "emocion": 2, "furia": 3, "sulong": 1, "meteoro": 1, "cargas": 10 },
  "sr": { "contra": 3, "bloqueo": 3, "proyectil": 3, "paso": 3 },
  "turn": { "a": 0, "b": 1, "r": 1, "sr": 2, "atk": 0, "attacked": true, "hurt": false },
  "frenzy": true, "muscle": "def", "sea": false,
  "fx": [ { "id": "k1", "t": "r", "left": 8, "k": "frenzy" } ],
  "conc": { "id": "", "lvl": 0 },
  "comp": {},
  "inv": { "money": 5000, "items": [ { "id": "s0", "w": "main", "n": "Puños del Cosmos", "q": 1, "note": "", "eq": true } ] },
  "ilog": [], "gotG": [], "log": ["<b>Ataque</b>: 17 para impactar"],
  "by": "uid-del-jugador", "at": "<Timestamp>"
}
```

- **Escribe**:
  - El teléfono del jugador, **unos 0,7 s después de cada cambio** (tiradas que gastan algo, daño, curación, estados, descansos, inventario…). Escribe el **documento completo** con `setDoc` **sin `merge`**: lo que no esté en su estado desaparece.
  - Si el documento no existe al abrir la ficha, lo crea.
  - El DM, cuando abre una ficha desde Mesa con **Editar ficha real** (mismo formato; `by` = uid del DM).
  - `dm.html` solo escribe `state/{p}.rstat` (respuesta a un reporte, con `merge`); nada más.
- **Lee**: el jugador de ese personaje (escucha su documento y reemplaza su estado local si cambió) y el DM (escucha toda la colección: Mesa y `dm.html`).
- Campos nuevos (mejoras de la mesa, 30-11-2026): `initRoll` `{cid, v, m, at}` (iniciativa enviada al DM: `cid` = `combat/live.ini.id`, `v` total, `m` modificador; ver 4.16) y `comp.initRoll` (la de la mascota, desde el teléfono del dueño). `reports` (máx. 20, el más nuevo primero: `{id, at, text, expected, ctx: {char, tab, sheet, ver, lang, dice, combat, log (10 líneas sin HTML), at}, status: "nuevo"}`) y `rstat` (`{id: "visto" | "resuelto"}`: lo escribe el DM con `setDoc` y `merge`, ver 4.18). `hd` (dados de golpe gastados, 0 a nivel) y `restAck` (id del último descanso del DM aplicado; ver 4.17).

- Campos nuevos (28-12-2026): `notes` (centro de avisos: los últimos 100 `{id, at, k: "hit" | "save" | "atk" | "react" | "grant" | "level" | "shop" | "rep" | "cron" | "prest" | "msg", t (texto, 160), go (dónde llevar: "turn:reaccion", "bag", "profile", "log", "home")}`), `ntAt` (hora de la última lectura de los avisos), `iu` (usos gastados de habilidades de objetos: `{"<idObjeto>:<idHabilidad>": n}`), `turn.mv` (pies movidos este turno) y `turn.dash` (Correr). En `inv.items[]`: `ab` (habilidades del objeto: `[{id, name, cost: "accion" | "adicional" | "reaccion" | "gratis", uses (0 = sin límite), rest: "short" | "long" | "day" | "none", dc?, hit?, dmg? ("2d6+3"), type? (tipo de daño en español), note, needsAttune?}]`, hasta 8), `ra` (requiere sintonización) y `atn` (sintonizado; hasta 3 a la vez). Evento nuevo de `clog`: `mv` (`n` pies).

### 3.4 `progress/{personaje}`

Nivel, prestigio, Haki comprado, entregas del DM y el flujo de subida de nivel. **Lo controla el DM**; el jugador solo puede escribir dos campos (`pending` y `buy`).

| Campo | Tipo | Quién | Significado |
|---|---|---|---|
| `level` | número 7–20 | DM | Nivel aprobado. Sin documento o sin campo: nivel de la hoja (7). |
| `hpDice` | número | DM | Suma de los dados de PV de todas las subidas aprobadas. |
| `asi` | `{FUE: n, DES: n, …}` | DM | Mejoras de característica acumuladas. |
| `feats` | `{id, ab?, save?}[]` | DM | Dotes elegidas (ids de `FEATS` en `progresion.js`). |
| `picks` | `{cantrips: [], fury: []}` | DM | Trucos y técnicas elegidos al subir. |
| `ok` | string[] | DM | Rasgos marcados "Revisar" que el DM aprobó. |
| `hist` | objeto[] | DM | Historial de subidas: `{from, to, at, die, hp, asi, feat, picks, fury, ok}`. |
| `maxHp` | número | DM | PV máximos calculados al aprobar (los lee `dm.html`). |
| `event` | `{id, from, to, rej?}` o `null` | DM | Subida en curso. `rej: true` = el DM rechazó la propuesta y el jugador debe rehacerla. |
| `pending` | objeto o `null` | **Jugador** (solo para el `event` en curso) | Propuesta del jugador (ver 4.5). |
| `prestige` | número ≥ 0 | DM | Puntos de prestigio. |
| `plog` | objeto[] | DM | Historial de prestigio, el más nuevo primero, hasta 60: `{at, n, r, note, sess?}`. `note` = el motivo o, en una compra, el nombre con color y rareza ("Golpe mejorado (Armadura, raro)"); quitar puntos a mano exige motivo. `sess` = sesión, si se sabe. `n` = cambio (+1, −1, −costo). `r` = rareza si fue compra: 1 Poco común, 2 Raro, 3 Muy raro, 4 Legendario, 5 Común; 0 = sin rareza. |
| `haki` | string[] | DM | Avances de Haki comprados (ids de `HAKI`). |
| `hakiN` | `{idHaki: número}` | DM | Número fijo que reemplaza a la Voluntad en avances que la usaban. |
| `king` | boolean | DM | "Cualidades de un rey": habilita comprar Haki del Rey Supremo. |
| `buy` | `{id, st, at, note?}` o `null` | **Jugador** (crea y cancela) y DM (responde) | Solicitud de compra en la tienda. `st`: `"pend"`, `"ok"` o `"no"`. |
| `grants` | objeto[] | DM | Entregas de dinero u objetos, la más nueva primero, hasta 30: `{id, at, m, n, q, note}` (ver 4.8). |
| `furyOpen` | número (fecha) | DM | El DM permitió cambiar las técnicas de furia. |
| `hit` | objeto | DM (`dm.html`) | Golpe para el jugador (ver 4.10): `{id, n, type, save, dc, half, src, sea, pet, crit, at}`. Con `kind: "attack"`, un ataque contra su CA (ver 4.12): `{id, kind, total, nat, crit, n, type, extra, src, by, byN, ranged, magic, pet, at, more}` (`ranged`: a distancia, rayo o proyectil). |
| `sea` | objeto | DM (`dm.html`) | Kairoseki desde el panel (ver 4.10): `{on, id, temp, at}`. |
| `hit` con `kind: "react"` | objeto | DM (`dm.html`) | Aviso de reacción (ver 4.14): `{id, kind: "react", trigger, by, byN, pet, at}`. `trigger`: `"leave"` (un enemigo sale de su alcance) o `"cast"` (lanza un conjuro o técnica a 5 pies). `by` / `byN`: como en los ataques (oculto = `by: ""` y `byN` = número de enemigo). Un golpe de área puede llevar en `more` un aviso `"cast"` para el mismo jugador. |
| `hit.energy` | boolean | DM (`dm.html`) | El golpe es de energía (haz, rayo, láser o fuego): el teléfono ofrece Bloqueo de energía antes del daño (ver 4.14). |
| `pet` | `"gone"` o `""` | DM | Solo `progress/sungsopp`: Fluffy se fue con su dueño (ver 4.15). La app oculta la mascota (sus datos en `state.comp` se conservan). |
| `rest` | `{id, kind, at, me, pet}` | DM (`dm.html`) | Descanso para todos (ver 4.17): `kind` `"short"` o `"long"`; `me` el personaje, `pet` su mascota (solo Sungsopp). |
| `grants[].w` | string | DM | Entrega de un arma: la clave del arma del personaje (Fama: `"fama"`). El objeto queda enlazado y equipado; `q` negativo la quita. |

Ejemplo:

```json
{
  "level": 8, "hpDice": 9, "asi": { "FUE": 2 }, "feats": [], "picks": { "cantrips": [], "fury": [] }, "ok": [],
  "hist": [ { "from": 7, "to": 8, "at": 1761700000000, "die": 9, "hp": 13, "asi": { "FUE": 2 }, "feat": null, "picks": { "cantrips": [], "fury": [] }, "fury": [], "ok": [] } ],
  "maxHp": 88, "event": null, "pending": null,
  "prestige": 3,
  "plog": [ { "at": 1761800000000, "n": 1, "r": 0, "note": "" } ],
  "haki": [], "hakiN": {}, "king": false,
  "buy": { "id": "auraDetection", "st": "pend", "at": 1761900000000 },
  "grants": [ { "id": "mf3k2a9x", "at": 1761950000000, "m": 50000, "n": "Pop Green Meteor Plant", "q": 2, "note": "Botín" } ],
  "furyOpen": 0
}
```

- **Escribe**:
  - `dm.html` (DM): `hit` y `sea`, siempre con `setDoc` + `merge` (no toca los demás campos; crea el documento si no existe).
  - El DM desde Tripulación (`dm.html`): casi siempre con `setDoc` + `merge` (solo los campos que cambia). **Al aprobar una subida** escribe el **documento completo sin `merge`**: cualquier campo que la app no conozca se pierde en ese momento.
  - El jugador: `pending` al enviar su subida y `buy` al pedir o cancelar una compra.
- **Lee**: el jugador de ese personaje (escucha su documento) y el DM (escucha toda la colección, en Mesa y en `dm.html`). La app guarda una copia en el teléfono (`mc:prog`) y valida cada campo al leer (tipos, rangos, ids que existan en `HAKI`, `FEATS`, `SPELLS`).

- Campo nuevo de las entregas (28-12-2026): `grants[].ab` y `grants[].ra` llevan las habilidades del objeto y si requiere sintonización (el DM las edita en Tripulación). Con `q: 0` solo cambian las del objeto que ya tiene el jugador (se busca por nombre o por `w`).
- Campo nuevo de las entregas (29-12-2026): `grants[].it` = los campos del tipo de objeto (`t, wt, val, wp, ar, rar, ch, use, prof`, los mismos de 4.22), cuando el DM entrega un **Objeto por tipo**. El teléfono los copia al objeto nuevo; si el jugador ya tiene uno con ese nombre, solo suma la cantidad.

### 3.5 `combat/live`

Lo que **todos los jugadores con cuenta** ven del combate. Lo publica `dm.html` (con sesión de DM) en cada cambio, con unos 250 ms de espera. **No lleva nombres, PV ni CA de enemigos.**

| Campo | Tipo | Significado |
|---|---|---|
| `active` | boolean | Hay combate en curso. `false` = la barra de combate desaparece en todos los teléfonos. |
| `cid` | string | Id del combate (nace con el primer turno). Los teléfonos marcan con él su crónica (`state.clog`). `""` sin combate. |
| `round` | número ≥ 1 | Ronda. |
| `turnId` | número | **Sube en 1 en cada cambio de turno**. Cada teléfono avisa una sola vez por valor (ver 4.2). |
| `cur` | `{kind, char, name}` o `null` | De quién es el turno. |
| `next` | `{kind, char, name}` o `null` | Quién sigue (salta enemigos y aliados a 0 PV; los jugadores a 0 PV no se saltan). |
| `fallen` | `{char, kind, name, st}[]` | Jugadores y mascotas caídos ahora. `st`: `"down"`, `"stable"` o `"dead"`. |
| `alerts` | `{id, char, kind, name, ev, at}[]` | Últimos 5 avisos de caídos. `ev`: `"down"`, `"stable"`, `"up"`, `"dead"`. `id` y `at` = fecha. |
| `adv` | `{id, min}` o `null` | Último "Avanzar tiempo" del DM: `id` = fecha, `min` = minutos (1, 10 o 60). |
| `order` | objeto[] | Orden de iniciativa (pantalla de mesa y barra de los jugadores): `{id, kind, char, name, band, conds, cur}`. Enemigos: `name` = `""` y `n` = número de enemigo ("Enemigo 2") salvo que el DM toque "Mostrar nombre en la mesa"; `band` sin números (`""` si el DM apagó "Mostrar estado de los enemigos"); **nunca** `hp`, `max` ni CA. Jugadores y mascotas: además `hp` y `max`. |
| `ticker` | string[] | Las 5 últimas frases de la crónica del combate en curso (en el idioma del DM), con los enemigos ocultos como "Enemigo N". |
| `turnAt` | número | Inicio del turno actual (fecha) si el DM activó el reloj de turno; `0` si no. |
| `clock` | número | Límite del reloj en segundos (`0`, `60`, `90` o `120`); `0` = sin límite. |
| `at` | número | Fecha de la publicación. |

`kind`: `"pc"` (jugador), `"pet"` (mascota de un jugador; `char` = el dueño), `"ally"` (aliado sin dueño; `char` = `null`) o `"foe"` (enemigo; `char` = `null` y `name` = `""`).

`band` (franja de estado): `"ok"` Ileso (más del 75 %), `"hurt"` Herido (más del 50 %), `"bad"` Malherido (más del 25 %), `"near"` A punto de caer (más de 0) y `"ko"` Derrotado (0).

Ejemplo:

```json
{
  "active": true, "round": 3, "turnId": 42,
  "cur": { "kind": "pc", "char": "kalgo", "name": "Kalgo" },
  "next": { "kind": "foe", "char": null, "name": "" },
  "fallen": [ { "char": "sungsopp", "kind": "pet", "name": "Fluffy", "st": "down" } ],
  "alerts": [ { "id": 1762000000000, "char": "sungsopp", "kind": "pet", "name": "Fluffy", "ev": "down", "at": 1762000000000 } ],
  "adv": { "id": 1761990000000, "min": 10 },
  "at": 1762000000500
}
```

- **Escribe**: solo el DM (`dm.html`).
- Campos nuevos (30-11-2026): `kind` también puede ser `"env"` (el entorno, como La arena de escombros: en `cur`, `next` y `order`, siempre con `name: ""` y sin `band`; los teléfonos y la pantalla de mesa lo muestran como "El cielo" / "The sky"; **nunca es un enemigo**). `intro`: `{id, es, en}` o `null`, el aviso de apertura del encuentro para los teléfonos (solo en la ronda 1; cada teléfono lo muestra una vez, `mc:introseen`).
- Campo nuevo (mejoras de la mesa): `ini` `{id, who}` o `null`: pedido de iniciativa (también con `active: false`). `who`: claves de los que faltan (`"udon"`, `"pet:sungsopp"`). Ver 4.16.
- **Lee**: cualquier usuario con sesión **y** con documento en `players` (todos los jugadores), y el DM.

- Campo nuevo (28-12-2026): `topHit` = `{char, name, n, src, at}` o `null`: el récord de daño del combate (el golpe más grande de un jugador o de Fluffy a un enemigo, atribuido como en la crónica; `char` vacío para Fluffy). `src` es el nombre de la jugada del jugador; **nunca** lleva el objetivo ni datos de enemigos.

- Campo nuevo (30-12-2026): `lastCrit` = `{char, pet, name, dmg, at}` o `null`: el último crítico de un jugador (o de su mascota, `pet: true`) en un ataque. `dmg` es `0` si no se conoce (dados físicos). Nunca lleva datos del enemigo. `mesa.html` lo muestra 3 segundos, una vez por `at`; el que ya estaba al abrir la página no se muestra. Sale de `state/{p}.clog` (usos con `crit`; `tc` = cuándo se anotó el 20 con dados físicos).

### 3.6 `combat/dm`

El combate **completo** del DM (con enemigos, PV y CA). Sirve para que varios dispositivos del DM compartan el mismo combate: gana el que tenga `at` más nuevo.

```json
{ "S": { …estado del panel… }, "at": 1762000000500 }
```

`S`:

| Campo | Tipo | Significado |
|---|---|---|
| `list` | criatura[] | Todas las criaturas del combate. |
| `cur` | string o `null` | `id` de la criatura con el turno. |
| `round` | número | Ronda. |
| `active` | boolean | Combate en curso. |
| `turnId` | número | Contador de turnos (el mismo que se publica en `combat/live`). |
| `v` | número | Versión de las migraciones (hoy 7). No bajarla: volverían a correr. |
| `at` | número | Última modificación. |
| `fall` | `{clave: "down" \| "stable" \| "dead"}` | Caídos. Clave: `"kalgo"` o `"pet:sungsopp"`. |
| `alerts` | objeto[] | Los mismos avisos que se publican. |
| `adv` | `{id, min}` | Último Avanzar tiempo. |
| `sess` | objeto[] | Números de cada combate terminado para los Premios de la sesión: `{cid, at, st: {nombre: {dealt, best, taken, downs, crits, heal, rx, up, pc, pet}}}` (los últimos 30). Vaciar combate los conserva. |
| `jour` | objeto | La Bitácora completa (también lo oculto y `draft`, el borrador de La sesión pasada): como `combat/chronicle.journal`, más `show` en cada entrada. Vaciar combate la conserva. |
| `lastRest` | `{id, kind, at, who}` | Último descanso enviado (para la línea "Descansado"). |
| `iniId` | string o `null` | Id del pedido de iniciativa en curso (`combat/live.ini.id`). Terminar combate lo borra junto con la iniciativa de los enlazados. |

Criatura de `list`:

| Campo | Tipo | Significado |
|---|---|---|
| `id` | string | Id propio (`"c" + base36`). |
| `name` | string | Nombre. |
| `type` | `"pc"`, `"foe"`, `"ally"` | Jugador, enemigo o aliado. |
| `char` | string (solo `pc`) | Id del personaje enlazado. |
| `owner` | string (aliados) | Nombre del dueño (Fluffy: `"Sungsopp"`): lo enlaza como mascota. |
| `init` | número o `null` | Iniciativa (orden de mayor a menor; empate: el entorno después, jugadores y aliados antes que enemigos, después mayor `mod`, después el orden de la lista). |
| `iniH` | boolean | El DM escribió la iniciativa a mano (o con d20): la del teléfono ya no la cambia. |
| `mod` | número (opcional) | Modificador de iniciativa (Fluffy: 3; de un jugador, el que mandó su teléfono). Lo usan el botón d20 y el desempate. |
| `ac` | número | CA. |
| `max` | número o `null` | PV máximos (`null` = hoja pendiente). |
| `hp`, `temp` | número | PV y PV temporales. Para jugadores con datos en vivo, `dm.html` muestra los de `state` en lugar de estos. |
| `conds` | string[] | Estados (los mismos nombres en español, más `"Concentrado"`). |
| `fx` | objeto[] | Efectos del DM sobre esa criatura (ver 4.4). |
| `pw`, `pwOff` | string, boolean | Antena: id del robot que alimenta y si está caída (el robot queda Incapacitado). |
| `srR` | número | Ronda en que usó su reacción especial de jefe. |
| `alf` | número[] | Avisos de PV por porcentaje ya mostrados. |
| `lastFx` | `{cx, r}` | Entorno: último efecto usado y su ronda. |

- **Escribe** y **lee**: solo el DM. **Nunca** debe llegar a los jugadores (tiene PV, CA y nombres de enemigos).
- Campos nuevos de `S` (2.0): `show` en cada enemigo (mostrar su nombre en la mesa), `showBand` (franjas de estado de los enemigos; predeterminado `true`), `scene` (`{name, note, loot, eid}` del encuentro lanzado), `clockOn`, `clockLim` y `turnAt` (reloj de turno). Eventos nuevos de `clog`: `atk` (ataque que falla contra una CA: `res`, `tot`, `ac`), `atks` (ataque enviado a un teléfono) y `tdur` (duración en segundos del turno que termina).
- Campos nuevos de `S`: `cid` (id del combate), `clog` (crónica del panel, máx. 600 eventos `{t, r, tid, a, k, …}`; ver 4.11) y `lastUse` (última carta usada, para llenar "Enviar golpe"). Criaturas del bestiario: `bid` (id de su hoja), `u` (usos que quedan por carta), `rch` (recarga lista por carta), `lr` y `la` (resistencias y acciones legendarias que quedan) y `cs` (CD de concentración pendiente).

- Campo nuevo en `S` (30-12-2026): `hidden` = `{"<id>": {char, gn, item}}`: lo real de cada objeto entregado sin identificar (`gn` = nombre genérico). **Solo vive aquí**: el jugador puede leer `progress`. Ver 4.27.
- Una criatura rápida que no se guardó en el bestiario lleva su hoja en `c.sh`.

### 3.7 `combat/bestiary`

Hojas de criaturas del DM: `{B: {list: hoja[], enc: encuentro[], at, pre, crv, encPre}, at}`. Hoja: también `cr` (VD: `"0"`, `"1/8"`, `"1/4"`, `"1/2"` o `"1"`…`"30"`). Encuentro: `{id, name, items: [{bid, q}], note, loot}` (textos como texto o `{es, en}`).
- Campos nuevos (30-11-2026). Hoja: `size`, `vul` (vulnerable: el doble, también en el daño en área), `cimm` (estados a los que es inmune), `resNm` (resistencias solo a daño no mágico), `obj` (objeto: sin turno ni PX, como la antena), `type: "env"` (entorno: sin PV ni CA, iniciativa fija, va después de las criaturas con la misma), `next` (id de la hoja de la fase siguiente), `alerts` (`[{pct, text, rech}]`: avisos al bajar de ese % de PV, una vez cada uno; `rech` = carta que se recarga) y `hpWith` (PV de antes de "Ajustar a Zephrael sin Fluffy"). Carta: `ranged`, `energy` (efecto de energía) y `special` (reacción especial de jefe: 1 por ronda, aparte de la normal). Encuentro: `arena` (contador de islotes), `intro` (`{dm, pc}`: recordatorio del DM y aviso de los teléfonos) e `items[].pow` (`["hoja#copia", …]`: a quién alimenta cada copia; la antena 1 → `"b-robot-asalto#1"`). Marcas de precarga: `pre2`, `pre3` y `encPre2` (una sola vez; nunca pisan una hoja editada). Solo el DM (lo cubre la regla de `combat`). `dm.html` guarda una copia en `dm:best` y gana la más nueva (`at`). Hoja: `{id, name, type, ac, hp, init, speed, ab, sv, res, imm, flavor, morale, moraleHp, lr, la, cards}`; carta: `{id, k (atk | save | feat | react | leg), n, hit, dmg, ty, xd, xty, ab, dc, half, area, uses, per, rech, cost, sea, note}`. Los textos pueden ser texto o `{es, en}`.

- Campos opcionales de cada hoja (30-12-2026): `boss` (sí o no), `epithet` (`{es, en}` o texto) e `img` (ruta `imagenes/…`, misma validación que `combat/show.src`). Ver `kind: "boss"` en 3.13.

### 3.8 `combat/chronicle`

Crónica del último combate que el DM comparte: `{cid, title, text, at, list}`; `list` es el Diario de a bordo, las 30 últimas crónicas compartidas `{cid, title, text, at}` (la más nueva primero; compartir otra vez el mismo `cid` reemplaza su entrada; si el documento se acerca a 1 MB se quitan las más viejas). Si el DM desmarca "Revelar todos los nombres en la crónica" (marcada por defecto), los enemigos cuyo nombre nunca mostró en la mesa van como "Enemigo N" (texto plano, hasta 30.000 caracteres). La escribe solo el DM; la leen los jugadores con cuenta (misma condición que `combat/live`). Los teléfonos muestran la tarjeta "Crónica del último combate" y avisan cuando llega una nueva (`mc:cronseen`).

- Campo nuevo (mejoras de la mesa): `journal` = (desde el 01-12-2026 `dm.html` solo publica `npcs` y `recap`: es la **Bitácora** (*Crew log*; solo personajes), que la app muestra en Buscar; sin `journal.npcs`, la app usa la precarga de `npcs.js` sin los `show:false`. `missions` y `places` quedan solo en `combat/dm` y la app ya no los lee) `{missions: [{id, title, note, status: "activa" | "completada" | "fallida"}], npcs: [{id, name, note, attitude: "aliado" | "neutral" | "enemigo" | "desconocido", full?, group?, status?: "vivo" | "muerto" | "presuntamente muerto" | "preso" | "derrotado" | "desconocido", img?}], places: [{id, name, note, visited}], recap: {text, at} | null}` (la Bitácora; `recap` es La sesión pasada: cada teléfono la muestra a pantalla completa una vez por `at`; textos como texto o `{es, en}`). Solo lleva lo que el DM muestra: lo oculto queda en `combat/dm` (`S.jour`, cada entrada con `show`). `dm.html` escribe siempre con `merge` (compartir una crónica ya no borra la bitácora). Campo nuevo `awards` = `{id, at, list: [{id, es, en, ues, uen, who: [nombres], ch: [claves de personaje], v}]}`: los Premios de la sesión que el DM compartió (la app los muestra antes del Diario y en una tarjeta una vez por `id`; `mesa.html`, 15 s en grande). `full` es el nombre completo y `group` el grupo (texto o `{es, en}`; la app filtra por grupo). En `combat/dm`, `S.jour.sv` es la versión de la precarga (2: personajes reales de la tripulación; 3: Gale muerto, Goldberg y La vidente; `jourMig` migra una vez por versión sin pisar lo que editó el DM). Retrato de un personaje: `img` si el DM lo puso (solo rutas `imagenes/…` con `.jpg`, `.jpeg`, `.png` o `.webp`, hasta 120 caracteres; la app ignora otras) o `imagenes/npc/<id sin "jn-">.jpg`; si no existe, la inicial.

---

- Campos nuevos (28-12-2026): `prestige` = mapa `{"<char>-<id>": {id, char, name, n, reason, at}}` (el anuncio público cuando el DM da prestigio: solo nombre, cantidad y motivo; `dm.html` y Mesa borran con `deleteField` los de más de 2 días) y `ranking` = `{cid, at, cats: [{id: "dealt" | "taken" | "heal" | "steps" | "finals" | "crits" | "acc" | "rx" | "downs", es, en, u, ue, pct, rows: [{name, char, v, place (1 a 3; los empates comparten)}]}], top (como topHit), totals: [{name, char, dealt, taken, heal, steps, finals, crits, acc (0 a 1), rx, downs}]}` (los resultados del último combate, al confirmar Terminar combate). Cada entrada de `list` puede llevar su `ranking`.
- Campo nuevo (29-12-2026): `sess` = `{n, at}`, la **sesión actual** (`n` entero de 1 a 999). La pone el DM con − / + en el Inicio de `dm.html` (`setDoc` con `merge`). La app la usa como `sess` de las notas nuevas (`pnotes`) y en el filtro Sesión N; sin `sess`, las notas nuevas van sin sesión y el filtro usa la más alta.
- Campos nuevos (30-12-2026):
  - `sumReq` = `{char, sess, at}` o `null`: el DM le pide el resumen de la sesión a un jugador. Ver 4.26.
  - `journal.npcs[].links` = `[{to, kind: "npc" | "place", rel}]`: conexiones. Solo se publican las que el DM marcó como visibles y cuyo destino también es visible. Las ocultas quedan solo en `combat/dm` (`S.jour`, con `show`).
  - `journal.places` = `[{id, name, note}]`: solo los lugares que aparecen en alguna conexión publicada.

### 3.9 `books/{libro}` y `books/{libro}/chunks/{n}` (28-12-2026)

Libros para la búsqueda de la app (`libro`: `eh` Expanded Handbook, `old` Player's Handbook antiguo, `dmg` Guía del DM). `books/{libro}` = `{title, version (hora de la subida), pageCount, chunks, bytes}`; `chunks/{n}` (`n` desde 0) = `{pages: [{n, page (número impreso), chapter, text}]}`, unas 20 páginas y menos de 900 KB cada uno. Solo el DM los escribe (desde `dm.html`, sección Libros, con los JSON de `scripts/books-split.mjs`); los trozos se suben primero y `books/{libro}` al final. Los leen las cuentas con documento en `players` y el DM. La app los baja una vez a IndexedDB (`mc-books`) y vuelve a bajarlos solo si cambia `version`.

### 3.13 `combat/show` (Mostrar a la mesa)

La imagen que el DM está mostrando. Lo escribe `dm.html` (sin `merge`); lo leen `index.html` y `mesa.html`, que lo validan con `showClean` (`prestigio.js`).

| Campo | Tipo | Qué es |
|---|---|---|
| `on` | sí o no | `false` = dejó de mostrar (entonces solo van `at` e `id`) |
| `src` | texto | Imagen de la app: empieza con `imagenes/`, termina en .jpg, .jpeg, .png o .webp, hasta 120 caracteres, sin `..` |
| `img` | texto | En lugar de `src`: foto subida, data URL JPEG de 1600 px como máximo y hasta 700 000 caracteres |
| `title` | texto | Opcional, hasta 60 caracteres |
| `to` | `"all"` o `"mesa"` | Mesa y teléfonos, o solo la mesa |
| `kind` | `"boss"` | Opcional: presentación de un jefe. `to` es siempre `"mesa"`, `title` es su nombre, `sub` su título (hasta 80 caracteres) y `src` es opcional. `mesa.html` la muestra 6 segundos, una vez por `id`; a los 6 segundos `dm.html` escribe `on: false` o repone la imagen que se estaba mostrando |
| `at`, `id` | hora del servidor, texto | `id` cambia con cada imagen |

### 3.10 `cheers/{premio}` y `cheers/{premio}/msgs/{uid}` (28-12-2026)

`cheers/{premio}` = `{char, name, n, reason, at}`: lo escribe el DM al dar prestigio (el mismo `id` que en `combat/chronicle.prestige`); lo usan las reglas para que el ganador no se escriba. `msgs/{uid}` = `{char (personaje del que escribe), text (1 a 120 caracteres), at (hora del servidor, `serverTimestamp()`)}`: un mensaje por cuenta y premio; se puede corregir durante 5 minutos con el mismo `at`. Los leen los jugadores y el DM; solo el DM los borra.

### 3.11 `avatars/{personaje}` (29-12-2026)

Foto de perfil de cada personaje: `{img, at, by}`. `img` es una data URL JPEG de 256×256 (la app no pasa de 120 000 caracteres; las reglas aceptan hasta 150 000, JPEG o WebP), `at` la hora del servidor (`serverTimestamp()`) y `by` el `uid` de quien la guardó. La crea, cambia o borra el jugador del personaje (o el DM); la leen los jugadores y el DM. **Firebase Storage no se usa** (no está en el plan Spark). Las páginas la muestran antes que el retrato de `imagenes/` (`avListen` y `avSrc` en `prestigio.js`).

### 3.12 `pnotes/{nota}` (29-12-2026)

Notas de los jugadores (Bitácora → Notas). No tienen relación con `state.notes` (el centro de avisos) ni con los personajes de la Bitácora.

| Campo | Tipo | Qué es |
|---|---|---|
| `uid` | texto | Autor (su `uid`). |
| `char` | texto | Personaje del autor. |
| `title` | texto (≤ 80) | Título; puede estar vacío. |
| `body` | texto (≤ 4000) | Texto simple. `**negrita**`; las líneas de lista empiezan con `[ ] ` o `[x] `. |
| `tags` | lista (≤ 6, de 20 caracteres) | Etiquetas. |
| `pub` | sí/no | Pública (todos los jugadores) o privada (su autor y el DM). |
| `pin` | sí/no | Fijada; solo cuenta para su autor. |
| `sess` | número (opcional) | Sesión. La app lo pone al escribir la etiqueta "Sesión N". |
| `at`, `up` | hora del servidor | Creada (no cambia) y actualizada (`serverTimestamp()` en cada cambio). |

- Las reglas no filtran: un jugador tiene que leer con dos consultas, `where("pub","==",true)` y `where("uid","==",miUid)`, y juntarlas por id. El DM lee toda la colección.
- Solo el autor crea y edita; la borran el autor o el DM. No se permite ningún campo fuera de la tabla.

### 3.14 `shouts/{anuncio}` (30-12-2026)

Anuncio épico: un jugador usó una habilidad de rol en área. `{char, ab, at}`: `char` = su personaje, `ab` = el id estable de la acción (`xid`, por ejemplo `b11`) y `at` = hora del servidor. Nada más: el texto sale de `ficha.js` en cada teléfono, en su idioma. Lo crea el jugador del personaje; nadie lo edita; solo el DM lo borra. Ver 4.29.

## 4. Flujos en tiempo real

Todas las apps usan escuchas en vivo (`onSnapshot`). Resumen de quién escucha qué:

| App | Escucha |
|---|---|
| Jugador (`index.html`) | `players/{su uid}`, `state/{su personaje}`, `progress/{su personaje}`, `combat/live`, `combat/chronicle` |
| Pantalla de mesa (`mesa.html`) | `combat/live`, `combat/chronicle` (cualquier cuenta con documento en `players`, o el DM) |
| `dm.html` con sesión de DM | `combat/dm`, `combat/bestiary`, `combat/chronicle`, `players` (colección), `state` (colección), `progress` (colección), `pnotes` (colección), `cheers/{premio}/msgs`, `avatars` |
| DM que abre una ficha en `index.html` (`?as=`, `?edit=`) | `players` (colección), `state` (colección), `progress` (colección), `combat/live` |

### 4.1 Asignar un personaje

1. El jugador inicia sesión por primera vez; su app crea `players/{uid}` con `char: null` y le muestra "esperando al DM".
2. El DM escribe `players/{uid}.char = "<personaje>"` (solo ese campo).
3. La app del jugador, que escucha su documento, abre esa ficha al instante y empieza a escuchar `state` y `progress` de ese personaje.
4. Para quitar el personaje: `char = null`. Cada cuenta tiene **un solo** personaje.

### 4.2 Turnos y "¡Es tu turno!"

El DM controla el orden; los teléfonos reaccionan a `combat/live`.

- **Cambiar de turno**: actualizar `cur`, `next`, `round` y **sumar 1 a `turnId`**, con `active: true`.
- En cada teléfono, cuando llega un `turnId` distinto al último que avisó (`mc:turnseen`, comparación por **igualdad**):
  - si `cur` es su personaje (`kind: "pc"`): aviso grande "¡Es tu turno, X!", la app reinicia acción, acción adicional, reacción, reacciones especiales y efectos por turno (lo mismo que tocar "Nuevo turno"), vibra y baja a la sección Acción;
  - si `cur` es su mascota (`kind: "pet"`, `char` = su personaje): "Turno de Fluffy", sin reiniciar al dueño;
  - si `next` es su personaje o mascota: "Prepárate, vas después de X".
- **Fin del turno**: cuando el turno estaba en su personaje y llega otro `turnId` con otro `cur`, el teléfono cierra su turno (efectos "hasta el final de tu turno", pregunta de la Emoción del combate, agotamiento de Sulong).
- **Terminar el combate**: `active: false` (la barra desaparece en todos).
- **Importante**: nunca reiniciar `turnId` a 0 ni repetir un valor ya usado. Si se repite el valor guardado en un teléfono, ese teléfono no avisa. Al empezar a publicar desde una app nueva, leer el `turnId` actual y seguir desde ahí.

### 4.3 Daño, curación y PV temporales

- **Los PV de cada jugador los maneja su teléfono**: el jugador toca Daño, Curar o Temp., y la app aplica resistencias, inmunidades, reducciones, PV temporales, formas, frenesí y concentración, y escribe `state.hp` y `state.temp`.
- `dm.html` **no cambia** los PV de un jugador con datos en vivo: muestra `state.hp`, `state.temp`, `state.conds` y `state.maxHp`, y oculta sus controles. Los PV de Fluffy salen de `state/sungsopp.comp`.
- Enemigos, aliados sin dueño y jugadores sin datos en vivo: los maneja el DM en `combat/dm`. El daño va primero a los PV temporales; los temporales no se acumulan (queda el mayor); la curación no pasa del máximo.
- **Si una app nueva necesita cambiar los PV de un jugador**: escribir solo los campos que cambian (`updateDoc(state/x, {hp, temp})` o `setDoc` con `merge`) y con el **tipo correcto** (números enteros). Tener en cuenta que el teléfono del jugador sobrescribe el documento completo en su siguiente guardado: si guarda dentro del mismo segundo, el cambio del DM se pierde (gana el último en guardar). Del lado del DM solo hay resistencias para las criaturas del bestiario (ver 4.10).
- **PV máximos**: tomar `state.maxHp` (lo calcula la app en cada guardado) o `progress.maxHp` (al aprobar una subida). `dm.html` actualiza su `max` con esos valores.

### 4.4 Estados y efectos con duración

- **Estados del jugador**: `state.conds` (nombres en español) y `state.exh` (0–6). Los cambia el jugador desde el botón Estados de su ficha.
- **Efectos del jugador** (`state.fx`), cada uno `{id, t, k?, src?, cid?, n?, left?, ends?, min?}`:
  - `t: "r"`: rondas (`left`), bajan al inicio de su turno; 1 minuto = 10 rondas.
  - `t: "start"`: hasta el inicio de su próximo turno.
  - `t: "end"`: hasta el final de su próximo turno (`ends`: cuántos finales de turno faltan).
  - `t: "conc"`: mientras se concentre (`cid` = id de la concentración).
  - `t: "long"`: horas o minutos (`min`), terminan a mano, con descanso o con Avanzar tiempo.
  - `t: "until"`: mientras dure otro rasgo (`k`, por ejemplo `"until:frenzy"`).
  - `k` indica el estado propio que apaga al vencer (`hard`, `frenzy`, `trans`, `float`, `stage`, `muscle`, `rampage`, `form`, `conc`); `src: "a:<xid>"` indica la acción que lo creó; `n` es el nombre si no sale de otro lado.
  - Los maneja **solo** el teléfono del jugador. El DM los ve en vivo.
- **Efectos del DM** (`combat/dm`, `list[i].fx`), cada uno `{id, n, t, left?, ends?, own, cond?}`: `t` puede ser `"r"`, `"start"`, `"end"` o `"txt"` (sin límite); `own` = id de la criatura en cuyo turno cuenta; `cond` = estado que se quita al terminar.
- **Avanzar tiempo**: el DM publica `combat/live.adv = {id: Date.now(), min}` (1, 10 o 60). Cada teléfono lo aplica **una vez** (`mc:advseen`) y solo si tiene menos de 1 hora: descuenta sus efectos y avisa qué se terminó. Funciona también sin combate activo.

### 4.10 Golpes y kairoseki desde el panel del DM

- **Daño en área** y **Enviar golpe** (`dm.html`): a enemigos y aliados sin dueño los aplica el panel (con las resistencias e inmunidades de su hoja; con salvación, primero la mitad y después la resistencia, hacia abajo). A los jugadores y a Fluffy no les cambia los PV: escribe `progress/{p}.hit = {id, n, type, save, dc, half, src, sea, pet, crit, at}` con `merge`.
- La aprobación de una subida reescribe `progress` completo y borra `hit` y `sea`; no importa, porque cada `id` ya se aplicó.
- El teléfono del jugador aplica cada `id` **una vez** (`mc:hitseen`) y solo si tiene menos de 10 minutos: vibra, muestra el aviso y abre el panel de Daño con la cantidad, el tipo y la fuente. Con `save`: botones Superé / Fallé (y Tirar en dados digitales); Evasión (DES, `half`): 0 si supera y la mitad si falla. `pet: true` va a la mascota. `sea: true` y falla: kairoseki hasta el final de su próximo turno.
- **Kairoseki**: `progress/{p}.sea = {on, id, temp, at}` (mismas reglas de `id` y antigüedad, `mc:seaseen`). El teléfono usa la misma función que el interruptor de la ficha; `temp: true` lo quita solo al final de su próximo turno (`state.seaT`).

### 4.11 Crónica del combate

- `dm.html` guarda en `combat/dm.S.clog` los eventos del combate activo (turnos, cartas usadas, daño, curación, estados, efectos, legendarias, recargas, golpes enviados, caídas, huidas y rendiciones) con su `cid`, ronda, `turnId` y actor (de quién es el turno).
- Cada teléfono guarda en `state.clog` (con `ccid` = `combat/live.cid`) lo que usa y lo que le pasa: `use` (nombre de la carta, total, daño, crítico, `ph` dados físicos), `dmg`, `heal`, `down`, `up`, `ds`, `dream`, `dp` y `sea`. Un `cid` nuevo lo vacía.
- Al terminar el combate, `dm.html` mezcla los dos por `turnId` y fecha y arma el texto con plantillas (sin servicios externos). El daño que el DM aplica en el turno de alguien es de ese alguien, con el nombre de su última jugada de ese turno. "Compartir con los jugadores" escribe `combat/chronicle`.

### 4.12 Ataques contra la CA (en el teléfono del jugador)

- **Atacar a…** en una carta con bono de ataque (`dm.html`): el DM elige el objetivo, escribe o tira el total (20 natural = crítico, 1 natural = falla) y el daño (crítico: dados dobles), y puede encolar varios ataques (multiataque). Sin enlace: el panel compara con la CA (más una reacción de su hoja con "+N CA" en la nota), aplica el daño con sus resistencias y lo anota.
- Jugadores y Fluffy: `progress/{p}.hit = {id, kind: "attack", total, nat, crit, n, type, extra: [{n, type}], src, by, byN, magic, pet, at, more: [ataques siguientes]}` con `merge`, un solo envío por teléfono (`more` lleva los demás en orden, también los de la mascota).
- **Enemigos ocultos**: si el DM no tocó "Mostrar nombre en la mesa", `by` va vacío y `byN` lleva su número de la mesa (el teléfono escribe "Enemigo N" en su idioma); `src` (también en los golpes y el daño en área) nunca lleva su nombre ni su apodo. Cada enemigo tiene un número fijo en el combate (`combat/dm.S.fnm`).
- **Todo el golpe es uno**: el daño principal y los extras de otro tipo se reciben juntos. Resistencias e inmunidades por tipo; las reducciones fijas (Músculos de Haki en defensa) una vez por golpe. Esquiva asombrosa: la mitad de cada parte, hacia abajo, antes de las resistencias; Desvío o Paso relámpago que salen bien: 0 en todas las partes; Bloquear golpe resta del total.
- El teléfono (cada `id` una vez, `mc:hitseen`, menos de 10 minutos) compara `total` con su CA de ahora (forma, kairoseki, Escenario de batalla, escudo) más un bono temporal que anota el jugador. Falla: "¡Falla! Tu CA 18 lo detiene" y Contraataque si le quedan usos y reacciones especiales. Acierta: "Recibir el daño" pasa por las defensas de siempre (`magic: false` importa para el mochi de Codel y Fluffy) y después ofrece las reacciones al golpe. "El DM se equivocó" lo descarta.
- El resultado vuelve en `state.hitAck` y en `state.clog` (`atk`; también `help` cuando un aliado le dio Predecir el resultado); `dm.html` lo muestra en la tarjeta ("Falló contra CA 18", "Acertó · 9 de daño", "Desvió").

### 4.13 Encuentros, recompensas y reloj de turno

- **Encuentros** (`dm.html`): PX por VD y dificultad 2024 (suma del presupuesto Baja / Moderada / Alta de cada personaje; el nivel sale de `progress/{p}.level`, 7 si no hay). Se guardan en `combat/bestiary.B.enc`. **Lanzar** agrega las copias (numeradas, con iniciativa tirada) y muestra el escenario arriba del combate (`S.scene`).
- **Recompensas** (crónica, al terminar): PX informativo de los enemigos derrotados, huidos o rendidos; berries (en partes iguales o por jugador), objetos y prestigio. Berries y objetos son entregas (`progress.grants`) y el prestigio va a `prestige` y `plog`, armados con `entregas.js` igual que en Mesa y escritos con `merge`. El resumen queda como último párrafo de la crónica.
- **Reloj de turno** (opcional): con el reloj activo, `combat/live.turnAt` y `clock`. La barra del jugador y `mesa.html` muestran el tiempo; al pasar el límite se pone en rojo y el teléfono de quien tiene el turno vibra una vez. Nunca pasa el turno solo. La duración de cada turno queda en `clog` (`tdur`) y el epílogo dice el turno más rápido y el promedio.

### 4.14 Avisos de reacciones (30-11-2026)

- Cada teléfono publica en `state/{personaje}.rx` `{leave, cast, allyRoll, energy}`: los nombres de las reacciones que tiene listas ahora para cada disparador. `dm.html` lo usa para saber a quién avisar.
- **Sale del alcance de…** y **Lanza un conjuro / técnica** (tarjeta de un enemigo en `dm.html`, y la casilla "¿Es un conjuro o técnica?" del daño en área): `progress/{p}.hit` con `kind: "react"` (ver 3.4). `cast` solo se envía a quien tiene algo (como Disruptor de lanzadores); si nadie, no se envía nada. El teléfono muestra el aviso (una vez por `id`, menos de 10 minutos) con las reacciones que puede usar; elegir gasta la reacción y abre el ataque.
- **Energía**: un golpe con `energy: true` ofrece Bloqueo de energía (Ryuga) después de la salvación y antes del daño: resta 1d10 + 5 después de la mitad y antes de las resistencias.
- **Predecir el resultado de un aliado**: si en `combat/live.order` hay otro jugador con Predecir el resultado, al fallar una salvación o recibir un ataque que acierta aparece "Un aliado me da Predecir el resultado: repetir". Queda en `state.clog` como `{k: "help", m}`; el aliado lo gasta desde su propia tira de reacciones.

### 4.15 Fluffy se va con su dueño y la daga Fama (30-11-2026)

- `dm.html` (herramientas de Combate o la ficha de Sungsopp en Tripulación): **Fluffy se va con su dueño** escribe en `progress/sungsopp` `pet: "gone"` y una entrega `{n: "Fama", q: 1, w: "fama"}` (`entregas.js`: `petPatch`). Con la casilla "Ajustar a Zephrael sin Fluffy", el bestiario pasa a dragón 300 PV y Goldberg 240 (`petBest`, guarda los de antes en `hpWith`). **Fluffy vuelve** hace lo contrario (`pet: ""`, entrega con `q: -1`).
- `dm.html` quita a Fluffy del combate y de "Agregar tripulación" mientras `pet` sea `"gone"`.

### 4.16 Iniciativa desde el teléfono (mejoras de la mesa)

- `dm.html` pide la iniciativa a los enlazados (jugadores y Fluffy) que no la tienen, mientras haya algún enemigo en pie: `S.iniId` y `combat/live.ini`. Línea "Iniciativa: 4/6 recibidas · faltan …" con **Pedir de nuevo** (id nuevo).
- El teléfono muestra en Turno "Tira iniciativa: d20 + mod" (casilla del total; en digitales también **Tirar por mí**) y escribe `initRoll` en su `state`. `dm.html` la pone sola si el `cid` es el del pedido y el DM no la escribió a mano (`iniH`); reordena y avisa ("Udon: 17"). Un `initRoll` de otro pedido se ignora.
- **Terminar combate** borra la iniciativa de los enlazados y el pedido; el próximo combate la vuelve a pedir.

### 4.17 Descansos para todos (mejoras de la mesa)

- `dm.html` (herramientas): **Descanso corto** / **Descanso largo** con casillas (los 5 y Fluffy, todos marcados). Escribe `progress/{p}.rest` con `merge`.
- `rest = {id, kind: "short"|"long", at, me, pet}`. En Tripulación hay además un botón **Descanso** (la misma hoja, con lo que recupera cada uno), y cada tarjeta dice "Descanso aplicado" o "Descanso pendiente" durante 12 horas. El aviso queda en el centro de avisos (`S.notes`, tipo `rest`).
- Cada teléfono lo aplica una vez (`restAck`, `mc:restseen`; si tiene más de 48 horas solo se marca) con la misma función que su propio botón (`restRun`) y muestra el resumen en segunda persona. El corto pregunta cuántos dados de golpe gastar (total anotado o tirada de la app). `dm.html` muestra "Descansado ✓" cuando `state/{p}.restAck` es el id.

### 4.18 Reportar un problema (mejoras de la mesa)

- En la app: Perfil y el enlace **Reportar un problema** al final de cada ficha. "¿Qué pasó?" (obligatorio) y "¿Qué esperabas que pasara?"; el contexto se adjunta solo. Se guarda en `state/{p}.reports`.
- `dm.html`: sección **Reportes** con los nuevos de todos (contador), su contexto y **Visto**, **Resuelto** (escribe `rstat`) y **Copiar para Claude**. El jugador ve Enviado, Visto por el DM o Resuelto ✓.

### 4.19 Prestigio celebrado y mensajes (28-12-2026)

El DM da prestigio (`dm.html`): además de `progress`, `prAnnounce` escribe `cheers/{id}` y `combat/chronicle.prestige`. Cada teléfono, `dm.html` y `mesa.html` muestran la celebración una vez por anuncio (`mc:prseen`; solo si tiene menos de 10 minutos), en cola y nunca encima de un aviso de combate. Los demás jugadores pueden dejar un mensaje (`cheers/{id}/msgs/{uid}`); el ganador lo ve en globos, en Inicio, en el centro de avisos y en las historias; el DM lo puede borrar.

### 4.20 Récord de daño y resultados del combate (28-12-2026)

`dm.html` recalcula `combat/live.topHit` en cada publicación. Al confirmar Terminar combate escribe `combat/chronicle.ranking`; cada teléfono abre los resultados una vez por `cid` (`mc:rkseen`), `dm.html` también y `mesa.html` los pasa solos (6 s por tarjeta).

### 4.21 Habilidades de objetos (28-12-2026)

El DM edita en Tripulación (`dm.html`) las habilidades de un objeto que ya tiene el jugador; se envían como entrega (`grants[]` con `ab`, `ra` y `q: 0`). El jugador las ve sin poder editarlas; sus usos van en `state.iu` y los descansos los devuelven.

### 4.22 Objetos por tipo (29-12-2026)

"+ Agregar objeto" guarda en `state.inv.items[]` los campos de siempre (`id, n, q, note` (hasta 300), `eq, ab, ra, atn`) y estos, todos opcionales (los objetos sin `t` funcionan como antes):

- `t`: `"weapon" | "armor" | "magic" | "consumable" | "gear" | "treasure"`. `wt`: peso en libras. `val`: valor en berries.
- `wp` (arma): `{cat: "s" | "m" (sencilla, marcial), rng: "m" | "r" (cuerpo a cuerpo, distancia), dice, mag: 0 a 3, dt (tipo de daño en español), props[] (lig, sut, arr, ver, dos, pes, alc, mun, rec), vers? (dado a dos manos), rn?, rl? (distancia normal y larga, en pies)}`.
- `ar` (armadura o escudo): `{kind: "lig" | "med" | "pes" | "esc", ac, dex: "full" | "max2" | "no", str?, stealth, mag}`. Es información: no cambia la CA del personaje.
- `rar` (mágico): `"comun" | "poco" | "raro" | "muy" | "legendario"`. `ch`: `{max, rest: "short" | "long" | "day" | "none"}`; las cargas gastadas van en `state.iu["<id>:ch"]`.
- `use` (consumible): `{cost, txt, dice?, heal?}`. `prof` (equipo): `{on: true, roll}`.

Un arma con `eq: true` sale como ataque en Combate → Acción: FUE cuerpo a cuerpo, DES a distancia, la mayor si es Sutil, más competencia y bonificación mágica (si pide sintonización y no está sintonizada, la magia no suma). Los números se calculan al mostrarla; no se guardan. Las habilidades (`ab`) y el efecto de un consumible salen en la pestaña de su coste. La pestaña **Gratis** de Combate se llama ahora **Interacciones** (el valor `cost: "gratis"` no cambia).

### 4.23 Panel del DM y lector de Libros (29-12-2026)

- **Secciones de `dm.html`** (barra abajo en el teléfono; menú a la izquierda desde 1024 px): **Inicio** (resumen, sesión actual), **Combate** (turnos, iniciativa, ficha de cada criatura en una hoja o en la columna derecha), **Tripulación** (Personajes · Cuentas · Prueba), **Mundo** (Bestiario · Encuentros · Bitácora), **Bandeja**, **Diario y libros** y **Pantalla de la mesa**.
- **Lo que hacía la vista Mesa de `index.html` está en Tripulación** y escribe lo mismo que antes: `progress` (prestigio, compras, entregas, subida de nivel, técnicas de furia, Cualidades de un rey, Fluffy) y `players/{uid}.char` (Cuentas). "En la app" quiere decir que `state.at` tiene menos de 15 minutos.
- **Enlaces del panel a la app** (solo cuentas de DM): `index.html?as=<personaje>` (Ver como jugador, no guarda nada), `?edit=<personaje>` (Editar ficha real), `?lvtest=<personaje>&to=<nivel>` (Probar subida) y `?turn=<personaje>` (Simular turno).
- **Iniciar combate** (Mundo → Encuentros): agrega a la tripulación que falte y las criaturas del encuentro, tira la iniciativa de cada criatura y abre Combate. La de los jugadores la sigue pidiendo cada teléfono (4.16).
- **Bandeja**: una lista con las compras de Haki pendientes (`progress.buy`), los reportes (`state.reports`), las notas (`pnotes`, solo leer y borrar) y los mensajes del prestigio (`cheers`). Lo leído se guarda solo en ese dispositivo (`dm:inbox-read`).
- **Dados secretos** (Combate): solo en el dispositivo del DM (`dm:dice`); nunca van a Firestore.
- **Libros** (`index.html`): lista, índice de capítulos con buscador del libro y lector. El texto se muestra tal como se subió: **no se traduce ni se guarda ninguna copia traducida**. Con la app en español, cada página termina con En el glosario (hasta 8 términos de `glosario.js`).

### 4.24 Mostrar a la mesa

`dm.html` escribe `combat/show`. En la app (`onShow`, `showTick`) la imagen se abre sola a pantalla completa, con acercamiento, si `to` es `"all"`; espera a que terminen las celebraciones y los avisos de combate, y se cierra sola con `on: false`. Cerrarla con ✕ la descarta solo en ese teléfono (`mc:showseen`). `mesa.html` la muestra siempre, encima de lo demás.

### 4.25 Respaldo y restauración

- Archivo: `{app: "mesa-de-combate", v: 1, at, appVersion, docs: {"colección/id": datos, "cheers/id/msgs/uid": datos}}`. Colecciones: `players`, `progress`, `state`, `combat`, `avatars`, `pnotes` y `cheers`. Ni `books` ni `admins`. Los Timestamps van como `{"__ts": milisegundos}`.
- Restaurar baja antes un respaldo de lo actual y escribe sin `merge`. No restaura `pnotes`, los mensajes de `cheers` ni cuentas que ya no existen (las reglas solo dejan crearlas a su dueño). Lo que no está en el archivo no se toca.
- `progress/{p}.restore = {at}` va en el mismo lote que `state/{p}`. El teléfono (`rstDrop`) deja de subir, descarta su copia, lee el estado del servidor y avisa. Una vez por `at` (`mc:restored`).

### 4.26 Resumen de la sesión pedido a un jugador

1. **DM**: escribe `combat/chronicle.sumReq = {char, sess, at}` (con `merge`; `null` = cancelar).
2. **Jugador**: ve la invitación. Al publicar crea una nota **pública** normal en `pnotes` con el título "Resumen de la sesión N" y las etiquetas `Resumen` y `Sesión N`. No hay colección ni permiso nuevos.
3. **DM**: la da por recibida cuando existe una nota de ese personaje con la etiqueta, posterior a `at`, y puede usarla en La sesión pasada.

### 4.27 Objeto sin identificar

- Entrega: `progress/{p}.grants[]` con `hid: "<id>"`, el nombre genérico en `n` y, si hay, una descripción visible en `it.note`. **Nunca** va el nombre real ni sus efectos. El objeto queda en `state/{p}.inv.items[]` con `hid`.
- Revelar: otra entrega con `rev: "<id>"` y los datos reales. El teléfono completa el objeto que tiene ese `hid` y avisa. Si el jugador ya no lo tiene, no se le vuelve a dar.

### 4.28 Sin conexión

- `index.html` usa la caché persistente de Firestore (varias pestañas): lee de ella y pone en cola lo que se escribe.
- `sw.js` guarda las páginas, los retratos ya vistos, la librería de Firebase (desde la primera visita) y las tipografías.
- `mc:dirty` marca los cambios que el servidor todavía no confirmó; al volver a abrir, la app sube la copia del teléfono, que es el estado completo (repetirlo no duplica nada).
- Sin conexión, la app no espera a saber si la cuenta es de DM: abre la ficha de `mc:acct`. Con mala señal espera 3 segundos.

### 4.29 Anuncios épicos de rol

- En `CHARS`, una acción del rol con `shout: 1` y `fx` (`{es, en}`, una línea con el efecto, sin números que dependan del nivel) se anuncia a toda la mesa. Hoy: Presencia de comandante y Grito de batalla (Udon) y Orden del capitán (Sungsopp). Solo habilidades de rol que afectan a varias criaturas.
- Al usarla, el teléfono crea `shouts/{id}`. Todos los teléfonos y `mesa.html` lo muestran una vez, en la misma cola que la celebración del prestigio y sin tapar un aviso de combate; los anuncios viejos no se muestran al abrir la app. `dm.html` lo muestra como aviso, lo deja en la Bandeja (filtro Anuncios, donde se puede borrar) y en la crónica.
- No anuncian: el Modo prueba, el DM editando una ficha real ni un teléfono sin conexión. Deshacer a tiempo lo cancela.

### 4.5 Subida de nivel (`event` → `pending` → aprobar o rechazar)

1. **DM**: escribe `progress/{p}.event = {id, from, to}` (`id` = texto único corto, por ejemplo base36 de la fecha más algo aleatorio, máx. 20 caracteres; `to = from + 1`). No se abre si ya hay `event` o `pending`, o si está en nivel 20.
2. **Jugador**: su teléfono ve el `event`, muestra la celebración una vez (`mc:lvseen`) y abre el asistente. Al enviar, escribe solo `pending`:

   ```json
   {
     "eventId": "mf3k2a9xq1", "from": 7, "to": 8,
     "die": 9, "mode": "roll",
     "asi": { "FUE": 2 }, "feat": null,
     "picks": { "cantrips": [], "fury": [] }, "fury": ["bruteForce", "focused", "keepGoing"],
     "at": 1762000000000
   }
   ```

   `die`: resultado del dado de PV (1–12; en promedio, el promedio del libro), `mode`: `"roll"` o `"avg"`, `asi` (+2 a una o +1 a dos) **o** `feat` (`{id, ab?, save?}`), `picks.cantrips` (trucos nuevos de Priest), `fury` (técnicas de furia de un Bruiser tras la subida). Las reglas solo lo aceptan si `pending.eventId == event.id`.
3. **DM** revisa y:
   - **Aprueba**: escribe el documento completo con `level = to`, `hpDice += die`, `asi` acumulado, `feats`, `picks`, `ok`, una entrada nueva en `hist`, `maxHp` recalculado, `event: null` y `pending: null`. El DM puede quitar la mejora, la dote o las elecciones y cambiar el dado antes de aprobar.
   - **Rechaza**: `pending: null` y `event.rej = true` (el jugador rehace la propuesta).
   - **Anula** una subida sin propuesta: `event: null`.
4. Al ver el nivel nuevo, el teléfono del jugador sube los PV actuales y los recursos en lo que creció su máximo, renueva los puntos de sueño y agrega los trucos (aunque estuviera cerrado: lo hace al abrir la ficha). Las técnicas de furia aprobadas pasan a `state.fury`.

Calcular la ficha del nivel nuevo (PV, salvaciones, bonos) requiere el motor de `index.html` (`levelSrc`) con las tablas de `progresion.js`. Una app nueva que no lo reproduzca debe limitarse a mostrar y aprobar, y tomar `maxHp` de lo que escriba la app (ver sección 5).

### 4.6 Prestigio (solo el DM)

- Vive en `progress/{p}.prestige` y `progress/{p}.plog`. El jugador **no** puede escribirlo (ni en `progress` ni en `state`).
- Dar o quitar: `prestige = actual + n` (nunca negativo) y agregar `{at, n, r: 0, note, sess?}` al inicio de `plog` (máximo 60). Al quitar, el motivo es obligatorio (hasta 80 caracteres).
- Comprar un avance a mano: `n = −costo` y `r` = código de rareza. Costos de la casa: **Común 1 · Poco común 1 · Raro 2 · Muy raro 3 · Legendario 5**.
- El teléfono del jugador muestra el aviso ("El DM te dio 1 de prestigio · Ahora tienes 3") comparando con su copia `mc:prog`, también si estaba cerrado.

### 4.7 Solicitudes de la tienda de prestigio (Haki)

1. **Jugador** pide un avance: `progress/{p}.buy = {id: "<id de HAKI>", st: "pend", at}`. Puede cancelar con `buy: null`. La app solo deja pedir si alcanzan los puntos y se cumplen los requisitos.
2. **DM**:
   - **Aprueba**: en una sola escritura, `prestige -= costo`, nueva entrada en `plog` (`n: −costo`, `r`: rareza, `note`: nombre del avance), agrega el id a `haki`, opcionalmente fija `hakiN[id]` (avances que usaban Voluntad) y pone `buy = {id, st: "ok", at: ahora, note}`.
   - **Rechaza**: `buy = {id, st: "no", at: ahora, note}` (sin tocar puntos).
3. El jugador ve el aviso de respuesta una vez (`mc:buyseen`, clave `at + st`). El avance aprobado aparece solo en su ficha.

### 4.8 Inventario y dinero

- **No hay fondo común**: cada personaje tiene su `state.inv` (`money` y `items`) y su historial `state.ilog`.
- El jugador lo cambia en su teléfono (Ganar, Gastar, agregar, editar; los consumibles bajan solos al usarse).
- **El DM da o quita** sin tocar `state`: agrega una entrega al **inicio** de `progress/{p}.grants` (máximo 30):

  ```json
  { "id": "mf3k2a9x", "at": 1762000000000, "m": -2000, "n": "Balas de pistola", "q": 10, "note": "Compra" }
  ```

  `id`: único (texto, máx. 20), `m`: berries (positivo da, negativo quita), `n`: nombre del objeto (opcional, se busca por nombre en español o inglés), `q`: cantidad (positiva da, negativa quita; `0` si no hay objeto), `note`: nota opcional.
- El teléfono del jugador aplica cada entrega **una sola vez** (guarda su `id` en `state.gotG`), también si estaba cerrado, la anota en `ilog` como `"DM"` y avisa en segunda persona. Si el objeto no existe y `q > 0`, lo agrega; si se quita todo, desaparece (salvo los consumibles, que quedan en 0). El dinero nunca baja de 0.

### 4.9 Aviso de caídos (0 PV)

- **Quién lo detecta**: solo `dm.html` con sesión de DM. En cada lectura compara los PV de cada jugador y de Fluffy con la lectura anterior:
  - pasa de > 0 a ≤ 0 → `fall[clave] = "down"` y aviso `"down"`;
  - vuelve a > 0 → borra la clave y aviso `"up"`;
  - sigue a 0 y `state.ds.ok >= 3` → `"stable"`;
  - el DM toca **Confirmar muerte** dos veces → `"dead"`.
  - La primera lectura y el cambio entre datos locales y en vivo **no** avisan. Los cambios que hace el DM con su cuenta (`state.by` = uid del DM) tampoco.
- **Publica** en `combat/live`: `fallen` (estado actual) y `alerts` (los últimos 5, el más nuevo primero, `id` = `at` = `Date.now()`).
- **Cada teléfono** muestra cada aviso una sola vez (`mc:alertseen` guarda el `id` mayor visto) y solo si tiene **menos de 3 minutos**. El jugador caído lo ve en segunda persona.
- Solo se publican nombre, tipo y estado: nunca PV ni otros datos del `state`.

---

## 5. Definición de los personajes

### Dónde está

- **`CHARS`**: objeto de `ficha.js` (`const CHARS = {` … `};`; hasta el 29-12-2026 estaba en `index.html`), con una entrada por personaje (`udon`, `codel`, `kalgo`, `sungsopp`, `ryuga`). Es solo datos (sin funciones), así que se puede extraer descargando `index.html` y evaluando ese bloque. Ojo: si el formato del archivo cambia, la extracción puede romperse.
- **`personajes/*.md`**: las fichas en Markdown con las decisiones del DM. **No están en el repositorio**: hay que pedírselas al DM.
- La ficha de `CHARS` es la **base al nivel 7**. Lo que cambia con el nivel está escrito como plantilla:
  - `"=expr"` en números (por ejemplo `max: "=prof"`);
  - `"{expr}"` dentro de textos (por ejemplo `heal: "1d10+{lvl}"`).
  - Variables: `lvl`, `prof`, `FUE`, `DES`, `CON`, `INT`, `SAB`, `CAR` (modificadores), `apa` (ataques por acción) y columnas de la clase (`exec`, `scrap`, `sneak`, `fury`, `cd`, `cr`, `cantrips`) más `will`, `fdc`, `fatk` de la fruta.
- Textos bilingües como `{es, en}`. Tipos de daño, salvaciones y unidades simples (`"30 pies"`) se escriben solo en español.

### Valores base (nivel 7, competencia +3)

| Personaje | Clase · subclase | CA | PV máx. | Iniciativa | Notas |
|---|---|---|---|---|---|
| Udon | Warrior · Black Weapon | 15 | 66 | +1 | |
| Codel | Priest · Sky Domain | 18 | 62 | +2 | Fruta Mochi Mochi; con kairoseki (`state.sea`), CA 16 |
| Kalgo | Bruiser · Black Fist | 17 | 75 | +3 | Fruta Zushi Zushi |
| Sungsopp | Rogue · Dancing Duelist | 15 | 42 | +4 | Fruta Zoan; mascota Fluffy (CA 15, 68 PV) |
| Ryuga | Bruiser · Eastern Dragon | 19 | 89 | +4 | |

### Cómo leer cada número

| Dato | Campo en `CHARS` | Cómo obtener el valor actual |
|---|---|---|
| PV máximos | `maxHp` | **Usar `state.maxHp`** (o `progress.maxHp`). Fórmula del motor: base + `hpDice` + (nivel − 7) × mod. CON + (subida de mod. CON) × 7 + (dote Tough: 2 × nivel). |
| CA | `ac` | Fija con el nivel. Excepciones: kairoseki (`fruit.seaAC` si `state.sea`), forma Zoan activa (`forms[state.form].ac`), Escenario de batalla (`state.stageAC`). No se guarda en `state`. |
| Iniciativa | `init` | Base + subida del mod. DES + 5 con la dote Alert. |
| Salvaciones | `saves: {FUE: [bono, competente], …}` | Bono + subida del mod. + subida de competencia si es competente (o competencia nueva si una dote o rasgo la da). |
| Características | `scores` (puntuaciones) y `abil` (modificadores) | `scores` + `progress.asi` + dotes con `ab` (máx. 20); mod. = ⌊(puntuación − 10) / 2⌋. |
| Habilidades | `skills: {id: 1 \| 2}` | 1 competente, 2 pericia. Bono = mod. + competencia (× 2 con pericia). |
| Ataques | `weapons: {id: {name, hit, dice, mod, type, abil, …}}` y `actions` con `kind: "attack"` y `w: "<id del arma>"` | `hit` y `mod` **sin Haki** (el Endurecimiento suma solo mientras está activo). Al subir: + subida del mod. de `abil` y + subida de competencia. |
| Recursos | `resources: [{id, name, max, rest}]` | `max` puede ser plantilla. `rest`: `"short"`, `"long"` o `"none"`. Usos actuales en `state.res[id]`. |
| Acciones | `actions: [{cost, kind, name, note, res?, …}]` | `cost`: `"accion"`, `"adicional"`, `"reaccion"`, `"gratis"`, `"fuera"`. |
| Fruta | `fruit` | Voluntad = nivel + 2 × Fortalecerse; CD = 10 + ⌈Voluntad / 2⌉; ataque = 2 + ⌈Voluntad / 2⌉; cargas = nivel + competencia (`state.res.cargas`). |
| Defensas | `def: [{k, on, not, nm, fruit, only, muscle, n, src}]` | `k`: `res`, `imm`, `vul` o `red`. |
| Mascota | `companion` | PV, CA, ataques; estado en `state.comp`. |
| Inventario inicial | `inv` | El actual está en `state.inv`. |

Lo más seguro para una app nueva: mostrar los números que ya escribe la app de los jugadores (`state.maxHp`, `state.hp`, `state.res`, `progress.level`) y usar `CHARS` solo para lo que no está en Firestore (CA, nombres, ataques).

---

## 6. Reglas de Firestore

Copia de `firestore.rules`. **Falta publicar** la lectura de `combat/show` (Firebase → Firestore Database → Reglas): sin ella, los jugadores no ven las imágenes que muestra el DM; todo lo demás sigue igual.

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function signedIn() { return request.auth != null; }
    function isDM() { return signedIn() && exists(/databases/$(database)/documents/admins/$(request.auth.uid)); }
    function myChar() { return get(/databases/$(database)/documents/players/$(request.auth.uid)).data.char; }
    function isPlayer() { return signedIn() && exists(/databases/$(database)/documents/players/$(request.auth.uid)); }

    // El DM crea su documento a mano en la consola. Nadie puede escribirlo desde la app.
    match /admins/{uid} {
      allow get: if signedIn() && request.auth.uid == uid;
    }

    // Una cuenta por jugador. El jugador la crea sin personaje; solo el DM asigna el personaje.
    // Cada uno puede cambiar su propia apariencia (campo "look": paleta y modo).
    match /players/{uid} {
      allow get: if isDM() || (signedIn() && request.auth.uid == uid);
      allow list: if isDM();
      allow update: if isDM()
        || (signedIn() && request.auth.uid == uid
            && request.resource.data.diff(resource.data).affectedKeys().hasOnly(["look"]));
      allow create: if signedIn() && request.auth.uid == uid
        && request.resource.data.keys().hasOnly(["name", "email", "char", "look"])
        && request.resource.data.get("char", null) == null;
    }

    // Nivel y prestigio de cada personaje. Solo el DM crea el documento, la subida (campo "event"), aprueba (level, hist…)
    // y cambia el prestigio (campos "prestige" y "plog").
    // El jugador de ese personaje solo puede escribir su propuesta ("pending"), y solo para la subida en curso.
    // También puede escribir "buy": su solicitud de compra de Haki (pendiente) o cancelarla. Solo el DM la aprueba, descuenta el prestigio y agrega el avance.
    match /progress/{charId} {
      function mine() { return signedIn() && exists(/databases/$(database)/documents/players/$(request.auth.uid)) && myChar() == charId; }
      allow read: if isDM() || mine();
      allow delete: if isDM();
      allow create: if isDM()
        || (mine() && request.resource.data.keys().hasOnly(["buy"]) && request.resource.data.buy.st == "pend");
      allow update: if isDM()
        || (mine()
            && request.resource.data.diff(resource.data).affectedKeys().hasOnly(["pending"])
            && resource.data.get("event", null) != null
            && request.resource.data.pending.eventId == resource.data.event.id)
        || (mine()
            && request.resource.data.diff(resource.data).affectedKeys().hasOnly(["buy"])
            && (request.resource.data.get("buy", null) == null || request.resource.data.buy.st == "pend"));
    }

    // Combate del panel del DM (dm.html). Solo el DM escribe.
    // combat/live: ronda, turno actual y siguiente, sin datos de enemigos; lo leen los jugadores con cuenta.
    // combat/dm: el combate completo (PV y CA de enemigos); solo el DM.
    // combat/chronicle: la crónica del último combate que comparte el DM; la leen los jugadores con cuenta. combat/bestiary: hojas de criaturas; solo el DM.
    // combat/show: la imagen que el DM muestra a la mesa; la leen los jugadores con cuenta.
    match /combat/{docId} {
      allow read: if isDM()
        || ((docId == "live" || docId == "chronicle" || docId == "show") && signedIn() && exists(/databases/$(database)/documents/players/$(request.auth.uid)));
      allow write: if isDM();
    }

    // Estado de cada personaje: solo lo leen y escriben su jugador y el DM.
    // Incluye el inventario y el dinero (inv, ilog): solo los cambian su jugador y el DM. Lo que da el DM llega por progress (grants).
    // El prestigio no va aquí (está en progress): el jugador no puede escribir "prestige" ni "plog".
    match /state/{charId} {
      function mine() { return signedIn() && exists(/databases/$(database)/documents/players/$(request.auth.uid)) && myChar() == charId; }
      allow read, delete: if isDM() || mine();
      allow create, update: if isDM()
        || (mine() && !request.resource.data.keys().hasAny(["prestige", "plog"]));
    }

    // Libros (búsqueda en la app): books/{libro} con su versión y books/{libro}/chunks/{n} con unas 20 páginas cada uno.
    // Solo los leen las cuentas con documento de jugador y el DM; solo el DM los sube o los borra. Nunca son públicos.
    match /books/{bookId}/{document=**} {
      allow read: if isDM() || isPlayer();
      allow write: if isDM();
    }

    // Mensajes al que recibe prestigio. cheers/{premio}: lo escribe el DM al dar prestigio (char: el que lo recibió).
    // cheers/{premio}/msgs/{uid}: un mensaje por cuenta y premio, solo con char (el personaje del que escribe), text (1 a 120 caracteres) y at (la hora del servidor).
    // Se puede corregir durante 5 minutos (at no cambia); el que recibió el premio no puede escribirse. Lo leen los jugadores y el DM; solo el DM lo borra.
    match /cheers/{awardId} {
      function okMsg() {
        let d = request.resource.data;
        return d.keys().hasOnly(["char", "text", "at"]) && d.keys().hasAll(["char", "text", "at"])
          && d.text is string && d.text.size() >= 1 && d.text.size() <= 120
          && d.char == myChar() && get(/databases/$(database)/documents/cheers/$(awardId)).data.char != myChar();
      }
      allow read: if isDM() || isPlayer();
      allow write: if isDM();
      match /msgs/{uid} {
        allow read: if isDM() || isPlayer();
        allow delete: if isDM();
        allow create: if isPlayer() && request.auth.uid == uid && okMsg() && request.resource.data.at == request.time;
        allow update: if isPlayer() && request.auth.uid == uid && okMsg()
          && request.resource.data.at == resource.data.at && request.time < resource.data.at + duration.value(5, "m");
      }
    }

    // Foto de perfil de cada personaje: data URL JPEG/WebP de 256 px. La leen jugadores y DM; la cambia o borra su jugador o el DM.
    match /avatars/{charId} {
      function mineAv() { return isPlayer() && myChar() == charId; }
      allow read: if isDM() || isPlayer();
      allow delete: if isDM() || mineAv();
      allow create, update: if (isDM() || mineAv())
        && request.resource.data.keys().hasOnly(["img", "at", "by"])
        && request.resource.data.img is string
        && request.resource.data.img.size() <= 150000
        && request.resource.data.img.matches("^data:image/(jpeg|webp);base64,.+")
        && request.resource.data.by == request.auth.uid
        && request.resource.data.at == request.time;
    }

    // Notas de los jugadores. Privadas: solo su autor y el DM. Públicas: todos los jugadores. Solo el autor edita; autor o DM borran.
    match /pnotes/{noteId} {
      function okNote(d) {
        return d.keys().hasOnly(["uid", "char", "title", "body", "tags", "pub", "pin", "sess", "at", "up"])
          && d.keys().hasAll(["uid", "char", "title", "body", "pub", "at", "up"])
          && d.uid == request.auth.uid && d.char == myChar()
          && d.title is string && d.title.size() <= 80
          && d.body is string && d.body.size() <= 4000
          && d.pub is bool
          && d.get("pin", false) is bool
          && d.get("tags", []) is list && d.get("tags", []).size() <= 6
          && d.up == request.time;
      }
      allow read: if isDM() || (isPlayer() && (resource.data.pub == true || resource.data.uid == request.auth.uid));
      allow create: if isPlayer() && okNote(request.resource.data) && request.resource.data.at == request.time;
      allow update: if isPlayer() && resource.data.uid == request.auth.uid
        && okNote(request.resource.data) && request.resource.data.at == resource.data.at;
      allow delete: if isDM() || (isPlayer() && resource.data.uid == request.auth.uid);
    }

    // Anuncios épicos: un jugador usa una habilidad de rol en área. Solo char (el suyo), ab (id de la habilidad) y at (hora del servidor).
    // Los leen jugadores y DM; nadie los edita; solo el DM los borra.
    match /shouts/{shoutId} {
      allow read: if isDM() || isPlayer();
      allow create: if isPlayer()
        && request.resource.data.keys().hasOnly(["char", "ab", "at"])
        && request.resource.data.keys().hasAll(["char", "ab", "at"])
        && request.resource.data.char == myChar()
        && request.resource.data.ab is string && request.resource.data.ab.size() <= 40
        && request.resource.data.at == request.time;
      allow delete: if isDM();
    }
  }
}
```

### Explicación, regla por regla

- **Funciones**:
  - `signedIn()`: hay sesión.
  - `isDM()`: hay sesión y existe `admins/{uid}`.
  - `myChar()`: el `char` del documento `players/{uid}` del usuario.
- **`admins/{uid}`**: cada uno puede leer **solo su propio** documento (para saber si es DM). Nadie puede listar, crear, cambiar ni borrar desde una app (no hay `allow write`): solo la consola.
- **`players/{uid}`**:
  - Leer uno: el DM o el dueño. Listar la colección: solo el DM.
  - Crear: solo el dueño, solo con los campos `name`, `email`, `char` y `look`, y con `char` vacío. Así un jugador no puede asignarse un personaje.
  - Actualizar: el DM cualquier campo; el dueño **solo `look`**.
  - Borrar: nadie desde la app.
- **`progress/{charId}`**:
  - `mine()`: el usuario tiene documento en `players` y su `char` es este personaje.
  - Leer: el DM o el jugador de ese personaje.
  - Borrar: solo el DM.
  - Crear: el DM; o el jugador, solo si el documento lleva únicamente `buy` en estado `"pend"` (primera solicitud de compra cuando todavía no hay progreso).
  - Actualizar: el DM cualquier campo; o el jugador, **solo `pending`** cuando hay un `event` y el `eventId` coincide con su id; o **solo `buy`**, para pedir (`"pend"`) o cancelar (`null`). El jugador no puede tocar `prestige`, `plog`, `level`, `haki`, `grants`, etc.
- **`combat/{docId}`**:
  - Leer `combat/live` y `combat/chronicle`: cualquier usuario con sesión que tenga documento en `players`. Leer cualquier otro documento de `combat` (incluidos `combat/dm` y `combat/bestiary`): solo el DM.
  - Escribir: solo el DM.
- **`state/{charId}`**:
  - Leer y borrar: el DM o el jugador de ese personaje. Un jugador **no puede leer el estado de otro**.
  - Crear y actualizar: el DM; o el jugador de ese personaje, siempre que el documento no tenga los campos `prestige` ni `plog`.
- **`avatars/{charId}`**: leen los jugadores y el DM; escribe o borra el jugador de ese personaje o el DM, solo con `img` (JPEG o WebP, hasta 150 000 caracteres), `at` (hora del servidor) y `by` (su `uid`).
- **`pnotes/{noteId}`**: el DM lee todas; un jugador, las públicas y las suyas. Crea y edita solo el autor (`uid` y `char` propios, `at` fijo, `up` hora del servidor); borran el autor o el DM.
- **`shouts/{shoutId}`**: leen los jugadores y el DM; crea solo un jugador, con su propio `char`, `ab` (hasta 40 caracteres) y `at` hora del servidor; nadie edita; borra el DM.
- **Todo lo demás está prohibido**: cualquier colección o documento sin `match` no se puede leer ni escribir.

### Lo que una app nueva NO debe hacer

- **No exponer `combat/dm` a los jugadores**, ni copiar nombres, PV o CA de enemigos a `combat/live` o a otro documento que lean los jugadores. Los enemigos van en `combat/live` como `{kind: "foe", char: null, name: ""}`.
- **No mostrar ni copiar el `state` de un personaje a otro jugador** (ni en `combat/live`, ni en avisos). Solo nombre, tipo y estado de caído.
- **No aflojar las reglas** para que los jugadores escriban `prestige`, `plog`, `level`, `haki`, `grants`, `char` o `admins`, ni para que lean `players` de otros (tiene correos).
- **No crear `admins/{uid}` desde código** ni basar el permiso de DM en otra cosa que ese documento.
- **No escribir campos propios** en `state` ni en `progress`: el teléfono del jugador reescribe `state` completo y la aprobación de nivel reescribe `progress` completo, así que se perderían. Si hace falta guardar algo nuevo, usar otra colección y **agregarle su regla** en la consola (y en `firestore.rules`).
- **No escribir tipos distintos** a los de esta guía: al leer, la app reemplaza por el valor predeterminado cualquier campo con tipo incorrecto (por ejemplo, `hp: "40"` como texto haría que el jugador vuelva a tener los PV llenos).
- **No reiniciar `turnId`** ni bajar `S.v` en `combat/dm`.
- **No meter HTML** en textos que lean los jugadores (`name`, `note`): la app escapa la mayoría, pero `state.log` admite `<b>`.
- **No publicar** `libros/`, `personajes/` ni datos personales en el repositorio público.

---

## 7. Compatibilidad

### Nombres y formatos que no deben cambiar

- Colecciones y documentos: `admins`, `players`, `state`, `progress`, `combat/live`, `combat/dm`, `combat/bestiary`, `combat/chronicle` (ninguno nuevo en 2.0: las reglas no cambian).
- `progress.hit.kind`: sin campo = golpe con o sin salvación; `"attack"` = ataque contra la CA. `hitAck.res`: `hit`, `miss`, `deflected`, `halved`, `void`. `order.band`: `ok`, `hurt`, `bad`, `near`, `ko`.
- Mejoras de la mesa (30-11-2026): ninguna colección nueva y **sin cambios en las reglas**. Valores fijos: `rest.kind` `short` | `long`; `journal.missions[].status` `activa` | `completada` | `fallida`; `journal.npcs[].attitude` `aliado` | `neutral` | `enemigo` | `desconocido`; `journal.npcs[].status` `vivo` | `muerto` | `presuntamente muerto` | `preso` | `derrotado` | `desconocido`; `reports[].status` y `rstat` `nuevo` | `visto` | `resuelto`; `awards.list[].id` `dmg`, `epic`, `wall`, `floor`, `crit`, `heal`, `rx`, `dog`; `combat/live.ini.who` usa `"<personaje>"` y `"pet:<personaje>"`. Límites: `reports` 20 (textos 1000), Bitácora 80 por lista (nombres y nombre completo 80, grupo 40, notas 1000), `recap.text` 3000, `sess` 30.
- Ids de personaje: `udon`, `codel`, `kalgo`, `sungsopp`, `ryuga` (en minúsculas).
- Estados en español (`Agarrado`, `Derribado`…), no en inglés.
- Fechas en milisegundos (`Date.now()`), salvo `state.at` (`serverTimestamp`).
- `kind` de `combat/live`: `pc`, `pet`, `ally`, `foe`. Estados de caído: `down`, `stable`, `up` (solo en avisos), `dead`.
- `buy.st`: `pend`, `ok`, `no`. `pending.mode`: `roll`, `avg`. Códigos de rareza en `plog.r`: 1 Poco común, 2 Raro, 3 Muy raro, 4 Legendario, 5 Común.
- Listas con orden "el más nuevo primero" y su límite: `plog` 60, `dlog` 60, `grants` 30, `alerts` 5, `ilog` 60, `hist` (el más viejo primero) 20.
- Validaciones de la app al leer (si se excede, se descarta o se recorta): `progress.level` 7–20, `prestige` 0–9999, textos de notas hasta 80 caracteres (`buy.note` hasta 120), nombres hasta 40–60, `adv.min` 1–1440, avisos con `at` de menos de 3 minutos.

### Claves de `localStorage`

`localStorage` es **por origen**. Todas las páginas de `https://strangeninja.github.io` (incluidas las de **otros repositorios** de la misma cuenta) comparten el mismo almacenamiento. Si la app nueva se publica ahí, **debe usar un prefijo propio** y no tocar estas claves:

| Clave | Página | Contenido |
|---|---|---|
| `mc:look` | `index.html`, `dm.html` y `mesa.html` (compartida) | Apariencia `{pal, mode, dice, lang, quick}`. |
| `dm:combat2` | `dm.html` | Combate completo (igual que `combat/dm.S`). |
| `mc:ct` | `index.html` | Última pestaña de Combate (`accion`, `adicional`, `reaccion`, `gratis`, `apt`). |
| `mc:aptuse` | `index.html` | Cuántas veces se tiró cada aptitud (las 4 más usadas van arriba). |
| `mc:bmk` | `index.html` | Marcadores de los libros (`"<libro>:<n>"`). |
| `mc:bklast` | `index.html` | Última página leída: `{last: "<libro>:<n>", <libro>: n}`. |
| `dm:shown` | `dm.html` | Las últimas 12 imágenes mostradas (de las fotos subidas, solo la miniatura). |
| `dm:backupAt` | `dm.html` | Cuándo se descargó el último respaldo. |
| `mc:showseen` | `index.html` | Última imagen del DM que se cerró en este teléfono. |
| `mc:restored` | `index.html` | Última restauración aplicada, por personaje. |
| `dm:sess` | `dm.html` | Copia de la sesión actual, para verla sin conexión. |
| `dm:inbox-read` | `dm.html` | Ids ya leídos de la Bandeja (los últimos 500). |
| `dm:dice` | `dm.html` | Dados secretos del DM (solo en este dispositivo). |
| `mc:stseen` | `index.html` | Historias de la sesión ya vistas. |
| `mc:prseen` | `index.html`, `dm.html`, `mesa.html` | Anuncios de prestigio ya celebrados. |
| `mc:chseen`, `mc:chread` | `index.html` | Mensajes de prestigio avisados y leídos. |
| `mc:rkseen` | `index.html`, `mesa.html` | Último combate cuyos resultados ya se abrieron. |
| IndexedDB `mc-books` | `index.html` | Páginas de los libros (`pages`), el índice (`idx`) y su versión (`ver`). |
| `mc2:<personaje>` | `index.html` | Estado del personaje en este teléfono (igual que `state/<personaje>`). |
| `mc:cur` | `index.html` | Último personaje abierto. |
| `mc:acct` | `index.html` | Personaje del último jugador que entró (para abrir sin conexión). Se borra al cerrar sesión. |
| `mc:dirty` | `index.html` | Personaje con cambios que el servidor todavía no confirmó. |
| `mc:vib` | `index.html` | Vibración en este teléfono: `0` = desactivada. |
| `mc:sumdone`, `mc:sumlater`, `mc:sumdraft` | `index.html` | Resumen pedido: ya publicado, dejado para después y borrador. |
| `mc:prog` | `index.html` | Copia local de `progress` de cada personaje. |
| `mc:lvseen` | `index.html` | Ids de subidas ya celebradas. |
| `mc:turnseen` | `index.html` | Último `turnId` avisado. |
| `mc:alertseen` | `index.html` | `id` del último aviso de caídos visto. |
| `mc:advseen` | `index.html` | `id` del último Avanzar tiempo aplicado. |
| `mc:buyseen` | `index.html` | Última respuesta de compra avisada. |
| `mc:hitseen`, `mc:seaseen` | `index.html` | Ids de golpes y kairoseki del DM ya aplicados (los últimos 20). |
| `mc:cronseen` | `index.html` | Fecha de la última crónica avisada. |
| `dm:best` | `dm.html` | Bestiario (igual que `combat/bestiary.B`). |
| `mc:rx` | `index.html` | Avisos de reacciones en este teléfono: `"all"`, `"hit"` (solo cuando me atacan) u `"off"`. |
| `mc:introseen` | `index.html` | Último aviso de apertura de encuentro mostrado. |
| `mc:srch` | `index.html` | Búsquedas recientes (pestaña Buscar, las 6 últimas). |
| `mc:tour` | `index.html` | `1` = el recorrido de la primera vez ya se vio. |
| `mc:iniseen` | `index.html` | Último pedido de iniciativa avisado. |
| `mc:pnseen` | `index.html` | Hora de la última nota pública vista (punto en Bitácora). |
| `mc:pnfail` | `index.html` | Notas que la nube rechazó, por id; se vuelven a enviar al abrirlas y cerrarlas. |
| `mc:jourseen` | `index.html` | Ids de los personajes de la Bitácora ya vistos (punto rojo en Buscar). |
| `mc:fs` | `index.html`, `dm.html` y `mesa.html` (compartida) | Tamaño de letra de este dispositivo: `1` Normal, `2` Grande, `3` Muy grande (`mesa.html` llega hasta Grande). No viaja a la nube. |
| `mc:awseen` | `index.html` | Último `awards.id` celebrado. |
| `mc:recapseen` | `index.html` | `at` de La sesión pasada ya mostrada. |
| `mc:restseen` | `index.html` | Ids de descansos del DM ya aplicados (los últimos 20). |

Además, IndexedDB guarda la caché de Firestore (la crea el SDK, `persistentLocalCache` con varias pestañas) y Cache Storage guarda las páginas (`mesa-<versión>`, la crea `sw.js`).

### Despliegue

- GitHub Pages publica la rama `main`, carpeta raíz, en https://strangeninja.github.io/one-piece-dnd/. Se actualiza sola uno o dos minutos después de cada `git push`.
- Para publicar: `git add -A`, `git commit` y `git push`. Solo se suben los archivos permitidos en `.gitignore`.
- Versión visible: al final de Ajustes aparece "Versión AAAA-MM-DD HH:MM" (`APP_VERSION` en las tres páginas y en `sw.js`). La escribe el hook local `.git/hooks/pre-commit` con la fecha y hora del commit. El hook no viaja con el repositorio: si se publica desde otra PC sin copiarlo, la versión no cambia.
- **Sin conexión** (`sw.js`, registrado por las tres páginas solo con http o https): HTML y JS primero de la red y, sin conexión, de la caché; imágenes, íconos y la librería de Firebase (versión en la URL) primero de la caché. La caché se llama `mesa-<APP_VERSION>` (el hook también sella `sw.js`) y al activarse una versión nueva se borran las viejas. Con una versión nueva, las páginas muestran "Hay una versión nueva · Actualizar" y solo recargan al tocarlo. No intercepta Firestore ni el inicio de sesión.
- Los commits usan el correo `StrangeNinja@users.noreply.github.com` para no mostrar el correo personal.
- Las reglas de Firestore **no se despliegan con git**: se pegan a mano en la consola de Firebase. Mantener `firestore.rules` (en la PC del DM) igual a lo publicado.
- Si la app nueva vive en otro repositorio o dominio: agregar el dominio a los autorizados de Authentication, usar la misma `firebaseConfig` y, si hace falta, las mismas versiones del SDK (10.12.2) para no mezclar formatos de caché en el mismo origen.
