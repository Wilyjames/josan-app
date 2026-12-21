// ============================================================
//  TAGESBERICHT — LES OPÉRATIONS DU RÉFÉRENTIEL (lot A8, 24.11.2026, SUIVI 1065n).
//
//  Fonctions PURES : aucune lecture réseau, aucun état. Elles fabriquent les ops du
//  contrat (docs/tagesbericht/VERTRAG-STUFE-A.md §2) que `tagesbericht_stamm_schreiben`
//  applique EN BLOC, et les jugent AVANT l'envoi avec les mêmes règles et les mêmes
//  messages allemands que la RPC (migration 20261124210000, contrôles de la boucle).
//
//  Règle maison : on ne SUPPRIME jamais. Renommer une tâche, retirer une tâche, passer
//  une fonction à quelqu'un d'autre, c'est CLORE une ligne à la veille (`gueltig_bis`)
//  et en OUVRIR une neuve : le passé garde ce qui était vrai ce jour-là. Une ligne qui
//  n'a jamais été en vigueur (début ≥ date) est archivée, jamais effacée.
//
//  Attention à l'upsert du serveur : une op REMPLACE tous les champs de sa ligne
//  (nom, position, gueltig_*, archiviert, couleur…). Chaque constructeur part donc de
//  la ligne entière du Stamm et ne change que ce qu'on lui demande.
//  Aucune donnée réelle ; aucun lien avec la paie.
// ============================================================
import { REGISTERFARBEN, ZEIT_VON_MIN, ZEIT_BIS_MAX, ZEIT_RASTER_MIN } from "./konstanten.js";

/** Les mêmes motifs que la migration. */
export const FUNKTION_ID_RE = /^[a-z0-9_]{2,40}$/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ZEIT_RE = /^([01][0-9]|2[0-3]):[0-5][0-9]$/;
const DATUM_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const FARBE_RE = /^[a-z_]{2,30}$/;
export const OPS_MAX = 500;
export const ROLLEN = Object.freeze(["haupt", "vertretung"]);

/** Une erreur saisie localement (même texte que le serveur quand il en a un). */
export class StammFehler extends Error {
  constructor(meldung) { super(meldung); this.name = "StammFehler"; this.code = "22023"; }
}
const fehler = (m) => { throw new StammFehler(m); };

// --- petits outils ---------------------------------------------------------

/** Un uuid neuf (crypto.randomUUID : navigateur et node). */
export function neueId() { return globalThis.crypto.randomUUID(); }

/** « YYYY-MM-DD » valide (vrai jour du calendrier). */
export function istDatum(s) {
  const m = DATUM_RE.exec(String(s || ""));
  if (!m) return false;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return d.toISOString().slice(0, 10) === s;
}

/** Le jour d'avant (arithmétique UTC sur la seule date : aucun effet d'heure d'été). */
export function vortag(datum) {
  if (!istDatum(datum)) fehler("Datum ungültig");
  const [j, m, t] = datum.split("-").map(Number);
  return new Date(Date.UTC(j, m - 1, t - 1)).toISOString().slice(0, 10);
}

/** « 24.11.2026 » pour l'aperçu. */
export function datumText(datum) {
  if (!istDatum(datum)) return "—";
  const [j, m, t] = datum.split("-");
  return `${t}.${m}.${j}`;
}

/** La liste des heures proposées (05:00 → 23:00, au quart d'heure, comme le classeur). */
export function zeitListe() {
  const min = (s) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3, 5));
  const out = [];
  for (let x = min(ZEIT_VON_MIN); x <= min(ZEIT_BIS_MAX); x += ZEIT_RASTER_MIN)
    out.push(`${String(Math.floor(x / 60)).padStart(2, "0")}:${String(x % 60).padStart(2, "0")}`);
  return out;
}

const leerZuNull = (v) => (v === undefined || v === null || String(v).trim() === "" ? null : v);
const istPosition = (p) => Number.isInteger(p) && p >= 0 && p <= 999;

/** La kennung d'une fonction tirée de son nom : a-z, 0-9, _ (2 à 40). */
export function funktionSlug(name) {
  let s = String(name || "").toLowerCase()
    .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
    .normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 40).replace(/_+$/g, "");
  if (s.length < 2) s = (s + "funktion").slice(0, 40);
  return s;
}

