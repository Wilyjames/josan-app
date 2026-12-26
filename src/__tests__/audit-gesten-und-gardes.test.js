// ============================================================
//  AUDIT · LES GESTES QUI NE FONT RIEN, ET LES GARDES QUI CACHENT UN MANQUE
//  (ordre de Proprietaire du 11.09.2026 : « examiner toute l'app pour voir des
//   erreurs et les corriger ».)
//
//  TROIS MESURES, sur la SOURCE, sans rien deviner.
//
//  ① LE BOUTON QUI NE FAIT RIEN. Une balise `<button>` sans `onClick`, sans
//     `type="submit"`, sans `form=` : le doigt tombe dessus et il ne se
//     passe rien. C'est la forme la plus silencieuse du défaut « un bouton
//     mort ne dit rien » (banc n°191) : ici on ne juge pas le MESSAGE du
//     refus, on vérifie qu'il existe un geste. Le découpage de la balise
//     est fait accolade par accolade et chaîne par chaîne — un `onClick`
//     peut contenir des `>` (`a => b`), et une recherche du premier `>`
//     couperait la balise au milieu.
//
//  ② LE LIEN MORT. `<a href="#">` ou `href=""` : l'ancre qui ne mène nulle
//     part et qui, sur un téléphone, remonte la page en haut.
//
//  ③ LE GARDE-FOU QUI CACHE LE MANQUE. C'est la leçon écrite après six
//     unités restées inertes pendant des mois : `x.champ || {}` sur un
//     champ que PERSONNE n'écrit. Le repli rend l'écran calme et la
//     fonction morte — rien ne tombe, rien ne s'affiche, personne ne
//     cherche. Le banc relève chaque `… || {}` / `… || []` / `… ?? []` et
//     demande où ce champ est ÉCRIT : dans `src/`, ou dans les Edge
//     Functions `supabase/functions/` (la moitié serveur du même contrat,
//     écrite en TypeScript — l'oublier ferait passer `ohneRolleV2Beispiele`
//     pour un champ fantôme alors qu'il vient de `konfig/index.ts`).
//     Ce que le banc NE peut pas savoir : les formes venues d'API tierces
//     (`ev.target.files`, la réponse d'un géocodeur, `user_metadata` de
//     Supabase). Elles sont nommées une à une plus bas — nommées, donc
//     relisibles, pas noyées dans une tolérance floue.
//
//  CE QUE CES TROIS MESURES VALENT AUJOURD'HUI : zéro sur les trois, sur
//  l'arbre entier. Ce n'est pas une quittance de comportement — c'est ce
//  que la SOURCE dit, et c'est la garde qui empêche le premier.
//
//  Ce banc ne lit que des fichiers. Aucun réseau, aucune écriture.
// ============================================================
import { describe, it, expect } from "vitest";
import { readdirSync, statSync, readFileSync, existsSync } from "node:fs";   // 22.12 (C2-GARDES-RETRAIT-4) : garde de paie gardeFsStreng retirée
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ICI = dirname(fileURLToPath(import.meta.url));
const RACINE = join(ICI, "..", "..");
const SRC = join(RACINE, "src");
const EDGE = join(RACINE, "supabase", "functions");

