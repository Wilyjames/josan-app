// DISSECTION-4 · contrôle d'un lot (outil de travail des lecteurs, docs-only).
// Usage : node docs/ablaeufe-1216/dissection/d4-teil-pruefen.mjs <lot>
// Un lot = un fichier d4-teile/<lot>.json qui porte À LA FOIS la lecture intégrale
// (« fichiers » : tranches avec constat) et la dissection (gestes, ablaeufe,
// techniques, nonEcritures, doutes, bugs). Le contrôle liste :
//   - les fichiers du lot absents du registre, les lignes sautées, les constats vides ;
//   - les lignes de l'inventaire grep du lot qui ne sont citées nulle part ;
//   - les erreurs de forme des gestes.
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { inventar, dateien } from "./d4-inventar.mjs";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const RACINE = path.resolve(HIER, "../../..");
const M = (...m) => (f) => m.some((x) => f.startsWith(`src/modules/${x}/`));
const VW_A = (f) => f.startsWith("src/modules/verwaltung/") && f < "src/modules/verwaltung/m";
const ST_A = (f) => f.startsWith("src/modules/statistik/") && f < "src/modules/statistik/g";
export const LOSE = {
  verwaltungA: VW_A,
  verwaltungB: (f) => f.startsWith("src/modules/verwaltung/") && !VW_A(f),
  statistikA: ST_A,
  statistikB: (f) => f.startsWith("src/modules/statistik/") && !ST_A(f),
  notifications: M("notifications"),
  chat: M("chat"),
  zeitbefund: M("zeitbefund"),
  datencenter: M("datencenter", "kennzahlenSchirm", "cockpitMetier"),
  dateien: M("dateien", "papierkorb", "postfachDomaenen", "rueckgaengig", "suche", "navigation"),
  antraege: M("antraege", "arbeitsunfall", "anforderungen", "pflichten", "zeitMeldung"),
  smartAudit: M("smart", "audit"),
  assistent: M("assistent", "konto", "rechte", "mitteilungen"),
  todoVerlauf: M("todo", "verlauf"),
  stammGemeinsam: M("stammdaten", "gemeinsam"),
  schale: M("tutorial", "tutorial-integriert", "demo", "schale", "phasec", "abschluss", "pwa"),
};
export const PROFILE = ["master", "chefin", "teamleiter", "einsatzleiter", "statistiker", "kraftstoff",
  "fuhrpark", "verwaltung", "lohn", "material", "lnb", "projektmanager", "unterkunft", "fahrgemeinschaft",
  "qm", "mitarbeiter"];
export const loteVon = (f) => Object.keys(LOSE).find((k) => LOSE[k](f)) || null;
export const dateienDes = (lot) => dateien().filter(LOSE[lot]);

export function orteIn(j) {
  const s = new Set();
  for (const g of j.gestes || []) {
    for (const a of g.appels || []) s.add(a);
    for (const x of g.signaux || []) if (x && x.ou) s.add(x.ou);
  }
  for (const t of j.techniques || []) for (const a of t.appels || []) s.add(a);
  for (const t of j.nonEcritures || []) for (const a of t.appels || []) s.add(a);
  return s;
}
const nZeilen = (f) => { const s = readFileSync(path.join(RACINE, f), "utf8"); return s.split("\n").length - (s.endsWith("\n") ? 1 : 0); };
const leer = (c) => !c || String(c).trim().length < 12 || /^(ok|rien|idem|r\.a\.s\.?|-)$/i.test(String(c).trim());

