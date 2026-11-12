// ============================================================
//  LAUF 4 · LE BILAN ET LA JOURNÉE DE CHAQUE PROFIL (Wortlaut 545).
//
//  Concept : docs/KONZEPT-VOLLUNTERNEHMENSTEST-LAUF-4-2026-10-11.md, §3 bis,
//  §3 ter (point 4 : la journée d'un profil se lit d'un bloc), §4.3 (le
//  comparateur et ses classes), §7 (les jalons de l'oracle), §11 (les
//  critères de fin). La forme des documents rendus est décrite dans
//  docs/AUTOPILOT/VT2609/LAUF-4/BILAN-VORLAGE.md.
//
//  CE QUE L'OUTIL LIT, pour un jour ou pour tout le lauf, sous
//  docs/AUTOPILOT/VT2609/LAUF-4/ :
//    drehbuch/<jour>.<quelle>.json   les gestes (liesDrehbuch, geste-schema.mjs)
//    BEWEIS-BANC-<jour>.jsonl        les preuves du banc (lot K2)
//    BEWEIS-<jour>.jsonl             les preuves de l'écran (lot K9, format du LAUF 2)
//    VERGLEICH-<jour>.json           le comparateur (lot K2) : PASS, A, B, C, I, M
//    VOLUMEN-<jour>.json             le volume de la base, début et fin du jour
//    DECKUNG-PLAN-LAUF-4.json        le plan de couverture (lot K11)
//    LIENS-LAUF-4.json               les liens entre modules (lot K1)
//    PROFILE-LAUF-4.json             le travail de chaque profil (lot K10)
//  Les trois registres du lauf se cherchent d'abord dans LAUF-4/, puis dans
//  le dossier VT2609 (le §14 du concept les y range).
//
//  CE QU'IL ÉCRIT : LAUF-4/BILAN-<jour>.md, et à la fin LAUF-4/BILAN-LAUF-4.md.
//
//  TROIS RÈGLES DE LECTURE, gardées du bilan du LAUF 2 et durcies :
//   1. un geste rejoué garde son DERNIER verdict, ligne par ligne de preuve ;
//   2. un geste sans ligne de preuve n'est jamais vert : il est « non joué »,
//      compté à part, et un PASS qui ne porte aucune preuve dans sa ligne
//      est un « vert sans preuve », pas un vert ;
//   3. un inconnu se dit inconnu, jamais zéro : une source absente rend
//      « inconnu », pas un nombre.
//
//  L'outil ne joue rien, n'écrit dans aucune base, n'ouvre aucun navigateur.
//
//    node scripts/v10/lauf4/bilan.mjs                    (les 21 jours, les 7 jours d'hiver, et le bilan du lauf)
//    node scripts/v10/lauf4/bilan.mjs --tag 2026-12-24   (un jour, fenêtre ou hiver)
//    options : --dir <dossier LAUF-4> --drehbuch <dossier> --aus <dossier de sortie>
//              --voll (le bilan du lauf porte aussi chaque journée entière)
//              --stdout (affiche au lieu d'écrire)
// ============================================================
import { readFileSync, existsSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { liesDrehbuch, FENSTER, WINTERTAGE, PROFILE, QUELLEN, RACINE } from "./geste-schema.mjs";
import { dekodieren } from "./liens-format.mjs";

export const LAUF4_DIR = join(RACINE, "docs", "AUTOPILOT", "VT2609", "LAUF-4");
export const GATE_SWEEP = join(RACINE, "src", "diagnose", "gate-sweep.json");

/** Les classes du comparateur (§4.3), et ce que chacune désigne. */
export const KLASSEN = Object.freeze(["PASS", "A", "B", "C", "I", "M"]);
export const KLASSEN_SINN = Object.freeze({
  PASS: "oracle, banc et écran égaux",
  A: "la logique : le banc diffère de l'oracle",
  B: "l'affichage ou le chemin des tables : le banc égale l'oracle, l'écran lit autre chose",
  C: "le serveur : la base laisse passer ce que le banc refuse, ou refuse ce que le banc accepte",
  I: "l'outil : la recette n'a pas pu lire, cause nommée",
  M: "le monde ne porte pas l'objet",
});
/** L'état du comparateur quand un témoin manque encore : ni une classe, ni un PASS. */
export const OFFEN = "OFFEN";

/** Une classe A, B ou C est un défaut de l'app (§4.3), même quand un côté dit vrai. */
export const DEFAUT_APP = Object.freeze(["A", "B", "C"]);

/** Les jalons de l'oracle à l'écran (§7, point 3) ; au banc, chaque soir. */
export const JALONS_ECRAN = Object.freeze(["2026-11-30", "2026-12-05", "2026-12-09", "2026-12-16"]);

/** Les dix-sept chaînes : T1 à T14 du LAUF 3 (§6), T15 à T17 du LAUF 4 (§3 bis). */
export const KETTEN = Object.freeze({
  T1: "Une Schicht, un chiffre, huit écrans",
  T2: "Le plan qui se corrige",
  T3: "Le carburant, du plan à la paie",
  T4: "Le matériel ne ment pas",
  T5: "L'absence qui cogne partout",
  T6: "Le document obligatoire",
  T7: "La qualité, de l'écart à l'efficacité",
  T8: "Le mois qui se ferme",
  T9: "Le lit, le contrat et le trajet",
  T10: "Le véhicule qui traverse tout",
  T11: "Diriger et documenter",
  T12: "Josan comprend et agit",
  T13: "Apprendre, naviguer, survivre",
  T14: "Seize paires d'yeux",
  T15: "La fin d'un chantier",
  T16: "Le nouvel Auftrag",
  T17: "Une personne arrive, une autre part",
});

/** Le verdict d'un côté (banc ou écran), du pire au meilleur. */
export const STATUTS = Object.freeze({
  FAIL: { rang: 12, mot: "rouge" },
  FEHLER: { rang: 11, mot: "outil en échec" },          // le joueur du banc (K2) n'a pas pu jouer le geste
  BLOCKED: { rang: 10, mot: "bloqué" },
  MONDE: { rang: 9, mot: "monde sans l'objet" },        // le banc (K2) : le monde ne porte pas l'objet du geste
  SANS_PREUVE: { rang: 8, mot: "vert sans preuve" },
  OHNE: { rang: 7, mot: "sans verdict" },
  FREI: { rang: 6, mot: "libre, sans verdict" },
  SKIP: { rang: 5, mot: "sauté" },
  NICHT_SPIELBAR: { rang: 4, mot: "non jouable" },
  NICHT_GESPIELT: { rang: 3, mot: "non joué" },
  PASS: { rang: 1, mot: "vert" },
});

// ------------------------------------------------------------------
//  Le texte : ni tiret long, ni ligne de liste à tiret (règle de le propriétaire).
// ------------------------------------------------------------------

/** Rend un texte venu d'une source sur une ligne, sans tiret long, coupé à `max`. */
export function sauber(s, max = 0) {
  let t = String(s ?? "")
    .replace(/\s*[—–―‒]\s*/g, ", ")
    .replace(/\s+/g, " ")
    .trim();
  if (max && t.length > max) t = t.slice(0, max - 1).trimEnd() + "…";
  return t;
}

/** Une cellule de tableau : texte propre, barres échappées. */
function zelle(s, max = 0) {
  return sauber(s, max).replace(/\|/g, "\\|");
}

/** Les fautes de forme d'un document : tiret long, ligne de liste à tiret. */
export function prosaFehler(md) {
  const f = [];
  String(md).split("\n").forEach((z, i) => {
    if (/[—–―‒]/.test(z)) f.push(`ligne ${i + 1} : tiret long`);
    if (/^\s*[-*+]\s/.test(z)) f.push(`ligne ${i + 1} : ligne de liste à tiret`);
    if (/^\s*-{3,}\s*$/.test(z)) f.push(`ligne ${i + 1} : filet de tirets`);
  });
  return f;
}

/** Un nombre, ou « inconnu » ; jamais un zéro inventé. */
export function zahl(n) {
  return n === null || n === undefined || Number.isNaN(n) ? "inconnu" : String(n);
}

// ------------------------------------------------------------------
//  La fenêtre et les jours.
// ------------------------------------------------------------------

/** Les jours de la fenêtre, du 26.11 au 16.12.2026 (21 jours). */
export function fensterTage(von = FENSTER.von, bis = FENSTER.bis) {
  const out = [];
  const d = new Date(von + "T12:00:00Z");
  const fin = new Date(bis + "T12:00:00Z");
  while (d <= fin) { out.push(d.toISOString().slice(0, 10)); d.setUTCDate(d.getUTCDate() + 1); }
  return out;
}

/**
 * La fenêtre complète que le bilan accepte (décision Porte 5, §4) : les 21
 * jours, puis les sept jours d'hiver ciblés (WINTERTAGE de geste-schema.mjs),
 * qui ne sont pas numérotés « jour N » (ils ne se suivent pas, et ne sont
 * pas comptés dans les trois semaines).
 */
export function tageMitWinter() {
  return [...fensterTage(), ...WINTERTAGE];
}

const JOURS_SEMAINE = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
function jourLisible(tag) {
  const d = new Date(tag + "T12:00:00Z");
  const n = fensterTage().indexOf(tag);
  return `${JOURS_SEMAINE[d.getUTCDay()]} ${tag.slice(8, 10)}.${tag.slice(5, 7)}.${tag.slice(0, 4)}${n >= 0 ? `, jour ${n + 1}` : WINTERTAGE.includes(tag) ? ", jour d'hiver" : ""}`;
}

function jourCourt(tag, annee = false) {
  return `${tag.slice(8, 10)}.${tag.slice(5, 7)}${annee ? `.${tag.slice(0, 4)}` : ""}`;
}

// ------------------------------------------------------------------
//  La lecture des sources. Absent, illisible et vide sont trois états.
// ------------------------------------------------------------------

export function liesJsonl(datei) {
  if (!existsSync(datei)) return { absent: true, datei };
  let text;
  try { text = readFileSync(datei, "utf8"); } catch (e) { return { fehler: e.message, datei }; }
  const lignes = [];
  let illisibles = 0;
  for (const z of text.split(/\r?\n/)) {
    if (!z.trim()) continue;
    try { lignes.push(JSON.parse(z)); } catch { illisibles++; }
  }
  return { lignes, illisibles, datei };
}

export function liesJson(datei) {
  if (!existsSync(datei)) return { absent: true, datei };
  try { return { inhalt: JSON.parse(readFileSync(datei, "utf8")), datei }; }
  catch (e) { return { fehler: e.message, datei }; }
}

function liesJsonErste(dateien) {
  for (const d of dateien) { const r = liesJson(d); if (!r.absent) return r; }
  return { absent: true, datei: dateien[0] };
}

/** La porte vers son module, d'après gate-sweep.json (porte exacte, puis repository). */
export function torModulKarte(gate) {
  const m = new Map();
  const tore = gate && gate.inhalt && Array.isArray(gate.inhalt.tore) ? gate.inhalt.tore : [];
  for (const t of tore) {
    if (t.porte && t.modul) m.set(t.porte, t.modul);
    if (t.repository && t.modul && !m.has(t.repository)) m.set(t.repository, t.modul);
  }
  return m;
}

/** Lit toutes les sources d'un dossier LAUF-4 ; rien n'est interprété ici. */
export function liesQuellen({ dir = LAUF4_DIR, drehbuchDir, tage = tageMitWinter(), gateSweep = GATE_SWEEP } = {}) {
  const { gesten, fehler } = liesDrehbuch(drehbuchDir || join(dir, "drehbuch"));
  const parJour = (muster, leser) => Object.fromEntries(tage.map((t) => [t, leser(join(dir, muster.replace("<jour>", t)))]));
  const registre = (nom) => liesJsonErste([join(dir, nom), join(dirname(dir), nom)]);
  // Le registre des liens est écrit en forme compacte (liens-format.mjs) : on rend la forme de toujours.
  const registreLiens = (nom) => {
    const q = registre(nom);
    if (!q.inhalt) return q;
    try { return { ...q, inhalt: dekodieren(q.inhalt) }; } catch (e) { return { fehler: e.message, datei: q.datei }; }
  };
  return {
    dir,
    tage,
    gesten,
    schemaFehler: fehler,
    banc: parJour("BEWEIS-BANC-<jour>.jsonl", liesJsonl),
    ecran: parJour("BEWEIS-<jour>.jsonl", liesJsonl),
    vergleich: parJour("VERGLEICH-<jour>.json", liesJson),
    volumen: parJour("VOLUMEN-<jour>.json", liesJson),
    deckung: registre("DECKUNG-PLAN-LAUF-4.json"),
    liens: registreLiens("LIENS-LAUF-4.json"),
    profile: registre("PROFILE-LAUF-4.json"),
    torModul: torModulKarte(liesJson(gateSweep)),
  };
}

// ------------------------------------------------------------------
//  Le verdict d'un côté, pour un geste.
// ------------------------------------------------------------------

const STATUT_MOTS = {
  PASS: "PASS", OK: "PASS", GRUEN: "PASS", VERT: "PASS", GREEN: "PASS",
  FAIL: "FAIL", ROT: "FAIL", ROUGE: "FAIL", RED: "FAIL",
  BLOCKED: "BLOCKED", BLOQUE: "BLOCKED", BLOCKIERT: "BLOCKED",
  OHNE: "OHNE", FREI: "FREI",
  SKIP: "SKIP", SKIPPED: "SKIP", SAUTE: "SKIP", "SAUTÉ": "SKIP",
  // Le joueur du banc du lot K2 (banc/spieler.mjs) écrit `verdict` : PASS,
  // FAIL, FEHLER (l'outil), MONDE (le monde) ou NICHT_SPIELBAR.
  FEHLER: "FEHLER", MONDE: "MONDE", WELT: "MONDE", NICHT_SPIELBAR: "NICHT_SPIELBAR",
};

function statutDerZeile(l) {
  let s = l.statut ?? l.status ?? l.verdict ?? l.urteil;
  if ((s === undefined || s === null) && typeof l.ok === "boolean") s = l.ok ? "PASS" : "FAIL";
  return STATUT_MOTS[String(s ?? "").trim().toUpperCase()] || "OHNE";
}

/** Les champs qui portent une preuve dans une ligne (au banc ou à l'écran). */
export const BEWEIS_FELDER = Object.freeze([
  "lu", "gelesen", "lesen", "werte", "messung", "beweis", "be", "anker", "ergebnis", "basis", "assertions", "kontrollen",
]);

function beweisDerZeile(l) {
  if (Array.isArray(l.assertions) && l.assertions.some((a) => a && a.ok === false)) return "contredit";
  for (const k of BEWEIS_FELDER) {
    const v = l[k];
    if (v === undefined || v === null) continue;
    if (Array.isArray(v) ? v.length > 0 : typeof v === "object" ? Object.keys(v).length > 0 : String(v) !== "") return "ok";
  }
  return "sans";
}

/** Les lignes d'un même geste se distinguent par recette, joueur, contrôle et voie. */
function unterSchluessel(l) {
  return [l.rezept, l.spieler, l.kontrolle, l.weg, l.essai].map((x) => (x === undefined || x === null ? "" : String(x))).join("|");
}

/**
 * Le verdict d'un côté pour un geste : la dernière ligne de chaque sous-clef
 * gagne ; puis le pire des sous-verdicts. Sans ligne, le geste est « non
 * joué » (ou « non jouable » s'il le déclare, avec son motif) ; jamais vert.
 */
export function seitenUrteil(zeilen, geste, seite) {
  if (!zeilen || !zeilen.length) {
    const s = geste && geste[seite];
    if (s && s.spielbar === false) return { statut: "NICHT_SPIELBAR", grund: sauber(s.motif || ""), zeilen: 0 };
    return { statut: "NICHT_GESPIELT", grund: "", zeilen: 0 };
  }
  const letzte = new Map();
  for (const l of zeilen) letzte.set(unterSchluessel(l), l);
  let pire = null;
  for (const l of letzte.values()) {
    let statut = statutDerZeile(l);
    let grund = sauber(l.grund ?? l.motif ?? l.ursache ?? "");
    if (statut === "PASS") {
      const b = beweisDerZeile(l);
      if (b === "contredit") { statut = "FAIL"; grund = "vert contredit par ses propres assertions"; }
      else if (b === "sans") { statut = "SANS_PREUVE"; grund = "PASS sans aucune preuve dans la ligne"; }
    }
    if (!pire || STATUTS[statut].rang > STATUTS[pire.statut].rang) pire = { statut, grund };
  }
  return { ...pire, zeilen: letzte.size };
}

function istOrakelZeile(l) {
  const art = String(l.art ?? l.typ ?? l.kind ?? "").toLowerCase();
  return art === "orakel" || art === "oracle" || /\|orakel$/.test(String(l.id || ""));
}

/** Le jugement de l'oracle, normalisé : { geprueft, gleich } ou null. */
function orakelNorm(o) {
  if (!o || typeof o !== "object") return null;
  const geprueft = o.geprueft ?? o.werte ?? o.total ?? o.gesamt ?? null;
  const gleich = o.gleich ?? o.ok ?? o.juste ?? o.pass ?? null;
  const geschlossen = o.geschlossen ?? o.ferme ?? null;
  if (typeof geprueft === "number" && typeof gleich === "number") {
    // Rien à juger n'est ni fermé ni ouvert : aucune valeur ne cite l'oracle.
    if (geprueft === 0) return { geprueft: 0, gleich: 0, geschlossen: null };
    return { geprueft, gleich, geschlossen: geschlossen ?? gleich === geprueft };
  }
  if (typeof geschlossen === "boolean") return { geprueft: null, gleich: null, geschlossen };
  return null;
}

/**
 * L'oracle d'un jour, tiré des entrées du comparateur du lot K2 : chaque
 * entrée porte `orakel.werte` (les valeurs du geste, avec le chemin
 * d'oracle qu'elles citent) et `banc.verdict`. Au banc, un geste qui cite
 * l'oracle et que le banc a pu jouer (ni MONDE, ni FEHLER, ni NICHT_SPIELBAR)
 * est jugé ; il est égal à l'oracle s'il n'est pas classé A. À l'écran, un
 * geste classé PASS, B ou C est jugé ; il est égal s'il est PASS (un A
 * s'arrête au banc, un I ou un M ne lit rien). Rend null si les entrées ne
 * portent pas cette forme.
 */
export function orakelAusVergleich(eintraege) {
  if (!Array.isArray(eintraege) || !eintraege.some((e) => e && e.orakel && typeof e.orakel === "object")) return null;
  const zitiert = eintraege.filter((e) => e && e.orakel && Array.isArray(e.orakel.werte) && e.orakel.werte.some((w) => w && w.orakel));
  const kl = (e) => klasseNorm(e);
  const bancGeprueft = zitiert.filter((e) => e.banc && !["MONDE", "FEHLER", "NICHT_SPIELBAR"].includes(e.banc.verdict));
  const ecranGeprueft = zitiert.filter((e) => ["PASS", "B", "C"].includes(kl(e)));
  const z = zitiert.length;
  return {
    banc: { zitiert: z, geprueft: bancGeprueft.length, gleich: bancGeprueft.filter((e) => kl(e) !== "A").length, geschlossen: bancGeprueft.length ? bancGeprueft.every((e) => kl(e) !== "A") : null },
    ecran: { zitiert: z, geprueft: ecranGeprueft.length, gleich: ecranGeprueft.filter((e) => kl(e) === "PASS").length, geschlossen: ecranGeprueft.length ? ecranGeprueft.every((e) => kl(e) === "PASS") : null },
  };
}

/**
 * Les contrôles du Gate Sweep joués avec un geste : la forme du banc du lot
 * K2 (`kontrollen: [ { kontrolle, verdict } ]`, verdict PASS, FAIL ou
 * NICHT_SPIELBAR). Rend null si aucune ligne ne porte de liste `kontrollen` :
 * inconnu, pas zéro.
 */
export function kontrollenZaehlen(zeilen) {
  if (!zeilen || !zeilen.length) return null;
  const letzte = new Map();
  for (const l of zeilen) letzte.set(unterSchluessel(l), l);
  const mit = [...letzte.values()].filter((l) => Array.isArray(l.kontrollen));
  if (!mit.length) return null;
  const c = { essayes: 0, PASS: 0, FAIL: 0, NICHT_SPIELBAR: 0, autres: 0, rouges: [] };
  for (const l of mit) for (const k of l.kontrollen) {
    if (!k || typeof k !== "object") continue;
    c.essayes++;
    const v = String(k.verdict ?? k.statut ?? "").toUpperCase();
    if (v === "PASS" || v === "FAIL" || v === "NICHT_SPIELBAR") c[v]++;
    else c.autres++;
    if (v === "FAIL") c.rouges.push(sauber(k.kontrolle || "contrôle sans nom"));
  }
  return c;
}

// ------------------------------------------------------------------
//  Le comparateur.
// ------------------------------------------------------------------

function vergleichEintraege(v) {
  if (!v || !("inhalt" in v)) return null;
  const i = v.inhalt;
  const arr = Array.isArray(i) ? i : i && (i.gesten || i.eintraege || i.vergleich || i.zeilen || i.ergebnisse);
  return Array.isArray(arr) ? arr : null;
}

/**
 * La classe d'une entrée du comparateur. Le comparateur du lot K2
 * (vergleich.mjs) laisse `klasse` à null et écrit `stand: "OFFEN"` quand un
 * des deux témoins manque encore (`fehlt` : banc ou ecran) : ce n'est ni une
 * classe ni un PASS, c'est « OFFEN ».
 */
function klasseNorm(e) {
  const roh = e.klasse ?? e.classe ?? e.class ?? e.klass;
  if ((roh === null || roh === undefined) && (String(e.stand ?? "").toUpperCase() === OFFEN || e.fehlt)) return OFFEN;
  const k = String(roh ?? "").trim().toUpperCase();
  return KLASSEN.includes(k) || k === OFFEN ? k : "?";
}

function ursacheNorm(e) {
  const u = e.ursache ?? e.cause ?? e.grund ?? e.motif ?? e.begruendung;
  return u === undefined || u === null || String(u).trim() === "" ? null : sauber(u);
}

// ------------------------------------------------------------------
//  Le profil, le module, l'ordre de l'horloge.
// ------------------------------------------------------------------

/** La clef de la journée : le profil, et pour un Mitarbeiter son compte (M01 à M15). */
export function profilSchluessel(g) {
  const p = (g && g.akteur && g.akteur.profil) || "profil inconnu";
  if (p !== "mitarbeiter") return p;
  const k = String((g.akteur && g.akteur.konto) || "");
  const m = k.match(/m(\d{1,2})$/i);
  return m ? `mitarbeiter M${m[1].padStart(2, "0")}` : `mitarbeiter ${k || "compte inconnu"}`;
}

function profilRang(schluessel) {
  const p = schluessel.split(" ")[0];
  const i = PROFILE.indexOf(p);
  return i < 0 ? PROFILE.length : i;
}

export function profilOrdnung(a, b) {
  return profilRang(a) - profilRang(b) || (a < b ? -1 : a > b ? 1 : 0);
}

/**
 * La boîte « zu erledigen » d'un profil, telle que le lot K10 la relève dans
 * le code (concept n° 26) : soit un relevé approfondi (`geliefert`, les
 * boîtes que le code porte réellement ; `fehlend`, celles que le concept
 * attend et que le code ne porte pas, avec sa preuve) pour les cinq profils
 * mesurés par sous-agent ; soit un relevé direct (`boitesVues`, les noms de
 * boîte trouvés par script ; `coquilleCommune`, si un Postfach unique existe)
 * pour les onze autres. C'est une mesure DU CODE d'aujourd'hui, pas du jour
 * joué : elle ne dit jamais si la boîte d'un profil était vide un soir
 * donné, ce qui demande une preuve de geste liée à ces boîtes.
 */
function zuErledigenLesen(ze) {
  if (!ze || typeof ze !== "object") return null;
  if (Array.isArray(ze.geliefert)) {
    return {
      approfondi: true,
      boites: ze.geliefert.filter((x) => x && x.box).map((x) => ({ box: sauber(String(x.box), 120), wo: sauber(String(x.wo || ""), 80) })),
      manques: (Array.isArray(ze.fehlend) ? ze.fehlend : []).filter((x) => x && x.box)
        .map((x) => ({ box: sauber(String(x.box), 120), cause: sauber(String(x.beweis || x.motif || "preuve non écrite"), 200) })),
    };
  }
  if (Array.isArray(ze.boitesVues)) {
    return {
      approfondi: false,
      boites: ze.boitesVues.filter(Boolean).map((v) => ({ box: sauber(String(v), 120), wo: "" })),
      manques: ze.coquilleCommune === false ? [{ box: "Postfach unifié (concept n° 26)", cause: sauber(String(ze.note || "note non écrite"), 200) }] : [],
    };
  }
  return null;
}

/**
 * Le relevé du travail de chaque profil (lot K10, PROFILE-LAUF-4.json) :
 * Map<profil, { menue: [{ view, label, v3:Set, deckung:Set }], aufgaben: [{ id, takt, text, v3:Set }], zuErledigen }>,
 * ou null s'il est absent ou d'une forme inconnue. Une ancienne forme qui
 * nomme seulement des modules (`module`, `menus[].modul`) est lue aussi.
 */
export function releveLesen(profile) {
  if (!profile || !profile.inhalt) return null;
  const i = profile.inhalt;
  const liste = Array.isArray(i) ? i : Array.isArray(i.profile) ? i.profile
    : i.profile && typeof i.profile === "object" ? Object.entries(i.profile).map(([k, v]) => ({ profil: k, ...v }))
    : Object.entries(i).filter(([k, v]) => PROFILE.includes(k) && v && typeof v === "object").map(([k, v]) => ({ profil: k, ...v }));
  const out = new Map();
  const nom = (x) => (typeof x === "string" ? x : x && (x.view || x.modul || x.id || x.name || x.nom));
  const menge = (x) => new Set([].concat(x || []).map(String));
  for (const p of liste) {
    if (!p || !p.profil) continue;
    const menue = [];
    const vu = new Set();
    const ajoute = (x) => {
      const v = nom(x);
      if (!v || vu.has(String(v))) return;
      vu.add(String(v));
      menue.push({ view: String(v), label: x && typeof x === "object" && x.label ? sauber(x.label) : "", v3: menge(x && x.v3), deckung: menge(x && x.deckung) });
    };
    for (const k of ["menue", "menu", "menus", "menueEintraege", "module", "modules"]) for (const x of [].concat(p[k] || [])) ajoute(x);
    const aufgaben = [].concat(p.aufgaben || p.taches || []).filter((a) => a && a.id)
      .map((a) => ({ id: String(a.id), takt: a.takt || "", text: sauber(a.text || a.titel || a.label || ""), v3: menge(a.v3) }));
    out.set(String(p.profil), { menue, aufgaben, zuErledigen: zuErledigenLesen(p.zuErledigen) });
  }
  return out.size ? out : null;
}

/**
 * Les cases de la matrice où un geste joue : les entrées de menu qu'il couvre
 * (`deckt` « ansicht: » ou « ma-tab: », ou le renvoi du relevé par `v3` ou
 * `deckung`) ; sinon son champ `modul`, sa porte (gate-sweep.json) ou l'écran lu.
 */
export function faelleDesGestes(g, relevé = null, torModul = new Map()) {
  const f = new Set();
  for (const d of g.deckt || []) {
    const m = String(d).match(/^(?:ansicht|ma-tab):(.+)$/);
    if (m) f.add(m[1]);
  }
  const eigen = relevé && g.akteur && relevé.get(g.akteur.profil);
  if (eigen) for (const e of eigen.menue) if ((g.herkunft && e.v3.has(String(g.herkunft))) || e.deckung.has(String(g.id))) f.add(e.view);
  if (!f.size) f.add(modulDesGestes(g, torModul));
  return [...f];
}

/** Le module d'un geste sans entrée de menu : son champ `modul`, sinon sa porte (gate-sweep.json), sinon l'écran lu. */
export function modulDesGestes(g, torModul = new Map()) {
  if (g.modul) return String(g.modul);
  const tore = [g.tor, ...(g.deckt || []).filter((d) => String(d).startsWith("tor:")).map((d) => String(d).slice(4))].filter(Boolean);
  for (const t of tore) {
    const m = torModul.get(t) || torModul.get(String(t).split(".")[0]);
    if (m) return `${m} (porte)`;
  }
  if (Array.isArray(g.lesen) && g.lesen.length) {
    const eigen = g.lesen.find((l) => l && g.akteur && l.profil === g.akteur.profil) || g.lesen[0];
    if (eigen && eigen.schirm) return `écran ${eigen.schirm}`;
  }
  return "module inconnu";
}

const RANG_QUELLE = new Map(QUELLEN.map((q, i) => [q, i]));

/**
 * La journée dans l'ordre de l'horloge, selon la même règle que le joueur de
 * l'écran (lot K9, ecran/tagesplan.mjs) : l'heure `uhr` d'abord ; à heure
 * égale, un geste passe après ceux que son `nach` nomme (ordre topologique) ;
 * puis le rang de la source dans QUELLEN, puis le rang dans la liste reçue.
 * Un cycle n'est pas deviné : les gestes qu'il retient suivent, dans l'ordre
 * de l'heure. Ordonner le jour entier puis filtrer un profil rend la journée
 * de ce profil dans l'ordre où le joueur la joue.
 */
export function journeeOrdnen(gesten) {
  const liste = (gesten || []).map((g, i) => ({ g, i }));
  const clef = ({ g, i }) => [g.uhr || "", RANG_QUELLE.has(g.quelle) ? RANG_QUELLE.get(g.quelle) : 99, i];
  const vergleiche = (a, b) => {
    const x = clef(a), y = clef(b);
    for (let k = 0; k < x.length; k++) { if (x[k] < y[k]) return -1; if (x[k] > y[k]) return 1; }
    return 0;
  };
  const parId = new Map(liste.map((e) => [e.g.id, e]));
  const offen = new Map(liste.map((e) => [e, 0]));
  const folger = new Map(liste.map((e) => [e, []]));
  for (const e of liste) for (const v of e.g.nach || []) {
    const vor = parId.get(v);
    if (!vor || vor === e) continue;
    offen.set(e, offen.get(e) + 1);
    folger.get(vor).push(e);
  }
  const bereit = liste.filter((e) => offen.get(e) === 0);
  const plan = [];
  while (bereit.length) {
    bereit.sort(vergleiche);
    const e = bereit.shift();
    plan.push(e);
    for (const f of folger.get(e)) { offen.set(f, offen.get(f) - 1); if (offen.get(f) === 0) bereit.push(f); }
  }
  if (plan.length < liste.length) plan.push(...liste.filter((e) => !plan.includes(e)).sort(vergleiche));
  return plan.map((e) => e.g);
}

// ------------------------------------------------------------------
//  Le calcul : chaque geste reçoit son verdict au banc, à l'écran et au comparateur.
// ------------------------------------------------------------------

function geste_id_der_zeile(l, ids) {
  const roh = l.geste ?? l.id;
  if (roh === undefined || roh === null) return null;
  // Un id de geste peut lui-même finir par « #v3 » ou « #deckung » : on ôte
  // les suffixes un par un, du dernier au premier, jusqu'à trouver le geste.
  let s = String(roh);
  for (;;) {
    if (ids.has(s)) return s;
    const i = s.lastIndexOf("#");
    if (i < 0) return null;
    s = s.slice(0, i);
  }
}

function zeilenVerteilen(quelle, ids) {
  const parGeste = new Map();
  const orakel = [];
  const ohneGeste = [];
  if (!quelle || !Array.isArray(quelle.lignes)) return { parGeste, orakel, ohneGeste };
  for (const l of quelle.lignes) {
    if (!l || typeof l !== "object") continue;
    if (istOrakelZeile(l)) { orakel.push(l); continue; }
    const id = geste_id_der_zeile(l, ids);
    if (!id) { ohneGeste.push(l); continue; }
    if (!parGeste.has(id)) parGeste.set(id, []);
    parGeste.get(id).push(l);
  }
  return { parGeste, orakel, ohneGeste };
}

function quellenStand(q) {
  if (!q || q.absent) return { etat: "absent" };
  if (q.fehler) return { etat: "illisible", grund: sauber(q.fehler, 120) };
  if (Array.isArray(q.lignes)) return { etat: "présent", lignes: q.lignes.length, illisibles: q.illisibles || 0 };
  return { etat: "présent" };
}

/** Rend le modèle complet du bilan à partir des sources lues. */
export function bilanRechnen(q) {
  const tage = q.tage;
  const gesten = (q.gesten || []).filter((g) => g && g.id && g.tag && g.uhr && tage.includes(g.tag));
  const ids = new Set(gesten.map((g) => g.id));
  const proTag = {};
  for (const tag of tage) {
    const banc = zeilenVerteilen(q.banc[tag], ids);
    const ecran = zeilenVerteilen(q.ecran[tag], ids);
    const v = q.vergleich[tag];
    const eintraege = vergleichEintraege(v);
    const vgl = {
      bekannt: Array.isArray(eintraege),
      stand: v && v.absent ? "absent" : v && v.fehler ? "illisible" : Array.isArray(eintraege) ? "présent" : "forme inconnue",
      eintraege: (eintraege || []).filter((e) => e && typeof e === "object").map((e) => ({
        id: String(e.id ?? e.geste ?? ""),
        klasse: klasseNorm(e),
        roh: String(e.klasse ?? e.classe ?? e.class ?? ""),
        ursache: ursacheNorm(e),
        richtung: e.richtung ?? e.sens ?? null,
        fehlt: e.fehlt ?? null,
        offen: !(e.offen === false || /^(geschlossen|clos|ferme|fermé)$/i.test(String(e.status ?? ""))),
      })),
      orakel: v && v.inhalt && !Array.isArray(v.inhalt) ? v.inhalt.orakel || null : null,
    };
    // L'oracle : la ligne « orakel » d'une preuve, sinon le bloc `orakel` du
    // comparateur, sinon ce que ses entrées disent geste par geste (forme K2).
    const abgeleitet = orakelAusVergleich(eintraege);
    const orakelBanc = orakelNorm(banc.orakel[banc.orakel.length - 1]) || orakelNorm(vgl.orakel && vgl.orakel.banc) || (abgeleitet && abgeleitet.banc);
    const orakelEcran = orakelNorm(ecran.orakel[ecran.orakel.length - 1]) || orakelNorm(vgl.orakel && vgl.orakel.ecran) || (abgeleitet && abgeleitet.ecran);
    proTag[tag] = {
      banc, ecran, vgl,
      stand: {
        drehbuch: gesten.filter((g) => g.tag === tag).length,
        banc: quellenStand(q.banc[tag]),
        ecran: quellenStand(q.ecran[tag]),
        vergleich: vgl.stand,
        volumen: q.volumen[tag] && q.volumen[tag].absent ? "absent" : q.volumen[tag] && q.volumen[tag].fehler ? "illisible" : "présent",
      },
      orakel: { banc: orakelBanc, ecran: orakelEcran },
      volumen: volumenNorm(q.volumen[tag]),
    };
  }
  const relevé = releveLesen(q.profile);
  const rang = new Map();
  for (const tag of tage) journeeOrdnen(gesten.filter((g) => g.tag === tag)).forEach((g, i) => rang.set(g.id, i));
  const eintraege = gesten.map((g) => {
    const t = proTag[g.tag];
    const banc = seitenUrteil(t.banc.parGeste.get(g.id), g, "banc");
    const ecran = seitenUrteil(t.ecran.parGeste.get(g.id), g, "ecran");
    const kontrollen = { banc: kontrollenZaehlen(t.banc.parGeste.get(g.id)), ecran: kontrollenZaehlen(t.ecran.parGeste.get(g.id)) };
    const vgl = t.vgl.bekannt
      ? { bekannt: true, klassen: t.vgl.eintraege.filter((e) => e.id === g.id) }
      : { bekannt: false, klassen: [] };
    const zweiVert = banc.statut === "PASS" && ecran.statut === "PASS";
    const vglPass = vgl.klassen.length > 0 && vgl.klassen.every((e) => e.klasse === "PASS");
    const juste = vgl.bekannt ? zweiVert && vglPass : null;
    return {
      g, tag: g.tag, uhr: g.uhr, profil: (g.akteur && g.akteur.profil) || "profil inconnu", schluessel: profilSchluessel(g),
      rang: rang.get(g.id), faelle: faelleDesGestes(g, relevé, q.torModul), banc, ecran, kontrollen, vgl, zweiVert, juste,
      passSansPreuve: vglPass && !zweiVert,
    };
  });
  return { tage, quellen: q, gesten, eintraege, proTag, relevé };
}

function volumenNorm(v) {
  if (!v || v.absent) return { debut: null, fin: null, note: "non mesuré" };
  if (v.fehler) return { debut: null, fin: null, note: "fichier illisible" };
  const lis = (x) => (x && typeof x.octets_total === "number" ? x.octets_total : null);
  const note = [v.inhalt.debut && v.inhalt.debut.erreur ? `début en erreur : ${sauber(v.inhalt.debut.erreur, 80)}` : "",
    v.inhalt.fin && v.inhalt.fin.erreur ? `fin en erreur : ${sauber(v.inhalt.fin.erreur, 80)}` : ""].filter(Boolean).join(" ; ");
  return { debut: lis(v.inhalt.debut), fin: lis(v.inhalt.fin), note };
}

// ------------------------------------------------------------------
//  Les comptes d'une portée (un jour, ou tout le lauf).
// ------------------------------------------------------------------

function seitenZaehlung(eintraege, seite) {
  const c = Object.fromEntries(Object.keys(STATUTS).map((k) => [k, 0]));
  for (const e of eintraege) c[e[seite].statut]++;
  c.joues = eintraege.length - c.NICHT_GESPIELT - c.NICHT_SPIELBAR - c.SKIP;
  return c;
}

/** Les comptes de la portée ; `tage` dit quels jours en font partie. */
export function zaehlen(modell, tage) {
  const ein = modell.eintraege.filter((e) => tage.includes(e.tag));
  const banc = seitenZaehlung(ein, "banc");
  const ecran = seitenZaehlung(ein, "ecran");
  const vglTage = tage.filter((t) => modell.proTag[t].vgl.bekannt);
  const ohneVgl = tage.filter((t) => !modell.proTag[t].vgl.bekannt);
  const klassen = Object.fromEntries([...KLASSEN, OFFEN, "?"].map((k) => [k, 0]));
  const ecarts = [];
  const offen = [];
  const idsDrehbuch = new Set(modell.eintraege.map((e) => e.g.id));
  for (const t of vglTage) for (const e of modell.proTag[t].vgl.eintraege) {
    klassen[e.klasse]++;
    if (e.klasse === OFFEN) offen.push({ ...e, tag: t });
    else if (e.klasse !== "PASS") ecarts.push({ ...e, tag: t, imDrehbuch: idsDrehbuch.has(e.id) });
  }
  const kontrollen = (seite) => {
    const l = ein.map((e) => e.kontrollen && e.kontrollen[seite]).filter(Boolean);
    if (!l.length) return null;
    return l.reduce((a, c) => ({ essayes: a.essayes + c.essayes, PASS: a.PASS + c.PASS, FAIL: a.FAIL + c.FAIL, NICHT_SPIELBAR: a.NICHT_SPIELBAR + c.NICHT_SPIELBAR, autres: a.autres + c.autres }),
      { essayes: 0, PASS: 0, FAIL: 0, NICHT_SPIELBAR: 0, autres: 0 });
  };
  const einMitVgl = ein.filter((e) => e.vgl.bekannt);
  const juste = vglTage.length ? einMitVgl.filter((e) => e.juste).length : null;
  return {
    tage, ein, banc, ecran, vglTage, ohneVgl,
    klassen: vglTage.length ? klassen : null,
    ecarts,
    offen,
    kontrollen: { banc: kontrollen("banc"), ecran: kontrollen("ecran") },
    defauts: ecarts.filter((e) => DEFAUT_APP.includes(e.klasse)),
    juste,
    justeSur: einMitVgl.length,
    passSansPreuve: ein.filter((e) => e.passSansPreuve),
    nonCompares: einMitVgl.filter((e) => e.vgl.klassen.length === 0),
  };
}

// ------------------------------------------------------------------
//  La matrice profil par module, les chaînes, les liens.
// ------------------------------------------------------------------

function zelleZustand(liste) {
  if (!liste.length) return null;
  const schlecht = (s) => ["FAIL", "FEHLER", "BLOCKED", "MONDE", "SANS_PREUVE", "OHNE", "FREI"].includes(s);
  // OFFEN n'est pas un écart : un témoin manque, ce que les verdicts des deux côtés disent déjà.
  const ecart = liste.some((e) => e.vgl.klassen.some((k) => k.klasse !== "PASS" && k.klasse !== OFFEN));
  if (ecart || liste.some((e) => schlecht(e.banc.statut) || schlecht(e.ecran.statut))) return "rouge";
  if (liste.every((e) => e.zweiVert)) return "vert";
  if (liste.every((e) => e.banc.statut === "PASS")) return "banc seul";
  if (liste.every((e) => e.banc.statut !== "PASS" && e.ecran.statut !== "PASS")) return "non joué";
  return "en cours";
}

/**
 * Les exclusions du plan de couverture. Forme du lot K11 :
 * `ausschluesse: { angewendet: [ { id, motif, signiert: { von, am } } ], nichtAngewendet: [ … ] }` ;
 * une liste simple est lue aussi. Chaque exclusion rendue porte `signiert`
 * (vrai, faux) : une exclusion non signée ne vaut pas (§12, décision 4).
 */
function ausschluesse(deckung) {
  if (!deckung || !deckung.inhalt) return [];
  const i = deckung.inhalt;
  const a = i.ausschluesse ?? i.exclusions ?? i.ausgeschlossen ?? i.fonctionsExclues ?? [];
  if (a && !Array.isArray(a) && typeof a === "object") {
    return [
      ...[].concat(a.angewendet || []).filter((x) => x && typeof x === "object").map((x) => ({ ...x, signiert: x.signiert || true })),
      ...[].concat(a.nichtAngewendet || []).filter((x) => x && typeof x === "object").map((x) => ({ ...x, signiert: false })),
    ];
  }
  return [].concat(a).filter((x) => x && typeof x === "object");
}

/** La case de matrice qu'une exclusion vise : `profil` et `modul` (ou `view`), ou une clef « profil-modul:<profil>|<vue> ». */
function ausschlussZelle(x) {
  if (x.profil && (x.modul || x.view)) return `${x.profil}\u0000${x.modul || x.view}`;
  const m = String(x.id || x.key || "").match(/^profil-modul:([^|]+)\|(.+)$/);
  return m ? `${m[1]}\u0000${m[2]}` : null;
}

/**
 * Les trous du plan de couverture : { gesamt, parFamille: [[famille, n]], beispiele } ou null.
 * Forme du lot K11 : `trous: { gesamt, parFamille: { <famille>: [ { key, fehlt } ] } }` ;
 * une liste simple d'éléments sans geste est lue aussi.
 */
function ohneGeste(deckung) {
  if (!deckung || !deckung.inhalt) return null;
  const i = deckung.inhalt;
  if (i.trous && typeof i.trous === "object" && typeof i.trous.gesamt === "number") {
    const pf = i.trous.parFamille && typeof i.trous.parFamille === "object" ? i.trous.parFamille : {};
    const parFamille = Object.entries(pf).map(([f, l]) => [f, Array.isArray(l) ? l.length : Number(l) || 0]);
    const beispiele = Object.values(pf).flatMap((l) => (Array.isArray(l) ? l.slice(0, 2) : [])).map((x) => (typeof x === "string" ? x : x.key || x.id || ""));
    return { gesamt: i.trous.gesamt, parFamille, beispiele };
  }
  const l = i.elementeOhneGeste ?? i.ohneGeste ?? i.sansGeste ?? i.fonctionsSansGeste;
  return Array.isArray(l) ? { gesamt: l.length, parFamille: [], beispiele: l.map((x) => (typeof x === "string" ? x : x.id || x.key || "")) } : null;
}

/** Le nombre de maillons attendus de chaque chaîne, d'après le plan de couverture (lot K11 : `ketten[].maillons`). */
function erwarteteGlieder(deckung) {
  const m = new Map();
  const k = deckung && deckung.inhalt && Array.isArray(deckung.inhalt.ketten) ? deckung.inhalt.ketten : [];
  for (const x of k) if (x && x.id && Number.isInteger(x.maillons)) m.set(String(x.id), x.maillons);
  return m;
}

export function matrix(modell, tage, { erwartet = true } = {}) {
  const ein = modell.eintraege.filter((e) => tage.includes(e.tag));
  const zellen = new Map();
  for (const e of ein) for (const m of e.faelle) {
    const k = `${e.profil}\u0000${m}`;
    if (!zellen.has(k)) zellen.set(k, []);
    zellen.get(k).push(e);
  }
  const pm = erwartet && modell.relevé
    ? new Map([...modell.relevé].map(([p, r]) => [p, new Set(r.menue.map((e) => e.view))]))
    : null;
  const exclus = new Set(ausschluesse(modell.quellen.deckung).filter((x) => x.signiert).map(ausschlussZelle).filter(Boolean));
  const profile = new Set(ein.map((e) => e.profil));
  const module = new Set(ein.flatMap((e) => e.faelle));
  if (pm) for (const [p, mods] of pm) { profile.add(p); for (const m of mods) module.add(m); }
  const spalten = [...profile].sort(profilOrdnung);
  const ml = [...module].sort();
  const lignes = ml.map((m) => ({
    modul: m,
    zellen: spalten.map((p) => {
      const k = `${p}\u0000${m}`;
      const z = zelleZustand(zellen.get(k) || []);
      if (z) return z;
      if (exclus.has(k)) return "exclu";
      if (pm && pm.get(p) && pm.get(p).has(m)) return "ouvert";
      return "";
    }),
  }));
  return { profile: spalten, lignes, profileBekannt: !!pm };
}

/** Les tâches de métier de chaque profil (relevé K10) et leur état sur la portée. */
export function aufgabenStand(modell, tage) {
  if (!modell.relevé) return null;
  const ein = modell.eintraege.filter((e) => tage.includes(e.tag));
  const out = [];
  for (const [p, r] of [...modell.relevé].sort((a, b) => profilOrdnung(a[0], b[0]))) {
    const zeilen = r.aufgaben.map((a) => {
      const l = ein.filter((e) => e.profil === p && ((Array.isArray(e.g.aufgabe) && e.g.aufgabe.includes(a.id)) || (e.g.herkunft && a.v3.has(String(e.g.herkunft)))));
      return { ...a, gesten: l.length, zustand: l.length ? zelleZustand(l) : "sans geste" };
    });
    out.push({ profil: p, zeilen });
  }
  return out;
}

export function ketten(modell, tage) {
  const ein = modell.eintraege.filter((e) => tage.includes(e.tag) && e.g.kette);
  // Sur le lauf entier, le plan de couverture dit combien de maillons chaque
  // chaîne attend : un maillon attendu sans geste est un trou. Sur un jour, on
  // ne montre que les maillons joués ce jour.
  const erwartet = tage.length > 1 ? erwarteteGlieder(modell.quellen.deckung) : new Map();
  const out = [];
  for (const k of Object.keys(KETTEN)) {
    const eigen = ein.filter((e) => e.g.kette === k);
    const glieder = new Map();
    for (const e of eigen) {
      const n = Number(e.g.glied);
      if (!glieder.has(n)) glieder.set(n, []);
      glieder.get(n).push(e);
    }
    const soll = erwartet.has(k) ? erwartet.get(k) : null;
    const max = Math.max(glieder.size ? Math.max(...glieder.keys()) : 0, eigen.length ? soll || 0 : 0);
    const zeilen = [];
    for (let n = 1; n <= max; n++) {
      const l = glieder.get(n) || [];
      zeilen.push({
        glied: n,
        anzahl: l.length,
        tage: [...new Set(l.map((e) => e.tag))].sort(),
        bancVert: l.filter((e) => e.banc.statut === "PASS").length,
        ecranVert: l.filter((e) => e.ecran.statut === "PASS").length,
        zustand: l.length ? zelleZustand(l) : "aucun geste",
        texte: l.map((e) => e.g.text),
      });
    }
    out.push({ kette: k, name: KETTEN[k], anzahl: eigen.length, soll, zeilen, gruen: max > 0 && zeilen.every((z) => z.zustand === "vert") });
  }
  return out;
}

function liensRegister(liens) {
  if (!liens || !liens.inhalt) return null;
  const i = liens.inhalt;
  const arr = Array.isArray(i) ? i : i.liens || i.links || i.kanten;
  return Array.isArray(arr) ? arr.filter((l) => l && l.id) : null;
}

function lienName(l) {
  const modul = (x) => (x && typeof x === "object" ? x.modul || x.module || x.tor || x.id : x);
  // La forme réelle du lot K1 (scripts/v10/lauf4/liens.mjs) : un écrivain et
  // plusieurs lecteurs, chacun avec son module.
  if (l.ecrivain && Array.isArray(l.lecteurs)) {
    const von = modul(l.ecrivain);
    const vers = [...new Set(l.lecteurs.map(modul).filter(Boolean))].sort();
    return von && vers.length ? `${sauber(von)} › ${vers.map((v) => sauber(v)).join(", ")}` : "";
  }
  const von = modul(l.von ?? l.schreiber ?? l.de ?? l.from);
  const nach = modul(l.nach ?? l.leser ?? l.vers ?? l.to);
  return von && nach ? `${sauber(von)} › ${sauber(nach)}` : "";
}

export function liens(modell, tage, { register = true } = {}) {
  // Le registre nomme toujours les liens ; il ne fait paraître les liens
  // qu'aucun geste de la portée ne porte que pour le lauf entier.
  const ein = modell.eintraege.filter((e) => tage.includes(e.tag));
  const parLien = new Map();
  for (const e of ein) for (const id of e.g.liens || []) {
    if (!parLien.has(id)) parLien.set(id, []);
    parLien.get(id).push(e);
  }
  const reg = liensRegister(modell.quellen.liens);
  const regIds = new Map((reg || []).map((l) => [String(l.id), l]));
  const ids = new Set([...parLien.keys(), ...(reg && register ? regIds.keys() : [])]);
  const zeilen = [...ids].sort().map((id) => {
    const l = regIds.get(id);
    const raye = !!(l && (l.gestrichen || l.raye || /^(gestrichen|raye|rayé)$/i.test(String(l.status ?? ""))));
    const g = parLien.get(id) || [];
    let zustand;
    if (raye) zustand = "rayé";
    else if (!g.length) zustand = "sans geste";
    else zustand = zelleZustand(g) === "vert" ? "joué des deux côtés" : zelleZustand(g);
    return { id, name: l ? lienName(l) : "", imRegister: !!l, raye, gesten: g.length, zustand, grund: l && l.preuve ? sauber(l.preuve, 80) : "" };
  });
  return { registerBekannt: !!reg && register, registerAnzahl: reg ? reg.filter((l) => !(l.gestrichen || l.raye)).length : null, zeilen };
}

// ------------------------------------------------------------------
//  Ce qui bloque.
// ------------------------------------------------------------------

function blockaden(modell, z, tage) {
  const b = [];
  const plural = (n, un, plusieurs) => `${n} ${n > 1 ? plusieurs : un}`;
  if (modell.quellen.schemaFehler && modell.quellen.schemaFehler.length) {
    const f = modell.quellen.schemaFehler;
    b.push(`le Drehbuch porte ${plural(f.length, "faute de schéma", "fautes de schéma")} (première : ${sauber(f[0], 100)})`);
  }
  if (!z.ein.length) b.push("aucun geste au Drehbuch pour cette portée");
  const leer = tage.filter((t) => !modell.proTag[t].stand.drehbuch);
  if (tage.length > 1 && leer.length && z.ein.length) b.push(`${plural(leer.length, "jour n'a", "jours n'ont")} aucun geste au Drehbuch (${leer.map((t) => `${t.slice(8, 10)}.${t.slice(5, 7)}`).join(", ")})`);
  // Une preuve absente ne bloque qu'un jour qui porte des gestes.
  const absents = (cle) => tage.filter((t) => modell.proTag[t].stand.drehbuch && (modell.proTag[t].stand[cle].etat || modell.proTag[t].stand[cle]) !== "présent");
  const ab = absents("banc"), ae = absents("ecran"), av = absents("vergleich");
  if (ab.length) b.push(`preuves du banc absentes ou illisibles pour ${plural(ab.length, "jour", "jours")}`);
  const bancPasVert = z.ein.length - z.banc.PASS;
  if (z.ein.length && bancPasVert > 0) b.push(`${plural(bancPasVert, "geste n'est", "gestes ne sont")} pas vert${bancPasVert > 1 ? "s" : ""} au banc : l'écran ne se joue pas avant (§8)`);
  if (ae.length) b.push(`preuves d'écran absentes ou illisibles pour ${plural(ae.length, "jour", "jours")}`);
  if (av.length) b.push(`comparateur absent ou illisible pour ${plural(av.length, "jour", "jours")}`);
  const nj = z.ein.filter((e) => e.banc.statut === "NICHT_SPIELBAR" || e.ecran.statut === "NICHT_SPIELBAR").length;
  if (nj) b.push(`${plural(nj, "geste se déclare", "gestes se déclarent")} non jouable${nj > 1 ? "s" : ""}, avec ${nj > 1 ? "leur" : "son"} motif`);
  const im = z.ecarts.filter((e) => (e.klasse === "I" || e.klasse === "M") && e.offen).length;
  if (im) b.push(`${plural(im, "écart ouvert", "écarts ouverts")} de l'outil ou du monde (classes I et M)`);
  const sansCause = z.ecarts.filter((e) => !e.ursache).length;
  if (sansCause) b.push(`${plural(sansCause, "écart du comparateur ne nomme", "écarts du comparateur ne nomment")} pas sa cause`);
  if (z.passSansPreuve.length) b.push(`${plural(z.passSansPreuve.length, "PASS du comparateur porte", "PASS du comparateur portent")} sur un geste sans deux preuves vertes`);
  const og = ohneGeste(modell.quellen.deckung);
  if (tage.length > 1 && og && og.gesamt) b.push(`le plan de couverture compte ${plural(og.gesamt, "trou", "trous")}, élément${og.gesamt > 1 ? "s" : ""} sans geste jouable au banc ou à l'écran`);
  const nonSignees = ausschluesse(modell.quellen.deckung).filter((x) => !x.signiert).length;
  if (tage.length > 1 && nonSignees) b.push(`${plural(nonSignees, "exclusion attend", "exclusions attendent")} la signature de le propriétaire`);
  return b;
}

// ------------------------------------------------------------------
//  L'écriture des documents.
// ------------------------------------------------------------------

function statutZelle(u) {
  const mot = STATUTS[u.statut].mot;
  // Un PASS du banc de K2 dit « vert », ou « vert ; contrôles non jouables au banc : … » : la note reste.
  if (u.statut === "PASS") return u.grund && u.grund !== "vert" ? (u.grund.startsWith("vert") ? u.grund : `vert : ${u.grund}`) : mot;
  return !u.grund ? mot : `${mot} : ${u.grund}`;
}

function vglZelle(e) {
  if (!e.vgl.bekannt) return "inconnu";
  if (!e.vgl.klassen.length) return "non comparé";
  return e.vgl.klassen.map((k) => (k.klasse === "?" ? `classe inconnue (${k.roh || "vide"})`
    : k.klasse === "PASS" ? "PASS"
    : k.klasse === OFFEN ? `OFFEN${k.fehlt ? `, il manque ${k.fehlt === "banc" ? "le banc" : k.fehlt === "ecran" ? "l'écran" : sauber(k.fehlt)}` : ""}`
    : `${k.klasse} : ${k.ursache || "cause non écrite"}`)).join(" ; ");
}

function kurzId(id) {
  return String(id).split("|").slice(1).join("|");
}

/** Un nombre et son nom, accordé à la française (0 et 1 au singulier). */
export function pl(n, un, plusieurs) {
  return `${n} ${n > 1 ? plusieurs : un}`;
}

function prozent(n, sur) {
  return sur ? ` (${String(Math.round((1000 * n) / sur) / 10).replace(".", ",")} %)` : "";
}

function seiteSatz(c, total) {
  if (!total) return "aucun geste";
  return `${pl(c.joues, "joué", "joués")} sur ${total}, ${pl(c.PASS, "vert", "verts")}${prozent(c.PASS, total)}, ${pl(c.FAIL, "rouge", "rouges")}, ${pl(c.BLOCKED, "bloqué", "bloqués")}, ${c.FEHLER} en échec de l'outil, ${c.MONDE} sans l'objet du monde, ${c.OHNE + c.FREI} sans verdict, ${pl(c.SANS_PREUVE, "vert sans preuve", "verts sans preuve")} ; ${pl(c.NICHT_GESPIELT, "non joué", "non joués")}, ${pl(c.SKIP, "sauté", "sautés")} et ${pl(c.NICHT_SPIELBAR, "non jouable", "non jouables")}`;
}

function justeSatz(z) {
  if (z.juste === null) return "inconnu (aucun comparateur pour cette portée)";
  const reste = z.ohneVgl.length ? `, inconnu pour ${z.ohneVgl.length} jour${z.ohneVgl.length > 1 ? "s" : ""} sans comparateur` : "";
  return `${z.juste} sur ${z.justeSur} gestes comparés${prozent(z.juste, z.justeSur)}${reste}`;
}

function klassenSatz(z) {
  if (!z.klassen) return "inconnu (aucun comparateur pour cette portée)";
  const s = [...KLASSEN, OFFEN].map((k) => `${k} ${z.klassen[k]}`).join(", ");
  const inc = z.klassen["?"] ? `, classe inconnue ${z.klassen["?"]}` : "";
  const reste = z.ohneVgl.length ? ` ; inconnu pour ${z.ohneVgl.length} jour${z.ohneVgl.length > 1 ? "s" : ""}` : "";
  return s + inc + reste;
}

function kontrollenSatz(k) {
  if (!k) return "contrôles du Gate Sweep : inconnu";
  return `contrôles du Gate Sweep : ${pl(k.essayes, "essayé", "essayés")}, ${pl(k.PASS, "vert", "verts")}, ${pl(k.FAIL, "rouge", "rouges")}, ${pl(k.NICHT_SPIELBAR, "non jouable", "non jouables")}${k.autres ? `, ${k.autres} sans verdict` : ""}`;
}

function orakelZelle(o) {
  if (!o) return "inconnu";
  if (o.geprueft === 0) return o.zitiert ? `pas encore jugé, ${pl(o.zitiert, "geste cite", "gestes citent")} l'oracle` : "rien à juger, aucune valeur ne cite l'oracle";
  if (o.geprueft === null) return o.geschlossen ? "fermé" : "ouvert";
  return `${o.gleich} sur ${o.geprueft}${prozent(o.gleich, o.geprueft)}${o.geschlossen ? ", fermé" : ", ouvert"}`;
}

/** Les dix lignes de tête : ce que le propriétaire doit savoir. */
function zehnZeilen(modell, z, tage) {
  const k = ketten(modell, tage);
  const kGruen = k.filter((x) => x.gruen).length;
  const kMit = k.filter((x) => x.anzahl).length;
  const li = liens(modell, tage, { register: tage.length > 1 });
  const lJoues = li.zeilen.filter((l) => l.zustand === "joué des deux côtés").length;
  const lOuverts = li.zeilen.filter((l) => !["joué des deux côtés", "rayé"].includes(l.zustand)).length;
  const profils = new Map();
  for (const e of z.ein) {
    if (!profils.has(e.schluessel)) profils.set(e.schluessel, []);
    profils.get(e.schluessel).push(e);
  }
  const pVert = [...profils.values()].filter((l) => l.every((e) => e.zweiVert)).length;
  const absentsProfils = PROFILE.filter((p) => !z.ein.some((e) => e.profil === p));
  const comptesMa = tage.length > 1 && z.ein.some((e) => e.profil === "mitarbeiter")
    ? Array.from({ length: 15 }, (_, i) => `M${String(i + 1).padStart(2, "0")}`).filter((m) => !profils.has(`mitarbeiter ${m}`))
    : [];
  const defauts = z.defauts;
  const defautTexte = defauts.slice(0, 2).map((d) => `${d.klasse} sur \`${sauber(kurzId(d.id) || d.id) || "geste sans id"}\` (${d.ursache || "cause non écrite"})`).join(" ; ");
  const jalons = JALONS_ECRAN.filter((j) => tage.includes(j));
  const orakel = tage.length === 1
    ? `oracle du soir au banc : ${orakelZelle(modell.proTag[tage[0]].orakel.banc)} ; à l'écran : ${jalons.length ? orakelZelle(modell.proTag[tage[0]].orakel.ecran) : "pas un jalon"}`
    : `oracle au banc : ${soirs(modell, tage)} ; à l'écran aux jalons : ${jalons.map((j) => `${j.slice(8, 10)}.${j.slice(5, 7)} ${orakelZelle(modell.proTag[j].orakel.ecran)}`).join(", ")}`;
  const vol = volumenSumme(modell, tage);
  const bl = blockaden(modell, z, tage);
  const n = z.ein.length;
  return [
    `1. Joué : ${pl(n, "geste", "gestes")} au Drehbuch sur ${pl(tage.length, "jour", "jours")}, ${pl(z.banc.joues, "joué", "joués")} au banc et ${z.ecran.joues} à l'écran.`,
    `2. Au banc : ${seiteSatz(z.banc, n)} ; ${kontrollenSatz(z.kontrollen.banc)}.`,
    `3. À l'écran : ${seiteSatz(z.ecran, n)} ; ${kontrollenSatz(z.kontrollen.ecran)}.`,
    `4. Juste (oracle, banc et écran égaux, deux preuves vertes) : ${justeSatz(z)}.`,
    `5. Le comparateur par classe : ${klassenSatz(z)}.`,
    `6. Défauts de l'app trouvés (classes A, B et C) : ${z.klassen ? defauts.length : "inconnu"}${defautTexte ? ` ; ${defautTexte}${defauts.length > 2 ? ` ; et ${pl(defauts.length - 2, "autre", "autres")} au §6` : ""}` : ""}.`,
    `7. Profils : ${pl(profils.size, "profil a joué", "profils ont joué")}${z.ein.some((e) => e.profil === "mitarbeiter") ? " (chaque Mitarbeiter sous son compte)" : ""}, dont ${pl(pVert, "entièrement vert", "entièrement verts")} au banc et à l'écran${absentsProfils.length ? ` ; sans aucun geste : ${absentsProfils.join(", ")}` : ""}${comptesMa.length ? ` ; comptes Mitarbeiter sans geste : ${comptesMa.join(", ")}` : ""}.`,
    `8. Chaînes : ${pl(kGruen, "verte", "vertes")} sur 17 (${kMit} ${kMit > 1 ? "portent" : "porte"} au moins un geste) ; liens : ${pl(lJoues, "joué", "joués")} des deux côtés, ${pl(lOuverts, "ouvert", "ouverts")}${li.registerBekannt ? ` sur ${zahl(li.registerAnzahl)} au registre` : tage.length > 1 ? ", registre des liens absent" : ""}.`,
    `9. ${orakel.charAt(0).toUpperCase() + orakel.slice(1)} ; volume écrit dans la base : ${vol.satz}.`,
    `10. Ce qui bloque : ${bl.length ? bl.slice(0, 4).join(" ; ") + (bl.length > 4 ? ` ; et ${pl(bl.length - 4, "autre point", "autres points")} au §${tage.length > 1 ? 10 : 9}` : "") : "rien de connu"}.`,
  ];
}

function soirs(modell, tage) {
  const o = tage.map((t) => modell.proTag[t].orakel.banc);
  const ferme = o.filter((x) => x && x.geschlossen === true).length;
  const ouvert = o.filter((x) => x && x.geschlossen === false).length;
  const rien = o.filter((x) => x && x.geschlossen === null).length;
  const inconnu = o.filter((x) => !x).length;
  return `fermé ${ferme} soir${ferme > 1 ? "s" : ""} sur ${tage.length}, ouvert ${ouvert}${rien ? `, sans jugement ${rien}` : ""}, inconnu ${inconnu}`;
}

function volumenSumme(modell, tage) {
  const vs = tage.map((t) => ({ tag: t, ...modell.proTag[t].volumen }));
  const debut = vs.find((v) => typeof v.debut === "number");
  const fin = [...vs].reverse().find((v) => typeof v.fin === "number");
  if (!debut || !fin) return { satz: "inconnu (non mesuré)", vs };
  const ecrit = fin.fin - debut.debut;
  const manque = vs.filter((v) => v.debut === null || v.fin === null).length;
  const court = (t) => `${t.slice(8, 10)}.${t.slice(5, 7)}`;
  return { satz: `${ecrit} octets de plus entre le début du ${court(debut.tag)} et la fin du ${court(fin.tag)}${manque ? `, ${manque} jour${manque > 1 ? "s" : ""} non mesuré${manque > 1 ? "s" : ""}` : ""}`, vs };
}

function tabelle(kopf, zeilen) {
  return [`| ${kopf.join(" | ")} |`, `|${kopf.map(() => "---").join("|")}|`, ...zeilen.map((z) => `| ${z.join(" | ")} |`)];
}

/** Les gestes d'un profil dans l'ordre où le joueur joue le jour entier. */
function imTagOrdnen(liste) {
  return [...liste].sort((a, b) => (a.tag < b.tag ? -1 : a.tag > b.tag ? 1 : a.rang - b.rang));
}

function journeeBlock(liste, titel) {
  const geordnet = imTagOrdnen(liste).map((e) => e.g);
  const parId = new Map(liste.map((e) => [e.g.id, e]));
  const erste = geordnet[0].uhr.slice(11, 16);
  const letzte = geordnet[geordnet.length - 1].uhr.slice(11, 16);
  const vert = liste.filter((e) => e.zweiVert).length;
  const out = [titel, "", `${liste.length} geste${liste.length > 1 ? "s" : ""}, de ${erste} à ${letzte}, ${vert} vert${vert > 1 ? "s" : ""} au banc et à l'écran.`, ""];
  out.push(...tabelle(["Heure", "Geste", "Porte", "Banc", "Écran", "Comparateur"], geordnet.map((g) => {
    const e = parId.get(g.id);
    return [
      g.uhr.slice(11, 16),
      zelle(`${sauber(g.text, 110)} (\`${kurzId(g.id)}\`)`),
      zelle(g.tor ? `\`${g.tor}\`` : "lecture"),
      zelle(statutZelle(e.banc), 140),
      zelle(statutZelle(e.ecran), 140),
      zelle(vglZelle(e), 160),
    ];
  })));
  return out;
}

function journeesParProfil(z) {
  const m = new Map();
  for (const e of z.ein) {
    if (!m.has(e.schluessel)) m.set(e.schluessel, []);
    m.get(e.schluessel).push(e);
  }
  return [...m.entries()].sort((a, b) => profilOrdnung(a[0], b[0]));
}

function matrixAbschnitt(modell, tage, erwartet) {
  const mx = matrix(modell, tage, { erwartet });
  const out = [];
  if (!mx.lignes.length) return ["Aucune case : aucun geste et aucun relevé des profils."];
  out.push("Une ligne est une entrée de menu du relevé des profils (la vue que le menu ouvre) ; un geste qui ne couvre aucune entrée de menu se range sous le module de sa porte, « (porte) », ou sous l'écran qu'il lit.", "");
  out.push(`Lecture d'une case : « vert », tous les gestes du profil dans ce module sont verts au banc et à l'écran ; « banc seul », verts au banc et pas encore joués à l'écran ; « en cours », une partie jouée ; « rouge », un geste rouge, bloqué, sans verdict ou un écart du comparateur ; « non joué », des gestes et aucune preuve ; « ouvert », le relevé des profils dit que le profil voit ce module et aucun geste ne le joue ; « exclu », par la liste signée. Une case vide : le profil ne voit pas ce module et n'y joue rien.${erwartet && !mx.profileBekannt ? " Le relevé des profils (PROFILE-LAUF-4.json) est absent : les cases attendues sont inconnues, seules les cases jouées paraissent." : ""}`);
  out.push("");
  out.push(...tabelle(["Module", ...mx.profile.map((p) => zelle(p))], mx.lignes.map((l) => [zelle(l.modul), ...l.zellen])));
  const offen = mx.lignes.reduce((n, l) => n + l.zellen.filter((z) => z && z !== "vert" && z !== "exclu").length, 0);
  const gefuellt = mx.lignes.reduce((n, l) => n + l.zellen.filter((z) => z).length, 0);
  out.push("", `${pl(gefuellt - offen, "case verte ou exclue", "cases vertes ou exclues")} sur ${gefuellt} ; ${pl(offen, "case reste ouverte", "cases restent ouvertes")}.`);
  return out;
}

function aufgabenAbschnitt(modell, tage) {
  const a = aufgabenStand(modell, tage);
  if (!a) return ["Le relevé des profils (PROFILE-LAUF-4.json) est absent : les tâches de métier de chaque profil sont inconnues."];
  const out = ["Une tâche de métier (au jour, à la semaine, au mois) est jouée quand un geste la nomme (`aufgabe`) ou vient de la phrase du Drehbuch v3 que le relevé lui donne (`v3`).", ""];
  out.push(...tabelle(["Profil", "Tâches", "Vertes", "Banc seul", "Rouges", "Non jouées", "Sans geste", "Les tâches ouvertes"], a.map((x) => {
    const n = (z) => x.zeilen.filter((y) => y.zustand === z).length;
    const ouvertes = x.zeilen.filter((y) => y.zustand !== "vert");
    return [zelle(x.profil), String(x.zeilen.length), String(n("vert")), String(n("banc seul")), String(n("rouge")), String(n("non joué") + n("en cours")), String(n("sans geste")),
      zelle(ouvertes.slice(0, 4).map((y) => `${y.id}${y.takt ? ` (${y.takt})` : ""} ${y.zustand}`).join(" ; ") + (ouvertes.length > 4 ? ` ; et ${pl(ouvertes.length - 4, "autre", "autres")}` : ""), 300) || "aucune"];
  })));
  return out;
}

function zuErledigenAbschnitt(modell) {
  const relevé = releveLesen(modell.quellen.profile);
  const out = ["Ce que le lot K10 relève dans le code d'aujourd'hui pour la boîte « zu erledigen » de chaque profil (concept n° 26) : les boîtes que le profil a réellement, et si un Postfach unique les réunit. C'est une mesure du code, pas du jour joué : elle ne dit pas si la boîte d'un profil était vide un soir donné, ce qui demande une preuve de geste liée à ces boîtes, non posée aujourd'hui ; ce point du concept (§3 ter, point 5) reste inconnu tant qu'elle manque.", ""];
  if (!relevé) { out.push("inconnu : le relevé des profils (PROFILE-LAUF-4.json) est absent."); return out; }
  out.push(...tabelle(["Profil", "Boîtes trouvées", "Relevé", "Manques"], PROFILE.map((p) => {
    const r = relevé.get(p);
    const ze = r && r.zuErledigen;
    if (!ze) return [zelle(p), "inconnu", "inconnu", "inconnu"];
    return [
      zelle(p),
      zelle(ze.boites.map((b) => b.box).join(" ; "), 160) || "aucune",
      ze.approfondi ? "approfondi" : "direct",
      ze.manques.length ? zelle(ze.manques.map((m) => `${m.box} : ${m.cause}`).join(" ; "), 220) : "aucun manque mesuré",
    ];
  })));
  return out;
}

function kettenAbschnitt(modell, tage) {
  const out = [];
  const alle = ketten(modell, tage);
  out.push("Une chaîne est verte quand chacun de ses maillons l'est, au banc et à l'écran (§3 bis). Un maillon sans geste entre deux maillons joués est un trou, et la chaîne n'est pas verte.", "");
  const leer = alle.filter((k) => !k.anzahl);
  if (leer.length) out.push(`Sans aucun geste${tage.length === 1 ? " ce jour" : ""}, donc pas vertes : ${leer.map((k) => `${k.kette} ${k.name}`).join(" ; ")}.`, "");
  for (const k of alle) {
    if (!k.anzahl) continue;
    const vertes = k.zeilen.filter((z) => z.zustand === "vert").length;
    const soll = tage.length > 1 ? (k.soll === null ? " (nombre de maillons attendus inconnu : plan de couverture absent)" : ` (${k.soll} attendus au plan de couverture)`) : "";
    out.push(`${k.kette} ${k.name} : ${k.gruen ? "verte" : "pas verte"}, ${pl(vertes, "maillon vert", "maillons verts")} sur ${k.zeilen.length}${soll}.`, "");
    out.push(...tabelle(["Maillon", "Gestes", "Jours", "Banc vert", "Écran vert", "État", "Ce qu'il fait"], k.zeilen.map((z) => [
      String(z.glied), String(z.anzahl), z.tage.map((t) => `${t.slice(8, 10)}.${t.slice(5, 7)}`).join(", ") || "aucun",
      String(z.bancVert), String(z.ecranVert), z.zustand, zelle(z.texte.slice(0, 2).map((t) => sauber(t, 60)).join(" ; ") + (z.texte.length > 2 ? ` ; et ${z.texte.length - 2} autres` : ""), 160),
    ])));
    out.push("");
  }
  return out;
}

function liensAbschnitt(modell, tage) {
  const li = liens(modell, tage, { register: tage.length > 1 });
  const out = [];
  if (tage.length > 1) {
    out.push(li.registerBekannt
      ? `Le registre des liens (LIENS-LAUF-4.json) en porte ${zahl(li.registerAnzahl)} hors liens rayés.`
      : "Le registre des liens (LIENS-LAUF-4.json) est absent : le nombre de liens attendus est inconnu ; seuls les liens que les gestes nomment paraissent.");
    out.push("");
  }
  const parZustand = {};
  for (const l of li.zeilen) parZustand[l.zustand] = (parZustand[l.zustand] || 0) + 1;
  out.push(li.zeilen.length
    ? `Par état : ${Object.entries(parZustand).map(([k, v]) => `${k} ${v}`).join(", ")}.`
    : "Aucun lien nommé par les gestes de cette portée.");
  const joues = li.zeilen.filter((l) => l.zustand === "joué des deux côtés");
  const ouverts = li.zeilen.filter((l) => !["joué des deux côtés", "rayé"].includes(l.zustand));
  const horsRegistre = liensRegister(modell.quellen.liens) ? li.zeilen.filter((l) => !l.imRegister) : [];
  if (joues.length) {
    out.push("", "Les liens joués des deux côtés :", "");
    out.push(...tabelle(["Lien", "Modules", "Gestes"], joues.map((l) => [zelle(`\`${l.id}\``), zelle(l.name || "inconnu"), String(l.gesten)])));
  }
  if (ouverts.length) {
    out.push("", "Les liens ouverts :", "");
    out.push(...tabelle(["Lien", "Modules", "Gestes", "État"], ouverts.slice(0, 400).map((l) => [zelle(`\`${l.id}\``), zelle(l.name || "inconnu"), String(l.gesten), l.zustand])));
    if (ouverts.length > 400) out.push("", `Et ${ouverts.length - 400} autres liens ouverts, non listés ici.`);
  }
  if (horsRegistre.length) {
    out.push("", `${horsRegistre.length} lien${horsRegistre.length > 1 ? "s" : ""} nommé${horsRegistre.length > 1 ? "s" : ""} par des gestes et absent${horsRegistre.length > 1 ? "s" : ""} du registre : ${horsRegistre.slice(0, 20).map((l) => `\`${sauber(l.id)}\``).join(", ")}${horsRegistre.length > 20 ? ", et d'autres" : ""}.`);
  }
  return out;
}

function ecartsAbschnitt(modell, z) {
  const out = [];
  if (!z.klassen) return ["Le comparateur n'a rien écrit pour cette portée : chaque classe est inconnue, aucune n'est à zéro."];
  out.push(...tabelle(["Classe", "Nombre", "Ce qu'elle désigne"], [
    ...KLASSEN.map((k) => [k, String(z.klassen[k]), KLASSEN_SINN[k]]),
    [OFFEN, String(z.klassen[OFFEN]), "un témoin manque encore (le banc ou l'écran) : ni classé, ni PASS"],
    ...(z.klassen["?"] ? [["classe inconnue", String(z.klassen["?"]), "une entrée du comparateur dont la classe n'est ni PASS, ni A, B, C, I ou M, ni OFFEN"]] : []),
  ]));
  if (z.offen.length) {
    const nb = z.offen.filter((e) => e.fehlt === "banc").length;
    const ne = z.offen.filter((e) => e.fehlt === "ecran").length;
    const autre = z.offen.length - nb - ne;
    out.push("", `${pl(z.offen.length, "geste reste", "gestes restent")} OFFEN : ${nb} sans le banc, ${ne} sans l'écran${autre ? `, ${autre} sans témoin nommé` : ""}. Ils ne sont pas justes.`);
  }
  if (z.ohneVgl.length) out.push("", `Le comparateur manque pour ${z.ohneVgl.length} jour${z.ohneVgl.length > 1 ? "s" : ""} (${z.ohneVgl.map((t) => `${t.slice(8, 10)}.${t.slice(5, 7)}`).join(", ")}) : pour eux, chaque classe est inconnue.`);
  const parId = new Map(modell.eintraege.map((e) => [e.g.id, e]));
  for (const k of [...KLASSEN.filter((x) => x !== "PASS"), "?"]) {
    const l = z.ecarts.filter((e) => e.klasse === k);
    if (!l.length) continue;
    out.push("", `Classe ${k === "?" ? "inconnue" : k}, ${l.length} écart${l.length > 1 ? "s" : ""}${k !== "?" ? ` (${KLASSEN_SINN[k]})` : ""} :`, "");
    out.push(...tabelle(["Jour", "Heure", "Profil", "Geste", "Cause", "État"], l.map((e) => {
      const g = parId.get(e.id);
      return [
        `${e.tag.slice(8, 10)}.${e.tag.slice(5, 7)}`,
        g ? g.uhr.slice(11, 16) : "inconnue",
        g ? zelle(g.schluessel) : "hors Drehbuch",
        zelle(g ? `${sauber(g.g.text, 80)} (\`${kurzId(e.id)}\`)` : `\`${e.id || "sans id"}\``),
        zelle(`${e.richtung ? `${sauber(e.richtung)} ; ` : ""}${e.ursache || "cause non écrite"}`, 200),
        e.offen ? "ouvert" : "clos",
      ];
    })));
  }
  if (z.passSansPreuve.length) {
    const n = z.passSansPreuve.length;
    out.push("", `${n} PASS du comparateur ${n > 1 ? "portent" : "porte"} sur un geste qui n'a pas deux preuves vertes ; ${n > 1 ? "ils ne comptent" : "il ne compte"} pas comme juste${n > 1 ? "s" : ""} : ${z.passSansPreuve.slice(0, 10).map((e) => `\`${kurzId(e.g.id)}\``).join(", ")}${z.passSansPreuve.length > 10 ? ", et d'autres" : ""}.`);
  }
  if (z.nonCompares.length) out.push("", `${z.nonCompares.length} geste${z.nonCompares.length > 1 ? "s" : ""} sans entrée au comparateur, un jour où il a écrit : ils ne sont pas justes.`);
  return out;
}

function orakelAbschnitt(modell, tage) {
  const out = [];
  out.push("L'oracle se juge au banc chaque soir, et à l'écran aux jalons du 30.11, du 05.12, du 09.12 (fin des sept chantiers) et du 16.12 (§7). Un jugement absent se dit inconnu.", "");
  out.push(...tabelle(["Jour", "Banc, le soir", "Écran"], tage.map((t) => [
    jourLisible(t),
    orakelZelle(modell.proTag[t].orakel.banc),
    JALONS_ECRAN.includes(t) ? `jalon : ${orakelZelle(modell.proTag[t].orakel.ecran)}` : modell.proTag[t].orakel.ecran ? orakelZelle(modell.proTag[t].orakel.ecran) : "pas un jalon",
  ])));
  return out;
}

function volumenAbschnitt(modell, tage) {
  const v = volumenSumme(modell, tage);
  const out = ["Le volume se lit en lecture seule sur la base du staging, au début et à la fin du jour (VOLUMEN-<jour>.json, en octets). Un jour non mesuré se dit inconnu.", ""];
  out.push(...tabelle(["Jour", "Début", "Fin", "Écrit ce jour", "Note"], v.vs.map((x) => [
    `${x.tag.slice(8, 10)}.${x.tag.slice(5, 7)}`,
    zahl(x.debut), zahl(x.fin),
    typeof x.debut === "number" && typeof x.fin === "number" ? String(x.fin - x.debut) : "inconnu",
    zelle(x.note || ""),
  ])));
  out.push("", `Sur la portée : ${v.satz}.`);
  return out;
}

function quellenAbschnitt(modell, tage) {
  const s = (x) => (x.etat === "présent" ? `présent, ${x.lignes} lignes${x.illisibles ? `, ${x.illisibles} illisibles` : ""}` : x.etat === "illisible" ? `illisible (${x.grund})` : "absent");
  const out = [...tabelle(["Jour", "Gestes au Drehbuch", "Banc", "Écran", "Comparateur", "Volume"], tage.map((t) => {
    const st = modell.proTag[t].stand;
    return [`${t.slice(8, 10)}.${t.slice(5, 7)}`, String(st.drehbuch), zelle(s(st.banc)), zelle(s(st.ecran)), st.vergleich, st.volumen];
  }))];
  const reg = (nom, r) => `${nom} : ${r.absent ? "absent" : r.fehler ? `illisible (${sauber(r.fehler, 80)})` : "présent"}`;
  out.push("", `Registres du lauf : ${[reg("DECKUNG-PLAN-LAUF-4.json", modell.quellen.deckung), reg("LIENS-LAUF-4.json", modell.quellen.liens), reg("PROFILE-LAUF-4.json", modell.quellen.profile)].join(" ; ")}.`);
  const sansGeste = tage.reduce((n, t) => n + modell.proTag[t].banc.ohneGeste.length + modell.proTag[t].ecran.ohneGeste.length, 0);
  if (sansGeste) out.push("", `${sansGeste} ligne${sansGeste > 1 ? "s" : ""} de preuve ne renvoie${sansGeste > 1 ? "nt" : ""} à aucun geste du Drehbuch : elle${sansGeste > 1 ? "s" : ""} ne colore${sansGeste > 1 ? "nt" : ""} rien.`);
  if (modell.quellen.schemaFehler && modell.quellen.schemaFehler.length) {
    out.push("", `Le Drehbuch porte ${modell.quellen.schemaFehler.length} faute(s) de schéma ; les premières : ${modell.quellen.schemaFehler.slice(0, 5).map((f) => sauber(f, 120)).join(" ; ")}.`);
  }
  return out;
}

function deckungAbschnitt(modell) {
  const d = modell.quellen.deckung;
  if (d.absent) return ["Le plan de couverture (DECKUNG-PLAN-LAUF-4.json) est absent : le nombre d'éléments sans geste est inconnu."];
  if (d.fehler) return [`Le plan de couverture est illisible (${sauber(d.fehler, 100)}) : le nombre d'éléments sans geste est inconnu.`];
  const i = d.inhalt || {};
  const out = ["Le plan de couverture dit, pour chaque chose à couvrir, les gestes jouables qui la couvrent au banc et à l'écran. C'est un plan : ce qui est joué se lit dans les sections précédentes.", ""];
  if (Array.isArray(i.resume) && i.resume.length) out.push(`Son verdict : ${sauber(i.resume[0], 200)}`, "");
  if (i.familien && typeof i.familien === "object") {
    // Une famille dont le plan n'a pas eu la source compte zéro chez lui ;
    // ici elle se dit inconnue (les liens viennent de K1, le reste de K10).
    const fehlt = new Set([].concat(i.fehlendeQuellen || []).map(String));
    const quelleVon = { lien: "liens", "profil-modul": "profile", aufgabe: "profile", "profil-refus": "profile" };
    const n = (v) => (typeof v === "number" ? String(v) : "inconnu");
    out.push(...tabelle(["Famille", "À couvrir", "Exclus", "Banc", "Écran", "Les deux", "Trous"], Object.entries(i.familien).map(([f, v]) => {
      if (fehlt.has(quelleVon[f])) return [zelle(f), `inconnu (${quelleVon[f]} absent)`, "inconnu", "inconnu", "inconnu", "inconnu", "inconnu"];
      return [zelle(f), n(v && v.gesamt), n(v && v.ausgeschlossen), n(v && v.banc), n(v && v.ecran), n(v && v.beide), n(v && v.trous)];
    })), "");
    if (fehlt.size) out.push(`Sources que le plan n'a pas eues : ${[...fehlt].join(", ")}. Ses trous ne comptent donc pas encore ces familles.`, "");
  }
  const og = ohneGeste(d);
  out.push(og
    ? `Éléments sans geste : ${og.gesamt}${og.beispiele.length ? `, par exemple ${og.beispiele.slice(0, 8).map((x) => `\`${sauber(x, 80)}\``).join(", ")}` : ""}.`
    : "Éléments sans geste : inconnu (le plan ne porte pas de liste lisible).");
  const ex = ausschluesse(d);
  const signiert = (x) => (x.signiert && typeof x.signiert === "object" ? `signée par ${sauber(x.signiert.von || "?", 30)}${x.signiert.am ? ` le ${sauber(x.signiert.am, 20)}` : ""}` : x.signiert ? "signée" : "non signée, elle ne vaut pas");
  out.push("", `Exclusions : ${ex.length}${ex.length ? `, chacune avec son motif : ${ex.slice(0, 20).map((x) => `${sauber(x.id || x.key || x.funktion || x.modul || "?", 60)} (${sauber(x.motif || x.grund || "motif non écrit", 80)} ; ${signiert(x)})`).join(" ; ")}${ex.length > 20 ? " ; et d'autres" : ""}` : ""}.`);
  if (Array.isArray(i.nichtZuDecken) && i.nichtZuDecken.length) out.push("", `Tenus à part, sans geste par nature (procédure, clauses remplacées) : ${i.nichtZuDecken.length}.`);
  return out;
}