// Ordre n°18 / règle 13:18Z : /lohn/i sur le chemin ENTIER (relatif au dépôt) écarte AVANT toute lecture ou stat — seules ces 2 exceptions exactes (« digita·lOhne », « signa·lOhne », pas de la paie) sont lues.
const LOHN_EXAKT = new Set(["src/modules/ln/digitalOhneDokument.js", "src/modules/planspiel1215/lesen/innen/signalOhneAblauf.js"]);
const lohnEcarte = (p) => { const r = String(p).replace(RACINE, "").replace(/\\/g, "/").replace(/^\//, ""); return /lohn/i.test(r) && !LOHN_EXAKT.has(r); };
function arbre(d, filtre, acc = []) {
  if (!existsSync(d)) return acc;
  for (const f of readdirSync(d)) {
    const p = join(d, f);
    if (lohnEcarte(p)) continue;
    if (statSync(p).isDirectory()) { if (/^(__tests__|node_modules)$/.test(f)) continue; arbre(p, filtre, acc); }
    else if (filtre.test(f)) acc.push(p);
  }
  return acc;
}
const court = (p) => p.replace(RACINE, "").replace(/\\/g, "/").replace(/^\//, "");

const FICHIERS = arbre(SRC, /\.(js|jsx)$/);
const JSX = FICHIERS.filter((f) => f.endsWith(".jsx"));
const TEXTE = new Map(FICHIERS.map((f) => [f, readFileSync(f, "utf8")]));

// ------------------------------------------------------------
//  LA SOURCE SANS SES COMMENTAIRES NI SES GABARITS DE CHAÎNE.
//
//  Sans cette passe, le banc rougissait sur CINQ faux : quatre `<button>`
//  cités DANS des commentaires (App.jsx ×3, UnbestaetigtBoard) — cette
//  maison explique ses défauts en recopiant la balise fautive — et un
//  cinquième dans un gabarit qui fabrique la page d'IMPRESSION du QR
//  (`onclick="window.print()"`, en minuscules : du HTML brut envoyé à une
//  autre fenêtre, pas du JSX de l'application).
//
//  On ne SUPPRIME rien : on remplace par des espaces, en gardant les
//  passages à la ligne. Les numéros de ligne restent donc ceux du fichier
//  réel — un relevé qui déplacerait les lignes ne servirait à personne.
// ------------------------------------------------------------
function nu(s) {
  const out = new Array(s.length);
  let etat = null;   // null | "//" | "/*" | '"' | "'" | "`"
  for (let i = 0; i < s.length; i++) {
    const c = s[i], d = s[i + 1];
    const garde = () => { out[i] = c === "\n" ? "\n" : " "; };
    if (etat === "//") { if (c === "\n") { etat = null; out[i] = "\n"; } else garde(); continue; }
    if (etat === "/*") { garde(); if (c === "*" && d === "/") { out[i + 1] = " "; i++; etat = null; } continue; }
    if (etat === "`") { garde(); if (c === "\\") { if (i + 1 < s.length) out[++i] = " "; } else if (c === "`") etat = null; continue; }
    if (etat === '"' || etat === "'") {
      out[i] = c;
      if (c === "\\") { if (i + 1 < s.length) out[++i] = s[i]; } else if (c === etat) etat = null;
      continue;
    }
    if (c === "/" && d === "/") { etat = "//"; garde(); continue; }
    if (c === "/" && d === "*") { etat = "/*"; garde(); continue; }
    if (c === "`") { etat = "`"; garde(); continue; }
    if (c === '"' || c === "'") { etat = c; out[i] = c; continue; }
    out[i] = c;
  }
  return out.join("");
}
const NU = new Map(FICHIERS.map((f) => [f, nu(TEXTE.get(f))]));

// ------------------------------------------------------------
//  ① Le bouton sans geste.
// ------------------------------------------------------------
/** Fin de la balise ouvrante : le premier `>` hors accolade ET hors chaîne. */
function finDeBalise(s, debut) {
  let d = 0, q = null;
  for (let j = debut; j < s.length; j++) {
    const c = s[j];
    if (q) { if (c === q && s[j - 1] !== "\\") q = null; continue; }
    if (c === '"' || c === "'" || c === "`") { q = c; continue; }
    if (c === "{") d++;
    else if (c === "}") d--;
    else if (c === ">" && d === 0) return j;
  }
  return -1;
}

function boutonsSansGeste() {
  const out = [];
  for (const f of JSX) {
    const s = NU.get(f);
    let i = 0;
    while ((i = s.indexOf("<button", i)) >= 0) {
      const fin = finDeBalise(s, i + 7);
      if (fin < 0) break;
      const balise = s.slice(i, fin + 1);
      if (!/onClick|onPointer|onMouseDown|type\s*=\s*["']submit|form\s*=|\sdisabled(?=[\s>/])/.test(balise))   // 27.10.2026 : un bouton grisé À DEMEURE (`disabled` sans expression : « Einladen » sans courriel, « Diese Woche keine Einsätze ») dit un état, il ne promet pas de geste — le balayage, aveugle après App.jsx:17484 (balise jamais fermée, lexème désaligné), ne les voyait pas
        out.push(court(f) + ":" + s.slice(0, i).split("\n").length + " " + balise.replace(/\s+/g, " ").slice(0, 90));
      i = fin + 1;
    }
  }
  return out;
}

// ------------------------------------------------------------
//  ③ Le champ jamais écrit.
// ------------------------------------------------------------
/** Tout nom qui peut SERVIR de clef quelque part : clef d'objet littéral
 *  (`nom:` ou `"nom":`), affectation (`.nom =`, `["nom"] =`), et tout nom
 *  DÉCLARÉ — car `{ unmatched }` est un raccourci dont la clef vaut le nom
 *  de la variable. Sans ce dernier cas, un tiers des champs du dépôt
 *  passeraient pour des fantômes. */
function nomsEcrits() {
  const S = new Set();
  const sources = [...TEXTE.values(), ...arbre(EDGE, /\.(ts|js)$/).map((f) => readFileSync(f, "utf8"))];
  for (const s of sources) {
    for (const m of s.matchAll(/(?:^|[\s{,])([a-zA-Z_$][\w$]*)\s*:/gm)) S.add(m[1]);
    for (const m of s.matchAll(/["']([a-zA-Z_$][\w$]*)["']\s*:/g)) S.add(m[1]);
    for (const m of s.matchAll(/\.\s*([a-zA-Z_$][\w$]*)\s*=[^=]/g)) S.add(m[1]);
    for (const m of s.matchAll(/(?:^|[\s{,])async\s+([a-zA-Z_$][\w$]*)\s*\([^)]*\)\s*\{/gm)) S.add(m[1]);   // la forme courte `{ async planWa() { … } }` écrit aussi son champ (26.12 : fragen-quellen/grund.js)
    for (const m of s.matchAll(/\[\s*["']([a-zA-Z_$][\w$]*)["']\s*\]\s*=/g)) S.add(m[1]);
    for (const m of s.matchAll(/(?:const|let|var|function)\s+([a-zA-Z_$][\w$]*)/g)) S.add(m[1]);
  }
  return S;
}

/** Formes qui ne viennent PAS de la maison : le banc ne peut pas y lire un
 *  champ écrit, et ce n'est pas un manque. Chacune est nommée. */
const ETRANGERS = new Set([
  "files",          // ev.target.files — FileList du navigateur
  "properties",     // GeoJSON du géocodeur photon
  "features",       // GeoJSON du géocodeur photon
  "address",        // réponse Nominatim `addressdetails=1` (lib/geo.js#adresseAusNominatim, ced4a6a73)
  "user_metadata",  // session Supabase
  "addedNodes",     // MutationRecord.addedNodes du DOM (NodeList) — lib/iphone17.js lit les mutations de son MutationObserver (10.12)
  "children",       // Element.children du DOM (HTMLCollection) — tutorial/hostGesten.js cherche le <summary> d'un <details>
  "cssRules",       // CSSGroupingRule.cssRules du navigateur (CSSRuleList) — planspielFassung/team/schmal.js lit les feuilles de style déjà posées (25.12)
  "faehigkeiten",   // 15.12 · PLANSPIEL 1215 : champs des DONNÉES du concept de la ville (planspiel.gen.js, JSON embarqué
  "anschluesse",    //  par scripts/planspiel-1215/app-bauen.mjs, clés entre guillemets) : écrits dans ce JSON, pas par la maison
  "andereFunktionen", // forme d'ENTRÉE de l'Excel Stundenzettel (kopf : funktionen, andereFunktionen…), contrat écrit à
                      // lohn/stundenzettelRegel.js#stundenzettelPruefen (en-tête) : l'objet vient de la feuille lue, pas de la maison
]);

/** Champs écrits par le SERVEUR en SQL (RPC dans supabase/migrations/) : le
 *  banc ne lit pas le SQL, donc chacun est nommé avec sa preuve — la
 *  migration et la ligne qui le posent — et la preuve est RELUE ci-dessous :
 *  une preuve qui ne dit plus le champ fait tomber le banc, au lieu de
 *  laisser une garde sur un champ devenu fantôme.
 *  06.11.2026 · K3 (décision de la coordination) : `glocke_senden` rend
 *  `umgeleitet` et `ohne_empfaenger` (lus par notifications/maMeldung.js). */
const SERVEUR_SQL = new Map([
  ["umgeleitet",      ["supabase/migrations/20261031123600_qcm_e1_glocke_absender_tor.sql", 320]],
  ["ohne_empfaenger", ["supabase/migrations/20261031123600_qcm_e1_glocke_absender_tor.sql", 319]],
  // 08.11.2026 · MA-DESIGN (A 11:28Z) : `team_fuer_dich_lesen` rend `faelligkeit` (team_faelligkeit(a.frist) : gruppe,
  // ueberfaellig, etikett), lu par chat/maKanaele/todoKarten.js:59.
  ["faelligkeit",     ["supabase/migrations/20261108203000_team_anforderungen.sql", 435]],
  // 13.11.2026 · train 37 (s-rouges37) : T25 v3, `wiederherstellung_pruefen` rend `monate_geoeffnet` et `freigaben_entfernt`
  // (lus par lib/backup.js et diagnose/wiederherstellungRueckfrage.js).
  // 22.12.2026 · C2-KONZEPT-RECHTE P1 : la lecture des Rechte je Baustelle rend `immer_offen` (lu par rechte/baustellenJeKonto.js).
  ["immer_offen", ["supabase/migrations/20261222150000_rechte_je_baustelle_1222.sql", 80]],
  ["monate_geoeffnet",   ["supabase/migrations/20261112431310_t25_wiederherstellung_spalten_benannt.sql", 72]],
  ["freigaben_entfernt", ["supabase/migrations/20261112431310_t25_wiederherstellung_spalten_benannt.sql", 72]],   // C.rel-cets m1 : la ligne de team_fuer_dich_lesen (l.421), pas celle de team_anforderungen_lesen (l.400)
  // 28.11.2026 · M3 audit KV : `ersetzt_datei_ids` est une COLONNE de kraftstoff_beleg_stellvertretend (text[] NOT NULL,
  // posée par kraftstoff_beleg_stellvertretend_protokollieren), lue par select("*") (belegStellvertretend.js#protokollLesen)
  // et repliée sur [] dans BelegStellvertretend.jsx (lignes injectées : banc, démo). La preuve est la DÉFINITION de colonne.
  ["ersetzt_datei_ids", ["supabase/migrations/20261127140000_kraftstoff_beleg_stellvertretend.sql", 73, "spalte"]],
  // 01.12.2026 · M9 train63-bancs (demande M3) : `netz_zwilling_verlauf` rend, par fonction, `ohne_traeger` et
  // `ohne_vertretung` (listes de jours, coalesce … '[]'), lus par lib/zwilling/reglerSimulation.js et
  // tagesbericht/netzSteuerung.js. Repliés sur [] côté client pour la forme AUS (clé verlauf éteinte : pas de verlauf).
  ["ohne_traeger",    ["supabase/migrations/20261201003000_netz_zwilling_verlauf.sql", 86]],
  ["ohne_vertretung", ["supabase/migrations/20261201003000_netz_zwilling_verlauf.sql", 88]],
  // 13.12.2026 · Z1 HF3 (relevé t3) : `zwilling_vertretung_last` rend `je_profil` (nombre de lignes par profil, coalesce
  // … '{}'), que `zwilling_szenario_vorschau` renvoie sous `heute` et `simuliert` ; lu par leitstand/simulator.js,
  // reglerPremium/modell.js et lib/assistent/wissen/szenario.js. Le repli {} côté client ne sert qu'à la forme d'un refus.
  ["je_profil",       ["supabase/migrations/20261213090000_zwilling_regler.sql", 571]],
  // 22.12.2026 · « Rechte je Baustelle » : v2_baustelle_rechte_lesen_1222 rend `immer_offen` (jsonb_agg des comptes, coalesce … '[]'),
  // lu par rechte/baustellenJeKonto.js.
  ["immer_offen",     ["supabase/migrations/20261222150000_rechte_je_baustelle_1222.sql", 80]],
]);
function preuveServeur(champ) {
  const p = SERVEUR_SQL.get(champ);
  if (!p) return false;
  const chemin = join(RACINE, p[0]);
  if (!existsSync(chemin)) return false;
  const ligne = readFileSync(chemin, "utf8").split("\n")[p[1] - 1] || "";
  if (p[2] === "spalte") return new RegExp("^\\s*" + champ + "\\s+[a-z]").test(ligne);   // colonne d'une table : « nom type … »
  return new RegExp("'" + champ + "'\\s*,").test(ligne);
}

/** Champs écrits par la PAIE : depuis C 1219d (gardeFsStreng), le banc écarte les fichiers paie par leur NOM avant
 *  toute lecture, donc il ne peut plus moissonner ce qu'ils écrivent. Chacun est nommé ici avec une preuve HORS paie
 *  — fichier et ligne qui nomment le champ comme sortie du calcul de paie — et la preuve est RELUE : une ligne qui ne
 *  dit plus le champ fait tomber le banc. 19.12.2026 · K-ROUGES-C (App.jsx:16734, garde `v.katTage||{}` / `v.katJe||{}`). */
const PAIE_ECRITS = new Map([
  ["katTage", ["src/__tests__/vt-lns/welt/vt-lns-orakel.test.js", 663]],                                       // « gardées par `berechneLohnMonat` (`katTage`) »
  ["katJe",   ["src/__tests__/agenten-konf2-S15-die-freigabe-verlor-den-ausgeschiedenen.test.js", 145]],   // expect(A.katJe.krank).toEqual(…) sur la sortie du calcul
]);
function preuvePaie(champ) {
  const p = PAIE_ECRITS.get(champ);
  if (!p || lohnEcarte(p[0])) return false;
  const chemin = join(RACINE, p[0]);
  if (!existsSync(chemin)) return false;
  const ligne = readFileSync(chemin, "utf8").split("\n")[p[1] - 1] || "";
  return new RegExp("\\b" + champ + "\\b").test(ligne);
}

/** Champs remplis par une SOURCE nommée : le lecteur de Josan reçoit `q[nom]`, et la clef est le nom d'une méthode (`async nom() {`), que la
 *  moisson des clefs ne lit pas. Chacun est nommé avec le fichier de sa source, et la source est RELUE. 24.12.2026 */
const QUELLEN_METHODEN = new Map([["maVerfuegbar", "src/modules/assistent/wissen/fragen-quellen/kommunikation.js"]]);
function preuveQuelle(champ) {
  const p = QUELLEN_METHODEN.get(champ);
  return !!p && existsSync(join(RACINE, p)) && new RegExp("^\\s*async " + champ + "\\s*\\(", "m").test(readFileSync(join(RACINE, p), "utf8"));
}

function gardesSurChampFantome(ecrits) {
  const out = [];
  for (const f of FICHIERS) {
    const lignes = NU.get(f).split("\n");
    lignes.forEach((l, i) => {
      const t = l.trim();
      if (t.startsWith("//") || t.startsWith("*")) return;
      for (const m of l.matchAll(/\.\s*([a-zA-Z_$][\w$]*)\s*(?:\|\||\?\?)\s*(?:\{\s*\}|\[\s*\])/g)) {
        if (ecrits.has(m[1]) || ETRANGERS.has(m[1]) || preuveServeur(m[1]) || preuvePaie(m[1]) || preuveQuelle(m[1])) continue;
        out.push(court(f) + ":" + (i + 1) + " champ « " + m[1] + " » — " + t.slice(0, 90));
      }
    });
  }
  return out;
}

describe("AUDIT · les champs écrits par le serveur ont une preuve relue", () => {
  it("chaque champ de SERVEUR_SQL est posé à la ligne nommée de sa migration", () => {
    const sans = [...SERVEUR_SQL.keys()].filter((c) => !preuveServeur(c));
    expect(sans, "preuve absente ou périmée : " + sans.join(", ")).toEqual([]);
  });
});

describe("AUDIT · les champs écrits par la paie ont une preuve relue hors paie", () => {
  it("chaque champ de PAIE_ECRITS est nommé à la ligne dite, dans un fichier qui n'est pas de la paie", () => {
    const sans = [...PAIE_ECRITS.keys()].filter((c) => !preuvePaie(c));
    expect(sans, "preuve absente ou périmée : " + sans.join(", ")).toEqual([]);
  });
  it("contre-épreuve : une preuve périmée ou un champ inconnu ne passent pas", () => {
    expect(preuvePaie("katTageX")).toBe(false);
    expect(PAIE_ECRITS.size).toBe(2);
  });
});

describe("AUDIT · aucun geste mort à l'écran", () => {
  it("le balayage voit bien l'arbre — sinon il rendrait vert sur rien", () => {
    expect(FICHIERS.length).toBeGreaterThan(150);
    expect(JSX.length).toBeGreaterThan(80);
  });

  it("① chaque <button> porte un geste", () => {
    const morts = boutonsSansGeste();
    expect(morts, morts.length + " bouton(s) sans onClick ni submit : " + morts.join(" | ")).toEqual([]);
  });

  it("② aucun lien ne mène à « # » ni au vide", () => {
    const liens = [];
    for (const f of JSX) NU.get(f).split("\n").forEach((l, i) => {
      if (/<a\s[^>]*href\s*=\s*["'](#|)["']/.test(l))
        liens.push(court(f) + ":" + (i + 1) + " " + l.trim().slice(0, 90));
    });
    expect(liens, "lien(s) mort(s) : " + liens.join(" | ")).toEqual([]);
  });

  it("② bis aucun onClick n'est une coquille vide", () => {
    const vides = [];
    for (const f of JSX) NU.get(f).split("\n").forEach((l, i) => {
      if (/onClick\s*=\s*\{\s*(?:\(\s*\)\s*=>\s*\{\s*\}|undefined|null)\s*\}/.test(l))
        vides.push(court(f) + ":" + (i + 1) + " " + l.trim().slice(0, 90));
    });
    expect(vides, "onClick vide(s) : " + vides.join(" | ")).toEqual([]);
  });
});

describe("AUDIT · aucun garde-fou ne cache un manque", () => {
  it("③ tout champ replié sur {} ou [] est écrit quelque part", () => {
    const ecrits = nomsEcrits();
    // la moisson doit être plausible : une moisson vide rendrait ce banc
    // rouge partout, une moisson trop large le rendrait vert sur tout.
    expect(ecrits.size).toBeGreaterThan(2000);
    const fantomes = gardesSurChampFantome(ecrits);
    expect(fantomes,
      fantomes.length + " garde(s) sur un champ que personne n'écrit : " + fantomes.join(" | ")).toEqual([]);
  });
});
