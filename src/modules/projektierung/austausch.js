// ============================================================
//  PROJEKTIERUNG · SORTIR ET RENTRER UN DOSSIER (calcul pur)
//
//  Jusqu'ici un dossier ne sortait que comme PDF de feuilles. Ce fichier en
//  fait un objet JSON autoportant (`dossierExport`) et le relit
//  (`dossierImport`). Quatre règles :
//    · rien n'entre sans avoir été recontrôlé : format, version de schéma,
//      somme de contrôle, champs connus seulement, et chaque saisie repasse
//      par les portes de dossier.js (`korrigieren`, `optionSetzen`) — donc par
//      les mêmes bornes officielles que l'écran ;
//    · un dossier importé est un dossier NEUF : nouvel id, entwurf, version 1,
//      ni Prüfer ni calcul figé ; le contrôle fait ailleurs ne vaut pas ici ;
//    · il ne remplace jamais un dossier existant (id déjà pris = refus) ;
//    · il dit d'où il vient (`herkunft`) et le fil commence par « importiert ».
//
//  La somme de contrôle (SHA-256 du contenu, clés triées) prouve que le
//  fichier n'a pas été abîmé ou retouché à la main ; elle n'est pas une
//  signature : elle ne dit pas QUI l'a écrit.
// ============================================================
import { KORREKTUR_FELDER, ZUSTAND, blattWertSetzen, dossierAnlegen, gleichePerson, hinweisArt, hinweisSchluessel, korrigieren, optionSetzen, planVon, planende } from "./dossier.js";
import { FA1_UNTERSCHRIFT_KEY } from "./faAbschnitt1.js";

export const AUSTAUSCH_FORMAT = "josan-projektierung-dossier";
/** Version du schéma d'échange. 1 = forme d'avant le 16.11.2026 (réglages sous
 *  leurs anciens noms `zuschlagS` / `raeumzeitS`, listes facultatives) ;
 *  2 = forme courante de dossier.js. */
export const AUSTAUSCH_SCHEMA = 2;
/** Même borne que repository.js (DOSSIER_MAX_ZEICHEN) : un dossier plus gros ne se rangerait pas. */
export const AUSTAUSCH_MAX_ZEICHEN = 200000;

const HUELLE_FELDER = ["format", "schema", "erzeugt", "anonym", "pruefsumme", "inhalt"];
/** Les champs d'un dossier que l'échange connaît. Un champ neuf de dossier.js
 *  s'ajoute ICI, sinon l'import le refuse (c'est voulu : rien d'inconnu n'entre). */
export const DOSSIER_FELDER = Object.freeze([
  "id", "nummer", "zustand", "version", "modell", "korrekturen", "optionen", "quittiert", "datei", "planer", "pruefer",
  "gepruefterPlan", "angelegt", "geaendert", "spur", "versionen", "uebernahme", "vorgaenger", "zeichnungen", "lesung", "herkunft",
  "unterschriften", "pruefPerson", "lageplanDatei",
]);
/** Ce qui appartient à la maison d'origine et ne suit pas le dossier importé. */
const NICHT_UEBERNOMMEN = ["pruefer", "gepruefterPlan", "versionen", "uebernahme", "vorgaenger", "lesung", "spur", "unterschriften", "pruefPerson", "lageplanDatei"];

export const AUSTAUSCH_FEHLER = Object.freeze({
  DATEI_UNLESBAR: "datei_unlesbar", FORMAT_UNBEKANNT: "format_unbekannt", SCHEMA_UNBEKANNT: "schema_unbekannt", SCHEMA_ZU_NEU: "schema_zu_neu",
  PRUEFSUMME_FALSCH: "pruefsumme_falsch", FELD_UNBEKANNT: "feld_unbekannt", DOSSIER_UNGUELTIG: "dossier_ungueltig",
  WERT_AUSSERHALB: "wert_ausserhalb_regel", ZU_GROSS: "zu_gross", ID_FEHLT: "id_fehlt", ID_VERGEBEN: "id_vergeben", AKTEUR_FEHLT: "akteur_fehlt",
});
const F = AUSTAUSCH_FEHLER;