/** Le bilan d'un jour, en Markdown. */
export function bilanTagMd(modell, tag, { erzeugt = new Date() } = {}) {
  const tage = [tag];
  const z = zaehlen(modell, tage);
  const L = [];
  L.push(`# LAUF 4 : bilan du ${jourLisible(tag)}`, "");
  L.push(`Rendu par \`scripts/v10/lauf4/bilan.mjs\` le ${erzeugt.toISOString().slice(0, 16).replace("T", " ")} (UTC). Forme : \`BILAN-VORLAGE.md\`. Un geste sans preuve n'est jamais vert ; un inconnu se dit inconnu.`, "");
  L.push("## 1. Ce que le propriétaire doit savoir", "");
  L.push(...zehnZeilen(modell, z, tage), "");
  L.push("## 2. La journée de chaque profil", "");
  const jp = journeesParProfil(z);
  if (!jp.length) L.push("Aucun geste au Drehbuch pour ce jour.", "");
  for (const [p, liste] of jp) L.push(...journeeBlock(liste, `### ${p}`), "");
  L.push("## 3. La matrice profil par module", "");
  L.push(...matrixAbschnitt(modell, tage, false), "");
  L.push("## 4. Les chaînes T1 à T17, maillon par maillon", "");
  L.push(...kettenAbschnitt(modell, tage));
  L.push("## 5. Les liens joués et les liens ouverts", "");
  L.push(...liensAbschnitt(modell, tage), "");
  L.push("## 6. Les écarts du comparateur, par classe", "");
  L.push(...ecartsAbschnitt(modell, z), "");
  L.push("## 7. Les jalons de l'oracle", "");
  L.push(...orakelAbschnitt(modell, tage), "");
  L.push("## 8. Le volume écrit dans la base", "");
  L.push(...volumenAbschnitt(modell, tage), "");
  L.push("## 9. Ce qui bloque", "");
  L.push(...blockadenAbschnitt(modell, z, tage), "");
  L.push("## 10. Les sources lues", "");
  L.push(...quellenAbschnitt(modell, tage), "");
  return fertig(L);
}

