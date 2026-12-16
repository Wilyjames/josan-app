// B2 (17.12) · contrôle « ligne contre contenu » des Befunde D-LOHN : pour chaque preuve `fichier:ligne` d'un lot, la fenêtre
// [ligne-3, ligne+3] du fichier doit contenir au moins un identifiant de ce que la preuve prétend (geste, table/RPC écrite,
// nom de signal, identifiants du texte). Les preuves sans identifiant vérifiable sont comptées à part (« ohne_kennung »).
// Les corrections relues à la main sont dans korrekturen.json (« belege » : ancienne preuve → nouvelle ; « inhalt_geprueft » : preuve
// relue et juste malgré l'absence d'identifiant commun, avec la raison).
//   node docs/ablaeufe-1216/dissection/lohn/belege-inhalt.mjs 01 03 05 06   → rapport JSON sur stdout, code 1 s'il reste un écart
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const WURZEL = path.resolve(HIER, "../../../..");
const KORR = fs.existsSync(path.join(HIER, "korrekturen.json")) ? JSON.parse(fs.readFileSync(path.join(HIER, "korrekturen.json"), "utf8")) : {};
const ersetzt = KORR.belege || {};
const geprueft = KORR.inhalt_geprueft || {};
const cache = new Map();
const zeilen = (f) => { if (!cache.has(f)) { const p = path.join(WURZEL, f); cache.set(f, fs.existsSync(p) ? fs.readFileSync(p, "utf8").split("\n") : null); } return cache.get(f); };
const STOP = new Set(["null", "true", "false", "lohn", "keins", "keines", "glocke", "toast", "verlauf", "signal", "monat", "schritt", "ablauf"]);
export function kennungen(...texte) {
  const k = new Set();
  for (const t of texte.filter(Boolean).map(String)) {
    for (const m of t.matchAll(/[A-Za-z][A-Za-z0-9]*(?:_[A-Za-z0-9]+)+|[a-z]+[A-Z][A-Za-z0-9]+|[a-z]{6,}/g)) { const w = m[0]; if (!STOP.has(w.toLowerCase()) && !/\.(jsx?|sql|mjs)$/.test(w)) k.add(w); }
  }
  return [...k];
}
export function belegPruefen(beleg, kenn) {
  const b0 = ersetzt[beleg] || beleg;
  const m = String(b0).match(/^([^\s:()]+\.(?:jsx?|mjs|cjs|ts|tsx|sql|json)):(\d+)/);
  if (!m) return { status: "kein_beleg" };
  if (geprueft[beleg]) return { status: "geprueft", grund: geprueft[beleg] };
  const z = zeilen(m[1]); if (!z) return { status: "datei_fehlt", beleg: b0 };
  const l = Number(m[2]); if (l < 1 || l > z.length) return { status: "zeile_fehlt", beleg: b0 };
  if (!kenn.length) return { status: "ohne_kennung", beleg: b0 };
  const fenster = z.slice(Math.max(0, l - 4), l + 3).join("\n").toLowerCase();
  const treffer = kenn.filter((k) => fenster.includes(k.toLowerCase()) || fenster.includes(k.replace(/_/g, "").toLowerCase()));
  return treffer.length ? { status: "ok", beleg: b0 } : { status: "abweichung", beleg: b0, kenn };
}
function pruefeLot(n) {
  const b = JSON.parse(fs.readFileSync(path.join(HIER, `lot-${n}.befunde.json`), "utf8"));
  const out = [];
  const add = (wo, beleg, kenn) => { if (beleg && /:\d+/.test(String(beleg))) out.push({ lot: n, wo, beleg: String(beleg).split(/\s/)[0], ...belegPruefen(String(beleg).split(/\s/)[0], kenn) }); };
  for (const a of b.ablaeufe || []) {
    add(`${a.id}.ereignis`, a.ereignis?.beleg, kennungen(a.ereignis?.text_de, a.signal?.name));
    add(`${a.id}.signal`, a.signal?.beleg, kennungen(a.signal?.name));
    add(`${a.id}.endSignal`, a.endSignal?.beleg, kennungen(a.endSignal?.name));
    add(`${a.id}.erkennung`, a.erkennung?.heute, kennungen(a.erkennung?.heute));
    for (const s of a.schritte || []) {
      const tail = String(s.geste || "").split(".").pop();
      add(`${a.id}#${s.nr}`, s.beleg, kennungen(tail, s.schreibt));
      add(`${a.id}#${s.nr}.recht`, s.rechtZeile, kennungen(s.rechtZeile, s.schreibt, tail));
    }
  }
  for (const x of b.schutz || []) add(`schutz ${x.id}`, (KORR.schutz_beleg || {})[x.id] || x.beleg, kennungen(x.text_de, x.id, (KORR.schutz_beleg || {})[x.id] ? "urlaub_kuerzung" : null));
  for (const x of b.regler_ohne_wirkung || []) add(`row ${x.id}`, x.beleg, kennungen(x.regler, x.id));
  for (const x of b.schreibgesten || []) add(`schreib ${x.id}`, x.beleg, kennungen(String(x.id).split(".").pop(), x.schreibt));
  return out;
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const lots = process.argv.slice(2).length ? process.argv.slice(2) : ["01", "03", "05", "06"];
  const alle = lots.flatMap(pruefeLot);
  const zahl = alle.reduce((m, x) => ((m[`${x.lot}:${x.status}`] = (m[`${x.lot}:${x.status}`] || 0) + 1), m), {});
  const offen = alle.filter((x) => ["abweichung", "datei_fehlt", "zeile_fehlt"].includes(x.status));
  console.log(JSON.stringify({ zahl, offen }, null, 1));
  process.exit(offen.length ? 1 : 0);
}