const istObjekt = (v) => v != null && typeof v === "object" && !Array.isArray(v);
const kopie = (v) => JSON.parse(JSON.stringify(v));

/** Le texte dont on tire la somme : clés triées, donc indépendant de l'ordre d'écriture. */
export function kanonisch(v) {
  if (Array.isArray(v)) return `[${v.map((x) => kanonisch(x === undefined ? null : x)).join(",")}]`;
  if (istObjekt(v)) return `{${Object.keys(v).filter((k) => v[k] !== undefined).sort().map((k) => `${JSON.stringify(k)}:${kanonisch(v[k])}`).join(",")}}`;
  return JSON.stringify(v === undefined ? null : v);
}

/** SHA-256 (FIPS 180-4), synchrone : le calcul reste pur, sans `crypto.subtle`. */
export function sha256Hex(text) {
  const bytes = new TextEncoder().encode(String(text));
  const H = [];
  const K = [];
  for (let p = 2, n = 0; n < 64; p += 1) {
    let prim = true;
    for (let i = 2; i * i <= p; i += 1) if (p % i === 0) { prim = false; break; }
    if (!prim) continue;
    if (n < 8) H[n] = Math.floor((Math.sqrt(p) % 1) * 2 ** 32);
    K[n] = Math.floor((Math.cbrt(p) % 1) * 2 ** 32);
    n += 1;
  }
  const l = bytes.length;
  const total = ((l + 9 + 63) >> 6) << 6;
  const buf = new Uint8Array(total);
  buf.set(bytes);
  buf[l] = 0x80;
  const dv = new DataView(buf.buffer);
  dv.setUint32(total - 8, Math.floor(l / 2 ** 29));
  dv.setUint32(total - 4, (l << 3) >>> 0);
  const w = new Uint32Array(64);
  const rotr = (x, n) => (x >>> n) | (x << (32 - n));
  for (let o = 0; o < total; o += 64) {
    for (let i = 0; i < 16; i += 1) w[i] = dv.getUint32(o + i * 4);
    for (let i = 16; i < 64; i += 1) {
      const a = w[i - 15];
      const b = w[i - 2];
      w[i] = w[i - 16] + ((rotr(a, 7) ^ rotr(a, 18) ^ (a >>> 3)) >>> 0) + w[i - 7] + ((rotr(b, 17) ^ rotr(b, 19) ^ (b >>> 10)) >>> 0);
    }
    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i += 1) {
      const t1 = (h + ((rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) >>> 0) + (((e & f) ^ (~e & g)) >>> 0) + K[i] + w[i]) >>> 0;
      const t2 = (((rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) >>> 0) + (((a & b) ^ (a & c) ^ (b & c)) >>> 0)) >>> 0;
      h = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    [a, b, c, d, e, f, g, h].forEach((x, i) => { H[i] = (H[i] + x) >>> 0; });
  }
  return H.map((x) => x.toString(16).padStart(8, "0")).join("");
}

export const pruefsummeVon = (inhalt) => `sha256:${sha256Hex(kanonisch(inhalt))}`;

