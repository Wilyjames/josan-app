// ============================================================
//  PROJEKTIERUNG · L'ABSCHNITT 1 POUR L'AUF- UND ABBAU D'UNE FESTE ABSPERRUNG
//  (calcul pur, 17.11.2026)
//
//  Quand un Sicherungsplan fixe une Feste Absperrung, la maison la monte et la
//  démonte elle-même : pour ce travail elle est « ausführendes Unternehmen » et
//  remplit l'Abschnitt 1 d'un second Sicherungsplan (« Auf- und Abbau Feste
//  Absperrung »), qui renvoie au premier en 1.7.
//
//  Ici : cet Abschnitt 1, préparé à partir du plan lu. Chaque ligne dit d'où
//  vient sa valeur :
//    · "sipla"   : lue dans le Sicherungsplan d'origine (dates, lieu, voie, km) ;
//    · "vorgabe" : la formule habituelle de la maison pour ce travail ;
//    · "eingabe" : ce que le plan ne dit pas (Betra, téléphone) ;
//    · "konto"   : le nom et l'adresse e-mail de la personne connectée ;
//    · "gemerkt" : le téléphone que la personne a tapé une fois, retenu sur son appareil (faTelefon.js) ;
//    · "eigen"   : la valeur saisie par l'utilisateur, qui l'emporte toujours.
//  Rien n'est écrit ici ; les saisies se gardent au dossier sous
//  optionen.faAbschnitt1 = { [voie]: { [champ]: texte } }.
// ============================================================
import { FIRMA_VORGABE } from "./blattWortlaut.js";

export const FA1_ARBEITEN = "Auf- und Abbau Feste Absperrung";
/** L'Abbau suit la fin du plan d'origine : la durée déclarée va quelques jours au-delà. */
export const FA1_ABBAU_TAGE = 5;
export const FA1_ZUGANG = "Weg zur und von der Arbeitsstelle auf dem Randweg der gleisfreien Seite, Zugang zur Arbeitsstelle neben dem Gleis, Zugang zur und von der Arbeitsstelle über Bahnsteig, Zugang zur und von der Arbeitsstelle über öffentliche Zuwegung";
const NZ = "nicht zutreffend";
const JA_NEIN = Object.freeze(["Ja", "Nein"]);
const ZU_NZ = Object.freeze(["zutreffend", NZ]);

