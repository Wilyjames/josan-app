// ============================================================
//  PROJEKTIERUNG · L'ABSCHNITT 1 POUR L'AUF- UND ABBAU DES SIGNAUX LF
//  (calcul pur, 19.11.2026)
//
//  Ordre du propriétaire : « pour les Lf c'est comme les FA : pas de
//  Projektierung, juste l'Abschnitt 1 du SiPla ». La maison pose, entretient
//  et retire elle-même les signaux Lf qu'une Betra fixe ; pour ce travail elle
//  est « ausführendes Unternehmen » et remplit l'Abschnitt 1 d'un Sicherungsplan
//  « Auf- und Abbau Lf-Signale ».
//
//  Ce que les plans Lf de la maison montrent, et que ce fichier reprend :
//    · une « punktuelle Arbeitsstelle » : un point par emplacement de signal
//      (Lf 1, Lf 2, Lf 3 et leurs Wiederholer), lus dans la Betra (3.1.1),
//      du plus petit km au plus grand ; « von km » / « bis km » = le premier
//      et le dernier point ;
//    · pour chaque point : 10 m, 10 min (15 min au premier et au dernier
//      quand il y a au moins trois points), le chemin « außerhalb Gleisbereich
//      gesperrtes Gleis » ;
//    · 3 Beschäftigte, une Arbeitsbreite de 1,50 m, Räumzeit « gesperrt »,
//      rien en 1.5.2, le Zugang habituel, la Betra en 1.7 ;
//    · la durée couvre la Langsamfahrstelle et un jour de chaque côté
//      (poser avant, retirer après), « zu jeder Zeit im angegebenen Zeitraum ».
//  Chaque ligne dit d'où vient sa valeur, comme pour la Feste Absperrung
//  (faAbschnitt1.js) : "betra", "vorgabe", "eingabe", "konto", "gemerkt",
//  "eigen". Rien n'est écrit ici ; les saisies tiennent dans UN objet :
//  { werte: { [champ]: texte }, punkte?: [...], _unterschrift?: {...} }.
// ============================================================
import { FIRMA_VORGABE } from "./blattWortlaut.js";
import { FA1_FELDER_MIT_DATUM, FA1_TEXT_MAX, FA1_UNTERSCHRIFT_KEY, FA1_ZUGANG, datumGueltig, datumPlusTage, datumZeile, faAbschnitt1Unterschrift } from "./faAbschnitt1.js";
import { lfSignalPunkte } from "./betraLfLesen.js";

export const LF1_ARBEITEN = "Auf-, Abbau und Wartung Lf-Signale";
/** 1.1 telle que les six plans Lf de la maison l'écrivent (parcours réel du 19.11.2026 : « Josan GmbH » seul ne suffit pas). */
export const LF1_UNTERNEHMEN = `${FIRMA_VORGABE}, Werner-von-Siemens-Straße 2, 64319 Pfungstadt`;
export const LF1_ART = "punktuelle Arbeitsstelle";
/** Les signaux se posent avant la Langsamfahrstelle et se retirent après : un jour de chaque côté. */
export const LF1_RAND_TAGE = 1;
export const LF1_PUNKT_LAENGE_M = "10";
export const LF1_PUNKT_DAUER_MIN = "10";
/** Au premier et au dernier point (dès trois points), la maison compte un peu plus : l'approche et le retour. */
export const LF1_PUNKT_DAUER_RAND_MIN = "15";
export const LF1_WEG = "außerhalb Gleisbereich gesperrtes Gleis";
export const LF1_PUNKTE_MAX = 40;
export const LF1_ZEITRAUM = "zu jeder Zeit im angegebenen Zeitraum";
const NZ = "nicht zutreffend";
/** Les intitulés propres à la Feste Absperrung, dits ici pour les signaux Lf. */
const LF1_TITEL = Object.freeze({ weitere: "Weitere Angaben (Betra, zu der die Lf-Signale gehören)" });
const PUNKT_FELDER = Object.freeze(["km", "laengeM", "dauerMin", "weg"]);

const sauber = (x) => String(x ?? "").replace(/\s+/g, " ").trim();
const km3 = (x) => (typeof x === "number" && Number.isFinite(x) ? x.toFixed(3).replace(".", ",") : "");
const deTag = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || "")); return m ? `${m[3]}.${m[2]}.${m[1]}` : ""; };