// ------------------------------------------------------------
//  Sans noms : ni signature, ni nom, téléphone ou courriel saisis dans les
//  formulaires (Abschnitt 1) ; chaque personne devient un rôle. Le Planer et le Prüfer gardent
//  leur rôle ; toute autre personne du fil devient « Person 1 », « Person 2 »…
//  (deux gestes de la même personne restent reconnaissables comme tels).
// ------------------------------------------------------------
const PERSON_FELDER = new Set(["von", "planer", "pruefer", "akteur", "durch", "bildVon"]);
/** Dans les formulaires libres d'un dossier (`optionen`) : ces champs-là portent une personne. */
const PERSONEN_ANGABE = /^(name|telefon|tel|email|mail|unterschrift|bild|signatur|ansprechpartner|verantwortlicher?)$/i;
const FORMULARE_MIT_PERSON = ["faAbschnitt1", "lfAbschnitt1"];
function ohneNamen(dossier) {
  const rollen = new Map();
  if (dossier.planer && dossier.planer.id) rollen.set(String(dossier.planer.id), { id: "rolle:planer", name: "Planer" });
  if (dossier.pruefer && dossier.pruefer.id && !rollen.has(String(dossier.pruefer.id))) rollen.set(String(dossier.pruefer.id), { id: "rolle:pruefer", name: "Prüfer" });
  const namen = new Map();   // le nom écrit en toutes lettres dans un texte libre (remarque, motif)
  let weitere = 0;
  const rolle = (p) => {
    const id = String(p.id);
    if (!rollen.has(id)) { weitere += 1; rollen.set(id, { id: `rolle:person-${weitere}`, name: `Person ${weitere}` }); }
    return { ...p, ...rollen.get(id) };   // `zeit` du Prüfer reste ; id et nom sont remplacés
  };
  const nennen = (p) => { if (p && p.id != null) for (const t of [p.name, p.id]) if (String(t || "").trim().length > 2) namen.set(String(t).trim(), rolle(p).name); };
  const sammeln = (v, schluessel) => {
    if (Array.isArray(v)) { v.forEach((x) => sammeln(x, schluessel)); return; }
    if (!istObjekt(v)) return;
    if ((PERSON_FELDER.has(schluessel) || schluessel === "planende") && v.id != null) nennen(v);
    Object.entries(v).forEach(([k, x]) => sammeln(x, k));
  };
  const ohneName = (text) => [...namen].sort((a, b) => b[0].length - a[0].length).reduce((t, [n, r]) => t.split(n).join(r), text);
  const formular = (v) => (Array.isArray(v) ? v.map(formular) : !istObjekt(v) ? v
    : Object.fromEntries(Object.entries(v).filter(([k]) => !PERSONEN_ANGABE.test(k) && k !== FA1_UNTERSCHRIFT_KEY).map(([k, x]) => [k, formular(x)])));
  const gang = (v, schluessel) => {
    if (typeof v === "string") return ohneName(v);
    if (Array.isArray(v)) return v.map((x) => (schluessel === "planende" && istObjekt(x) && x.id != null ? rolle(x) : gang(x, null)));
    if (!istObjekt(v)) return v;
    if (PERSON_FELDER.has(schluessel) && v.id != null) return rolle(v);
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, gang(x, k)]));
  };
  // Le plan lu et le calcul figé ne portent pas d'auteur : ils passent tels quels.
  const { modell, gepruefterPlan, unterschriften: _u, pruefPerson: _p, ...rest } = dossier;   // eslint-disable-line no-unused-vars
  sammeln(rest, null);
  const formulareLeeren = (o) => (istObjekt(o) ? Object.fromEntries(Object.entries(o).map(([k, x]) => [k, FORMULARE_MIT_PERSON.includes(k) ? formular(x) : x])) : o);
  const versionen = Array.isArray(rest.versionen) ? { versionen: rest.versionen.map((v) => { const { unterschriften: _w, ...ohne } = v || {}; return { ...ohne, optionen: formulareLeeren(ohne.optionen) }; }) } : {};   // eslint-disable-line no-unused-vars
  return { ...gang({ ...rest, ...versionen, optionen: formulareLeeren(rest.optionen) }, null), modell, gepruefterPlan };
}

/**
 * Le dossier comme objet JSON autoportant.
 * @param {object} dossier
 * @param {{anonym?:boolean, zeit?:string}} [optionen]  `zeit` = instant de l'export (ISO)
 * @returns {{format, schema, erzeugt, anonym, pruefsumme, inhalt:{dossier}} | {fehler}}
 */