/** Les lignes de l'Abschnitt 1, dans l'ordre du formulaire (132.0118V10). */
export const FA1_FELDER = Object.freeze([
  { id: "inKraft", nr: "", gruppe: "Kopf", titel: "In Kraft ab" },
  { id: "ausserKraft", nr: "", gruppe: "Kopf", titel: "Außer Kraft ab" },
  { id: "betra", nr: "", gruppe: "Kopf", titel: "zu Betra Nr.", frei: true },
  { id: "unternehmen", nr: "1.1", gruppe: "1.1 Ausführendes Unternehmen", titel: "Firma, Anschrift" },
  { id: "email", nr: "1.1", gruppe: "1.1 Ausführendes Unternehmen", titel: "E-Mail-Adresse", frei: true },
  { id: "arbeiten", nr: "1.2", gruppe: "1.2 Art der Arbeiten", titel: "Art der Arbeiten" },
  { id: "ort", nr: "1.3", gruppe: "1.3 Lage der Arbeitsstelle", titel: "Lage", wahl: ["Bahnhof", "Freie Strecke"] },
  { id: "nebenDemGleis", nr: "1.3", gruppe: "1.3 Lage der Arbeitsstelle", titel: "Arbeiten neben dem Gleis", wahl: JA_NEIN },
  { id: "betriebsstelle", nr: "1.3", gruppe: "1.3 Lage der Arbeitsstelle", titel: "Betriebsstelle" },
  { id: "gleis", nr: "1.3", gruppe: "1.3 Lage der Arbeitsstelle", titel: "Gleis(e)/Weiche(n)/Signal(e) Nr." },
  { id: "kmVon", nr: "1.3", gruppe: "1.3 Lage der Arbeitsstelle", titel: "von km" },
  { id: "kmBis", nr: "1.3", gruppe: "1.3 Lage der Arbeitsstelle", titel: "bis km" },
  { id: "artArbeitsstelle", nr: "1.3", gruppe: "1.3 Lage der Arbeitsstelle", titel: "Art der Arbeitsstelle" },
  { id: "dauer", nr: "1.4", gruppe: "1.4 Dauer der Arbeiten", titel: "Dauer einschließlich Vor- und Nacharbeiten" },
  { id: "beschaeftigte", nr: "1.5.1", gruppe: "1.5.1 Allgemeine Angaben", titel: "Gleichzeitig anwesende Beschäftigte" },
  { id: "breiteLinksGleis", nr: "1.5.1", gruppe: "1.5.1 Allgemeine Angaben", titel: "Arbeitsbreite links: Gleisbezeichnung / Feldseite" },
  { id: "breiteLinksM", nr: "1.5.1", gruppe: "1.5.1 Allgemeine Angaben", titel: "Arbeitsbreite links [m]" },
  { id: "arbeitsgleis", nr: "1.5.1", gruppe: "1.5.1 Allgemeine Angaben", titel: "Arbeitsgleis (Bezeichnung)" },
  { id: "breiteRechtsGleis", nr: "1.5.1", gruppe: "1.5.1 Allgemeine Angaben", titel: "Arbeitsbreite rechts: Gleisbezeichnung / Feldseite" },
  { id: "breiteRechtsM", nr: "1.5.1", gruppe: "1.5.1 Allgemeine Angaben", titel: "Arbeitsbreite rechts [m]" },
  { id: "raeumzeit", nr: "1.5.1", gruppe: "1.5.1 Allgemeine Angaben", titel: "Räumzeit (Arbeitsgleis)" },
  { id: "ausdehnung", nr: "1.5.1", gruppe: "1.5.1 Allgemeine Angaben", titel: "Arbeiten dehnen sich auf das Nachbargleis aus (2. Arbeitsgleis)", wahl: JA_NEIN },
  { id: "mitWarnanlage", nr: "1.5.2", gruppe: "1.5.2 Fahrzeuge, Maschinen und Geräte", titel: "Fahrzeuge/Maschinen mit maschineneigener Warnanlage" },
  { id: "ohneWarnanlage", nr: "1.5.2", gruppe: "1.5.2 Fahrzeuge, Maschinen und Geräte", titel: "Fahrzeuge/Maschinen/Geräte ohne maschineneigene Warnanlage" },
  { id: "entfaltung", nr: "1.5.2", gruppe: "1.5.2 Fahrzeuge, Maschinen und Geräte", titel: "Maximale Entfaltungslänge über den Arbeitsbereich hinaus" },
  { id: "seitenlaeufer", nr: "1.5.2", gruppe: "1.5.2 Fahrzeuge, Maschinen und Geräte", titel: "Anzahl der Seitenläufer" },
  { id: "zugang", nr: "1.6", gruppe: "1.6 Wege zur und von der Arbeitsstelle", titel: "Zutritt zur Arbeitsstelle", lang: true },
  { id: "weitere", nr: "1.7", gruppe: "1.7 Weitere Angaben", titel: "Weitere Angaben (Sicherungsplan, zu dem die Absperrung gehört)" },
  { id: "absperrposten", nr: "1.8", gruppe: "1.8 Einsatz von Absperrposten", titel: "Festlegung des ausführenden Unternehmens", wahl: JA_NEIN },
  { id: "weitereUnternehmen", nr: "1.9", gruppe: "1.9 Weitere beteiligte Unternehmen", titel: "Weitere an den Arbeiten beteiligte Unternehmen", wahl: ZU_NZ },
  { id: "nachunternehmen", nr: "1.9", gruppe: "1.9 Weitere beteiligte Unternehmen", titel: "Nachunternehmen / Gewerke" },
  { id: "sperrpausen", nr: "1.10", gruppe: "1.10 Mindestdauer von Sperrpausen", titel: "Mindestdauer von Sperrpausen", wahl: ZU_NZ },
  { id: "atwsKetten", nr: "1.11", gruppe: "1.11 Ausschaltung von ATWS-Ketten", titel: "Vertragliche Regelungen zum Ausschalten von ATWS-Ketten", wahl: JA_NEIN },
  { id: "anlagen", nr: "", gruppe: "Anlagen und Unterschrift", titel: "Anlagen" },
  { id: "name", nr: "", gruppe: "Anlagen und Unterschrift", titel: "Name in Druckbuchstaben", frei: true },
  { id: "telefon", nr: "", gruppe: "Anlagen und Unterschrift", titel: "Telefon-Nr.", frei: true },
]);
export const FA1_TEXT_MAX = 600;
/** La date à côté du nom (« (Datum) » du formulaire), saisie dans l'app (19.11.2026, le propriétaire : « on doit pouvoir
 *  écrire le nom et tout ça dans l'application »). Proposée : la date de la signature, sinon le jour même. */