export function pruefen(lot) {
  const p = path.join(HIER, "d4-teile", `${lot}.json`);
  const j = existsSync(p) ? JSON.parse(readFileSync(p, "utf8")) : {};
  const fautes = [];
  for (const f of dateienDes(lot)) {
    const n = nZeilen(f); const e = (j.fichiers || {})[f];
    if (!e) { fautes.push(`LECTURE ${f} absent (${n} lignes)`); continue; }
    if (e.lignes !== n) fautes.push(`LECTURE ${f} lignes ${e.lignes} ≠ ${n}`);
    let att = 1;
    for (const [d, fin, c] of [...(e.tranches || [])].sort((a, b) => a[0] - b[0])) {
      if (d > att) fautes.push(`LECTURE ${f} ${att}-${d - 1} sautées`);
      if (leer(c)) fautes.push(`LECTURE ${f} ${d}-${fin} sans constat réel`);
      att = Math.max(att, fin + 1);
    }
    if (att <= n) fautes.push(`LECTURE ${f} ${att}-${n} sautées`);
  }
  const da = orteIn(j);
  for (const x of inventar().filter((x) => LOSE[lot](x.ort.replace(/:\d+$/, "")) && !da.has(x.ort))) fautes.push(`FEHLT ${x.ort} [${x.familien}] ${x.code}`);
  const ids = new Set(); const P = new Set(PROFILE);
  for (const g of j.gestes || []) {
    if (!g.id || ids.has(g.id) || !/^[a-zA-Z0-9-]+\.[a-zA-Z0-9_]+$/.test(g.id)) fautes.push(`FORME id ${g.id}`); ids.add(g.id);
    for (const k of ["titre_de", "appels", "ecrit", "ecran", "declencheur", "profil", "droit"]) if (g[k] == null || g[k] === "" || (Array.isArray(g[k]) && !g[k].length)) fautes.push(`FORME ${g.id} : ${k} manquant`);
    if (!P.has(g.profil)) fautes.push(`FORME ${g.id} : profil ${g.profil}`);
    for (const x of g.peutAussi || []) if (!P.has(x)) fautes.push(`FORME ${g.id} : peutAussi ${x}`);
    const d = /([\w./-]+\.(?:js|jsx|mjs|sql)):(\d+)/.exec(String(g.droit || ""));
    if (!d || !existsSync(path.join(RACINE, d[1]))) fautes.push(`FORME ${g.id} : droit sans fichier:ligne réel (${g.droit})`);
  }
  for (const o of da) { const m = /^(.+):(\d+)$/.exec(o); if (!m || !existsSync(path.join(RACINE, m[1])) || +m[2] < 1 || +m[2] > nZeilen(m[1])) fautes.push(`FORME lieu invalide ${o}`); }
  for (const a of j.ablaeufe || []) {
    const pr = new Set((a.schritte || []).map((s) => s.profil));
    if (pr.size !== 1) fautes.push(`FORME Ablauf ${a.id} : profils ${[...pr]}`);
    for (const s of a.schritte || []) for (const id of [s.geste, ...((s.teile || []).flat())]) if (!ids.has(id)) fautes.push(`FORME Ablauf ${a.id} : geste inconnu ${id}`);
  }
  // DISSECTION-4bis (ordres Chefin 2–5) : événement, détection, domaine, suite, et par pas auto + niveaux 1–5 + chemin.
  const AUTO = /^(automatisch|automatisierbar|Entscheidung \(Paie\)|Lohn — à disséquer après décision de la Chefin)$/;
  const LIEU = /[\w./-]+\.(?:js|jsx|mjs|sql):\d+/;
  for (const a of j.ablaeufe || []) {
    if (!a.ereignis || !a.ereignis.art || !a.ereignis.quoi) fautes.push(`AUTO Ablauf ${a.id} : ereignis manquant`);
    if (!a.erkennung || (a.erkennung.heute == null && !a.erkennung.brancher)) fautes.push(`AUTO Ablauf ${a.id} : erkennung manquante`);
    if (!a.domaene) fautes.push(`AUTO Ablauf ${a.id} : domaene manquant`);
    if (!a.regler || !a.regler.granularite) fautes.push(`AUTO Ablauf ${a.id} : regler manquant`);
    if (!a.kette) fautes.push(`AUTO Ablauf ${a.id} : kette manquante`);
    const suite = (a.weiter || []).length + (a.weiter_extern || []).length + (a.endSignal ? 1 : 0);
    if (!suite && !(a.trous || []).length) fautes.push(`AUTO Ablauf ${a.id} : ni weiter ni endSignal, et aucun trou noté`);
    (a.schritte || []).forEach((s, i) => {
      const w = `AUTO Ablauf ${a.id} pas ${i + 1}`;
      if (!AUTO.test(String(s.auto || ""))) fautes.push(`${w} : auto « ${s.auto} »`);
      if (s.auto === "automatisch" && !LIEU.test(String(s.auto_beleg || ""))) fautes.push(`${w} : automatisch sans auto_beleg fichier:ligne`);
      if (s.auto === "automatisierbar" && !(s.regel && s.regel.akteur && s.regel.daten && s.regel.schwelle && s.regel.sichtbar && s.regel.zurueck)) fautes.push(`${w} : automatisierbar sans regel complète`);
      if (/^(automatisch|automatisierbar)$/.test(s.auto || "")) for (const k of ["1", "2", "3", "4", "5"]) {
        if (!s.stufen || !String(s.stufen[k] || "").trim()) fautes.push(`${w} : stufen.${k} manquant`);
        const x = String((s.ausfuehrung || {})[k] || "");
        if (!(LIEU.test(x) || /Regler ohne Wirkung/.test(x))) fautes.push(`${w} : ausfuehrung.${k} ni fichier:ligne ni « Regler ohne Wirkung »`);
      }
    });
  }
  const imAblauf = new Set((j.ablaeufe || []).flatMap((a) => (a.schritte || []).flatMap((s) => [s.geste, ...((s.teile || []).flat())])));
  for (const id of ids) if (!imAblauf.has(id)) fautes.push(`FORME geste hors Ablauf : ${id}`);
  return { j, fautes };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const lot = process.argv[2];
  if (!LOSE[lot]) { console.error("lot inconnu :", Object.keys(LOSE).join(" ")); process.exit(2); }
  const { j, fautes } = pruefen(lot);
  console.log(`${lot} : ${dateienDes(lot).length} fichiers, ${(j.gestes || []).length} gestes, ${(j.ablaeufe || []).length} Abläufe, ${fautes.length} faute(s)`);
  for (const x of fautes.slice(0, 120)) console.log(x);
  if (fautes.length > 120) console.log(`… ${fautes.length - 120} de plus`);
  process.exit(fautes.length ? 1 : 0);
}