/** La période des Langsamfahrstellen de la Betra (sinon sa validité) : { von, bis } en AAAA-MM-JJ, ou null. */
export function lfZeitraum(betra) {
  const la = (betra && Array.isArray(betra.langsamfahrstellen) ? betra.langsamfahrstellen : []).filter((l) => l && l.vonDatum && l.bisDatum);
  const von = la.length ? la.map((l) => l.vonDatum).sort()[0] : (betra && betra.gueltigVon) || null;
  const bis = la.length ? la.map((l) => l.bisDatum).sort().slice(-1)[0] : (betra && betra.gueltigBis) || null;
  if (!(von && bis && von <= bis)) return null;
  // Les heures du début et de la fin, quand le document les donne (la plus tôt du premier jour, la plus tard du dernier).
  const vonZeit = la.length ? la.filter((l) => l.vonDatum === von && l.vonZeit).map((l) => l.vonZeit).sort()[0] || null : (betra && betra.gueltigVonZeit) || null;
  const bisZeit = la.length ? la.filter((l) => l.bisDatum === bis && l.bisZeit).map((l) => l.bisZeit).sort().slice(-1)[0] || null : (betra && betra.gueltigBisZeit) || null;
  return { von, bis, vonZeit, bisZeit };
}

/** Les voies que la Betra nomme pour ses Langsamfahrstellen (« Gleis 1 », « Gleis 2 »), sans doublon. */
function gleiseVon(betra) {
  const liste = [];
  for (const l of (betra && betra.langsamfahrstellen) || []) if (l && l.gleisText && !liste.includes(l.gleisText)) liste.push(l.gleisText);
  return liste.sort((a, b) => a.localeCompare(b, "de", { numeric: true }));
}

/** La gare où se tiennent les signaux, si la Betra en nomme une seule (betraLfLesen.js). */
function bahnhofVon(betra) {
  const liste = [];
  for (const l of (betra && betra.langsamfahrstellen) || []) if (l && l.bahnhof && !liste.includes(l.bahnhof)) liste.push(l.bahnhof);
  // Deux gares différentes : le système ne choisit pas, la ligne reste à remplir.
  return liste.length === 1 ? liste[0] : "";
}

/** Les points proposés : un par emplacement de signal. */
export function lfPunkteVorschlag(betra, { ohneVorgaben = false } = {}) {
  const punkte = lfSignalPunkte(betra);
  const rand = punkte.length >= 3;
  return punkte.map((p, i) => ({
    km: km3(p.km), laengeM: ohneVorgaben ? "" : LF1_PUNKT_LAENGE_M,
    dauerMin: rand && (i === 0 || i === punkte.length - 1) ? LF1_PUNKT_DAUER_RAND_MIN : LF1_PUNKT_DAUER_MIN,
    weg: LF1_WEG, signale: p.signale.join(", "),
  }));
}

/** Les points gardés (saisis) : une liste propre, ou null. */
function punkteGespeichert(eingaben) {
  const p = eingaben && Array.isArray(eingaben.punkte) ? eingaben.punkte : null;
  if (!p) return null;
  return p.filter((x) => x && typeof x === "object").slice(0, LF1_PUNKTE_MAX).map((x) => Object.fromEntries(PUNKT_FELDER.map((k) => [k, sauber(x[k]).slice(0, 120)])));
}

const kmZahl = (t) => { const n = Number(String(t || "").replace(",", ".")); return String(t || "").trim() !== "" && Number.isFinite(n) ? n : null; };