export const FA1_DATUM_FELD = Object.freeze({ id: "datum", nr: "", gruppe: "Anlagen und Unterschrift", titel: "Datum", frei: true });
export const FA1_FELDER_MIT_DATUM = Object.freeze([...FA1_FELDER.filter((f) => f.id !== "telefon"), FA1_FELDER.find((f) => f.id === "telefon"), FA1_DATUM_FELD]);
/** Les lignes de la personne qui signe : toujours ouvertes à la saisie, sans passer par « Angaben ändern ». */
export const FA1_UNTERSCHRIFT_ZEILEN = Object.freeze(["email", "name", "telefon", "datum"]);
const DATUM_FORM = /^(\d{2})\.(\d{2})\.(\d{4})$/;
/** « 19.11.2026 » existe-t-il au calendrier ? */
export function datumGueltig(text) {
  const m = DATUM_FORM.exec(String(text || "").trim());
  if (!m) return false;
  const d = new Date(Date.UTC(Number(m[3]), Number(m[2]) - 1, Number(m[1])));
  return d.getUTCDate() === Number(m[1]) && d.getUTCMonth() === Number(m[2]) - 1;
}
/** La ligne « Datum » proposée, avec d'où elle vient : la signature (« unterschrift »), le jour (« heute »), sinon à saisir. */
export function datumZeile(unterschrift, heute) {
  const wert = datumVorschlag(unterschrift, heute);
  return { wert, herkunft: !wert ? "eingabe" : unterschrift && unterschrift.datumText ? "unterschrift" : "heute" };
}
/** La date proposée : celle de la signature, sinon `heute` (AAAA-MM-JJ). */
export function datumVorschlag(unterschrift, heute) {
  if (unterschrift && unterschrift.datumText) return unterschrift.datumText;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(heute || ""));
  return m ? `${m[3]}.${m[2]}.${m[1]}` : "";
}
/** La signature de l'Abschnitt 1, tracée dans l'app : une pour le dossier, gardée à côté des saisies par voie. */
export const FA1_UNTERSCHRIFT_KEY = "_unterschrift";
/** Le dossier borne un champ libre à 20 000 caractères : la signature en prend au plus 12 000, le reste va aux saisies. */
export const FA1_UNTERSCHRIFT_MAX = 12000;
const BILD_FORM = /^data:image\/png;base64,[A-Za-z0-9+/=]+$/;
const TAG_FORM = /^(\d{4})-(\d{2})-(\d{2})$/;

const sauber = (x) => String(x ?? "").replace(/\s+/g, " ").trim();
const km3 = (x) => (typeof x === "number" && Number.isFinite(x) ? x.toFixed(3).replace(".", ",") : "");
const schluessel = (g) => `${g.art}${g.nr}`;

/** « XMS / Bf Musterstadt, Gleis 22G101 » → « Gleis 22G101 ». */
export function gleisKurz(name) {
  const t = sauber(name);
  // « Gleis 22G101 », « Gleis 702/712 » : le mot après « Gleis » n'est pas une préposition.
  const m = t.match(/Gleis\s+(?!(?:von|nach|zwischen|bei|im|in|am|auf)\b)\S+(?:\s?G\d+)?/);
  if (m) return m[0].replace(/[,;]$/, "");
  // Une voie de ligne : « 3280 Gleis von Bf A nach Bf B » ; on garde le numéro de ligne, on coupe la position (« Auf Höhe von … »).
  const r = t.match(/(?:^|\s)((?:\d{4}(?:-\d)?\s+)?Gleis\s+von\s+.+?\s+nach\s+.+?)(?=\s+(?:auf\s+höhe|von|bis|zwischen)\b|[,;]|$)/i);
  if (r) return r[1].trim();
  // Une voie nommée par son aiguille : « … Weiche 702 von Asig … ».
  const w = t.match(/\bWeiche\s+\S+/);
  if (w) return w[0].replace(/[,;]$/, "");
  return t;
}