/** Une kennung libre parmi `vorhandene` (ids déjà pris) : « tank », « tank_2 »… */
export function eindeutigerSlug(name, vorhandene = []) {
  const basis = funktionSlug(name);
  const belegt = new Set(vorhandene);
  if (!belegt.has(basis)) return basis;
  for (let n = 2; n < 1000; n += 1) {
    const s = `${basis.slice(0, 40 - String(n).length - 1)}_${n}`;
    if (!belegt.has(s)) return s;
  }
  return fehler("Funktion: keine freie Kennung");
}

/** Une ligne en vigueur ce jour-là (gueltig_ab ≤ jour ≤ gueltig_bis|∞), non archivée. */
export function gilt(zeile, datum) {
  return !!zeile && !zeile.archiviert && zeile.gueltig_ab <= datum && (!zeile.gueltig_bis || zeile.gueltig_bis >= datum);
}

/** HOTFIX 27.11 (Lesen › « Aufgaben bearbeiten ») : les Funktionen d'une personne, aujourd'hui (`heute`) ou plus tard,
 *  d'après les Zuordnungen non archivées du Stamm : [{ funktion_id, art }], une ligne par fonction (haupt l'emporte). */
export function fokusFunktionen(stamm, profil_id, heute) {
  const m = new Map();
  for (const z of (stamm && stamm.zuordnungen) || []) {
    if (!z || z.profil_id !== profil_id || z.archiviert || (z.gueltig_bis && z.gueltig_bis < heute)) continue;
    const alt = m.get(z.funktion_id);
    if (!alt || (alt.art !== "haupt" && z.art === "haupt")) m.set(z.funktion_id, { funktion_id: z.funktion_id, art: z.art });
  }
  return [...m.values()];
}

// --- les constructeurs d'ops (contrat §2) ------------------------------------

export function funktionOp({ id, name, position = 0, archiviert = false }) {
  return { art: "funktion", id, name: String(name ?? "").trim(), position, archiviert: !!archiviert };
}

/** Une fonction neuve : la kennung vient du nom, libre parmi celles du Stamm. */
export function neueFunktionOp({ name, position = 0, vorhandene = [] }) {
  return funktionOp({ id: eindeutigerSlug(name, vorhandene), name, position, archiviert: false });
}

export function themaOp({ id = neueId(), funktion_id, titel, position = 0, gueltig_ab, gueltig_bis = null, archiviert = false }) {
  return { art: "thema", id, funktion_id, titel: String(titel ?? "").trim(), position,
    gueltig_ab, gueltig_bis: leerZuNull(gueltig_bis), archiviert: !!archiviert };
}

/** `rolle` (op) ou `art` (ligne du Stamm, quand on repart d'une zuordnung lue). */
export function zuordnungOp({ id = neueId(), profil_id, funktion_id, rolle, art, gueltig_ab, gueltig_bis = null, archiviert = false }) {
  return { art: "zuordnung", id, profil_id, funktion_id, rolle: rolle ?? art, gueltig_ab,
    gueltig_bis: leerZuNull(gueltig_bis), archiviert: !!archiviert };
}

/** La personne entière : le serveur remplace von, bis ET couleur. Texte vide = null. */
export function personOp({ profil_id, std_von = null, std_bis = null, farbe = null }) {
  return { art: "person", profil_id, std_von: leerZuNull(std_von), std_bis: leerZuNull(std_bis), farbe: leerZuNull(farbe) };
}

export function einstellungOp({ von, bis }) {
  return { art: "einstellung", schluessel: "standardzeit", wert: { von, bis } };
}

// --- les gestes datés ----------------------------------------------------------

/** Clore une ligne (thema ou zuordnung) pour qu'elle ne vaille plus à partir de `ab`.
 *  Début ≥ ab : elle n'a jamais valu avant → archivée (rien n'est effacé). */
function schliessen(zeile, ab) {
  if (zeile.gueltig_ab >= ab) return { gueltig_bis: zeile.gueltig_bis ?? null, archiviert: true };
  const bis = vortag(ab);
  return { gueltig_bis: zeile.gueltig_bis && zeile.gueltig_bis < bis ? zeile.gueltig_bis : bis, archiviert: !!zeile.archiviert };
}

/** Renommer une tâche à partir de `ab` : l'ancienne finit la veille, une neuve (nouvel id,
 *  même fonction, même position, même fin prévue) commence à `ab`. Le passé garde l'ancien
 *  titre. Une tâche qui ne commence qu'à `ab` ou après est renommée sur place. */