/** Ce que la Betra propose, champ par champ. */
function vorschlaege(betra, punkte, { akteurName, akteurEmail, akteurTelefon, firma, ohneVorgaben = false } = {}) {
  const b = (wert) => ({ wert: sauber(wert), herkunft: "betra" });
  const v = (wert) => ({ wert, herkunft: "vorgabe" });
  const e = (wert = "") => ({ wert: sauber(wert), herkunft: "eingabe" });
  const zeit = lfZeitraum(betra);
  // Sans valeurs de la maison (ohneVorgaben) : la période EXACTE du document, avec ses heures ; rien n'est ajouté.
  const uhr = (z) => (z ? ` um ${z}` : "");
  const genau = !ohneVorgaben ? null : !zeit ? { von: "", bis: "", dauer: "" } : {
    von: `${deTag(zeit.von)}${uhr(zeit.vonZeit)}`, bis: `${deTag(zeit.bis)}${uhr(zeit.bisZeit)}`,
    dauer: `${deTag(zeit.von)}${zeit.vonZeit ? ` / ${zeit.vonZeit} Uhr` : ""} - ${deTag(zeit.bis)}${zeit.bisZeit ? ` / ${zeit.bisZeit} Uhr` : ""}`,
  };
  const anfang = zeit ? datumPlusTage(deTag(zeit.von), -LF1_RAND_TAGE) : "";
  const ende = zeit ? datumPlusTage(deTag(zeit.bis), LF1_RAND_TAGE) : "";
  const kms = punkte.map((p) => kmZahl(p.km)).filter((x) => x != null);
  const gleise = gleiseVon(betra);
  const bahnhof = bahnhofVon(betra);
  const nummer = sauber(betra && betra.nummer);
  const zwei = gleise.length === 2;
  // Le Formbogen 819.1305 : la VzG-Strecke et le lieu (« FUR-FBUD ») ; le numéro de la demande de Betra va en 1.7.
  const fb = (betra && betra.formbogen) || null;
  const ortFb = fb ? sauber([fb.strecke, fb.verortung].filter(Boolean).join(" ")) : "";
  const weitereFb = fb && fb.antrag ? `Formbogen 819.1305, Betra-Antrags-Nr. ${fb.antrag}` : "";
  return {
    inKraft: genau ? (genau.von ? b(genau.von) : e()) : anfang ? v(`${anfang} um 00:00`) : e(), ausserKraft: genau ? (genau.bis ? b(genau.bis) : e()) : ende ? v(`${ende} um 00:00`) : e(),
    betra: nummer ? b(nummer) : e(),
    // Le nom seul de la maison (ce que l'app tient) devient la ligne complète de ses plans ; une autre firme reste telle quelle.
    unternehmen: v(!sauber(firma) || sauber(firma) === FIRMA_VORGABE ? LF1_UNTERNEHMEN : sauber(firma)),
    email: sauber(akteurEmail) ? { wert: sauber(akteurEmail), herkunft: "konto" } : e(),
    // Le document chargé est une Betra de Langsamfahrstelle : le travail du plan en découle, il n'est pas à retaper.
    arbeiten: v(LF1_ARBEITEN),
    ort: bahnhof ? b("Bahnhof") : e(),
    nebenDemGleis: v("Nein"),
    // « SEF / Bf Einsiedlerhof » : comme les plans de la maison, avec le code Ril 100 quand la Betra le porte.
    betriebsstelle: bahnhof ? b(betra && betra.ril100 ? `${betra.ril100} / ${bahnhof}` : bahnhof) : ortFb ? b(ortFb) : e(),
    gleis: gleise.length ? b(gleise.join(", ")) : e(),
    kmVon: kms.length ? b(km3(Math.min(...kms))) : e(), kmBis: kms.length ? b(km3(Math.max(...kms))) : e(),
    artArbeitsstelle: v(LF1_ART),
    dauer: genau ? (genau.dauer ? b(genau.dauer) : e()) : anfang && ende ? v(`${anfang} / 00:00 Uhr - ${ende} / 00:00 Uhr, ${LF1_ZEITRAUM}`) : e(),
    beschaeftigte: ohneVorgaben ? e() : v("3"),
    // Deux voies (une Langsamfahrstelle par sens) : les signaux se posent sur l'une et l'autre, tour à tour.
    breiteLinksGleis: zwei ? v("Feldseite") : e(), breiteLinksM: ohneVorgaben ? e() : v("1,50"),
    arbeitsgleis: zwei ? b(`${gleise[0]} & ${gleise[1]} im Wechsel`) : gleise.length === 1 ? b(gleise[0]) : e(),
    // Une seule voie : en pleine voie, la Feldseite est à droite (plans de la maison) ; dans une gare, les deux voisins se saisissent.
    breiteRechtsGleis: zwei ? b(`${gleise[1]} & ${gleise[0]} im Wechsel`) : bahnhof ? e() : v("Feldseite"), breiteRechtsM: ohneVorgaben ? e() : v("1,50"),
    raeumzeit: v("gesperrt"), ausdehnung: v("Nein"),
    mitWarnanlage: v(NZ), ohneWarnanlage: v(NZ), entfaltung: v(NZ), seitenlaeufer: v(NZ),
    zugang: v(FA1_ZUGANG),
    weitere: nummer ? b(nummer) : weitereFb ? b(weitereFb) : v(NZ),
    absperrposten: v("Nein"), weitereUnternehmen: v(NZ), nachunternehmen: v("Keine eingesetzten Nachunternehmen / Gewerke"),
    sperrpausen: v(NZ), atwsKetten: v("Nein"),
    anlagen: v("Skizze zu 1.3 und 1.6, Lageplan"),
    name: sauber(akteurName) ? { wert: sauber(akteurName), herkunft: "konto" } : e(),
    telefon: sauber(akteurTelefon) ? { wert: sauber(akteurTelefon), herkunft: "gemerkt" } : e(),
  };
}