/** « 12.12.2026 » + n jours → « 17.12.2026 » ; une date illisible revient telle quelle. */
export function datumPlusTage(datum, tage) {
  const m = String(datum || "").match(/^(\d{2})\.(\d{2})\.(\d{4})$/);
  if (!m) return datum || "";
  const d = new Date(Date.UTC(Number(m[3]), Number(m[2]) - 1, Number(m[1]) + tage));
  const zz = (n) => String(n).padStart(2, "0");
  return `${zz(d.getUTCDate())}.${zz(d.getUTCMonth() + 1)}.${d.getUTCFullYear()}`;
}

const zeitpunkt = (z) => (z && z.datum ? `${z.datum}${z.uhrzeit ? ` um ${z.uhrzeit} Uhr` : ""}` : "");

/** Les voies du plan sur lesquelles une Feste Absperrung est fixée. */
export function faGleise(modell, plan) {
  // Sans Projektierung de la Feste Absperrung (logic.js : ohneFaProjektierung), les voies viennent de `faGleise`.
  const liste = (plan && (Array.isArray(plan.faGleise) ? plan.faGleise : plan.festeAbsperrungen)) || [];
  const gleise = (modell && modell.gleise) || [];
  return liste.map((f) => {
    const g = gleise.find((x) => schluessel(x) === f.gleis) || null;
    return { gleis: f.gleis, name: sauber((g && g.name) || f.name || f.gleis), kurz: gleisKurz((g && g.name) || f.name || f.gleis) };
  });
}

/** Ce que le plan d'origine propose, champ par champ. */
function vorschlaege(modell, fa, { akteurName, akteurEmail, akteurTelefon, ohneVorgaben = false } = {}) {
  const kopf = (modell && modell.kopf) || {};
  const a1 = (modell && modell.abschnitte1) || [];
  const erstes = a1[0] || {};
  const mitKm = a1.find((a) => a && a.kmVon != null && a.kmBis != null) || null;
  const agl = ((modell && modell.gleise) || []).find((g) => g.art === "agl") || null;
  const von = mitKm ? Math.min(mitKm.kmVon, mitKm.kmBis) : agl && agl.kmVon != null && agl.kmBis != null ? Math.min(agl.kmVon, agl.kmBis) : null;
  const bis = mitKm ? Math.max(mitKm.kmVon, mitKm.kmBis) : agl && agl.kmVon != null && agl.kmBis != null ? Math.max(agl.kmVon, agl.kmBis) : null;
  const ik = kopf.inKraft || {};
  const ak = kopf.ausserKraft || {};
  const dauer = ik.datum && ak.datum
    ? `${ik.datum} / ${ik.uhrzeit || "00:00"} Uhr - ${datumPlusTage(ak.datum, FA1_ABBAU_TAGE)} / 23:59 Uhr` : "";
  const s = (wert) => ({ wert: sauber(wert), herkunft: "sipla" });
  const v = (wert) => ({ wert, herkunft: "vorgabe" });
  const e = (wert = "") => ({ wert: sauber(wert), herkunft: "eingabe" });
  const unternehmen = sauber(modell && modell.sicherungsunternehmen).replace(/,$/, "");
  return {
    inKraft: s(zeitpunkt(ik)), ausserKraft: s(zeitpunkt(ak)), betra: kopf.betra ? s(kopf.betra) : e(),
    unternehmen: unternehmen ? s(unternehmen) : v(FIRMA_VORGABE),
    email: sauber(akteurEmail) ? { wert: sauber(akteurEmail), herkunft: "konto" } : e(),
    arbeiten: v(FA1_ARBEITEN),
    ort: erstes.ort === "freie_strecke" ? s("Freie Strecke") : erstes.ort === "bahnhof" ? s("Bahnhof") : e(),
    nebenDemGleis: v("Nein"),
    betriebsstelle: s(erstes.betriebsstelle || erstes.strecke || ""),
    gleis: s(erstes.gleis || (agl ? gleisKurz(agl.name) : "")),
    kmVon: s(km3(von)), kmBis: s(km3(bis)),
    artArbeitsstelle: v("feste Arbeitsstelle"),
    // Sans valeurs de la maison (ohneVorgaben) : la durée du plan d'origine telle quelle (aucun jour ajouté), les Beschäftigte à saisir.
    dauer: ohneVorgaben ? (ik.datum && ak.datum ? s(`${ik.datum} / ${ik.uhrzeit || "00:00"} Uhr - ${ak.datum} / ${ak.uhrzeit || "23:59"} Uhr`) : e()) : dauer ? v(dauer) : e(),
    // Le plan d'origine porte ses Beschäftigte (1.5.1) : pris tels quels ; absents du document, le champ reste à saisir.
    beschaeftigte: ohneVorgaben ? (sauber(erstes.beschaeftigte) ? s(erstes.beschaeftigte) : e()) : v("6"),
    breiteLinksGleis: v("Entfällt"), breiteLinksM: v("0,00"),
    arbeitsgleis: s(fa ? fa.kurz : ""),
    breiteRechtsGleis: s(agl ? gleisKurz(agl.name) : ""), breiteRechtsM: v("2,50"),
    raeumzeit: ohneVorgaben && sauber(erstes.raeumzeitText) ? s(erstes.raeumzeitText) : v("gesperrt"), ausdehnung: v("Nein"),
    mitWarnanlage: v(NZ), ohneWarnanlage: v(NZ), entfaltung: v(NZ), seitenlaeufer: v(NZ),
    zugang: v(FA1_ZUGANG),
    weitere: s(kopf.nummer || ""),
    absperrposten: v("Nein"), weitereUnternehmen: v(NZ), nachunternehmen: v("Keine eingesetzten Nachunternehmen / Gewerke"),
    sperrpausen: v(NZ), atwsKetten: v("Nein"),
    anlagen: v("Skizze zu 1.3 und 1.6, Lageplan"),
    name: sauber(akteurName) ? { wert: sauber(akteurName), herkunft: "konto" } : e(),
    telefon: sauber(akteurTelefon) ? { wert: sauber(akteurTelefon), herkunft: "gemerkt" } : e(),
  };
}

