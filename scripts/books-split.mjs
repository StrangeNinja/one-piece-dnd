// Divide los libros (texto extraído de los PDF, en libros/) en páginas para la búsqueda de la app.
// Se corre a mano en esta PC: node scripts/books-split.mjs. Nunca corre en el sitio.
// Lee libros/*.txt y escribe libros/paginas/<id>.json ({book, title, version, pages: [{n, book, page, chapter, text}]}).
// libros/ está fuera del repositorio (.gitignore): el texto de los libros nunca se publica. El DM sube los JSON a Firestore desde dm.html.
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "..");
const BOOKS = [
  { id: "eh", file: "expanded-handbook.txt", title: "Expanded Handbook" },
  { id: "old", file: "players-handbook-antiguo.txt", title: "Player's Handbook (antiguo)" },
  { id: "dmg", file: "dungeon-masters-guide.txt", title: "Dungeon Master's Guide" },
];

// Encabezado o pie de página: "84    CHAPTER 3 | CHARACTER CLASSES", "CHAPTER 3 | CLASSES     41" o solo el número
const NUM = /^\s*(\d{1,3})\s*$/, HEAD_L = /^\s*(\d{1,3})\s{2,}(CHAPTER\s+\d+\s*\|.*)$/i, HEAD_R = /^\s*(CHAPTER\s+\d+\s*\|.*?)\s{2,}(\d{1,3})\s*$/i, CHAP = /^\s*(CHAPTER\s+\d+\s*\|.*?)\s*$/i;

/* Dos columnas lado a lado: busca la columna donde empieza el texto de la derecha (la más común tras un hueco de 3+ espacios) y lee primero la izquierda */
function columns(lines) {
  const cnt = {};
  for (const l of lines) { const m = /\S\s{3,}(?=\S)/g; let x; while ((x = m.exec(l))) { const p = x.index + x[0].length; if (p > 25) cnt[p] = (cnt[p] || 0) + 1; } }
  let best = 0, bn = 0;
  for (const [p, n] of Object.entries(cnt)) { let s = 0; for (let d = -2; d <= 2; d++) s += cnt[+p + d] || 0; if (s > bn) { bn = s; best = +p; } }
  if (bn < Math.max(4, lines.length * 0.25)) return lines.map(l => l.trim());
  const L = [], R = [];
  for (const l of lines) {
    let cut = -1;
    for (let p = best - 3; p <= best + 3; p++) if (p > 0 && p < l.length && /\s{2}/.test(l.slice(p - 2, p)) && /\S/.test(l[p])) { cut = p; break; }
    if (cut < 0) { if (l.trimStart().length && l.length - l.trimStart().length >= best - 4) R.push(l.trim()); else L.push(l.trim()); }
    else { L.push(l.slice(0, cut).trim()); R.push(l.slice(cut).trim()); }
  }
  return [...L, "", ...R];
}

/* Une las líneas en párrafos: guiones de corte de palabra, saltos dentro de una oración y espacios repetidos */
function clean(lines) {
  let t = lines.join("\n").replace(/(\w)-\n\s*(\w)/g, "$1$2").replace(/[ \t]+/g, " ");
  t = t.replace(/([^\n.:;!?])\n(?=[a-z(])/g, "$1 ");
  return t.replace(/\n{3,}/g, "\n\n").replace(/ *\n */g, "\n").trim();
}

export function split(raw, book) {
  const pages = [];
  let chapter = "";
  raw.split("\f").forEach((p, i) => {
    let lines = p.replace(/\r/g, "").split("\n").map(l => l.replace(/\s+$/, ""));
    let page = 0;
    // el número y el capítulo van en las primeras o últimas líneas con texto
    const idx = lines.map((l, j) => (l.trim() ? j : -1)).filter(j => j >= 0), edge = [...idx.slice(0, 2), ...idx.slice(-3)];
    for (const j of edge) {
      const l = lines[j]; let m;
      if ((m = HEAD_L.exec(l))) { page = +m[1]; chapter = m[2].replace(/\s+/g, " ").trim(); lines[j] = ""; }
      else if ((m = HEAD_R.exec(l))) { page = +m[2]; chapter = m[1].replace(/\s+/g, " ").trim(); lines[j] = ""; }
      else if ((m = CHAP.exec(l))) { chapter = m[1].replace(/\s+/g, " ").trim(); lines[j] = ""; }
      else if ((m = NUM.exec(l)) && idx.slice(-3).includes(j)) { page = page || +m[1]; lines[j] = ""; }
    }
    const text = clean(columns(lines));
    if (!text) return;
    pages.push({ n: pages.length + 1, book, page: page || i + 1, chapter: chapter.replace(/^CHAPTER\s+(\d+)\s*\|\s*/i, (_, d) => `Chapter ${d} · `), text });
  });
  return pages;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"))) {
  const out = path.join(ROOT, "libros", "paginas");
  fs.mkdirSync(out, { recursive: true });
  const version = Date.now();
  for (const b of BOOKS) {
    const src = path.join(ROOT, "libros", b.file);
    if (!fs.existsSync(src)) { console.log(`Falta ${src}`); continue; }
    const pages = split(fs.readFileSync(src, "utf8"), b.id);
    console.assert(pages.length > 50 && pages.every((p, i) => p.n === i + 1 && p.page > 0 && p.text), `páginas de ${b.id}`);
    fs.writeFileSync(path.join(out, b.id + ".json"), JSON.stringify({ book: b.id, title: b.title, version, pages }));
    console.log(`${b.id}: ${pages.length} páginas → ${path.join(out, b.id + ".json")} (${Math.round(fs.statSync(path.join(out, b.id + ".json")).size / 1024)} KB)`);
  }
}