/** Le titre du bilan du lauf : les trois semaines, puis les jours d'hiver de la portée, s'il y en a. */
function titreLauf(tage) {
  const fenetre = tage.filter((t) => t >= FENSTER.von && t <= FENSTER.bis);
  const hiver = tage.filter((t) => WINTERTAGE.includes(t));
  if (!fenetre.length) return `bilan de ${pl(hiver.length, "jour d'hiver", "jours d'hiver")} (${hiver.map((t) => jourCourt(t, true)).join(", ")})`;
  const base = `bilan des trois semaines, du ${jourCourt(fenetre[0])} au ${jourCourt(fenetre[fenetre.length - 1], true)}`;
  return hiver.length ? `${base}, et ${pl(hiver.length, "jour d'hiver", "jours d'hiver")} (${hiver.map((t) => jourCourt(t, true)).join(", ")})` : base;
}

/** Le bilan du lauf entier, en Markdown. */
export function bilanLaufMd(modell, { erzeugt = new Date(), voll = false } = {}) {
  const tage = modell.tage;
  const z = zaehlen(modell, tage);
  const L = [];
  L.push(`# LAUF 4 : ${titreLauf(tage)}`, "");
  L.push(`Rendu par \`scripts/v10/lauf4/bilan.mjs\` le ${erzeugt.toISOString().slice(0, 16).replace("T", " ")} (UTC). Forme : \`BILAN-VORLAGE.md\`. Chaque jour a son bilan, \`BILAN-<jour>.md\`, qui porte la journée entière de chaque profil. Un geste sans preuve n'est jamais vert ; un inconnu se dit inconnu.`, "");
  L.push("## 1. Ce que le propriétaire doit savoir", "");
  L.push(...zehnZeilen(modell, z, tage), "");
  L.push("## 2. Les trois semaines de chaque profil", "");
  const jp = journeesParProfil(z);
  if (!jp.length) L.push("Aucun geste au Drehbuch.", "");
  for (const [p, liste] of jp) {
    const vert = liste.filter((e) => e.zweiVert).length;
    L.push(`### ${p}`, "", `${pl(liste.length, "geste", "gestes")} sur ${pl(new Set(liste.map((e) => e.tag)).size, "jour", "jours")}, ${pl(vert, "vert", "verts")} au banc et à l'écran.`, "");
    const parTag = new Map();
    for (const e of liste) { if (!parTag.has(e.tag)) parTag.set(e.tag, []); parTag.get(e.tag).push(e); }
    L.push(...tabelle(["Jour", "Gestes", "De", "À", "Banc vert", "Écran vert", "Justes", "Ce qui reste ouvert"], [...parTag.entries()].sort().map(([t, l]) => {
      const ord = imTagOrdnen(l).map((e) => e.g);
      const pasVert = imTagOrdnen(l.filter((e) => !e.zweiVert || e.vgl.klassen.some((k) => k.klasse !== "PASS"))).map((e) => e.g);
      const parId = new Map(l.map((e) => [e.g.id, e]));
      const juste = modell.proTag[t].vgl.bekannt ? String(l.filter((e) => e.juste).length) : "inconnu";
      return [
        jourLisible(t), String(l.length), ord[0].uhr.slice(11, 16), ord[ord.length - 1].uhr.slice(11, 16),
        String(l.filter((e) => e.banc.statut === "PASS").length), String(l.filter((e) => e.ecran.statut === "PASS").length), juste,
        zelle(pasVert.slice(0, 3).map((g) => {
          const e = parId.get(g.id);
          const kl = e.vgl.klassen.filter((k) => k.klasse !== "PASS").map((k) => (k.klasse === "?" ? "classe inconnue" : k.klasse));
          return `${g.uhr.slice(11, 16)} ${sauber(g.text, 50)} (banc ${STATUTS[e.banc.statut].mot}, écran ${STATUTS[e.ecran.statut].mot}${kl.length ? `, ${kl.join(" et ")}` : ""})`;
        }).join(" ; ") + (pasVert.length > 3 ? ` ; et ${pl(pasVert.length - 3, "autre", "autres")}` : ""), 300) || "rien",
      ];
    })));
    L.push("");
    if (voll) for (const [t, l] of [...parTag.entries()].sort()) L.push(...journeeBlock(l, `#### ${p}, le ${jourLisible(t)}`), "");
  }
  L.push("## 3. La matrice profil par module, et les tâches de métier", "");
  L.push(...matrixAbschnitt(modell, tage, true), "");
  L.push(...aufgabenAbschnitt(modell, tage), "");
  L.push("## 4. Les chaînes T1 à T17, maillon par maillon", "");
  L.push(...kettenAbschnitt(modell, tage));
  L.push("## 5. Les liens joués et les liens ouverts", "");
  L.push(...liensAbschnitt(modell, tage), "");
  L.push("## 6. Les écarts du comparateur, par classe", "");
  L.push(...ecartsAbschnitt(modell, z), "");
  L.push("## 7. Les jalons de l'oracle", "");
  L.push(...orakelAbschnitt(modell, tage), "");
  L.push("## 8. Le volume écrit dans la base", "");
  L.push(...volumenAbschnitt(modell, tage), "");
  L.push("## 9. La couverture", "");
  L.push(...deckungAbschnitt(modell), "");
  L.push("## 10. Ce qui bloque", "");
  L.push(...blockadenAbschnitt(modell, z, tage), "");
  L.push("## 11. Les sources lues", "");
  L.push(...quellenAbschnitt(modell, tage), "");
  L.push("## 12. La boîte « zu erledigen » de chaque profil", "");
  L.push(...zuErledigenAbschnitt(modell), "");
  return fertig(L);
}