export function dossierExport(dossier, { anonym = false, zeit = null } = {}) {
  if (!istObjekt(dossier) || !istObjekt(dossier.modell) || !istObjekt(dossier.modell.kopf) || !dossier.modell.kopf.nummer) return { fehler: F.DOSSIER_UNGUELTIG, feld: "modell" };
  const sauber = kopie(dossier);
  const inhalt = { dossier: anonym ? ohneNamen(sauber) : sauber };
  return { format: AUSTAUSCH_FORMAT, schema: AUSTAUSCH_SCHEMA, erzeugt: zeit || null, anonym: anonym === true, pruefsumme: pruefsummeVon(inhalt), inhalt };
}

/** Le texte du fichier : indenté, lisible dans un éditeur. */
export const exportText = (huelle) => `${JSON.stringify(huelle, null, 1)}\n`;

/** D'une version de schéma à la suivante. Chaque pas rend un contenu neuf. */
const MIGRATION = {
  // 1 → 2 : les deux réglages portaient leur ancien nom (logic.js les lit
  // encore comme alias) ; les listes vides pouvaient manquer.
  1: (inhalt) => {
    const d = { ...inhalt.dossier };
    const o = { ...(istObjekt(d.optionen) ? d.optionen : {}) };
    if ("zuschlagS" in o) { if (o.sicherheitszuschlagS == null) o.sicherheitszuschlagS = o.zuschlagS; delete o.zuschlagS; }
    if ("raeumzeitS" in o) { if (o.raeumzeitNglS == null) o.raeumzeitNglS = o.raeumzeitS; delete o.raeumzeitS; }
    return { ...inhalt, dossier: { ...d, optionen: o, korrekturen: d.korrekturen || {}, quittiert: d.quittiert || {}, spur: d.spur || [] } };
  },
};

const nein = (fehler, mehr = {}) => ({ fehler, ...mehr });

/**
 * Relit un fichier d'échange. Rend `{ dossier, herkunft, vorschau, hinweise }`
 * ou `{ fehler, feld? }` (phrase allemande : hinweisTextAustausch.js).
 * @param {string|object} json
 * @param {object} p  { neueId, akteur:{id,name}, zeit, vorhandeneIds, haus }
 */