/**
 * L'Abschnitt 1 « Auf- und Abbau Feste Absperrung » d'une voie du plan.
 * @param {object} modell   le plan lu (avec ses corrections)
 * @param {object} plan     planen(modell)
 * @param {object} [eingaben]  optionen.faAbschnitt1
 * @param {{gleis?:string, akteurName?:string, akteurEmail?:string, akteurTelefon?:string}} [wahl]  le nom et l'adresse du compte connecté, le téléphone retenu
 * @returns {{noetig:boolean, gleise:Array, gleis:string|null, nummer:string, felder:Array, offen:string[], geaendert:number}}
 */
export function faAbschnitt1(modell, plan, eingaben = {}, { gleis, akteurName, akteurEmail, akteurTelefon, mitDatum = false, heute = null, ohneVorgaben = false } = {}) {
  const gleise = faGleise(modell, plan);
  const nummer = sauber(modell && modell.kopf && modell.kopf.nummer);
  if (!gleise.length) return { noetig: false, gleise, gleis: null, nummer, felder: [], offen: [], geaendert: 0, unterschrift: null };
  const fa = gleise.find((g) => g.gleis === gleis) || gleise[0];
  const eigen = (eingaben && typeof eingaben === "object" && eingaben[fa.gleis] && typeof eingaben[fa.gleis] === "object") ? eingaben[fa.gleis] : {};
  const vor = vorschlaege(modell, fa, { akteurName, akteurEmail, akteurTelefon, ohneVorgaben });
  // Clé projektierung:abschnitt1_unterschrift : la ligne « Datum » se saisit (sinon : la date de la signature, comme avant).
  if (mitDatum) vor.datum = datumZeile(faAbschnitt1Unterschrift(eingaben), heute);
  const felder = (mitDatum ? FA1_FELDER_MIT_DATUM : FA1_FELDER).map((f) => {
    const v = vor[f.id] || { wert: "", herkunft: "eingabe" };
    const hat = typeof eigen[f.id] === "string";
    const wert = hat ? eigen[f.id] : v.wert;
    return { ...f, wert, vorschlag: v.wert, herkunft: hat && eigen[f.id] !== v.wert ? "eigen" : v.herkunft };
  });
  return {
    noetig: true, gleise, gleis: fa.gleis, nummer, felder, unterschrift: faAbschnitt1Unterschrift(eingaben),
    // Ce que le formulaire exige et qui reste vide (les champs libres — Betra, courriel, téléphone — ne bloquent pas).
    offen: felder.filter((f) => !f.frei && !sauber(f.wert)).map((f) => f.id),
    geaendert: felder.filter((f) => f.herkunft === "eigen").length,
  };
}

