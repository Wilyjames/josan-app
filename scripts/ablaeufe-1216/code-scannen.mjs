// =============================================================================
// scripts/ablaeufe-1216/code-scannen.mjs — ABL 16.12 (2e version, règle de la Chefin) : LES ABLÄUFE NE VIENNENT QUE DU CODE.
//   node scripts/ablaeufe-1216/code-scannen.mjs            → écrit les fichiers générés
//   node scripts/ablaeufe-1216/code-scannen.mjs --check    → échoue si un fichier généré n'est pas à jour
// Aucune liste d'Abläufe tapée à la main : le script parcourt src/ et en tire tout.
//
//   GESTE   = une fonction du code qui ÉCRIT (supabase .insert/.update/.upsert/.delete, .rpc d'une fonction serveur qui
//             n'est pas déclarée stable/immutable dans supabase/migrations, ou sSet du magasin clé-valeur) et qu'un ÉCRAN
//             (.jsx) atteint par ses imports — directement ou par un module intermédiaire (hooks, befehle, …).
//             Une fonction qui écrit sans qu'aucun écran ne l'atteigne n'est pas un geste d'une personne (tâche du système).
//   SCHRITT = exactement un geste : son fichier:ligne, l'écran qui le déclenche (fichier:ligne), son profil.
//   ABLAUF  = les gestes d'un même objet du code (l'objet exporté — repository — ou le fichier), dans l'ordre de vie
//             que disent les verbes des fonctions (créer → traiter → décider → clore), puis l'ordre du fichier.
//   PROFIL  = le droit TROUVÉ DANS LE CODE : darfSchreiben / schreibRollen / rechte.fehler("<bereich>") → SCHREIB_BEREICHE
//             (src/lib/roles.js), ou rechtOderStandard("<recht>", …, [profils]) ; cherché (jamais dans un commentaire) dans le geste,
//             chez ses appelants, dans la fonction de l'écran qui porte l'appel, puis le domaine du module (MODUL_BEREICH),
//             le domaine du chemin (PFAD_BEREICH), un droit ailleurs dans le fichier, le domaine du module de l'écran.
//             Écran du Mitarbeiter (Ma*.jsx, modules ma*) → « mitarbeiter » ; écran réservé à l'Administrator → « master » ;
//             droit que tous les profils portent → « jedes » (chacun pour soi). Le profil métier naturel (NAH) porte le
//             Schritt ; les autres profils qui ont le même droit sont notés « peut aussi » (hors direction). Jamais un compte.
//             Chaque droit garde sa preuve : fichier:ligne (rechtZeile).
//   LOHN    = les fichiers dont le chemin contient « lohn » ne sont JAMAIS ouverts. Un geste d'un domaine de paie trouvé
//             ailleurs reste un Schritt en titre seul, gris (nicht_anwendbar, grund « lohn »).
// Fichier généré : docs/ablaeufe-1216/CATALOGUE-CODE.md. Le catalogue du Planspiel (ablaeufeV2_1216.gen.json) est écrit par rassembler.mjs.
// =============================================================================
import { gardeFs, importOhnePaie } from "../paie-garde.mjs"; import fsRoh from "node:fs"; const fsG = gardeFs(fsRoh); const { readFileSync, writeFileSync, readdirSync, statSync, existsSync } = fsG;
import path from "node:path";
import { fileURLToPath } from "node:url";
const { SCHREIB_BEREICHE } = await importOhnePaie(new URL("../../src/lib/roles.js", import.meta.url).href);

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const rel = (f) => path.relative(ROOT, f).split(path.sep).join("/");
export const BUERO = ["master", "chefin", "teamleiter", "einsatzleiter", "statistiker", "kraftstoff", "fuhrpark", "verwaltung", "lohn",
  "material", "lnb", "projektmanager", "unterkunft", "fahrgemeinschaft", "qm"];
const LEITUNG = ["master", "chefin"];
const ROLLEN_TEXT = readFileSync(path.join(ROOT, "src/lib/roles.js"), "utf8").split("\n");
const ROLLEN_START = ROLLEN_TEXT.findIndex((l) => /export const SCHREIB_BEREICHE/.test(l));
const ROLLEN_ZEILE = (b) => { const i = ROLLEN_TEXT.findIndex((l, j) => j > ROLLEN_START && new RegExp(`^\\s*["']?${b}["']?\\s*:`).test(l)); return i < 0 ? null : `src/lib/roles.js:${i + 1}`; };
const LOHN_BEREICHE = Object.keys(SCHREIB_BEREICHE).filter((k) => /lohn|^abschluss$|^buero$/.test(k));

