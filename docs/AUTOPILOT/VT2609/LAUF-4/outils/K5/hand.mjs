// K5 · assemble un jour : gestes de la Vorlage + gestes écrits à la main (hand/<tag>.mjs).
// Usage : node hand.mjs <repo> <tag>
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
const [REPO, TAG] = process.argv.slice(2);
const K5 = new URL(".", import.meta.url).pathname;
const V = JSON.parse(readFileSync(join(K5, "vorlage", `${TAG}.vorlage.json`), "utf8"));
const GS = JSON.parse(readFileSync(join(REPO, "src/diagnose/gate-sweep.json"), "utf8"));
const TORE = new Map(GS.tore.map((t) => [t.porte, t]));
const ANKER = new Set(readFileSync(join(K5, "anker-welt.txt"), "utf8").split("\n"));
const PASSAGE = ["GOOD ACTOR", "DOUBLE CLICK", "IDEMPOTENCE", "AUDIT", "NOTIFICATION"];
const Q = JSON.parse(readFileSync(join(REPO, "docs/AUTOPILOT/VT2609/DREHBUCH-14-TAGE.json"), "utf8")).tage.find((t) => t.datum === TAG);
const OFFEN = new Map(V.offen.map((o) => [`${o.profil}/${o.index}`, o]));
const warn = [];
const out = [];
const PATCH = new Map();
const P = (id, f) => PATCH.set(id, { ...(PATCH.get(id) || {}), ...f });
const erste = new Set();
const prosa = (ref) => { const [p, i] = ref.split("/"); return Q.profile[p][+i]; };

function G(ref, o) {
  const [pp] = ref.split("/");
  const p = prosa(ref);
  const profil = o.profil || pp;
  const tag = o.tag || TAG;
  const M = o.M || null;
  const tor = o.tor === undefined ? null : o.tor;
  const t = tor ? TORE.get(tor) : null;
  const g = {
    id: `${tag}|${profil}|${o.fam}|${o.obj || (M || "x")}#v3`,
    tag, uhr: `${tag}T${o.uhr}`,
    akteur: { profil, konto: profil === "mitarbeiter" ? `p-vt2609-${String(M).toLowerCase()}` : `p-rolle-${profil}` },
    quelle: "v3", herkunft: `DREHBUCH-14-TAGE.json#${TAG}/${ref}`,
    tor,
  };
  if (tor && !t) { g.torImSweep = false; g.torOrt = o.torOrt; }
  else if (t) g.torOrt = `${t.datei}:${t.zeile}`;
  if (o.aufruf) g.aufruf = o.aufruf;
  g.eingabe = o.eingabe || {};
  g.erwartet = o.refus ? { ergebnis: "refus", motif: o.refus } : { ergebnis: "ok" };
  if (o.werte) g.erwartet.werte = o.werte.map(([was, wert]) => ({ was, wert }));
  g.lesen = (o.lesen || []).map(([profil, schirm, anker, x]) => ({ profil, schirm, anker, ...(x ? (/\d/.test(x) ? { wert: x } : { zustand: x }) : {}) }));
  for (const l of g.lesen) if (!ANKER.has(l.anker)) warn.push(`${g.id} : ancre inconnue ${l.anker}`);
  const k = t && t.schreibend ? PASSAGE.filter((c) => t.kontrollen[c] && t.kontrollen[c].stand === "gruen") : [];
  for (const c of o.kontrollen || []) if (t && t.kontrollen[c] && t.kontrollen[c].stand === "gruen" && !k.includes(c)) k.push(c);
  g.kontrollen = o.refus && !o.kontrollen ? [] : k;
  const deckt = new Set([...(t ? [`tor:${tor}`] : []), ...(o.deckt || [])]);
  const rezept = {};
  if (!erste.has(ref)) {
    erste.add(ref);
    for (const d of p.deckt || []) deckt.add(d);
    if (p.anker) rezept.anker = [...p.anker];
    if (p.ankerVorschlag) rezept.ankerVorschlag = [...p.ankerVorschlag];
    if (p.kette && !o.kette) { g.kette = p.kette; g.glied = p.maillon; }
  }
  if (o.anker) rezept.anker = [...(rezept.anker || []), ...o.anker];
  if (!deckt.size) deckt.add(o.lesen && o.lesen[0] ? `ansicht:${o.lesen[0][1]}` : "ansicht:lage");
  g.deckt = [...deckt];
  if (Object.keys(rezept).length) g.rezept = rezept;
  if (o.nach) g.nach = o.nach;
  if (o.kette) { g.kette = o.kette; g.glied = o.glied; }
  g.banc = o.banc ? { spielbar: false, motif: o.banc } : { spielbar: true };
  g.ecran = o.ecran ? { spielbar: false, motif: o.ecran } : { spielbar: true };
  if (o.notiz) g.notiz = o.notiz;
  g.text = o.text || p.text;
  out.push(g);
  return g.id;
}

const spec = await import(join(K5, "hand", `${TAG}.mjs`));
const R = (g) => { out.push(g); erste.add(g.herkunft.split("#")[1].split("/").slice(1).join("/")); for (const l of g.lesen || []) if (!ANKER.has(l.anker)) warn.push(`${g.id} : ancre inconnue ${l.anker}`); };
await spec.default({ G, P, R, TAG, OFFEN, prosa, hat: (a) => ANKER.has(a) });
for (const g of V.gesten) if (PATCH.has(g.id)) { for (const [k, v] of Object.entries(PATCH.get(g.id))) { if (v === null && k !== "tor") delete g[k]; else g[k] = v; } PATCH.delete(g.id); }
for (const k of PATCH.keys()) warn.push(`patch sans geste : ${k}`);
const ohne = [...OFFEN.keys()].filter((r) => !erste.has(r));
const alle = [...V.gesten, ...out];
const ids = new Set();
for (const g of alle) { if (ids.has(g.id)) warn.push(`id en double ${g.id}`); ids.add(g.id); }
alle.sort((a, b) => (a.uhr < b.uhr ? -1 : a.uhr > b.uhr ? 1 : 0));
const DIR = join(REPO, "docs/AUTOPILOT/VT2609/LAUF-4/drehbuch");
// les gestes de la Vorlage datés d'un autre jour (nuit) vont dans le fichier de leur jour
const meine = alle.filter((g) => g.tag === TAG);
writeFileSync(join(DIR, `${TAG}.v3.json`), JSON.stringify({ tag: TAG, quelle: "v3", gesten: meine }, null, 1) + "\n");
for (const w of warn) console.log("ATTENTION", w);
console.log(`${TAG} : ${meine.length} gestes (${out.length} à la main) ; phrases offen sans geste : ${ohne.length}`, ohne.join(" "));