function blockadenAbschnitt(modell, z, tage) {
  const bl = blockaden(modell, z, tage);
  return bl.length ? bl.map((b, i) => `${i + 1}. ${b.charAt(0).toUpperCase() + b.slice(1)}.`) : ["Rien de connu ne bloque."];
}

function fertig(L) {
  const md = L.join("\n").replace(/\n{3,}/g, "\n\n").trimEnd() + "\n";
  const f = prosaFehler(md);
  if (f.length) throw new Error(`bilan : le document enfreint la règle de forme (${f.slice(0, 3).join(" ; ")})`);
  return md;
}

/** Un jour a quelque chose à dire s'il porte un geste ou une preuve. */
function tagHatEtwas(modell, t) {
  const st = modell.proTag[t].stand;
  return st.drehbuch > 0 || st.banc.etat === "présent" || st.ecran.etat === "présent" || st.vergleich === "présent";
}

/**
 * Écrit les bilans. Avec `tag`, le bilan de ce jour seul ; sans, le bilan de
 * chaque jour qui porte un geste ou une preuve, puis BILAN-LAUF-4.md.
 * Rend la liste des fichiers écrits (ou rendus, si `stdout`).
 */
export function schreibeBilan({ dir = LAUF4_DIR, drehbuchDir, aus, tag, voll = false, stdout = false, erzeugt = new Date(), gateSweep } = {}) {
  const q = liesQuellen({ dir, drehbuchDir, gateSweep });
  const modell = bilanRechnen(q);
  const ziel = aus || dir;
  const docs = [];
  if (tag) {
    if (!modell.tage.includes(tag)) throw new Error(`bilan : ${tag} est hors de la fenêtre ${FENSTER.von} à ${FENSTER.bis} et des jours d'hiver ciblés (${WINTERTAGE.join(", ")})`);
    docs.push({ datei: join(ziel, `BILAN-${tag}.md`), md: bilanTagMd(modell, tag, { erzeugt }) });
  } else {
    for (const t of modell.tage.filter((t) => tagHatEtwas(modell, t))) docs.push({ datei: join(ziel, `BILAN-${t}.md`), md: bilanTagMd(modell, t, { erzeugt }) });
    docs.push({ datei: join(ziel, "BILAN-LAUF-4.md"), md: bilanLaufMd(modell, { erzeugt, voll }) });
  }
  if (!stdout) {
    mkdirSync(ziel, { recursive: true });
    for (const d of docs) writeFileSync(d.datei, d.md);
  }
  return { modell, docs };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const arg = (n, d) => { const i = process.argv.indexOf(n); return i >= 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith("--") ? process.argv[i + 1] : d; };
  try {
    const { modell, docs } = schreibeBilan({
      dir: arg("--dir", LAUF4_DIR), drehbuchDir: arg("--drehbuch", undefined), aus: arg("--aus", undefined),
      tag: arg("--tag", ""), voll: process.argv.includes("--voll"), stdout: process.argv.includes("--stdout"),
    });
    if (process.argv.includes("--stdout")) for (const d of docs) console.log(d.md);
    else for (const d of docs) console.log(`écrit : ${d.datei}`);
    const z = zaehlen(modell, arg("--tag", "") ? [arg("--tag", "")] : modell.tage);
    console.log(`LAUF 4 · bilan : ${z.ein.length} gestes, banc ${z.banc.PASS} verts, écran ${z.ecran.PASS} verts, justes ${zahl(z.juste)}.`);
  } catch (e) {
    console.error(e.message);
    process.exit(2);
  }
}