/** Une saisie posée dans optionen.faAbschnitt1 ; rendre la valeur proposée efface la saisie. */
export function faAbschnitt1Setzen(eingaben, gleis, id, text, vorschlag) {
  if (!FA1_FELDER_MIT_DATUM.some((f) => f.id === id) || !gleis || gleis === FA1_UNTERSCHRIFT_KEY) return { fehler: "feld_unbekannt" };
  const wert = String(text ?? "").replace(/\s+/g, " ").trim();
  if (wert.length > FA1_TEXT_MAX) return { fehler: "wert_zu_gross" };
  if (id === "datum" && wert !== "" && !datumGueltig(wert)) return { fehler: "datum_ungueltig" };
  const alle = { ...(eingaben && typeof eingaben === "object" ? eingaben : {}) };
  const zeile = { ...(alle[gleis] || {}) };
  if (wert === String(vorschlag ?? "")) delete zeile[id]; else zeile[id] = wert;
  if (Object.keys(zeile).length) alle[gleis] = zeile; else delete alle[gleis];
  return { eingaben: Object.keys(alle).length ? alle : null };
}

/** La signature gardée, avec sa date écrite comme sur le formulaire ; null tant que personne n'a signé. */
export function faAbschnitt1Unterschrift(eingaben) {
  const u = eingaben && typeof eingaben === "object" ? eingaben[FA1_UNTERSCHRIFT_KEY] : null;
  if (!u || typeof u !== "object" || typeof u.bild !== "string" || !BILD_FORM.test(u.bild)) return null;
  const m = TAG_FORM.exec(String(u.datum || ""));
  return { bild: u.bild, datum: m ? u.datum : null, datumText: m ? `${m[3]}.${m[2]}.${m[1]}` : "" };
}

/**
 * Pose, remplace ou retire (`bild: null`) la signature de l'Abschnitt 1. Jamais fabriquée : seul le tracé du pad entre.
 * @param {object} eingaben  optionen.faAbschnitt1
 * @param {{bild:string|null, datum?:string|null}} p  `bild` : PNG en data URL ; `datum` : AAAA-MM-JJ
 */
export function faAbschnitt1UnterschriftSetzen(eingaben, { bild, datum } = {}) {
  const alle = { ...(eingaben && typeof eingaben === "object" ? eingaben : {}) };
  if (bild == null) { delete alle[FA1_UNTERSCHRIFT_KEY]; return { eingaben: Object.keys(alle).length ? alle : null }; }
  if (typeof bild !== "string" || !BILD_FORM.test(bild) || bild.length > FA1_UNTERSCHRIFT_MAX) return { fehler: "unterschrift_bild_ungueltig" };
  if (datum != null && !TAG_FORM.test(String(datum))) return { fehler: "unterschrift_datum_ungueltig" };
  alle[FA1_UNTERSCHRIFT_KEY] = { bild, datum: datum || null };
  return { eingaben: alle };
}

/** Le texte de tout l'Abschnitt 1, pour le presse-papiers. */
export function faAbschnitt1Text(a1) {
  if (!a1 || !a1.noetig) return "";
  const zeilen = [`Abschnitt 1 · ${FA1_ARBEITEN}${a1.nummer ? ` · zum Sicherungsplan ${a1.nummer}` : ""}`];
  let gruppe = null;
  for (const f of a1.felder) {
    if (f.gruppe !== gruppe) { gruppe = f.gruppe; zeilen.push("", gruppe); }
    zeilen.push(`${f.titel}: ${f.wert || "—"}`);
  }
  return zeilen.join("\n");
}

/** Le plan lu EST-il lui-même un plan « Auf- und Abbau Feste Absperrung » ? */
export function istFaAufAbbau(modell) {
  return ((modell && modell.abschnitte1) || []).some((a) => /auf-?\s*(und|u\.|\/)\s*abbau.*feste\s+absperrung/i.test(String((a && a.arbeiten) || "")));
}