/**
 * L'Abschnitt 1 « Auf- und Abbau Lf-Signale » à partir d'une Betra lue.
 * @param {object|null} betra     la Betra lue (betraLesen.js, avec la lecture élargie des signaux Lf)
 * @param {object} [eingaben]     { werte, punkte, _unterschrift }
 * @param {{akteurName?:string, akteurEmail?:string, akteurTelefon?:string, firma?:string, heute?:string}} [wahl]  `firma` : le nom de la maison tel que l'app le tient ; `heute` (AAAA-MM-JJ) : la date proposée
 * @returns {{noetig:boolean, art:"lf", nummer:string, felder:Array, punkte:Array, punkteHerkunft:string, signale:number, offen:string[], geaendert:number, unterschrift:object|null}}
 */
export function lfAbschnitt1(betra, eingaben = {}, { akteurName, akteurEmail, akteurTelefon, firma, heute = null, ohneVorgaben = false } = {}) {
  const vorschlag = lfPunkteVorschlag(betra, { ohneVorgaben });
  const gespeichert = punkteGespeichert(eingaben);
  const punkte = gespeichert || vorschlag.map((p) => ({ km: p.km, laengeM: p.laengeM, dauerMin: p.dauerMin, weg: p.weg }));
  const vor = vorschlaege(betra, punkte, { akteurName, akteurEmail, akteurTelefon, firma, ohneVorgaben });
  const werte = eingaben && eingaben.werte && typeof eingaben.werte === "object" ? eingaben.werte : {};
  vor.datum = datumZeile(faAbschnitt1Unterschrift(eingaben), heute);
  const felder = FA1_FELDER_MIT_DATUM.map((f) => {
    const v = vor[f.id] || { wert: "", herkunft: "eingabe" };
    const hat = typeof werte[f.id] === "string";
    const wert = hat ? werte[f.id] : v.wert;
    return { ...f, ...(LF1_TITEL[f.id] ? { titel: LF1_TITEL[f.id] } : {}), wert, vorschlag: v.wert, herkunft: hat && werte[f.id] !== v.wert ? "eigen" : v.herkunft };
  });
  const offen = felder.filter((f) => !f.frei && !sauber(f.wert)).map((f) => f.id);
  // Sans valeurs de la maison, la longueur de chaque point se saisit : un point sans longueur manque encore.
  if (!punkte.length || (ohneVorgaben && punkte.some((p) => !sauber(p.laengeM)))) offen.push("punkte");
  return {
    noetig: true, art: "lf", nummer: sauber(betra && betra.nummer), felder,
    punkte: punkte.map((p, i) => ({ ...p, signale: gespeichert ? "" : (vorschlag[i] && vorschlag[i].signale) || "" })),
    punkteHerkunft: gespeichert ? "eigen" : vorschlag.length ? "betra" : "eingabe",
    signale: vorschlag.length,
    offen, geaendert: felder.filter((f) => f.herkunft === "eigen").length + (gespeichert ? 1 : 0),
    unterschrift: faAbschnitt1Unterschrift(eingaben),
  };
}

/** Une saisie de champ ; rendre la valeur proposée efface la saisie. */
export function lfAbschnitt1Setzen(eingaben, id, text, vorschlag) {
  if (!FA1_FELDER_MIT_DATUM.some((f) => f.id === id)) return { fehler: "feld_unbekannt" };
  const wert = sauber(text);
  if (wert.length > FA1_TEXT_MAX) return { fehler: "wert_zu_gross" };
  if (id === "datum" && wert !== "" && !datumGueltig(wert)) return { fehler: "datum_ungueltig" };
  const alle = { ...(eingaben && typeof eingaben === "object" ? eingaben : {}) };
  const w = { ...(alle.werte && typeof alle.werte === "object" ? alle.werte : {}) };
  if (wert === String(vorschlag ?? "")) delete w[id]; else w[id] = wert;
  if (Object.keys(w).length) alle.werte = w; else delete alle.werte;
  return { eingaben: Object.keys(alle).length ? alle : null };
}