export function themaUmbenennen({ thema, neuerTitel, ab }) {
  if (!thema || !thema.id) fehler("Aufgabe: Id, Funktion, Titel und gültig ab nötig");
  if (!istDatum(ab)) fehler("Aufgabe: Id, Funktion, Titel und gültig ab nötig");
  const titel = String(neuerTitel ?? "").trim();
  if (titel.length < 1 || titel.length > 120) fehler("Aufgabe: Id, Funktion, Titel und gültig ab nötig");
  if (thema.archiviert) fehler("Aufgabe ist archiviert");
  if (thema.gueltig_bis && thema.gueltig_bis < ab) fehler(`Aufgabe endet schon am ${datumText(thema.gueltig_bis)}`);
  if (titel === String(thema.titel).trim()) fehler("Aufgabe: der Titel ist unverändert");
  if (thema.gueltig_ab >= ab) return [themaOp({ ...thema, titel })];
  return [
    themaOp({ ...thema, gueltig_bis: vortag(ab) }),
    themaOp({ id: neueId(), funktion_id: thema.funktion_id, titel, position: thema.position,
      gueltig_ab: ab, gueltig_bis: thema.gueltig_bis ?? null }),
  ];
}

/** Retirer une tâche à partir de `ab` (dernier jour = la veille). Jamais d'effacement. */
export function themaBeenden({ thema, ab }) {
  if (!thema || !thema.id || !istDatum(ab)) fehler("Aufgabe: Id, Funktion, Titel und gültig ab nötig");
  if (thema.archiviert) fehler("Aufgabe ist archiviert");
  if (thema.gueltig_bis && thema.gueltig_bis < ab) fehler(`Aufgabe endet schon am ${datumText(thema.gueltig_bis)}`);
  return [themaOp({ ...thema, ...schliessen(thema, ab) })];
}

/** Une affectation qui ne vaut plus à partir de `ab`. */
export function zuordnungBeenden({ zuordnung, ab }) {
  if (!zuordnung || !zuordnung.id || !istDatum(ab)) fehler("Zuordnung: Id, Funktion, Rolle (haupt/vertretung) und gültig ab nötig");
  if (zuordnung.archiviert) fehler("Zuordnung ist archiviert");
  if (zuordnung.gueltig_bis && zuordnung.gueltig_bis < ab) fehler(`Zuordnung endet schon am ${datumText(zuordnung.gueltig_bis)}`);
  return [zuordnungOp({ ...zuordnung, ...schliessen(zuordnung, ab) })];
}

/** « Funktion übergeben » : la fonction passe de `von_profil` à `an_profil` à partir de `ab`.
 *  · l'affectation haupt de von_profil en vigueur à `ab` finit la veille ;
 *  · an_profil devient haupt à `ab` (jusqu'à la fin prévue de l'ancienne, sinon ouverte) ;
 *    s'il en était le remplaçant, ce remplacement finit la veille ;
 *  · vonWirdVertretung : von_profil devient remplaçant à `ab` (sauf s'il l'est déjà).
 *  Rien n'est supprimé ; le passé garde qui tenait la fonction. */
export function funktionUebergeben({ stamm, funktion_id, von_profil, an_profil, ab, vonWirdVertretung = false }) {
  const zuordnungen = (stamm && stamm.zuordnungen) || [];
  if (!istDatum(ab)) fehler("Übergabe: gültig ab nötig");
  if (!funktion_id || !((stamm && stamm.funktionen) || []).some((f) => f.id === funktion_id)) fehler("Übergabe: Funktion nötig");
  if (!UUID_RE.test(String(von_profil || "")) || !UUID_RE.test(String(an_profil || ""))) fehler("Übergabe: von und an nötig");
  if (von_profil === an_profil) fehler("Übergabe: von und an sind dieselbe Person");
  const hier = (z, profil, art) => z.funktion_id === funktion_id && z.profil_id === profil && z.art === art && gilt(z, ab);
  const alt = zuordnungen.filter((z) => hier(z, von_profil, "haupt"));
  if (!alt.length) fehler(`Übergabe: die abgebende Person hält die Funktion am ${datumText(ab)} nicht als Haupt`);
  if (zuordnungen.some((z) => hier(z, an_profil, "haupt"))) fehler("Übergabe: die übernehmende Person hält die Funktion schon");

  const ops = alt.map((z) => zuordnungOp({ ...z, ...schliessen(z, ab) }));
  // la fin prévue de la fonction (la plus lointaine des anciennes ; ouverte si l'une l'est)
  const ende = alt.some((z) => !z.gueltig_bis) ? null : alt.map((z) => z.gueltig_bis).sort().at(-1);
  for (const z of zuordnungen.filter((x) => hier(x, an_profil, "vertretung")))
    ops.push(zuordnungOp({ ...z, ...schliessen(z, ab) }));
  ops.push(zuordnungOp({ id: neueId(), profil_id: an_profil, funktion_id, rolle: "haupt", gueltig_ab: ab, gueltig_bis: ende }));
  if (vonWirdVertretung && !zuordnungen.some((z) => hier(z, von_profil, "vertretung")))
    ops.push(zuordnungOp({ id: neueId(), profil_id: von_profil, funktion_id, rolle: "vertretung", gueltig_ab: ab, gueltig_bis: null }));
  return ops;
}