// ---- 1. les fichiers (jamais un fichier de paie, jamais un banc, jamais un fichier généré) --------------------------------
const VERBOTEN = (p) => /lohn/i.test(p) || /(^|\/)(AbwesenheitenView\.jsx|woche\.js|vertretungQuelle\.js)$/.test(p);   // C8 17.12 : toute la liste de la paie
export function dateien(dir, out = []) {
  for (const n of readdirSync(dir)) {
    const f = path.join(dir, n), r = rel(f);
    if (VERBOTEN(r) || n === "__tests__" || n === "node_modules") continue;
    if (statSync(f).isDirectory()) dateien(f, out);
    else if (/\.(m?js|jsx)$/.test(n) && !/\.test\.|\.gen\./.test(n)) out.push(r);
  }
  return out;
}

// ---- 2. les fonctions serveur qui ne font que lire (stable / immutable, dernière définition) --------------------------------
function rpcNurLesen() {
  const dir = path.join(ROOT, "supabase/migrations"), art = new Map();
  for (const n of readdirSync(dir).filter((x) => x.endsWith(".sql") && !VERBOTEN(x)).sort()) {   // une migration de paie ne s'ouvre pas
    const t = readFileSync(path.join(dir, n), "utf8");
    const re = /create\s+or\s+replace\s+function\s+public\.(\w+)\s*\(([\s\S]*?)\$\$/gi;
    let m;
    while ((m = re.exec(t))) art.set(m[1], /\b(stable|immutable)\b/i.test(m[2]) ? "lesen" : "schreiben");
  }
  return art;
}

// ---- 3. découper un fichier en fonctions ----------------------------------------------------------------------------------
const KOPF = [
  /^(\s*)(?:export\s+)?(?:default\s+)?(?:async\s+)?function\s*\*?\s*([A-Za-z_$][\w$]*)\s*\(/,
  /^(\s*)(?:export\s+)?(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s*)?(?:\([^)]*\)|[A-Za-z_$][\w$]*)\s*=>/,
  /^(\s*)(?:async\s+)?([A-Za-z_$][\w$]*)\s*\([^)]*\)\s*\{\s*(?:\/\/.*)?$/,
  /^(\s*)([A-Za-z_$][\w$]*)\s*:\s*(?:async\s*)?(?:function\s*)?(?:\([^)]*\)|[A-Za-z_$][\w$]*)\s*(?:=>|\{)/,
];
const KEIN_NAME = new Set(["if", "for", "while", "switch", "catch", "return", "function", "else", "do", "try", "with", "constructor"]);
const OBJEKT = /^(?:export\s+)?(?:const|let)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:Object\.freeze\(\s*)?\{\s*$/;
export function funktionen(zeilen) {
  const fn = [];
  let objekt = null;
  zeilen.forEach((z, i) => {
    const o = z.match(OBJEKT); if (o) objekt = o[1];
    if (/^\S/.test(z) && !o && !/^\s*$/.test(z) && !/^(\}|\/\/|\/\*|\*)/.test(z)) objekt = /^(export\s+)?(const|let)\s+\w+\s*=\s*\{/.test(z) ? objekt : null;
    for (const re of KOPF) {
      const m = z.match(re);
      if (m && !KEIN_NAME.has(m[2])) { fn.push({ name: m[2], ein: m[1].length, von: i, objekt: m[1].length ? objekt : null }); break; }
    }
  });
  for (let k = 0; k < fn.length; k++) {
    let bis = zeilen.length - 1;
    for (let j = k + 1; j < fn.length; j++) if (fn[j].ein <= fn[k].ein) { bis = fn[j].von - 1; break; }
    fn[k].bis = bis;
  }
  return fn;
}
const innerste = (fn, i) => fn.filter((f) => f.von <= i && i <= f.bis).sort((a, b) => b.ein - a.ein || b.von - a.von)[0] || null;

// ---- 4. les imports (résolus) ---------------------------------------------------------------------------------------------
export function importe(datei, text, alle) {
  const out = new Set(), re = /(?:import\s[\s\S]*?from\s*|import\(\s*|export\s[\s\S]*?from\s*)["'](\.{1,2}\/[^"']+)["']/g;
  let m;
  while ((m = re.exec(text))) {
    const basis = path.posix.normalize(path.posix.join(path.posix.dirname(datei), m[1]));
    for (const k of [basis, `${basis}.js`, `${basis}.jsx`, `${basis}/index.js`]) if (alle.has(k)) { out.add(k); break; }
  }
  return out;
}

// ---- 5. le droit écrit dans le code ---------------------------------------------------------------------------------------
const RECHT_RE = [
  [/\b(?:darfSchreiben|schreibRollen|schreibRechteFehler)\(\s*["']([\w-]+)["']/, "bereich"],
  [/\brechte\.fehler\(\s*["']([\w-]+)["']/, "bereich"],
  [/\brechtOderStandard\(\s*["']([\w.-]+)["'][^)]*?\[([^\]]*)\]/, "liste"],
];
function rechtIn(zeilen, von, bis, datei) {
  for (let i = von; i <= bis; i++) for (const [re, art] of RECHT_RE) {
    const code = /^\s*(\/\/|\*|\/\*)/.test(zeilen[i]) ? "" : zeilen[i].replace(/(^|\s)\/\/.*$/, "").replace(/\/\*.*?\*\//g, "");
    const m = code.match(re);
    if (!m) continue;
    if (art === "bereich" && SCHREIB_BEREICHE[m[1]]) return { bereich: m[1], profile: [...SCHREIB_BEREICHE[m[1]].standard], zeile: i + 1, beleg: `${datei}:${i + 1}` };
    if (art === "liste") { const p = [...m[2].matchAll(/["'](\w+)["']/g)].map((x) => x[1]).filter((x) => BUERO.includes(x)); if (p.length) return { bereich: m[1], profile: p, zeile: i + 1, beleg: `${datei}:${i + 1}`, liste: true }; }
  }
  return null;
}
const istMaSchirm = (d) => /\/Ma[A-Z][^/]*\.jsx:/.test(d) || /^src\/modules\/(ma[A-Z-]|ma\/|zwillingMa\/|maTabbar)/.test(d) || /^src\/modules\/ma[-/]/.test(d);

/** Le profil métier naturel : celui dont le nom est dans le domaine ou le module ; sinon le premier hors direction. */
const NAH = { ln: "lnb", plan: "einsatzleiter", projekte: "projektmanager", kosten: "statistiker", nachtrag: "projektmanager", notation: "einsatzleiter",
  dateien: "verwaltung", antraege: "verwaltung", abwesenheit: "verwaltung", durchfuehrung: "einsatzleiter", bestaetigung: "einsatzleiter", akte: "verwaltung",
  ziele: "chefin", nachtrag_entscheiden: "chefin", entscheidung: "teamleiter", dossier: "projektmanager", anschlaege: "verwaltung", koordination: "teamleiter",
  dokumentation: "einsatzleiter", tankbeleg_zuordnung: "kraftstoff", ln_anforderung: "lnb", zeitbefund: "einsatzleiter", checkliste_abzeichnen: "qm",
  nichtkonformitaet: "qm", nichtkonformitaet_massnahme: "einsatzleiter", nichtkonformitaet_abschluss: "teamleiter", nichtkonformitaet_melden: "einsatzleiter",
  audit_mappe: "qm", qm_freigabe: "qm", urlaubkonto: "verwaltung", erloes_zuordnung: "statistiker", einsatz_freigabe: "einsatzleiter", kette: "einsatzleiter" };
/** Module (du geste, puis de l'écran) → domaine de SCHREIB_BEREICHE dont le libellé couvre ce module (lib/roles.js). */
export const MODUL_BEREICH = { chat: "nachrichten", notifications: "meldungen", tagesbericht: "koordination", dispoteam: "koordination",
  datencenter: "dateien", projektierung: "projekte", statistik: "kosten", audit: "audit_mappe", ketten: "kette", erfahrung: "erfahrung",
  ln: "ln", material: "material", einsatzsteuerung: "plan", smart: "koordination", phasec: "dateien" };
/** Fichiers partagés de src/lib : le domaine se lit dans leur chemin. */
export const PFAD_BEREICH = [[/^src\/lib\/(dokument|files)/, "dateien"], [/^src\/lib\/(zeileEinsatz|duplikation)/, "plan"],
  [/^src\/lib\/bugs947\/umbenennen/, "verwaltung"], [/^src\/lib\/erfahrung\//, "erfahrung"], [/^src\/lib\/ketten\//, "kette"]];
/** Les primitives d'écriture (le support, pas un geste) : sSet lui-même, le client Supabase. */
const PRIMITIVE = /^src\/(lib\/storage\.js|supabase\.js)$/;
/** ROUGES 1218 (pose l) : écritures qui ne sont PAS un pas d'Ablauf — les marques d'un signal V2 (lu, übernommen,
 *  ausgeführt, geprüft) que CHAQUE profil pose pour lui-même sur sa cloche (V2-RACCORD R4, table v2_signal_marken).
 *  Scannées, elles donnaient un Ablauf « v2_signalmarken » sans profil ni droit. Liste nommée, fichier par fichier.
 *  C2-ROUGES-URGENT (21.12, note C2-KONZEPT) : src/modules/v2/pilot/passage1220.js — la validation du PASSAGE du pilote V2
 *  (« Freigabe je Rolle », clé concept:v2_pilot_passage_1220 livrée AUS) : chaque rôle pose SA case de passage vers V2
 *  (profil fixé par le point, PUNKT_PROFIL, garanti par RLS). C'est une porte du pilote, pas un pas d'Ablauf métier :
 *  scannée, elle donnait un Ablauf « Passage1220 » de profil null.
 *  C2 22.12 : src/modules/v2/ansicht/pilot/losStand1222.jsx — même nature : la direction pose le Stand d'un Los L0–L7 de la V2
 *  (concept 17.4, table v2_los_stand, clé planspiel:konzept_auftrag_daten_1222 livrée AUS). Une porte du pilote, pas un pas métier. */
const KEIN_ABLAUF = /^src\/modules\/v2\/(anschluss\/SignalMarken\.jsx|pilot\/passage1220\.js|ansicht\/pilot\/losStand1222\.jsx)$/;
/** 23.12.2026 : le RENVOI d'un geste déjà fait. wartendeStatusSenden envoie, au retour du réseau, le statut que la personne a donné elle-même
 *  (statusMelden, qui reste au catalogue) ; aucun clic ne la lance. Nommée fonction par fonction : tout autre geste du fichier reste scanné.
 *  LOTS-RESTES 26.12.2026 : les deux « lauf » de lib/files.js. L'un renvoie seul les fichiers en attente (dateiWarteschlangeNachholen), l'autre est l'envoi
 *  à l'intérieur de saveFile (dateiMitDepot, réseau faible). Le geste de la personne est « Files: Save File », qui reste au catalogue (delta 20261226011200). */
const NACHSENDEN = new Set(["src/modules/antraege/checkinStatus.js#wartendeStatusSenden", "src/lib/files.js#lauf"]);
/** Écrans réservés à l'Administrator par DISPO_ALLOW (« diagnose » exclusif master) ou montés seulement dans son menu. */
const NUR_MASTER = /^src\/modules\/(diagnose|rechte|zwillingRegler\/verhalten)\//;
/** La matrice des Schreibrechte dans App.jsx : les lignes de `function rechteGesten`, trouvées par son nom (un numéro écrit en dur glisse à chaque ajout au-dessus). */
function rechteGestenOrte() {
  const z = readFileSync(path.join(ROOT, "src/legacy/App.jsx"), "utf8").split("\n"), a = z.findIndex((l) => l.startsWith("function rechteGesten(")), out = new Set();
  if (a < 0) throw new Error("code-scannen : « function rechteGesten » introuvable dans App.jsx");
  for (let i = a + 1; i < z.length && !z[i].startsWith("}") && !/^(export |async )?function /.test(z[i]); i++) out.add(`src/legacy/App.jsx:${i + 1}`);
  return out;
}
/** Écrans de session (connexion, démarrage) : chaque compte, pour lui-même. */
const SITZUNG = /^src\/(AuthGate|main)\.jsx:/;
/** Un droit que tous les profils du bureau portent : le geste est le travail de chacun pour lui-même. */
const fuerJeden = (p) => BUERO.every((x) => x === "master" || x === "chefin" || x === "lohn" || p.includes(x));
function naturProfil(recht, modul) {
  const p = recht.profile;
  if (fuerJeden(p)) return { profil: "jedes", auch: [] };
  const kandidat = [recht.bereich, NAH[recht.bereich], modul].map((x) => String(x || "").split(".")[0]).find((x) => p.includes(x));
  const ohneLeitung = p.filter((x) => !LEITUNG.includes(x));
  const haupt = kandidat || ohneLeitung[0] || (p.includes("chefin") ? "chefin" : p[0]);
  return { profil: haupt, auch: p.filter((x) => x !== haupt && !LEITUNG.includes(x)) };
}

// ---- 6. le verbe : l'ordre de vie d'un objet --------------------------------------------------------------------------------
const VERB_RANG = [
  [/^(anlegen|erstellen|neu|stellen|melden|einreichen|anfordern|hinzufuegen|erfassen|buchen|speichern|senden|upload|hochladen|create|insert|add)/i, 1],
  [/^(aendern|bearbeiten|setzen|zuordnen|zuweisen|pruefen|uebernehmen|ergaenzen|update|patch|verschieben|tauschen|planen)/i, 2],
  [/^(entscheiden|annehmen|ablehnen|freigeben|bestaetigen|genehmigen|akzeptieren|quittieren|approve)/i, 3],
  [/^(erledigen|abschliessen|schliessen|zurueck|beenden|archivieren|loeschen|entfernen|stornieren|delete|remove|wiederherstellen)/i, 4],
];
const rang = (n) => (VERB_RANG.find(([re]) => re.test(n)) || [null, 2])[1];
const wort = (n) => n.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());
const objektName = (o, datei) => {
  const b = (o || path.basename(datei).replace(/\.m?jsx?$/, "")).replace(/(Repository|Repo|Gesten|Dienst|Porten)$/i, "");
  const m = datei.split("/")[2] || "";
  return wort(b === "repository" || b === "index" || !b ? m : b);
};

// ---- 7. le scan --------------------------------------------------------------------------------------------------------------
export function scannen() {
  const liste = dateien(path.join(ROOT, "src"));
  const alle = new Set(liste);
  const text = new Map(liste.map((d) => [d, readFileSync(path.join(ROOT, d), "utf8")]));
  const zeilenVon = new Map(liste.map((d) => [d, text.get(d).split("\n")]));
  const fnVon = new Map(liste.map((d) => [d, funktionen(zeilenVon.get(d))]));
  const imp = new Map(liste.map((d) => [d, importe(d, text.get(d), alle)]));
  const importeur = new Map(liste.map((d) => [d, []]));
  for (const [d, s] of imp) for (const z of s) importeur.get(z).push(d);
  const lesenRpc = rpcNurLesen();
  const rechteGesten = rechteGestenOrte();

  // les écritures
  const SCHREIBT = /\bsSet\(|\.(?:insert|upsert)\(|\.delete\(\s*\)|\.update\(\s*[{\w]/;
  const gesten = new Map();
  for (const d of liste) {
    if (PRIMITIVE.test(d) || KEIN_ABLAUF.test(d)) continue;
    const z = zeilenVon.get(d), fn = fnVon.get(d);
    z.forEach((l, i) => {
      if (/^\s*(\/\/|\*)/.test(l)) return;
      let schreibt = SCHREIBT.test(l) && (/\bsSet\(/.test(l) || /\.from\(|supabase|\bdb\b|\bsb\b|client/.test(z.slice(Math.max(0, i - 6), i + 1).join(" ")));
      const r = l.match(/\.rpc\(\s*["'](\w+)["']/);
      if (r) schreibt = lesenRpc.get(r[1]) === "schreiben";
      if (!schreibt) return;
      const f = innerste(fn, i);
      if (!f || NACHSENDEN.has(`${d}#${f.name}`)) return;
      const k = `${d}#${f.name}@${f.von + 1}`;
      if (!gesten.has(k)) gesten.set(k, { datei: d, name: f.name, zeile: f.von + 1, von: f.von, bis: f.bis, objekt: f.objekt, schreibt: [] });
      gesten.get(k).schreibt.push(i + 1);
    });
  }

  // qui l'atteint : un écran (.jsx), par les imports, jusqu'à 5 niveaux
  const ruft = (d, name) => new RegExp(`(?:\\.|\\b)${name.replace(/\$/g, "\\$")}\\s*\\(`);
  function schirmVon(g) {
    let rand = [{ datei: g.datei, name: g.name, kette: [] }];
    const gesehen = new Set([`${g.datei}#${g.name}`]);
    for (let tiefe = 0; tiefe < 5 && rand.length; tiefe++) {
      const neu = [];
      for (const x of rand) for (const a of importeur.get(x.datei) || []) {
        const z = zeilenVon.get(a), re = ruft(a, x.name);
        for (let i = 0; i < z.length; i++) {
          if (!re.test(z[i]) || /^\s*(\/\/|\*|import\b)/.test(z[i])) continue;
          const f = innerste(fnVon.get(a), i);
          const schritt = { datei: a, zeile: i + 1, fn: f };
          if (a.endsWith(".jsx")) return { schirm: `${a}:${i + 1}`, kette: [...x.kette, schritt] };
          if (f && !gesehen.has(`${a}#${f.name}`)) { gesehen.add(`${a}#${f.name}`); neu.push({ datei: a, name: f.name, kette: [...x.kette, schritt] }); }
          break;
        }
      }
      rand = neu;
    }
    return null;
  }

  const schritte = [];
  for (const g of gesten.values()) {
    const s = g.datei.endsWith(".jsx") ? { schirm: `${g.datei}:${g.zeile}`, kette: [] } : schirmVon(g);
    if (!s) continue;   // aucune personne ne le déclenche : tâche du système, pas un geste
    const modul = g.datei.split("/")[1] === "modules" ? g.datei.split("/")[2] : g.datei.split("/")[1];
    // le droit : dans le geste, chez ses appelants, à l'écran, dans le fichier, puis le domaine du module
    const z = zeilenVon.get(g.datei);
    let recht = rechtIn(z, g.von, g.bis, g.datei), quelle = recht ? "geste" : null;
    if (!recht) for (const k of s.kette) { const f = k.fn; recht = f ? rechtIn(zeilenVon.get(k.datei), f.von, f.bis, k.datei) : null; if (recht) { quelle = "appelant"; break; } }
    if (!recht) {   // à l'écran : dans la fonction qui porte l'appel, jamais le fichier entier (legacy/App.jsx en porte des dizaines)
      const [sd, sz] = s.schirm.split(":"); const f = innerste(fnVon.get(sd), Number(sz) - 1);
      if (f) { recht = rechtIn(zeilenVon.get(sd), f.von, f.bis, sd); if (recht) quelle = "écran"; }
    }
    const sMod = s.schirm.startsWith("src/modules/") ? s.schirm.split("/")[2] : null;
    const pfad = (PFAD_BEREICH.find(([re]) => re.test(g.datei)) || [])[1];
    const domaene = (m, q) => {   // le domaine : sa ligne dans SCHREIB_BEREICHE (src/lib/roles.js) est la preuve du droit
      const b = m && (SCHREIB_BEREICHE[m] ? m : MODUL_BEREICH[m]);
      if (!recht && b && SCHREIB_BEREICHE[b]) { recht = { bereich: b, profile: [...SCHREIB_BEREICHE[b].standard], zeile: null, beleg: ROLLEN_ZEILE(b) }; quelle = q; }
    };
    domaene(modul, "module"); domaene(pfad, "chemin du fichier");
    if (!recht) { recht = rechtIn(z, 0, z.length - 1, g.datei); if (recht) quelle = "fichier"; }
    domaene(sMod, "module de l'écran");
    if (!recht && (NUR_MASTER.test(s.schirm) || rechteGesten.has(s.schirm))) { recht = { bereich: "admin", profile: ["master"], zeile: null }; quelle = "écran Administrator"; }
    if (!recht && SITZUNG.test(s.schirm)) { recht = { bereich: "meldungen", profile: [...SCHREIB_BEREICHE.meldungen.standard], zeile: null }; quelle = "session"; }
    const ma = istMaSchirm(s.schirm);
    let profil, auch = [];
    if (ma) { profil = "mitarbeiter"; quelle = quelle || "écran du Mitarbeiter"; }
    else if (recht) ({ profil, auch } = naturProfil(recht, modul));
    else profil = null;
    schritte.push({
      datei: g.datei, funktion: g.name, geste: `${g.datei}:${g.zeile}`, bis: g.bis + 1, schreibt: g.schreibt, schirm: s.schirm, modul,
      objekt: objektName(g.objekt, g.datei), objektId: `${modul}:${g.objekt || path.basename(g.datei).replace(/\.m?jsx?$/, "")}`,
      profil, auch, bereich: recht ? recht.bereich : null, rechtQuelle: quelle, rechtZeile: recht && recht.beleg ? recht.beleg : null, rechtListe: !!(recht && recht.liste),
      lohn: !!(recht && LOHN_BEREICHE.includes(recht.bereich)) || profil === "lohn",
    });
  }
  // les Abläufe : un par objet du code, pas dans l'ordre de vie
  const nachObjekt = new Map();
  for (const s of schritte) { if (!nachObjekt.has(s.objektId)) nachObjekt.set(s.objektId, []); nachObjekt.get(s.objektId).push(s); }
  const ablaeufe = [...nachObjekt.entries()].sort(([a], [b]) => (a < b ? -1 : 1)).map(([id, l]) => {
    l.sort((a, b) => rang(a.funktion) - rang(b.funktion) || (a.datei < b.datei ? -1 : a.datei > b.datei ? 1 : 0) || parseInt(a.geste.split(":")[1]) - parseInt(b.geste.split(":")[1]));
    return { id: id.replace(/[^a-z0-9]+/gi, "_").toLowerCase().slice(0, 60), name: l[0].objekt, modul: l[0].modul, schritte: l };
  });
  return { ablaeufe, schritte, gesamtSchreibend: gesten.size, dateien: liste.length };
}

// ---- 8. les sorties ----------------------------------------------------------------------------------------------------------
export function katalogJson(r) {
  const nein = [];
  const ablaeufe = r.ablaeufe.map((a) => ({
    id: a.id, name: a.name, modul: a.modul, ausloeser: `Ein Geste im Schirm ${a.schritte[0].schirm.split(":")[0].split("/").pop()}`,
    schritte: a.schritte.map((s, i) => ({ s, nr: i + 1 })).filter(({ s, nr }) => {
      if (s.lohn) { nein.push({ id: `schritt:${a.id}#${nr}`, ablauf_id: a.id, nr, titel: `${a.name}: ${wort(s.funktion)}`, grund: "lohn", text: "Lohn: nur der Titel, nie gespielt." }); return false; }
      return true;
    }).map(({ s, nr }) => ({ nr, titel: `${a.name}: ${wort(s.funktion)}`, kennung: [{ funktion_id: null, titel: `${a.name}: ${wort(s.funktion)}` }], profil: s.profil,
      ...(s.auch.length ? { auch: s.auch } : {}), bereich: s.bereich, recht: s.rechtQuelle, ...(s.rechtZeile ? { rechtZeile: s.rechtZeile } : {}), ...(s.rechtListe ? { rechtListe: true } : {}), geste: s.geste, schirm: s.schirm })),
  }));
  return { _quelle: "GÉNÉRÉ par scripts/ablaeufe-1216/code-scannen.mjs à partir du CODE (src/, supabase/migrations) — ne pas modifier à la main. Clé concept:ablaeufe_v2_1216.",
    version: "code-1216", codes: {}, ablaeufe, nicht_anwendbar: nein, hinweise: [] };
}

export function catalogueMd(r) {
  const L = [], p = (...x) => L.push(...x);
  const n = r.schritte.length;
  const proProfil = {};
  for (const s of r.schritte) proProfil[s.profil || "—"] = (proProfil[s.profil || "—"] || 0) + 1;
  const quellen = {};
  for (const s of r.schritte) quellen[s.rechtQuelle || "aucun"] = (quellen[s.rechtQuelle || "aucun"] || 0) + 1;
  p("# Catalogue des Abläufe tiré du code (ABL, 16.12.2026)", "",
    "> GÉNÉRÉ par `scripts/ablaeufe-1216/code-scannen.mjs` — ne pas modifier à la main. Règle de la Chefin : les Abläufe ne viennent que du code réel ; le responsable est un profil, jamais une personne.", "",
    "## Méthode", "",
    "- **Geste** : une fonction qui écrit (supabase `insert`/`update`/`upsert`/`delete`, une RPC que les migrations ne déclarent pas `stable`/`immutable`, ou `sSet`) et qu'un écran `.jsx` atteint par ses imports (jusqu'à 5 modules intermédiaires). Une fonction qui écrit sans écran = tâche du système, hors Planspiel.",
    "- **Schritt** = exactement un geste. **Ablauf** = les gestes d'un même objet du code (l'objet exporté, sinon le fichier), dans l'ordre de vie de leurs verbes (créer → traiter → décider → clore).",
    "- **Profil** = le droit trouvé dans le code (`darfSchreiben`, `rechte.fehler`, `rechtOderStandard`, `SCHREIB_BEREICHE` de `src/lib/roles.js`), cherché dans cet ordre : le geste ; ses appelants ; la fonction de l'écran qui porte l'appel ; le domaine du module du geste (clé de `SCHREIB_BEREICHE`, ou la table `MODUL_BEREICH` du script) ; le domaine lu dans le chemin (`PFAD_BEREICH`, fichiers partagés de `src/lib`) ; un droit écrit ailleurs dans le fichier ; le domaine du module de l'écran. Les commentaires ne comptent jamais.",
    "- Écran du Mitarbeiter → « mitarbeiter ». Écran réservé à l'Administrator (`DISPO_ALLOW` : « diagnose » exclusif, Rechte, Verhalten) → « master ». Écran de session (AuthGate) → « jedes ».",
    "- **« jedes »** : un droit que tous les profils du bureau portent (Nachrichten, Meldungen, Koordination, Dokumentation). Chacun le fait pour lui-même ; le Schritt n'est distribué à aucun Mein Zwilling (pas de doublon).",
    "- **Le profil choisi** est le profil métier du domaine (`NAH` du script) ; les autres profils qui ont le même droit, hors Leitung (master, chefin), sont notés « peut aussi ». Le responsable est toujours un profil, jamais une personne ni un compte.",
    "- Les primitives d'écriture (`src/lib/storage.js` : `sSet` lui-même, `src/supabase.js`) sont le support, pas un geste : leurs appelants le sont.",
    "- Les fichiers de paie ne sont jamais ouverts ; un geste d'un domaine de paie reste un Schritt en titre seul, gris.", "",
    "## Totaux", "",
    `| | nombre |`, `|---|---|`,
    `| fichiers lus | ${r.dateien} |`, `| fonctions qui écrivent | ${r.gesamtSchreibend} |`,
    `| gestes (atteints par un écran) = Schritte | ${n} |`, `| tâches du système (aucun écran) | ${r.gesamtSchreibend - n} |`,
    `| gestes couverts par un Ablauf | ${n} / ${n} = 100 % |`, `| Abläufe | ${r.ablaeufe.length} |`,
    `| Schritte en titre seul (paie) | ${r.schritte.filter((s) => s.lohn).length} |`, "",
    "**Où le droit a été trouvé** : " + Object.entries(quellen).map(([k, v]) => `${k} ${v}`).join(", ") + ".", "",
    "**Schritte par profil**", "", "| profil | Schritte |", "|---|---|");
  for (const k of [...BUERO, "mitarbeiter", "jedes", "—"]) if (proProfil[k]) p(`| ${k} | ${proProfil[k]} |`);
  p("");
  const nachModul = new Map();
  for (const a of r.ablaeufe) { if (!nachModul.has(a.modul)) nachModul.set(a.modul, []); nachModul.get(a.modul).push(a); }
  for (const [m, l] of [...nachModul.entries()].sort()) {
    p(`## Module ${m}`, "", "| Ablauf | Schritt | geste (fichier:ligne) | écran | profil | peut aussi | droit |", "|---|---|---|---|---|---|---|");
    for (const a of l) a.schritte.forEach((s, i) => s.lohn ? p(`| ${a.name} | ${i + 1}. ${wort(s.funktion)} (Lohn, titre seul) | — | — | lohn | — | paie : jamais lue |`) : p(`| ${a.name} | ${i + 1}. ${wort(s.funktion)} | \`${s.geste}\` | \`${s.schirm}\` | ${s.profil || "—"} | ${s.auch.join(", ") || "—"} | ${s.bereich ? `${s.bereich} (${s.rechtQuelle}${s.rechtZeile ? `, \`${s.rechtZeile}\`` : ""})` : "—"} |`));
    p("");
  }
  return L.join("\n");
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const r = scannen();
  // ABL 16.12 (rassemblement) : le catalogue du Planspiel est écrit par scripts/ablaeufe-1216/rassembler.mjs (dissections D1..D5 +
  // ce scan pour ce qu'elles ne couvrent pas encore) ; ce script n'écrit plus que son propre relevé.
  const ziele = [["docs/ablaeufe-1216/CATALOGUE-CODE.md", `${catalogueMd(r)}\n`]];
  let alt = 0;
  for (const [p, inhalt] of ziele) {
    const f = path.join(ROOT, p), ist = existsSync(f) ? readFileSync(f, "utf8") : null;
    if (process.argv.includes("--check")) { if (ist !== inhalt) { console.error(`pas à jour : ${p}`); alt++; } }
    else if (ist !== inhalt) { writeFileSync(f, inhalt); console.log(`écrit : ${p}`); }
  }
  if (alt) process.exit(1);
  const ohne = r.schritte.filter((s) => !s.profil).length;
  console.log(`code-1216 : ${r.gesamtSchreibend} fonctions qui écrivent, ${r.schritte.length} gestes (Schritte), ${r.ablaeufe.length} Abläufe, ${ohne} sans profil`);
}