/** Les points saisis à la main ; `null` revient aux points de la Betra. Un km illisible est refusé. */
export function lfPunkteSetzen(eingaben, punkte) {
  const alle = { ...(eingaben && typeof eingaben === "object" ? eingaben : {}) };
  if (punkte == null) { delete alle.punkte; return { eingaben: Object.keys(alle).length ? alle : null }; }
  if (!Array.isArray(punkte) || punkte.length > LF1_PUNKTE_MAX) return { fehler: "punkte_ungueltig" };
  const sauberListe = punkte.map((p) => Object.fromEntries(PUNKT_FELDER.map((k) => [k, sauber(p && p[k]).slice(0, 120)])));
  if (sauberListe.some((p) => p.km !== "" && kmZahl(p.km) == null)) return { fehler: "km_ungueltig" };
  alle.punkte = sauberListe;
  return { eingaben: alle };
}

export { FA1_UNTERSCHRIFT_KEY as LF1_UNTERSCHRIFT_KEY };

/** Le texte de tout l'Abschnitt 1, pour le presse-papiers. */
export function lfAbschnitt1Text(a1) {
  if (!a1 || !a1.noetig) return "";
  const zeilen = [`Abschnitt 1 · ${LF1_ARBEITEN}${a1.nummer ? ` · zur Betra ${a1.nummer}` : ""}`];
  let gruppe = null;
  for (const f of a1.felder) {
    if (f.gruppe !== gruppe) { gruppe = f.gruppe; zeilen.push("", gruppe); }
    zeilen.push(`${f.titel}: ${f.wert || "—"}`);
    if (f.id === "artArbeitsstelle") {
      zeilen.push("Arbeitsort [km] · Länge [m] · Dauer [min] · Weg zum nächsten Punkt");
      for (const p of a1.punkte) zeilen.push(`${p.km || "—"} · ${p.laengeM || "—"} · ${p.dauerMin || "—"} · ${p.weg || "—"}`);
    }
  }
  return zeilen.join("\n");
}

/** Le plan lu EST-il lui-même un plan « Auf- und Abbau (& Wartung) Lf-Signale » ? */
export function istLfAufAbbau(modell) {
  const a1 = ((modell && modell.abschnitte1) || []).filter((a) => a && sauber(a.arbeiten) !== "");
  return a1.length > 0 && a1.every((a) => /\bauf\b[\s-]*(?:(?:und|u\.|\/|&|,)\s*)?-?\s*abbau/i.test(a.arbeiten) && /\blf\b[\s-]*signal/i.test(a.arbeiten));
}

/**
 * Ce que l'outil Lf dit après la lecture d'un document (betraPdfLesen avec la lecture élargie).
 * @returns {{satz:string, uebernehmen:boolean}}  `uebernehmen` : faux quand le document n'est pas une source des signaux
 */
export function lfLeseMeldung(r) {
  const codes = ((r && r.hinweise) || []).map((h) => h && h.code);
  if (codes.includes("betra_ist_sicherungsplan")) return { satz: "Dieses Dokument ist ein Sicherungsplan, keine Betra. Bitte die Betra oder den Formbogen der Langsamfahrstellen wählen.", uebernehmen: false };
  if (r && r.art === "lf_formbogen") {
    return { satz: codes.includes("lf_formbogen_zeitraum_offen")
      ? "Formbogen gelesen, aber ohne lesbaren Zeitraum. Dauer, Gültigkeit und die Punkte bitte von Hand eintragen."
      : "Formbogen gelesen: Zeitraum, Strecke und Ort sind übernommen. Die Standorte der Lf-Signale stehen nur in seiner Lageplanskizze: die Punkte bitte von Hand eintragen.", uebernehmen: true };
  }
  const n = ((r && r.betra && r.betra.langsamfahrstellen) || []).reduce((s, l) => s + ((l && l.signale) || []).length, 0);
  if (n > 0) return { satz: `Lf-Signale aus der Betra gelesen: ${n}. Bitte jede Angabe prüfen.`, uebernehmen: true };
  return { satz: "In diesem Dokument wurden keine Standorte von Lf-Signalen erkannt. Die Punkte sind von Hand einzutragen.", uebernehmen: true };
}