/** L'ordre des tâches tel que donné → une op de position pour chaque tâche qui bouge. */
export function themenReihenfolge(themen) {
  return (themen || []).flatMap((t, i) => (t.position === i ? [] : [themaOp({ ...t, position: i })]));
}

/** Même chose pour les fonctions. */
export function funktionenReihenfolge(funktionen) {
  return (funktionen || []).flatMap((f, i) => (f.position === i ? [] : [funktionOp({ ...f, position: i })]));
}

/** Un élément d'une liste monté (-1) ou descendu (+1) ; la liste d'origine n'est pas touchée. */
export function verschieben(liste, index, richtung) {
  const ziel = index + richtung;
  const l = [...(liste || [])];
  if (index < 0 || index >= l.length || ziel < 0 || ziel >= l.length) return l;
  [l[index], l[ziel]] = [l[ziel], l[index]];
  return l;
}

// --- la validation (identique à la RPC) ---------------------------------------

/** Le message d'une op invalide, sinon null. `funktionIds` : les fonctions qui existent à
 *  ce point du bloc (celles du Stamm + celles des ops précédentes), comme le serveur les voit. */
export function opPruefen(op, { funktionIds = new Set() } = {}) {
  if (!op || typeof op !== "object" || Array.isArray(op)) return "Änderung ungültig";
  switch (op.art) {
    case "funktion":
      if (!FUNKTION_ID_RE.test(String(op.id ?? "")) || !between(String(op.name ?? "").trim().length, 1, 80))
        return "Funktion: Kennung (a-z, 0-9, _) und Name nötig";
      if (op.position !== undefined && !istPosition(op.position)) return "Position: ganze Zahl von 0 bis 999";
      return null;
    case "thema":
      if (!UUID_RE.test(String(op.id ?? "")) || !istDatum(op.gueltig_ab) || !between(String(op.titel ?? "").trim().length, 1, 120)
        || !funktionIds.has(op.funktion_id))
        return "Aufgabe: Id, Funktion, Titel und gültig ab nötig";
      if (leerZuNull(op.gueltig_bis) !== null && (!istDatum(op.gueltig_bis) || op.gueltig_bis < op.gueltig_ab))
        return "Aufgabe: gültig bis muss am oder nach gültig ab liegen";
      if (op.position !== undefined && !istPosition(op.position)) return "Position: ganze Zahl von 0 bis 999";
      return null;
    case "zuordnung":
      if (!UUID_RE.test(String(op.id ?? "")) || !istDatum(op.gueltig_ab) || !ROLLEN.includes(op.rolle) || !funktionIds.has(op.funktion_id))
        return "Zuordnung: Id, Funktion, Rolle (haupt/vertretung) und gültig ab nötig";
      if (!UUID_RE.test(String(op.profil_id ?? ""))) return "Zuordnung: nur ein Büro-Konto";
      if (leerZuNull(op.gueltig_bis) !== null && (!istDatum(op.gueltig_bis) || op.gueltig_bis < op.gueltig_ab))
        return "Zuordnung: gültig bis muss am oder nach gültig ab liegen";
      // Design lot 7 (n° 6) : le rang d'un remplaçant (D1 : 1…20 ; null = sans rang ; absent = gardé)
      if (op.rang !== undefined && op.rang !== null && !(Number.isInteger(op.rang) && op.rang >= 1 && op.rang <= 20))
        return "Rang: ganze Zahl von 1 bis 20";
      if (op.rang != null && op.rolle !== "vertretung") return "Rang: nur für eine Vertretung";
      return null;
    case "person": {
      if (!UUID_RE.test(String(op.profil_id ?? ""))) return "Person: nur ein Büro-Konto";
      const von = leerZuNull(op.std_von), bis = leerZuNull(op.std_bis);
      if (von !== null && !ZEIT_RE.test(von)) return "Standard von: Uhrzeit als HH:MM";
      if (bis !== null && !ZEIT_RE.test(bis)) return "Standard bis: Uhrzeit als HH:MM";
      if ((von === null) !== (bis === null) || (bis !== null && bis <= von)) return "Person: Standardzeit von/bis ungültig";
      if (op.farbe !== undefined && op.farbe !== null && !FARBE_RE.test(String(op.farbe))) return "Person: Farbe ungültig";
      return null;
    }
    case "einstellung": {
      if (op.schluessel !== "standardzeit") return "Einstellung unbekannt";
      const von = leerZuNull(op.wert && op.wert.von), bis = leerZuNull(op.wert && op.wert.bis);
      if (von !== null && !ZEIT_RE.test(von)) return "Standard von: Uhrzeit als HH:MM";
      if (bis !== null && !ZEIT_RE.test(bis)) return "Standard bis: Uhrzeit als HH:MM";
      if (von === null || bis === null || bis <= von) return "Standardzeit: von und bis nötig, bis nach von";
      return null;
    }
    default:
      return `Änderung unbekannt: ${op.art ?? "—"}`;
  }
}
function between(n, a, b) { return n >= a && n <= b; }

