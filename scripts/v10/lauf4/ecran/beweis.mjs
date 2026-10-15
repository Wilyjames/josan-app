// ============================================================
//  LAUF 4 · K9 · LA PREUVE D'ÉCRAN, AU FORMAT DU LAUF 2 (Wortlaut 540, Wortlaut 541).
//
//  Une ligne JSON par geste joué, dans
//    docs/AUTOPILOT/VT2609/LAUF-4/BEWEIS-<jour>.jsonl
//  Les clés du LAUF 2 d'abord, telles que scripts/v10/kampagne/spielen.mjs
//  les écrit (l.1022-1033) : id, tag, profil_geste, spieler, rezept, familie,
//  text, ref, params, be, statut, grund, lu, assertions, exit, dauer_s, zeit.
//  Puis ce que le LAUF 4 ajoute pour le comparateur (concept §4.3) : lauf,
//  seite, modus, maschine, uhr, quelle, tor, erwartet, kontrollen, deckt,
//  kette, glied, liens, ursache, klasse, gelesen, verbot, schreibungen, trace.
//
//  `be` garde son sens du 14.09 (_vt2609-kampagne.mjs, gesteErgebnis) : les
//  ancres du registre des fonctions (seiten-abdeckung.json) que ce geste a
//  exercées ET relues. Une ancre ne se pose que sur un geste PASS : c'est le
//  même verdict qui porte le statut et l'ancre. Les ancres de l'écran
//  effectivement lues, avec leur valeur, sont dans `gelesen`.
//
//  Le jeu à blanc (`--trocken`) n'écrit JAMAIS ici : il écrit
//  TROCKEN-<jour>.jsonl, avec ses propres statuts. Une preuve à blanc
//  n'est pas une preuve.
//
//  AUCUN SECRET. Une ligne qui porterait un jeton (forme JWT), un en-tête
//  d'autorisation ou une clé « apikey » est refusée avant l'écriture.
// ============================================================
import { appendFileSync, mkdirSync, readFileSync, existsSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { RACINE } from "../geste-schema.mjs";

export const BEWEIS_DIR = join(RACINE, "docs", "AUTOPILOT", "VT2609", "LAUF-4");
export const STATUTS = Object.freeze(["PASS", "FAIL", "BLOCKED", "SKIP"]);
export const TROCKEN_STATUTS = Object.freeze(["ANKER_OK", "ANKER_FEHLT", "BLOCKED", "SKIP"]);
export const LAUF2_SCHLUESSEL = Object.freeze([
  "id", "tag", "profil_geste", "spieler", "rezept", "familie", "text", "ref", "params", "be",
  "statut", "grund", "lu", "assertions", "exit", "dauer_s", "zeit",
]);

let FUNKTION_ANKER = null;
/** szenario (« BE|mitarbeiter|mitarbeiter-schicht-bestaetigen ») → ancre du registre des fonctions. */
export function funktionAnker(datei = join(RACINE, "src", "diagnose", "seiten-abdeckung.json")) {
  if (FUNKTION_ANKER) return FUNKTION_ANKER;
  FUNKTION_ANKER = new Map();
  try {
    if (existsSync(datei)) for (const z of JSON.parse(readFileSync(datei, "utf8")).zeilen || []) if (z && z.szenario && z.anker) FUNKTION_ANKER.set(z.szenario, z.anker);
  } catch { /* registre illisible : be restera vide, et le dira par sa vacuité */ }
  return FUNKTION_ANKER;
}

/** Les ancres du registre que couvre un geste (`deckt` « funktion:… »). */
export function beVonDeckt(deckt, tabelle = funktionAnker()) {
  const out = [];
  for (const d of deckt || []) {
    const s = String(d);
    if (!s.startsWith("funktion:")) continue;
    const sz = s.slice("funktion:".length);
    out.push(tabelle.get(sz) || sz.split("|").pop());
  }
  return [...new Set(out.filter(Boolean))];
}

const JWT = /eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\./;
/** Rend la première trace de secret trouvée dans un objet, ou null. */
export function geheimnisSpur(obj) {
  const s = JSON.stringify(obj);
  if (JWT.test(s)) return "forme de jeton JWT";
  if (/"(authorization|apikey|access_token|refresh_token|passwort|password)"\s*:/i.test(s)) return "clé d'en-tête ou de secret";
  if (/Bearer\s+[A-Za-z0-9._-]{12,}/.test(s)) return "en-tête Bearer";
  return null;
}

/**
 * Une ligne de BEWEIS. `r` = ce que le joueur a mesuré pour le geste :
 * { statut, grund, ursache, klasse, lu, assertions, gelesen, verbot,
 *   schreibungen, dauer_s, trace, modus, maschine, spieler }.
 */
export function beweisZeile(g, r) {
  const statut = r.statut;
  const pass = statut === "PASS" || statut === "ANKER_OK";
  return {
    id: g.id, tag: g.tag, profil_geste: (g.akteur && g.akteur.profil) || null, spieler: r.spieler || (g.akteur && g.akteur.konto) || null,
    rezept: (g.rezept && g.rezept.familie) || "lauf4-generisch", familie: (g.rezept && g.rezept.familie) || null,
    text: g.text, ref: g.herkunft || null, params: g.eingabe === undefined ? null : g.eingabe,
    be: statut === "PASS" ? beVonDeckt(g.deckt) : [],
    statut, grund: pass ? (r.grund || "") : (r.grund || "sans motif écrit : c'est une faute du joueur"),
    lu: r.lu === undefined ? null : r.lu,
    assertions: (r.assertions || []).map((a) => ({ ok: !!a.ok, phrase: String(a.phrase || "") })),
    exit: pass || statut === "SKIP" ? 0 : 1, dauer_s: r.dauer_s == null ? null : r.dauer_s, zeit: r.zeit || new Date().toISOString(),
    lauf: 4, seite: "ecran", modus: r.modus || "spiel", maschine: r.maschine || null,
    uhr: g.uhr, quelle: g.quelle, tor: g.tor === undefined ? null : g.tor, erwartet: g.erwartet || null,
    kontrollen: g.kontrollen || [], deckt: g.deckt || [], kette: g.kette || null, glied: g.glied || null, liens: g.liens || [],
    ursache: pass ? null : (r.ursache || null), klasse: pass ? null : (r.klasse || null),
    gelesen: r.gelesen || [], verbot: r.verbot || null, schreibungen: r.schreibungen || null, trace: r.trace || null,
    // CE QUE LE COMPARATEUR LIT, et c'est la raison de ce lot : `werte` porte
    // LA VALEUR RELUE sous le `was` du geste, et `ergebnis` le verdict mesuré.
    // Sans ces deux clefs, une preuve complète reste invisible à la colonne
    // écran (vergleich.mjs:177 et 189).
    // LA PORTE D DANS LA PREUVE : ce qui a fait le vert est LISIBLE dans le
    // vert. `bezeugt` dit laquelle des deux traces mesurées a valu le PASS (un
    // pas qui a agi, ou une écriture vue sur le fil), ou pourquoi la question
    // ne se posait pas (lecture, essai interdit, jeu à blanc). Posé par le
    // joueur AU FIL du geste (`gesteBezeugt`, spielen.mjs), jamais reconstruit
    // ici : une ligne verte se relit alors sans rouvrir le joueur.
    bezeugt: r.bezeugt || null,
    aufruf: aufrufVon(g, r),
    werte: werteVonGelesen(g, r.gelesen || []),
    werteOffen: werteOffenVonGelesen(g, r.gelesen || []),
    ...ergebnisVon(r),
    herkunft: r.herkunft || null,
  };
}

/**
 * LES VALEURS RELUES, AU FORMAT QUE LE COMPARATEUR LIT. Mesure du 13.10 : mon
 * BEWEIS portait bien les lectures, mais sous `gelesen`, et le comparateur ne
 * lit que `werte` (`wertVon(ecran.werte, w.was)`, vergleich.mjs:177). Une
 * preuve écrite sous une autre clef est une preuve INVISIBLE, et personne ne
 * l'aurait vue avant le jour J.
 *
 * LE LIEN ENTRE UNE VALEUR ATTENDUE ET LA LECTURE QUI LA MESURE EST DÉCLARÉ,
 * jamais devin : le lecteur porte `was`, du même mot que `erwartet.werte[].was`
 * (2026-12-03|mitarbeiter|feierabend|M01#v3 : la valeur « présence M01 » se
 * relit à l'ancre `ze-chip-praesenz` du Zeiterfassung). Mesuré sur le train
 * 24 : 227 lecteurs portent déjà `was`, et 80 valeurs attendues sont donc
 * liables aujourd'hui, sur 5 129.
 *
 * TROIS CAS, ET AUCUN NE FABRIQUE DU VERT :
 *   · un lecteur porte ce `was` et sa lecture a RÉUSSI → { was, wert } ;
 *   · un lecteur porte ce `was` et sa lecture a ÉCHOUÉ → la valeur n'est PAS
 *     écrite : on ne compare pas ce qu'on n'a pas lu, et le `statut` du geste
 *     porte déjà la faute avec sa cause ;
 *   · aucun lecteur ne porte ce `was` → la valeur N'EST PAS écrite non plus.
 *
 * ET PAS DE `fuerEcran` DU CÔTÉ ÉCRAN, mesuré en faisant lire ma ligne par le
 * comparateur du socle (banc `ecran-vergleich` ③) : `fuerEcran` est un
 * marqueur du BANC, pour dire « cette valeur se relit à l'écran ». Écrit du
 * côté écran, il rend `gefunden: true` avec `wert: undefined`
 * (vergleich.mjs:177-185), donc le comparateur compare `undefined` à la valeur
 * du banc et rend une CLASSE B : « l'écran lit autre chose ». Ce serait un
 * faux rouge, et un faux rouge sur une valeur que l'écran n'a jamais
 * prétendu mesurer. Ce qui n'est pas mesuré est donc ABSENT de `werte`, et
 * `werteOffen` le nomme à part pour qui lit la preuve à l'œil.
 * PURE.
 */
export function werteVonGelesen(g, gelesen = []) {
  const out = [];
  for (const w of (g.erwartet && g.erwartet.werte) || []) {
    const traeger = (gelesen || []).filter((x) => x && x.was !== undefined && x.was !== null && String(x.was) === String(w.was));
    const gut = traeger.find((x) => x.ok === true);
    if (!gut) continue;                      // pas de lecteur, ou lu sans succès : rien à chiffrer
    const el = gut.gelesen || {};
    const wert = el.anzeige !== undefined && el.anzeige !== null ? el.anzeige
      : el.text !== undefined && el.text !== null ? el.text
        : el.wert !== undefined ? el.wert : null;
    out.push({ was: w.was, wert, anker: gut.anker, schirm: gut.schirm, profil: gut.profil });
  }
  return out;
}

/**
 * LES VALEURS ATTENDUES QUE CETTE PREUVE NE MESURE PAS, et pourquoi. Hors du
 * champ que le comparateur lit, pour qu'une preuve se lise à l'œil sans
 * devenir un faux rouge : `sans-lecteur` quand aucun lecteur du geste ne
 * nomme ce `was` (il faut l'ajouter au Drehbuch), `lecture-echouee` quand le
 * lecteur est là mais que la lecture n'a pas abouti (le statut dit pourquoi).
 * PURE.
 */
export function werteOffenVonGelesen(g, gelesen = []) {
  const out = [];
  for (const w of (g.erwartet && g.erwartet.werte) || []) {
    const traeger = (gelesen || []).filter((x) => x && x.was !== undefined && x.was !== null && String(x.was) === String(w.was));
    if (!traeger.length) { out.push({ was: w.was, grund: "sans-lecteur" }); continue; }
    if (!traeger.some((x) => x.ok === true)) out.push({ was: w.was, grund: "lecture-echouee", anker: traeger[0].anker || null });
  }
  return out;
}

/**
 * LE RÉSULTAT VU PAR L'ÉCRAN, mesuré et non recopié de l'attendu. Le
 * comparateur en tire sa classe C (le serveur tranche autrement que le banc),
 * et `basis.ergebnis` passe avant l'interface (vergleich.mjs:189).
 *
 * Un essai interdit a son verdict : `verweigert` vrai vaut « refus », faux
 * vaut « ok », et nul vaut NULL, parce qu'à blanc rien n'a été cliqué. Un
 * geste ordinaire ne dit « ok » que s'il est PASS : un échec d'outil n'est pas
 * un refus de l'app, et l'écrire serait inventer un verdict. PURE.
 */
export function ergebnisVon(r) {
  const ui = r && r.verbot && r.verbot.ui;
  const basis = r && r.verbot && r.verbot.basis;
  const mot = (v) => (v === true ? "refus" : v === false ? "ok" : null);
  const out = {};
  if (ui) out.ergebnis = mot(ui.verweigert);
  else if (r && r.statut === "PASS") out.ergebnis = "ok";
  else out.ergebnis = null;
  if (basis && basis.verweigert !== undefined) out.basis = { ergebnis: mot(basis.verweigert), art: basis.art ?? null, motif: basis.motif ?? null };
  return out;
}

/**
 * COMMENT LA PORTE A ÉTÉ ATTEINTE, écrit dans la preuve. Demandé par la
 * coordination le 13.10, après le défaut de l'adaptateur du banc : une porte
 * sans entrée dédiée dans `AUFRUFER` et dont un paramètre est déstructuré
 * reçoit UN SEUL OBJET FUSIONNÉ, et son refus n'a alors rien à voir avec le
 * droit. Ce défaut a pu être reconnu SANS DEVINER parce que la preuve du banc
 * porte `aufruf.modus` : 449 « objet » sur un seul jour.
 *
 * L'EXÉCUTEUR D'ÉCRAN N'A PAS CE DÉFAUT, et pas parce qu'il est prudent :
 * parce qu'il ne construit AUCUN argument de porte. Il clique, il remplit, il
 * lit ; c'est l'app qui appelle sa porte avec ce qu'elle a dans ses propres
 * champs. Il n'importe rien de `banc/`, et de `src/` il ne prend que trois
 * déclarations pures (l'adresse, l'environnement, la table des commandes).
 *
 * MAIS LA RÈGLE VAUT QUAND MÊME, et c'est celle du bloc `herkunft` étendue à
 * l'appel : ce qui a agi sur le verdict doit être lisible dans le verdict. La
 * preuve d'écran dit donc par quel CHEMIN elle a atteint la porte :
 *   · `interface`  : des pas joués dans l'app, et `quelle` dit d'où ils
 *     viennent (le geste, un gabarit de famille, le gabarit d'une porte) ;
 *   · `basis-rest` / `basis-rpc` : l'essai interdit par la base, le seul
 *     chemin où CE lot construit une requête, et `pruefeBasis` la refuse
 *     avant l'envoi si la table, la méthode ou le filtre manquent ;
 *   · `lecture`    : aucune porte appelée, le geste ne fait que relire ;
 *   · `aucun`      : rien n'a été joué (geste écarté, compte d'une autre
 *     machine, dépendance non verte).
 * PURE.
 */
export function aufrufVon(g, r) {
  const basis = r && r.verbot && r.verbot.basis;
  const art = basis && basis.art ? String(basis.art) : null;
  const out = { modus: "aucun", quelle: r && r.quelle ? String(r.quelle) : null };
  if (r && r.anker) out.anker = String(r.anker);
  if (basis && basis.art !== "trocken") {
    const b = (g && g.eingabe && g.eingabe.basis) || {};
    out.modus = b.art === "rpc" ? "basis-rpc" : "basis-rest";
    out.basisArt = art;
    return out;
  }
  if (r && r.gespielt) { out.modus = "interface"; return out; }
  if (g && (g.tor === null || g.tor === undefined)) { out.modus = "lecture"; return out; }
  return out;
}

/**
 * D'OÙ VIENT CETTE PREUVE, à la manière de K2, et la règle est la sienne :
 * quand git est muet, le champ le DIT au lieu de mentir. Une fenêtre a failli
 * signer un classement sur des fichiers rendus par un juge antérieur, faute de
 * ce bloc.
 *
 * `paket` est l'identité de ce qui a été SERVI, pas de ce qui est sur le
 * disque : sur un dist, c'est le NOM DU MORCEAU D'ENTRÉE et le sha256 de son
 * contenu tel qu'il a été lu (doctrine P5, sections A à G ; les littéraux ne
 * prouvent que la lignée). Sans lui, la preuve ne dit pas quelle app elle a
 * lue.
 */
export function herkunftBlock({ lauf = null, ausfuehrer = null, paket = null, maschine = null, jetzt = () => new Date().toISOString() } = {}) {
  const roh = lauf || ((cmd) => execFileSync("git", cmd, { cwd: RACINE, encoding: "utf8" }));
  const f = (cmd) => String(roh(cmd)).trim();
  let kopf = null, schmutzig = null, stumm = null;
  try {
    kopf = f(["rev-parse", "HEAD"]);
    try { schmutzig = f(["status", "--porcelain"]).length > 0; }
    catch (e) { schmutzig = null; stumm = `git status muet : ${e.message}`; }
  } catch (e) { stumm = `git muet : ${e.message}`; }
  return {
    kopf, schmutzig, gitStumm: stumm,
    ausfuehrer: ausfuehrer || ausfuehrerHash(),
    paket: paket || null,
    maschine: maschine || null,
    zeit: jetzt(),
  };
}

/** L'empreinte de l'EXÉCUTEUR lui-même : sha256 des modules de ce lot, nom par nom. */
export function ausfuehrerHash({ dir = null, lesen = readFileSync, liste = readdirSync } = {}) {
  const d = dir || dirname(fileURLToPath(import.meta.url));
  try {
    const h = createHash("sha256");
    for (const n of liste(d).filter((x) => x.endsWith(".mjs")).sort()) h.update(`${n}\n`).update(lesen(join(d, n)));
    return h.digest("hex").slice(0, 16);
  } catch (e) { return `illisible : ${e.message}`; }
}

/** Les fautes d'une ligne (vide = conforme). Le banc la garde ; l'écrivain la refuse si elle n'est pas vide. */
export function pruefeBeweisZeile(z, { trocken = false } = {}) {
  const f = [];
  for (const k of LAUF2_SCHLUESSEL) if (!(k in z)) f.push(`clé du LAUF 2 absente : ${k}`);
  const erlaubt = trocken ? TROCKEN_STATUTS : STATUTS;
  if (!erlaubt.includes(z.statut)) f.push(`statut inconnu : ${z.statut} (${erlaubt.join(", ")})`);
  if (z.statut !== "PASS" && z.statut !== "ANKER_OK" && !String(z.grund || "").trim()) f.push("un statut qui n'est pas vert porte son motif");
  if (z.statut !== "PASS" && Array.isArray(z.be) && z.be.length) f.push("be ne se pose que sur un geste PASS");
  if (!Array.isArray(z.be)) f.push("be est une liste");
  if (!Array.isArray(z.assertions)) f.push("assertions est une liste");
  if (z.modus === "trocken" && !trocken) f.push("une ligne à blanc n'entre pas dans BEWEIS");
  // ZÉRO RECETTE D'ÉCRAN SANS GESTE, tenu jusque dans la ligne : un PASS de
  // jeu réel sur une porte qui attend « ok » doit dire CE QUI A AGI. Une
  // lecture (tor nul), un essai interdit et le jeu à blanc n'ont rien à
  // prouver là : leur preuve est la valeur relue, le refus, ou rien.
  if (!trocken && z.statut === "PASS" && z.tor !== null && z.tor !== undefined
      && !(z.erwartet && z.erwartet.ergebnis === "refus")
      && !(z.bezeugt && typeof z.bezeugt === "object" && String(z.bezeugt.art || "").trim()))
    f.push("un PASS sur une porte ne dit pas la trace du geste (`bezeugt.art` : « pas » si un pas a agi, « fil » si une écriture a été mesurée) : un vert qui ne nomme pas ce qui a agi ne se relit pas");
  const s = geheimnisSpur(z);
  if (s) f.push(`la ligne porte un secret (${s}) : refusée`);
  return f;
}

/** Le fichier du jour : BEWEIS-<jour>.jsonl, ou TROCKEN-<jour>.jsonl à blanc. */
export const beweisDatei = (tag, { trocken = false, dir = BEWEIS_DIR } = {}) => join(dir, `${trocken ? "TROCKEN" : "BEWEIS"}-${tag}.jsonl`);

/** Ajoute une ligne, après contrôle. Lève si la ligne est fautive : on n'écrit pas une preuve fausse. */
export function beweisSchreiben(datei, zeile, { trocken = false, anhaengen = appendFileSync, mkdir = mkdirSync } = {}) {
  const f = pruefeBeweisZeile(zeile, { trocken });
  if (f.length) throw new Error(`BEWEIS refusé pour ${zeile.id} : ${f.join(" ; ")}`);
  mkdir(dirname(datei), { recursive: true });
  anhaengen(datei, JSON.stringify(zeile) + "\n");
  return datei;
}

/** Le dernier statut de chaque geste d'un fichier (pour reprendre un jour, et pour `nach`). */
export function statusLesen(datei, lesen = (p) => readFileSync(p, "utf8"), existiert = existsSync) {
  const m = new Map();
  if (!existiert(datei)) return m;
  for (const l of lesen(datei).split("\n")) {
    if (!l.trim()) continue;
    try { const z = JSON.parse(l); if (z && z.id) m.set(z.id, z.statut); } catch { /* ligne coupée : ignorée */ }
  }
  return m;
}
