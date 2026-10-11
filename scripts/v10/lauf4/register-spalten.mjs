// ============================================================
//  LAUF 4 · LES COLONNES BANC ET ÉCRAN DES DEUX REGISTRES (Wortlaut 541).
//
//  Concept : docs/KONZEPT-VOLLUNTERNEHMENSTEST-LAUF-4-2026-10-11.md, §5 (le
//  Gate Sweep joué), §6 (la Seitenabdeckung jouée dans l'histoire) et §11
//  (les critères de fin). Clause 541 : « le test doit retester le gate sweep
//  et le seitenabdeckung mm a l ecran ». Le code ne suffit plus : chaque
//  contrôle de chaque porte et chaque fonction porte deux colonnes de plus,
//  le BANC (le joueur du banc, lot K2) et l'ÉCRAN (le joueur Playwright, lot
//  K9), chacune avec la preuve qui la porte.
//
//  CE QUE CE MODULE FAIT. Il lit les preuves du LAUF 4, et SEULEMENT elles :
//    docs/AUTOPILOT/VT2609/LAUF-4/BEWEIS-BANC-<jour>.jsonl   (le banc)
//    docs/AUTOPILOT/VT2609/LAUF-4/BEWEIS-<jour>.jsonl        (l'écran)
//  au premier niveau du dossier, et pour un <jour> de la fenêtre du lauf
//  (26.11 au 16.12.2026). Un registre de septembre, du bloc BE, de H2 ou du
//  LAUF 3 (archivé sous PROBE/) ne colore jamais ces colonnes, même copié
//  dans le dossier par erreur : son nom ou son jour le trahit.
//  Puis il rend, pour chaque contrôle et chaque fonction, une cellule :
//    { stand: "nicht gespielt" }
//    { stand: "PASS", beweis: { geste, datei, zeile }, n }
//    { stand: "FAIL", beweis: { geste, datei, zeile, statut, grund }, n }
//  « datei » est le nom du fichier dans le dossier du LAUF 4, « zeile » la
//  ligne (à partir de 1), « geste » l'id du geste du Drehbuch.
//
//  CE QU'IL NE FAIT PAS. Il n'écrit rien. Les deux bancs qui possèdent les
//  registres (src/__tests__/gate-sweep.test.js et seiten-abdeckung.test.js)
//  l'importent et écrivent src/diagnose/*.json ; deux écrivains du même
//  fichier, c'est une vérité de trop. En ligne de commande, il MONTRE ce
//  qu'il lit : node scripts/v10/lauf4/register-spalten.mjs [dossier]
//
//  LES RÈGLES, ÉCRITES ICI POUR ÊTRE DISCUTABLES.
//  1. Un geste rejoué ne compte qu'une fois : sa DERNIÈRE ligne (l'horloge
//     `zeit` de la ligne si elle existe, sinon le jour du fichier puis la
//     ligne). Un jour rejoué depuis son instantané remplace le précédent.
//  2. Une cellule est PASS quand au moins un geste l'a jouée et que la
//     dernière ligne de CHACUN de ces gestes dit PASS. Une seule dernière
//     ligne qui ne dit pas PASS (FAIL, BLOCKED, OHNE, un statut absent ou
//     inconnu) la fait FAIL : un inconnu n'est jamais un vert.
//  3. Un geste déclaré non joué (« nicht gespielt », « offen », « skip »)
//     ne colore rien : la cellule reste « nicht gespielt ».
//  4. Ce qu'un geste prouve se lit dans sa ligne de preuve, et sinon dans
//     le Drehbuch du LAUF 4 (même id) : `tor` et `kontrollen` pour les
//     contrôles d'une porte d'écriture ; `deckt` « kontrolle:<porte>|<CONTRÔLE> »
//     pour un essai nommé ; `tor` ou `deckt` « tor:<porte> » pour une porte de
//     LECTURE, dont les onze contrôles (tous « L ») sont prouvés par la
//     lecture ; `deckt` « funktion:…|<ancre> » et `be` pour les fonctions.
//     Un geste qui passe par une porte d'écriture sans nommer de contrôle
//     n'en prouve aucun : rien ne se déduit.
//  5. `kontrollen` peut être une liste (le verdict de la ligne vaut pour
//     chacun) ou un objet { CONTRÔLE: statut } (un verdict par essai).
//  6. Les suites d'une fonction (Rückweg, mois clos, avis, Verlauf) se
//     lisent dans les contrôles JOUÉS des portes que ses gestes appellent
//     (RÜCKWEG, CLOSED MONTH, NOTIFICATION, AUDIT) : FAIL si une porte
//     échoue, PASS si toutes passent, « nicht gespielt » sinon.
//  7. Une preuve qui nomme une porte, un contrôle ou une ancre inconnus
//     est « verwaist » : les bancs la nomment et rougissent, parce qu'une
//     couverture qui ne se pose sur aucune ligne est une couverture perdue
//     en silence.
// ============================================================
import { readdirSync, readFileSync, existsSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { FENSTER, liesDrehbuch, DREHBUCH_DIR } from "./geste-schema.mjs";

export const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
/** Le seul dossier dont les preuves colorent les colonnes (clause 541). */
export const LAUF4_DIR = join(RACINE, "docs", "AUTOPILOT", "VT2609", "LAUF-4");
export const BEWEIS_ORDNER = "docs/AUTOPILOT/VT2609/LAUF-4";

export const SEITEN = Object.freeze(["banc", "ecran"]);
export const PASS = "PASS";
export const FAIL = "FAIL";
export const OFFEN = "nicht gespielt";
export const STAENDE = Object.freeze([PASS, FAIL, OFFEN]);

/** Le nom de fichier de chaque côté. Le jour est capturé pour la fenêtre. */
export const DATEI_MUSTER = Object.freeze({
  banc: /^BEWEIS-BANC-(\d{4}-\d{2}-\d{2})\.jsonl$/,
  ecran: /^BEWEIS-(\d{4}-\d{2}-\d{2})\.jsonl$/,
});

/** Les onze contrôles, dans l'ordre du cahier (le même que gate-sweep.json). */
export const KONTROLLEN = Object.freeze([
  "GOOD ACTOR", "WRONG ACTOR", "LIVE RIGHT REMOVED", "CLOSED MONTH", "MISSING REASON",
  "STALE VERSION/CAS", "DOUBLE CLICK", "IDEMPOTENCE", "AUDIT", "NOTIFICATION", "RÜCKWEG",
]);

/** Les quatre suites d'une fonction, et le contrôle de porte qui les mesure. */
export const FOLGEN = Object.freeze({
  rueckweg: "RÜCKWEG",
  monatLock: "CLOSED MONTH",
  notification: "NOTIFICATION",
  verlauf: "AUDIT",
});

const NICHT_GESPIELT = /^(nicht[ _]gespielt|offen|skip(ped)?|übersprungen|uebersprungen|non joué|non joue)$/i;
const kurz = (s, n = 150) => { const z = Array.from(String(s || "")); return z.length > n ? z.slice(0, n - 1).join("") + "…" : z.join(""); };

/** Le verdict d'une ligne : PASS, FAIL, ou null quand le geste n'a pas été joué. */
export function verdictVon(roh) {
  if (roh === undefined || roh === null || String(roh).trim() === "") return FAIL;
  const s = String(roh).trim();
  if (s.toUpperCase() === PASS) return PASS;
  if (NICHT_GESPIELT.test(s)) return null;
  return FAIL;
}

/** Les fichiers de preuve d'un côté : premier niveau du dossier, jour dans la fenêtre. */
export function beweisDateien(dir, seite, fenster = FENSTER) {
  const muster = DATEI_MUSTER[seite];
  if (!muster) throw new Error(`côté inconnu : ${seite}`);
  if (!existsSync(dir)) return [];
  const raus = [];
  for (const name of readdirSync(dir).sort()) {
    const m = name.match(muster);
    if (!m) continue;
    if (m[1] < fenster.von || m[1] > fenster.bis) continue;
    if (!statSync(join(dir, name)).isFile()) continue;
    raus.push({ name, tag: m[1] });
  }
  return raus;
}

/**
 * Toutes les lignes de preuve d'un côté, chacune avec son fichier et sa ligne.
 * Rend { zeilen, dateien, unlesbar } ; une ligne illisible est NOMMÉE, jamais
 * avalée en silence.
 */
export function beweiseLesen(dir, seite, fenster = FENSTER) {
  const dateien = beweisDateien(dir, seite, fenster);
  const zeilen = [];
  const unlesbar = [];
  for (const d of dateien) {
    const text = readFileSync(join(dir, d.name), "utf8");
    text.split("\n").forEach((l, i) => {
      if (!l.trim()) return;
      let o;
      try { o = JSON.parse(l); } catch (e) { unlesbar.push({ datei: d.name, zeile: i + 1, fehler: e.message }); return; }
      if (!o || typeof o !== "object" || !o.id) { unlesbar.push({ datei: d.name, zeile: i + 1, fehler: "ligne sans id de geste" }); return; }
      const roh = o.statut ?? o.urteil ?? o.verdict;
      zeilen.push({
        id: String(o.id),
        tag: o.tag || d.tag,
        zeit: String(o.zeit || ""),
        datei: d.name,
        dateiTag: d.tag,
        zeile: i + 1,
        roh: roh === undefined || roh === null ? "" : String(roh),
        verdikt: verdictVon(roh),
        grund: kurz(o.grund || o.motif || ""),
        tor: o.tor === undefined ? undefined : o.tor,
        kontrollen: o.kontrollen === undefined ? undefined : o.kontrollen,
        deckt: Array.isArray(o.deckt) ? o.deckt.map(String) : undefined,
        be: Array.isArray(o.be) ? o.be.filter(Boolean).map(String) : [],
      });
    });
  }
  return { zeilen, dateien: dateien.map((d) => d.name), unlesbar };
}

/** Ce que la ligne ne dit pas, le Drehbuch le dit (même id). */
export function mitDrehbuch(zeilen, gesten) {
  const parId = new Map((gesten || []).filter((g) => g && g.id).map((g) => [g.id, g]));
  return zeilen.map((z) => {
    const g = parId.get(z.id);
    if (!g) return { ...z, imDrehbuch: false };
    return {
      ...z,
      imDrehbuch: true,
      tor: z.tor !== undefined ? z.tor : (g.tor === undefined ? null : g.tor),
      kontrollen: z.kontrollen !== undefined ? z.kontrollen : g.kontrollen,
      deckt: z.deckt !== undefined ? z.deckt : (Array.isArray(g.deckt) ? g.deckt.map(String) : []),
    };
  });
}

const spaeter = (a, b) => {
  // a est-il plus récent que b ? L'horloge de la ligne d'abord, puis le jour, puis la ligne.
  if (a.zeit && b.zeit && a.zeit !== b.zeit) return a.zeit > b.zeit;
  if (a.zeit && !b.zeit) return true;
  if (!a.zeit && b.zeit) return false;
  if (a.dateiTag !== b.dateiTag) return a.dateiTag > b.dateiTag;
  if (a.datei !== b.datei) return a.datei > b.datei;
  return a.zeile > b.zeile;
};

/** Un geste rejoué ne compte qu'une fois : sa dernière ligne. */
export function letzteJeGeste(zeilen) {
  const m = new Map();
  for (const z of zeilen) {
    const alt = m.get(z.id);
    if (!alt || spaeter(z, alt)) m.set(z.id, z);
  }
  return [...m.values()];
}

/** L'ancre d'une fonction nommée dans `deckt` : le dernier segment après « | ». */
export function ankerAusDeckt(d) {
  const s = String(d || "");
  if (!s.startsWith("funktion:")) return null;
  const rest = s.slice("funktion:".length);
  const teile = rest.split("|");
  return teile[teile.length - 1].trim() || null;
}

/** « kontrolle:<porte>|<CONTRÔLE> » → { porte, kontrolle }. */
export function kontrolleAusDeckt(d) {
  const s = String(d || "");
  if (!s.startsWith("kontrolle:")) return null;
  const rest = s.slice("kontrolle:".length);
  const i = rest.lastIndexOf("|");
  if (i <= 0) return { porte: rest.trim(), kontrolle: "" };
  return { porte: rest.slice(0, i).trim(), kontrolle: rest.slice(i + 1).trim() };
}

const torAusDeckt = (d) => (String(d || "").startsWith("tor:") ? String(d).slice(4).trim() : null);

/** Le verdict d'un contrôle nommé dans un objet `kontrollen`, sinon celui de la ligne ; et son statut brut. */
function verdiktFuer(z, k) {
  if (z.kontrollen && !Array.isArray(z.kontrollen) && typeof z.kontrollen === "object" && k in z.kontrollen) {
    const roh = z.kontrollen[k];
    return { v: verdictVon(roh), roh: roh === undefined || roh === null ? "" : String(roh) };
  }
  return { v: z.verdikt, roh: z.roh };
}

const kontrollNamen = (kn) => (Array.isArray(kn) ? kn.map(String)
  : (kn && typeof kn === "object" ? Object.keys(kn) : []));

/**
 * Les cibles de contrôle d'une ligne : [{ porte, kontrolle, verdikt }], et ce
 * qui ne se pose nulle part ({ verwaist }, { ohneTor }).
 */
export function kontrollZiele(z, toreIndex) {
  const ziele = [];
  const verwaist = [];
  const ohneTor = [];
  const gesehen = new Set();
  const setze = (porte, k, { v, roh }) => {
    const key = porte + "\u0000" + k;
    if (gesehen.has(key)) return;
    gesehen.add(key);
    if (v === null) return; // geste déclaré non joué : rien ne se colore
    ziele.push({ porte, kontrolle: k, verdikt: v, roh });
  };
  const namen = kontrollNamen(z.kontrollen);
  for (const k of namen) if (!KONTROLLEN.includes(k)) verwaist.push(`contrôle inconnu « ${k} »`);
  const lesePorte = (porte) => {
    const t = toreIndex.get(porte);
    if (!t) { verwaist.push(`porte inconnue « ${porte} »`); return; }
    if (!t.schreibend) for (const k of KONTROLLEN) setze(porte, k, { v: z.verdikt, roh: z.roh });
    return t;
  };
  if (z.tor) {
    const t = lesePorte(z.tor);
    if (t && t.schreibend) for (const k of namen) if (KONTROLLEN.includes(k)) setze(z.tor, k, verdiktFuer(z, k));
  } else if (namen.length) {
    ohneTor.push(`contrôles ${namen.join(", ")} nommés sans porte`);
  }
  for (const d of z.deckt || []) {
    const kd = kontrolleAusDeckt(d);
    if (kd) {
      if (!toreIndex.has(kd.porte)) { verwaist.push(`porte inconnue « ${kd.porte} » (${d})`); continue; }
      if (!KONTROLLEN.includes(kd.kontrolle)) { verwaist.push(`contrôle inconnu « ${kd.kontrolle} » (${d})`); continue; }
      setze(kd.porte, kd.kontrolle, verdiktFuer(z, kd.kontrolle));
      continue;
    }
    const tp = torAusDeckt(d);
    if (tp && tp !== z.tor) lesePorte(tp);
  }
  return { ziele, verwaist, ohneTor };
}

/** Les ancres de fonction d'une ligne : `deckt` « funktion:… » et `be`. */
export function funktionsAnker(z) {
  const a = new Set();
  for (const d of z.deckt || []) { const x = ankerAusDeckt(d); if (x) a.add(x); }
  for (const x of z.be || []) a.add(x);
  return [...a];
}

/** Les portes qu'une ligne (ou un geste du Drehbuch) appelle. */
export function toreVon(z) {
  const t = new Set();
  if (z && z.tor) t.add(String(z.tor));
  for (const d of (z && z.deckt) || []) {
    const tp = torAusDeckt(d);
    if (tp) t.add(tp);
    const kd = kontrolleAusDeckt(d);
    if (kd && kd.porte) t.add(kd.porte);
  }
  return [...t];
}

const beweisVon = (z) => ({ geste: z.id, datei: z.datei, zeile: z.zeile });

/** Une cellule à partir des preuves qui la touchent ({ verdikt, z }). */
export function zelle(treffer) {
  if (!treffer.length) return { stand: OFFEN };
  const sortiert = [...treffer].sort((a, b) => (spaeter(a.z, b.z) ? -1 : spaeter(b.z, a.z) ? 1 : 0));
  const rot = sortiert.find((t) => t.verdikt !== PASS);
  if (rot) {
    return {
      stand: FAIL,
      beweis: { ...beweisVon(rot.z), statut: (rot.roh !== undefined ? rot.roh : rot.z.roh) || "(statut absent)", ...(rot.z.grund ? { grund: rot.z.grund } : {}) },
      n: treffer.length,
    };
  }
  return { stand: PASS, beweis: beweisVon(sortiert[0].z), n: treffer.length };
}

/** Une cellule PASS porte-t-elle sa preuve entière ? (Un vert sans preuve est un rouge.) */
export function gruenMitBeweis(c) {
  return !!(c && c.stand === PASS && c.beweis && c.beweis.geste && c.beweis.datei && Number.isInteger(c.beweis.zeile) && c.beweis.zeile > 0);
}

/** Lit les deux côtés et les rattache au Drehbuch. */
export function beweiseLaden({ dir = LAUF4_DIR, drehbuchDir = DREHBUCH_DIR, gesten = null, fenster = FENSTER } = {}) {
  const drehbuch = gesten || (existsSync(drehbuchDir) ? liesDrehbuch(drehbuchDir).gesten : []);
  const raus = { drehbuch };
  for (const s of SEITEN) {
    const { zeilen, dateien, unlesbar } = beweiseLesen(dir, s, fenster);
    const verknuepft = mitDrehbuch(zeilen, drehbuch);
    raus[s] = { alle: verknuepft, letzte: letzteJeGeste(verknuepft), dateien, unlesbar };
  }
  return raus;
}

/** Le compte d'un côté, pour l'en-tête du registre. */
function quelleVon(seite) {
  return {
    ordner: BEWEIS_ORDNER,
    dateien: seite.dateien,
    zeilen: seite.alle.length,
    gesten: seite.letzte.length,
    unlesbar: seite.unlesbar.length,
  };
}

/** La cellule de chaque contrôle de chaque porte, d'un côté. Map porte → { K → cellule }. */
export function torZellen(tore, seite) {
  const index = new Map(tore.map((t) => [t.porte, t]));
  const treffer = new Map();
  const verwaist = [];
  const ohneTor = [];
  for (const z of seite.letzte) {
    const r = kontrollZiele(z, index);
    for (const v of r.verwaist) verwaist.push(`${z.datei}:${z.zeile} [${z.id}] ${v}`);
    for (const v of r.ohneTor) ohneTor.push(`${z.datei}:${z.zeile} [${z.id}] ${v}`);
    for (const ziel of r.ziele) {
      const key = ziel.porte + "\u0000" + ziel.kontrolle;
      if (!treffer.has(key)) treffer.set(key, []);
      treffer.get(key).push({ verdikt: ziel.verdikt, roh: ziel.roh, z });
    }
  }
  const zellen = new Map();
  for (const t of tore) {
    const o = {};
    for (const k of KONTROLLEN) o[k] = zelle(treffer.get(t.porte + "\u0000" + k) || []);
    zellen.set(t.porte, o);
  }
  return { zellen, verwaist, ohneTor };
}

const leererZaehler = () => ({ pass: 0, fail: 0, nichtGespielt: 0 });
const zaehle = (s, c) => { if (c.stand === PASS) s.pass++; else if (c.stand === FAIL) s.fail++; else s.nichtGespielt++; };

/**
 * Le Gate Sweep à trois colonnes. La colonne CODE, ce sont les champs
 * d'aujourd'hui de chaque contrôle (stand, zeile, beleg, grund), laissés à
 * leur place et inchangés : les huit lecteurs du registre (l'écran, le
 * collecteur ⑥ de la Diagnose, les plans de couverture, les bancs) les lisent
 * déjà là. Les colonnes BANC et ÉCRAN s'ajoutent à côté : `banc`, `ecran`.
 */
export function spaltenFuerTore(tore, beweise) {
  const proSeite = {};
  for (const s of SEITEN) proSeite[s] = torZellen(tore, beweise[s]);
  const summe = { banc: leererZaehler(), ecran: leererZaehler() };
  const neu = tore.map((t) => {
    const kontrollen = {};
    for (const k of KONTROLLEN) {
      const code = t.kontrollen[k] || {};
      const c = { ...code };
      for (const s of SEITEN) { c[s] = proSeite[s].zellen.get(t.porte)[k]; zaehle(summe[s], c[s]); }
      kontrollen[k] = c;
    }
    return { ...t, kontrollen };
  });
  const quellen = {};
  for (const s of SEITEN) quellen[s] = { ...quelleVon(beweise[s]), nichtZuordenbar: proSeite[s].ohneTor.length };
  return {
    tore: neu,
    summe,
    quellen,
    verwaist: Object.fromEntries(SEITEN.map((s) => [s, proSeite[s].verwaist])),
    ohneTor: Object.fromEntries(SEITEN.map((s) => [s, proSeite[s].ohneTor])),
    zellen: Object.fromEntries(SEITEN.map((s) => [s, proSeite[s].zellen])),
  };
}

/** Les portes de chaque fonction : celles que ses gestes appellent (Drehbuch et preuves). */
export function toreJeFunktion(anker, beweise) {
  const bekannt = new Set(anker);
  const m = new Map();
  const nimm = (z) => {
    const tore = toreVon(z);
    if (!tore.length) return;
    for (const a of funktionsAnker(z)) {
      if (!bekannt.has(a)) continue;
      if (!m.has(a)) m.set(a, new Set());
      for (const t of tore) m.get(a).add(t);
    }
  };
  for (const g of beweise.drehbuch || []) nimm({ tor: g.tor, deckt: g.deckt, be: [] });
  for (const s of SEITEN) for (const z of beweise[s].letzte) nimm(z);
  return m;
}

/** Une suite, d'un côté : les cellules du même contrôle sur chaque porte de la fonction. */
function folgeZelle(tore, k, zellen) {
  if (!tore.length) return { stand: OFFEN };
  const cs = tore.map((t) => ({ tor: t, c: (zellen.get(t) || {})[k] || { stand: OFFEN } }));
  const rot = cs.find((x) => x.c.stand === FAIL);
  if (rot) return { stand: FAIL, beweis: { tor: rot.tor, kontrolle: k, ...rot.c.beweis } };
  const offen = cs.find((x) => x.c.stand !== PASS);
  if (offen) return { stand: OFFEN, fehlt: offen.tor };
  return { stand: PASS, beweis: { tor: cs[0].tor, kontrolle: k, ...cs[0].c.beweis }, ...(cs.length > 1 ? { tore: cs.length } : {}) };
}

/**
 * La Seitenabdeckung à deux colonnes de plus. `result` reste ce qu'il est
 * (la campagne de septembre et du bloc BE, jusqu'au 08.10) ; `banc` et
 * `ecran` viennent du LAUF 4 seulement ; `tore` nomme les portes de la
 * fonction ; `folgen` porte les quatre suites mesurées, des deux côtés.
 */
export function spaltenFuerFunktionen(zeilen, tore, beweise) {
  const anker = zeilen.map((z) => z.anker);
  const bekannt = new Set(anker);
  const torIndex = new Set(tore.map((t) => t.porte));
  const proSeite = {};
  for (const s of SEITEN) {
    const treffer = new Map();
    const verwaist = [];
    for (const z of beweise[s].letzte) {
      for (const a of funktionsAnker(z)) {
        if (!bekannt.has(a)) { verwaist.push(`${z.datei}:${z.zeile} [${z.id}] ancre inconnue « ${a} »`); continue; }
        if (z.verdikt === null) continue;
        if (!treffer.has(a)) treffer.set(a, []);
        treffer.get(a).push({ verdikt: z.verdikt, z });
      }
    }
    proSeite[s] = { treffer, verwaist, zellen: torZellen(tore, beweise[s]).zellen };
  }
  const toreJe = toreJeFunktion(anker, beweise);
  const summe = { banc: leererZaehler(), ecran: leererZaehler(), beideGruen: 0 };
  const unbekannteTore = new Set();
  const neu = zeilen.map((z) => {
    const ztore = [...(toreJe.get(z.anker) || [])].sort();
    for (const t of ztore) if (!torIndex.has(t)) unbekannteTore.add(t);
    const bekannteTore = ztore.filter((t) => torIndex.has(t));
    const row = { ...z };
    for (const s of SEITEN) { row[s] = zelle(proSeite[s].treffer.get(z.anker) || []); zaehle(summe[s], row[s]); }
    if (row.banc.stand === PASS && row.ecran.stand === PASS) summe.beideGruen++;
    row.tore = ztore;
    const folgen = {};
    for (const [f, k] of Object.entries(FOLGEN)) {
      folgen[f] = {};
      for (const s of SEITEN) folgen[f][s] = folgeZelle(bekannteTore, k, proSeite[s].zellen);
    }
    row.folgen = folgen;
    return row;
  });
  const quellen = {};
  for (const s of SEITEN) quellen[s] = quelleVon(beweise[s]);
  return {
    zeilen: neu,
    summe,
    quellen,
    verwaist: Object.fromEntries(SEITEN.map((s) => [s, proSeite[s].verwaist])),
    unbekannteTore: [...unbekannteTore].sort(),
  };
}

/** Ce que le registre dit de ses colonnes, en clair, pour l'écran et le lecteur du fichier. */
export const SPALTEN_GATE = Object.freeze({
  wortlaut: "541",
  code: "Lecture du code d'aujourd'hui (le balayage textuel) : les champs stand, zeile, beleg et grund de chaque contrôle, inchangés.",
  banc: "Le joueur du banc du LAUF 4 (code de l'app, MEM, horloge pilotée) : " + BEWEIS_ORDNER + "/BEWEIS-BANC-<jour>.jsonl.",
  ecran: "Le joueur de l'écran du LAUF 4 (Playwright, staging) : " + BEWEIS_ORDNER + "/BEWEIS-<jour>.jsonl, jamais les tours de septembre ni du bloc BE.",
  staende: STAENDE,
  fenster: { von: FENSTER.von, bis: FENSTER.bis },
  regel: "PASS : au moins un geste a joué le contrôle et la dernière ligne de chacun dit PASS ; FAIL : une dernière ligne dit autre chose ; nicht gespielt : aucun geste. Chaque PASS cite son geste, son fichier et sa ligne.",
});

export const SPALTEN_SEITEN = Object.freeze({
  wortlaut: "541",
  result: "La campagne de septembre et du bloc BE (jusqu'au 08.10.2026) : l'histoire, pas le LAUF 4.",
  banc: SPALTEN_GATE.banc,
  ecran: SPALTEN_GATE.ecran,
  folgen: "Rückweg, Monatssperre, Meldung et Verlauf lus dans les contrôles JOUÉS (RÜCKWEG, CLOSED MONTH, NOTIFICATION, AUDIT) des portes que les gestes de la fonction appellent.",
  staende: STAENDE,
  fenster: { von: FENSTER.von, bis: FENSTER.bis },
});

// ------------------------------------------------------------
//  LA LIGNE DE COMMANDE — montrer, jamais écrire.
// ------------------------------------------------------------
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const dir = process.argv[2] || LAUF4_DIR;
  const gate = JSON.parse(readFileSync(join(RACINE, "src", "diagnose", "gate-sweep.json"), "utf8"));
  const abd = JSON.parse(readFileSync(join(RACINE, "src", "diagnose", "seiten-abdeckung.json"), "utf8"));
  const b = beweiseLaden({ dir });
  const g = spaltenFuerTore(gate.tore.map((t) => ({ ...t, kontrollen: Object.fromEntries(Object.entries(t.kontrollen).map(([k, c]) => {
    const { banc, ecran, ...code } = c; return [k, code];
  })) })), b);
  const f = spaltenFuerFunktionen(abd.zeilen.map(({ banc, ecran, tore, folgen, ...z }) => z), g.tore, b);
  console.log(`LAUF 4 · register-spalten · dossier ${dir}`);
  for (const s of SEITEN) {
    console.log(`  ${s} : ${b[s].dateien.length} fichier(s), ${b[s].alle.length} ligne(s), ${b[s].letzte.length} geste(s), ${b[s].unlesbar.length} illisible(s)`);
    console.log(`    contrôles : ${g.summe[s].pass} PASS, ${g.summe[s].fail} FAIL, ${g.summe[s].nichtGespielt} nicht gespielt`);
    console.log(`    fonctions : ${f.summe[s].pass} PASS, ${f.summe[s].fail} FAIL, ${f.summe[s].nichtGespielt} nicht gespielt`);
    for (const v of [...g.verwaist[s], ...f.verwaist[s]].slice(0, 20)) console.log(`    verwaist : ${v}`);
    for (const v of g.ohneTor[s].slice(0, 10)) console.log(`    sans porte : ${v}`);
  }
  const verwaist = SEITEN.reduce((n, s) => n + g.verwaist[s].length + f.verwaist[s].length, 0);
  process.exit(verwaist ? 1 : 0);
}