/** Le bloc entier, dans l'ordre où le serveur l'appliquera : la première faute, sinon null.
 *  Rend { index, meldung }. */
export function opsPruefen(ops, stamm) {
  if (!Array.isArray(ops) || ops.length === 0 || ops.length > OPS_MAX)
    return { index: -1, meldung: "Eingabe ungültig — 1 bis 500 Änderungen" };
  const funktionIds = new Set(((stamm && stamm.funktionen) || []).map((f) => f.id));
  for (let i = 0; i < ops.length; i += 1) {
    const meldung = opPruefen(ops[i], { funktionIds });
    if (meldung) return { index: i, meldung };
    if (ops[i].art === "funktion") funktionIds.add(ops[i].id);
  }
  return null;
}

// --- l'aperçu « Was sich ändert » ----------------------------------------------

const ROLLE_TEXT = { haupt: "Haupt", vertretung: "Vertretung" };
const farbeText = (k) => (REGISTERFARBEN.find((f) => f.key === k) || { label: k || "—" }).label;
const zeitText = (von, bis) => (von && bis ? `${von}–${bis}` : "Standard des Büros");
const zeitraumText = (ab, bis) => (bis ? `${datumText(ab)} bis ${datumText(bis)}` : `ab ${datumText(ab)}`);

/** Une ligne lisible par op, en allemand, contre l'état du Stamm. `name(profil_id)` nomme
 *  une personne (liste des comptes, sinon e-mail). */