export function dossierImport(json, { neueId, akteur, zeit, vorhandeneIds = [], haus } = {}) {
  let huelle = json;
  if (typeof json === "string") {
    if (json.length > 4 * AUSTAUSCH_MAX_ZEICHEN) return nein(F.ZU_GROSS);
    try { huelle = JSON.parse(json.charCodeAt(0) === 0xFEFF ? json.slice(1) : json); } catch { return nein(F.DATEI_UNLESBAR); }
  }
  if (!istObjekt(huelle)) return nein(F.DATEI_UNLESBAR);
  if (huelle.format !== AUSTAUSCH_FORMAT) return nein(F.FORMAT_UNBEKANNT);
  if (!Number.isInteger(huelle.schema) || huelle.schema < 1) return nein(F.SCHEMA_UNBEKANNT, { schema: huelle.schema });
  if (huelle.schema > AUSTAUSCH_SCHEMA) return nein(F.SCHEMA_ZU_NEU, { schema: huelle.schema });
  const fremd = Object.keys(huelle).find((k) => !HUELLE_FELDER.includes(k));
  if (fremd) return nein(F.FELD_UNBEKANNT, { feld: fremd });
  if (!istObjekt(huelle.inhalt) || !istObjekt(huelle.inhalt.dossier)) return nein(F.DOSSIER_UNGUELTIG, { feld: "inhalt" });
  const fremdInhalt = Object.keys(huelle.inhalt).find((k) => k !== "dossier");
  if (fremdInhalt) return nein(F.FELD_UNBEKANNT, { feld: `inhalt.${fremdInhalt}` });
  // La somme se vérifie sur le contenu TEL QU'ÉCRIT, avant toute migration.
  if (typeof huelle.pruefsumme !== "string" || huelle.pruefsumme !== pruefsummeVon(huelle.inhalt)) return nein(F.PRUEFSUMME_FALSCH);

  let inhalt = kopie(huelle.inhalt);
  for (let s = huelle.schema; s < AUSTAUSCH_SCHEMA; s += 1) inhalt = MIGRATION[s](inhalt);
  const q = inhalt.dossier;
  if (JSON.stringify(q).length > AUSTAUSCH_MAX_ZEICHEN) return nein(F.ZU_GROSS);
  const fremdFeld = Object.keys(q).find((k) => !DOSSIER_FELDER.includes(k));
  if (fremdFeld) return nein(F.FELD_UNBEKANNT, { feld: fremdFeld });
  const mangel = (feld) => nein(F.DOSSIER_UNGUELTIG, { feld });
  if (!istObjekt(q.modell) || !istObjekt(q.modell.kopf) || typeof q.modell.kopf.nummer !== "string" || !q.modell.kopf.nummer) return mangel("modell.kopf.nummer");
  if (!Array.isArray(q.modell.gleise) || !Array.isArray(q.modell.abschnitte1)) return mangel("modell.gleise");
  if (q.modell.gleise.some((g) => !istObjekt(g) || typeof g.art !== "string" || g.nr == null)) return mangel("modell.gleise");
  if (q.nummer !== q.modell.kopf.nummer) return mangel("nummer");
  if (!Object.values(ZUSTAND).includes(q.zustand)) return mangel("zustand");
  if (!Number.isInteger(q.version) || q.version < 1) return mangel("version");
  for (const feld of ["korrekturen", "optionen", "quittiert"]) if (!istObjekt(q[feld])) return mangel(feld);
  if (q.datei != null && (!istObjekt(q.datei) || Object.keys(q.datei).some((k) => k !== "name" && k !== "sha256"))) return mangel("datei");
  if (q.zeichnungen != null && typeof q.zeichnungen !== "object") return mangel("zeichnungen");

  if (!akteur || !akteur.id) return nein(F.AKTEUR_FEHLT);
  if (typeof neueId !== "string" || !neueId) return nein(F.ID_FEHLT);
  if (neueId === q.id || [...vorhandeneIds].includes(neueId)) return nein(F.ID_VERGEBEN);

  // Le dossier neuf naît par la porte de la maison, puis chaque saisie repasse
  // par la sienne : mêmes champs, mêmes bornes que l'écran.
  const neu = dossierAnlegen({ id: neueId, modell: q.modell, datei: q.datei, akteur, zeit });
  if (neu.fehler) return mangel("modell");
  let probe = neu.dossier;
  for (const [gleis, felder] of Object.entries(q.korrekturen)) {
    if (!istObjekt(felder)) return mangel(`korrekturen.${gleis}`);
    for (const [feld, k] of Object.entries(felder)) {
      if (!KORREKTUR_FELDER.includes(feld)) return nein(F.FELD_UNBEKANNT, { feld: `korrekturen.${gleis}.${feld}` });
      if (!istObjekt(k) || k.wert == null) return mangel(`korrekturen.${gleis}.${feld}`);
      const r = korrigieren(probe, { gleis, feld, wert: k.wert, akteur, zeit });
      if (r.fehler) return mangel(`korrekturen.${gleis}.${feld}`);
      probe = r.dossier;
    }
  }
  for (const [feld, wert] of Object.entries(q.optionen)) {
    if (wert == null) continue;
    if (feld === "blattWerte") {   // saisie par feuille : champ par champ, par la porte de dossier.js
      if (!istObjekt(wert)) return mangel("optionen.blattWerte");
      for (const [blatt, felder] of Object.entries(wert)) for (const [f, e] of Object.entries(istObjekt(felder) ? felder : {})) {
        const b = blattWertSetzen(probe, { blatt, feld: f, wert: istObjekt(e) ? e.wert : null, akteur, zeit });
        if (b.fehler) return b.fehler === "wert_ausserhalb_regel" ? nein(F.WERT_AUSSERHALB, { feld: `optionen.blattWerte.${f}`, wert: istObjekt(e) ? e.wert : null }) : mangel(`optionen.blattWerte.${f}`);
        probe = b.dossier;
      }
      continue;
    }
    const r = optionSetzen(probe, { feld, wert, akteur, zeit });
    if (r.fehler === "feld_unbekannt") return nein(F.FELD_UNBEKANNT, { feld: `optionen.${feld}` });
    if (r.fehler) return nein(F.WERT_AUSSERHALB, { feld: `optionen.${feld}`, wert });
    probe = r.dossier;
  }

  const herkunft = {
    id: q.id || null, nummer: q.nummer, zustand: q.zustand, version: q.version, erzeugt: huelle.erzeugt || null,
    schema: huelle.schema, pruefsumme: huelle.pruefsumme, anonym: huelle.anonym === true,
  };
  // Les saisies gardent leur auteur et leur heure d'origine (ou leur rôle).
  const optionen = { ...probe.optionen, ...(istObjekt(q.optionen.blattWerte) && probe.optionen.blattWerte ? { blattWerte: q.optionen.blattWerte } : {}) };
  // Qui a planifié à l'origine ne contrôle pas ici non plus, quel que soit celui qui importe le fichier.
  const autoren = [];
  const autor = (p) => { if (istObjekt(p) && p.id && !autoren.some((x) => gleichePerson(x, p))) autoren.push({ id: String(p.id), name: String(p.name || "") }); };
  planende({ ...q, spur: (Array.isArray(q.spur) ? q.spur : []).filter((s) => istObjekt(s) && s.aktion !== "geprueft") }).forEach(autor);
  for (const felder of Object.values(q.korrekturen)) Object.values(felder).forEach((k) => autor(k.von));
  if (autoren.length) herkunft.planende = autoren;
  let dossier = { ...neu.dossier, korrekturen: q.korrekturen, optionen, herkunft };
  if (q.zeichnungen != null) dossier.zeichnungen = q.zeichnungen;
  dossier.spur = [{ aktion: "importiert", von: neu.dossier.planer, zeit, version: 1, aus: herkunft }];

  // Un acquittement ne suit que s'il vise encore une alerte du plan recalculé
  // ICI (les réglages de la maison peuvent différer) et qu'elle s'acquitte.
  const hinweise = [];
  const offen = new Map(planVon(dossier, { haus }).hinweise.map((h) => [hinweisSchluessel(h), h.code]));
  const quittiert = {};
  const verworfen = [];
  for (const [schluessel, wert] of Object.entries(q.quittiert)) {
    if (istObjekt(wert) && offen.has(schluessel) && hinweisArt(offen.get(schluessel)) === "zu_quittieren") quittiert[schluessel] = wert;
    else verworfen.push(schluessel);
  }
  dossier = { ...dossier, quittiert };
  for (const schluessel of verworfen) hinweise.push({ code: "austausch_quittung_verworfen", name: schluessel });
  if (herkunft.anonym && Object.keys(quittiert).length) hinweise.push({ code: "austausch_quittung_anonym", anzahl: Object.keys(quittiert).length });
  if (herkunft.zustand !== ZUSTAND.ENTWURF) hinweise.push({ code: "austausch_pruefung_gilt_nicht", zustand: herkunft.zustand });
  if (huelle.schema < AUSTAUSCH_SCHEMA) hinweise.push({ code: "austausch_schema_migriert", schema: huelle.schema });

  const vorschau = {
    nummer: q.nummer, gleise: q.modell.gleise.length, korrekturen: Object.values(q.korrekturen).reduce((s, f) => s + Object.keys(f).length, 0),
    optionen: Object.keys(dossier.optionen).filter((k) => dossier.optionen[k] != null), quittungen: Object.keys(quittiert).length,
    quittungenVerworfen: verworfen, nichtUebernommen: NICHT_UEBERNOMMEN.filter((k) => q[k] != null && !(Array.isArray(q[k]) && !q[k].length)),
    datei: q.datei ? q.datei.name || "" : "", herkunft,
  };
  return { dossier, herkunft, vorschau, hinweise };
}