export function aenderungenText(ops, stamm, { name = (id) => id } = {}) {
  const s = stamm || {};
  const funktionen = new Map((s.funktionen || []).map((f) => [f.id, f]));
  for (const op of ops || []) if (op.art === "funktion" && !funktionen.has(op.id)) funktionen.set(op.id, { ...op, neu: true });
  const fName = (id) => (funktionen.get(id) || { name: id }).name;
  const themen = new Map((s.themen || []).map((t) => [t.id, t]));
  const zuordnungen = new Map((s.zuordnungen || []).map((z) => [z.id, z]));
  const personen = new Map((s.personen || []).map((p) => [p.profil_id, p]));

  return (ops || []).flatMap((op) => {
    if (op.art === "funktion") {
      const alt = (s.funktionen || []).find((f) => f.id === op.id);
      if (!alt) return [`Neue Funktion „${op.name}“ (Kennung ${op.id})`];
      const z = [];
      if (alt.name !== op.name) z.push(`Funktion „${alt.name}“ heißt jetzt „${op.name}“`);
      if (alt.position !== op.position) z.push(`Funktion „${op.name}“: Position ${alt.position + 1} → ${op.position + 1}`);
      if (!alt.archiviert && op.archiviert) z.push(`Funktion „${op.name}“ wird archiviert`);
      if (alt.archiviert && !op.archiviert) z.push(`Funktion „${op.name}“ wird wieder aktiv`);
      if (op.geteilt !== undefined && (alt.geteilt === true) !== (op.geteilt === true))
        z.push(op.geteilt ? `Funktion „${op.name}“ wird geteilt` : `Funktion „${op.name}“ wird nicht mehr geteilt`);
      return z.length ? z : [`Funktion „${op.name}“: unverändert`];
    }
    if (op.art === "thema") {
      const alt = themen.get(op.id);
      if (!alt) return [`Neue Aufgabe „${op.titel}“ in „${fName(op.funktion_id)}“, ${zeitraumText(op.gueltig_ab, op.gueltig_bis)}`];
      const z = [];
      if (alt.titel !== op.titel) z.push(`Aufgabe „${alt.titel}“ heißt jetzt „${op.titel}“`);
      if ((alt.gueltig_bis ?? null) !== (op.gueltig_bis ?? null))
        z.push(op.gueltig_bis ? `Aufgabe „${op.titel}“ (${fName(op.funktion_id)}) gilt bis ${datumText(op.gueltig_bis)}`
          : `Aufgabe „${op.titel}“ (${fName(op.funktion_id)}) gilt wieder ohne Ende`);
      if (alt.gueltig_ab !== op.gueltig_ab) z.push(`Aufgabe „${op.titel}“ gilt ab ${datumText(op.gueltig_ab)}`);
      if (alt.position !== op.position) z.push(`Aufgabe „${op.titel}“: Position ${alt.position + 1} → ${op.position + 1}`);
      if (!alt.archiviert && op.archiviert) z.push(`Aufgabe „${op.titel}“ wird archiviert`);
      if (alt.archiviert && !op.archiviert) z.push(`Aufgabe „${op.titel}“ wird wieder aktiv`);
      return z.length ? z : [`Aufgabe „${op.titel}“: unverändert`];
    }
    if (op.art === "zuordnung") {
      const alt = zuordnungen.get(op.id);
      const wer = name(op.profil_id), rolle = ROLLE_TEXT[op.rolle] || op.rolle;
      const rangNeu = op.rang !== undefined && op.rang !== null ? `, Rang ${op.rang}` : "";
      if (!alt) return [`${wer}: „${fName(op.funktion_id)}“ als ${rolle}, ${zeitraumText(op.gueltig_ab, op.gueltig_bis)}${rangNeu}`];
      const z = [];
      if (op.rang !== undefined && (alt.rang ?? null) !== (op.rang ?? null))
        z.push(`${wer}: „${fName(op.funktion_id)}“ als ${rolle}: Rang ${alt.rang ?? "—"} → ${op.rang ?? "—"}`);
      if ((alt.gueltig_bis ?? null) !== (op.gueltig_bis ?? null))
        z.push(op.gueltig_bis ? `${wer}: „${fName(op.funktion_id)}“ als ${rolle} endet am ${datumText(op.gueltig_bis)}`
          : `${wer}: „${fName(op.funktion_id)}“ als ${rolle} gilt wieder ohne Ende`);
      if (alt.gueltig_ab !== op.gueltig_ab) z.push(`${wer}: „${fName(op.funktion_id)}“ als ${rolle} gilt ab ${datumText(op.gueltig_ab)}`);
      if (alt.art !== op.rolle) z.push(`${wer}: „${fName(op.funktion_id)}“ jetzt als ${rolle}`);
      if (!alt.archiviert && op.archiviert) z.push(`${wer}: „${fName(op.funktion_id)}“ als ${rolle} wird archiviert`);
      if (alt.archiviert && !op.archiviert) z.push(`${wer}: „${fName(op.funktion_id)}“ als ${rolle} wird wieder aktiv`);
      return z.length ? z : [`${wer}: „${fName(op.funktion_id)}“ als ${rolle}: unverändert`];
    }
    if (op.art === "person") {
      const alt = personen.get(op.profil_id) || {};
      const z = [];
      if ((alt.std_von ?? null) !== op.std_von || (alt.std_bis ?? null) !== op.std_bis)
        z.push(`${name(op.profil_id)}: Standardzeit ${zeitText(alt.std_von, alt.std_bis)} → ${zeitText(op.std_von, op.std_bis)}`);
      if ((alt.farbe ?? null) !== op.farbe) z.push(`${name(op.profil_id)}: Farbe ${farbeText(alt.farbe)} → ${farbeText(op.farbe)}`);
      return z.length ? z : [`${name(op.profil_id)}: unverändert`];
    }
    if (op.art === "einstellung") {
      const alt = (s.einstellungen && s.einstellungen.standardzeit) || {};
      return [`Standardzeit des Büros: ${zeitText(alt.von, alt.bis)} → ${zeitText(op.wert.von, op.wert.bis)}`];
    }
    return [`Änderung unbekannt: ${op.art ?? "—"}`];
  });
}
