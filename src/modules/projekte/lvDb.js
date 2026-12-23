// ============================================================
//  M3 · LV DB (08.12.2026) — Projekte und Nachträge aus einem Leistungsverzeichnis einstellen.
//  Clé CLIENT read_from["projekte:lv_db_1208"] = "an" (AUS : rien n'appelle ce module, l'écran est celui d'hier).
//  Fiche : docs/schalter/projekte-lv-db-1208.md
//
//  Le modèle de la maison est GARDÉ (lvLose.js / lvImport.js) : un projet = une Vergabe (projekt.vertrag),
//  un Los = un LV avec sa Projekt-Nr. Pour la DB InfraGO, la Projekt-Nr. du Los EST la G-Nummer (G + 9 chiffres),
//  comme dans le Nachtrag-Tracker du propriétaire (« Los 010 » … « Los 013 », Vergabe 26FEI88159).
//
//  Ce module (PUR — ni React, ni stockage, ni horloge sauf `jetzt` en paramètre) :
//   · lit le format JSON « josan-lv/1 » (une « Angebotsabgabe » : Projekt, G-Nummer, LV, Auftraggeber, Vergabe,
//     Titel → Positionen OZ / Kurztext / Katalog / Langtext / Menge / Einheit / EP / GB, Summen) et le VÉRIFIE au
//     centime (Menge × EP = GB, Σ Titel, Σ gesamt) ;
//   · le fusionne dans un projet : un Los par G-Nummer (existant : positions mises à jour, rien de saisi n'est perdu ;
//     neu : créé), le vertrag complété (jamais écrasé) ;
//   · calcule un Nachtrag à partir des positions du LV (Menge × EP du LV, au centime) et des « Nachtragspositionen
//     (neu) » hors LV (EP saisi, marqué « zur Freigabe »).
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { clean, euro, zahlAusDe } from "../../lib/format.js";

export const LV_DB_SCHALTER = "projekte:lv_db_1208";
export const lvDbAn = () => { try { return schalterAn(LV_DB_SCHALTER) === true; } catch { return false; } };

export const LV_JSON_FORMAT = "josan-lv/1";
export const G_NUMMER_RE = /^G\d{9}$/;
export const OZ_RE = /^\d{2}\.\d{2}\.\d{4}$/;
const EPS = 1e-9;
/** Cents entiers (pas d'erreur binaire : 0,1 × 3 = 30 ct). */
const eurZahl = (cent) => euro(cent / 100);
export const ct = (x) => { const n = +x; if (!Number.isFinite(n)) return NaN; const a = Math.round(Math.abs(n) * 100 + EPS); return n < 0 ? -a : a; };
export const betragCt = (menge, preis) => { const v = (+menge) * (+preis) * 100; if (!Number.isFinite(v)) return NaN; const a = Math.round(Math.abs(v) + EPS); return v < 0 ? -a : a; };
const R3 = (x) => Math.round((+x || 0) * 1000) / 1000;
export const nrKey = (x) => clean(x).replace(/\.+$/, "");

/** « G011513010 » → null ; sinon le refus. */
export function gNummerFehler(g) {
  return G_NUMMER_RE.test(clean(g)) ? null : "G-Nummer: G und 9 Ziffern (z. B. G012345678)";
}

/** La G-Nummer d'un Los : le champ `gNummer`, sinon la Projekt-Nr. quand elle en a la forme. */
export function losGNummer(los) {
  const g = clean(los && los.gNummer);
  if (g) return g;
  const p = clean(los && los.projektNr);
  return G_NUMMER_RE.test(p) ? p : "";
}

/** Nombre lu d'un JSON : nombre, ou texte allemand (« 13.750,000 », « 26,00 »). */
export function zahlLesen(v) {
  if (typeof v === "number") return Number.isFinite(v) ? v : NaN;
  const t = clean(v).replace(/[€\s]|EUR/gi, "");
  if (!t) return NaN;
  const de = zahlAusDe(t);
  if (de != null) return de;
  const n = +t;
  return Number.isFinite(n) ? n : NaN;
}

const positionenVon = (doc) => (Array.isArray(doc && doc.titel) ? doc.titel : [])
  .flatMap((t) => (Array.isArray(t && t.positionen) ? t.positionen : []).map((p) => ({ p, titel: t })));

/** Vérifie un document « josan-lv/1 ». { fehler:[], warnungen:[], summeCt, positionen } */
export function lvJsonPruefen(doc) {
  const fehler = [], warnungen = [];
  if (!doc || typeof doc !== "object" || Array.isArray(doc)) return { fehler: ["Kein LV-Objekt"], warnungen, summeCt: 0, positionen: 0 };
  if (doc.format && doc.format !== LV_JSON_FORMAT) warnungen.push(`Format „${clean(doc.format)}“ (erwartet ${LV_JSON_FORMAT})`);
  const g = clean(doc.gNummer);
  const gf = gNummerFehler(g); if (gf) fehler.push(gf);
  if (!clean(doc.projekt)) fehler.push("Projekt fehlt");
  if (!Array.isArray(doc.titel) || !doc.titel.length) fehler.push("Keine Titel");
  const gesehen = new Set();
  let summeCt = 0, anzahl = 0;
  (Array.isArray(doc.titel) ? doc.titel : []).forEach((t) => {
    const toz = nrKey(t && t.oz);
    if (!toz) fehler.push("Titel ohne OZ");
    let tCt = 0;
    (Array.isArray(t && t.positionen) ? t.positionen : []).forEach((p) => {
      anzahl += 1;
      const oz = nrKey(p && p.oz), wo = oz || `Titel ${toz} #${anzahl}`;
      if (!oz) { fehler.push(`${wo}: OZ fehlt`); return; }
      if (!OZ_RE.test(oz)) warnungen.push(`${oz}: OZ nicht im Format 00.00.0000`);
      if (toz && !oz.startsWith(toz + ".")) warnungen.push(`${oz}: gehört nicht zu Titel ${toz}`);
      if (gesehen.has(oz)) fehler.push(`${oz}: doppelt`);
      gesehen.add(oz);
      if (!clean(p.kurztext)) fehler.push(`${oz}: Kurztext fehlt`);
      if (!clean(p.einheit)) fehler.push(`${oz}: Einheit fehlt`);
      const m = zahlLesen(p.menge), ep = zahlLesen(p.ep);
      if (!Number.isFinite(m) || m < 0) { fehler.push(`${oz}: Menge ist keine Zahl ≥ 0`); return; }
      if (!Number.isFinite(ep) || ep < 0) { fehler.push(`${oz}: EP ist keine Zahl ≥ 0`); return; }
      const b = betragCt(m, ep);
      if (p.gb != null && p.gb !== "") {
        const gb = ct(zahlLesen(p.gb));
        if (gb !== b) fehler.push(`${oz}: Menge × EP = ${euro(b / 100)} ≠ GB ${euro(gb / 100)}`);
      }
      tCt += b;
    });
    const soll = doc.summen && doc.summen[toz];
    if (toz && soll != null && ct(zahlLesen(soll)) !== tCt) fehler.push(`Summe ${toz}: ${euro(tCt / 100)} ≠ ${euro(ct(zahlLesen(soll)) / 100)}`);
    summeCt += tCt;
  });
  if (doc.summen && doc.summen.gesamt != null && ct(zahlLesen(doc.summen.gesamt)) !== summeCt) fehler.push(`Gesamtsumme: ${euro(summeCt / 100)} ≠ ${euro(ct(zahlLesen(doc.summen.gesamt)) / 100)}`);
  if (!anzahl) fehler.push("Keine Positionen");
  return { fehler, warnungen, summeCt, positionen: anzahl };
}

/** Texte collé ou contenu d'un fichier → { docs, fehler }. Un objet, ou une liste d'objets. */
export function lvJsonLesen(text) {
  let roh;
  try { roh = typeof text === "string" ? JSON.parse(text) : text; } catch (e) { return { docs: [], fehler: [`Kein gültiges JSON: ${String((e && e.message) || e)}`] }; }
  const docs = (Array.isArray(roh) ? roh : [roh]).filter((d) => d != null);
  if (!docs.length) return { docs: [], fehler: ["Leer"] };
  const fehler = [];
  const gs = new Set();
  docs.forEach((d, i) => {
    const r = lvJsonPruefen(d);
    r.fehler.forEach((f) => fehler.push(`${clean(d && d.gNummer) || `#${i + 1}`}: ${f}`));
    const g = clean(d && d.gNummer);
    if (g && gs.has(g)) fehler.push(`${g}: zweimal in der Auswahl`);
    gs.add(g);
  });
  return { docs, fehler };
}

/** Les positions d'un document, à la forme d'un Los de la maison (lvImport.js) — plus Katalog, Langtext, Titel. */
export function lvPositionen(doc) {
  return positionenVon(doc).map(({ p, titel }) => ({
    nr: nrKey(p.oz), kurztext: clean(p.kurztext), einheit: clean(p.einheit),
    preis: ct(zahlLesen(p.ep)) / 100, mengeLV: R3(zahlLesen(p.menge)), mengeNT: 0,
    ...(clean(p.katalog) ? { katalog: clean(p.katalog) } : {}),
    ...(clean(p.langtext) ? { langtext: clean(p.langtext) } : {}),
    titel: nrKey(titel && titel.oz), titelBez: clean(titel && titel.bez),
  }));
}

/** Le vertrag (projet) d'un document. */
export function lvVertrag(doc) {
  const ag = (doc && doc.auftraggeber) || {};
  const agObj = typeof ag === "object" ? ag : { name: ag };
  return {
    auftraggeber: clean(agObj.name), auftraggeberStelle: clean(agObj.stelle), auftraggeberAdresse: clean(agObj.adresse),
    vergabeNr: clean(doc && doc.vergabenummer), vergabeart: clean(doc && doc.vergabeart), lvBezeichnung: clean(doc && doc.lv),
  };
}
export const VERTRAG_FELDER = ["auftraggeber", "auftraggeberStelle", "auftraggeberAdresse", "vergabeNr", "vergabeart", "lvBezeichnung"];

/** Le Los existant d'une G-Nummer (Projekt-Nr. ou champ gNummer), ou celui que l'écran a choisi (`zuordnung`). */
function zielLos(lose, g, zuordnung = {}) {
  const wahl = zuordnung && zuordnung[g];
  if (wahl === "neu") return null;
  if (wahl) return (lose || []).find((l) => l && l.id === wahl) || null;
  return (lose || []).find((l) => l && (nrKey(l.projektNr) === g || clean(l.gNummer) === g)) || null;
}

/** L'aperçu : ce que l'import changera, Los par Los (rien n'est écrit). */
export function lvDbVorschau(projekt, docs, { zuordnung = {} } = {}) {
  const lose = (projekt && projekt.lose) || [];
  const v = (projekt && projekt.vertrag) || {};
  const warnungen = [];
  const neuV = (docs || []).map(lvVertrag);
  VERTRAG_FELDER.forEach((f) => {
    const werte = [...new Set(neuV.map((x) => x[f]).filter(Boolean))];
    if (["vergabeNr"].includes(f) && werte.length > 1) warnungen.push(`Verschiedene Vergabenummern: ${werte.join(", ")}`);
    if (clean(v[f]) && werte.length && !werte.includes(clean(v[f])) && f === "vergabeNr") warnungen.push(`Vergabenummer des Projekts (${clean(v[f])}) bleibt — LV nennt ${werte.join(", ")}`);
  });
  const lose2 = (docs || []).map((doc) => {
    const g = clean(doc.gNummer);
    const ziel = zielLos(lose, g, zuordnung);
    const pos = lvPositionen(doc);
    const summe = pos.reduce((s, p) => s + betragCt(p.mengeLV, p.preis), 0) / 100;
    if (!ziel) return { gNummer: g, projekt: clean(doc.projekt), los: null, art: "neu", positionen: pos.length, neuePositionen: pos.length, geaendert: [], ohneLv: [], summe };
    const alt = new Map((ziel.positionen || []).map((p) => [nrKey(p.nr), p]));
    const geaendert = [];
    let neu = 0;
    pos.forEach((p) => {
      const a = alt.get(p.nr);
      if (!a) { neu += 1; return; }
      if (ct(a.preis) !== ct(p.preis)) geaendert.push({ nr: p.nr, feld: "EP", alt: +a.preis || 0, neu: p.preis });
      if (R3(a.mengeLV) !== p.mengeLV) geaendert.push({ nr: p.nr, feld: "Menge LV", alt: +a.mengeLV || 0, neu: p.mengeLV });
    });
    const imLv = new Set(pos.map((p) => p.nr));
    const ohneLv = [...alt.keys()].filter((k) => !imLv.has(k));
    return { gNummer: g, projekt: clean(doc.projekt), los: ziel.id, losName: ziel.kurz || ziel.projektNr || ziel.id, art: "aktualisiert", positionen: pos.length, neuePositionen: neu, geaendert, ohneLv, summe };
  });
  return { lose: lose2, warnungen };
}

/**
 * La fusion (sous la file de projekteRepository.aendern : `p` est le projet RELU). Rend { vertrag, lose }.
 * Rien de saisi n'est perdu : Abrufe, Menge NT (import ou manuelle), budget, couleur, Bestell-Nr., Rechnungsschlüssel restent ;
 * une position du Los absente du LV reste. Le vertrag n'est complété que là où il est vide.
 */
export function lvDbAnwenden(p, docs, { zuordnung = {}, jetzt = null } = {}) {
  const altLose = Array.isArray(p && p.lose) ? p.lose : [];
  const vertrag = { ...((p && p.vertrag) || {}) };
  (docs || []).map(lvVertrag).forEach((nv) => VERTRAG_FELDER.forEach((f) => { if (!clean(vertrag[f]) && nv[f]) vertrag[f] = nv[f]; }));
  const ts = jetzt ? new Date(jetzt).toISOString() : null;
  let lose = altLose.slice();
  (docs || []).forEach((doc) => {
    const g = clean(doc.gNummer);
    const pos = lvPositionen(doc);
    const lv = { bezeichnung: clean(doc.lv), projekt: clean(doc.projekt), vergabeNr: clean(doc.vergabenummer), quelle: clean(doc.quelle),
      summeNetto: pos.reduce((s, x) => s + betragCt(x.mengeLV, x.preis), 0) / 100, ...(ts ? { importiertAm: ts } : {}) };
    const ziel = zielLos(lose, g, zuordnung);
    if (!ziel) {
      lose = [...lose, { id: `los_${g}`, projektNr: g, gNummer: g, titel: clean(doc.projekt), zeitraum: { von: null, bis: null }, bestellNr: "",
        positionen: pos, abrufe: [], rechnungsSchluessel: [], lv }];
      return;
    }
    const neuNach = new Map(pos.map((x) => [x.nr, x]));
    const positionen = (ziel.positionen || []).map((a) => {
      const n = neuNach.get(nrKey(a.nr));
      if (!n) return a;
      neuNach.delete(nrKey(a.nr));
      return { ...a, preis: n.preis, mengeLV: n.mengeLV, einheit: clean(a.einheit) || n.einheit, kurztext: clean(a.kurztext) || n.kurztext,
        ...(n.katalog ? { katalog: n.katalog } : {}), ...(n.langtext ? { langtext: n.langtext } : {}), titel: n.titel, titelBez: n.titelBez };
    });
    const ersetzt = { ...ziel, gNummer: g, titel: clean(ziel.titel) || clean(doc.projekt), positionen: [...positionen, ...neuNach.values()], lv };
    lose = lose.map((l) => (l === ziel ? ersetzt : l));
  });
  return { vertrag, lose };
}

// ------------------------------------------------------------
//  NACHTRAG AUS DEM LV
// ------------------------------------------------------------

/** Suche dans les positions d'un Los (OZ, Kurztext, Katalog). */
export function lvSuche(positionen, q) {
  const t = clean(q).toLowerCase();
  const liste = Array.isArray(positionen) ? positionen : [];
  if (!t) return liste;
  return liste.filter((p) => [p.nr, p.kurztext, p.katalog].some((x) => clean(x).toLowerCase().includes(t)));
}

/** Les positions calculées (losStand) avec ce que le LV seul porte (Katalog, Langtext, Titel), pour la recherche et l'écran. */
export function mitLvText(standPositionen, los) {
  const lv = new Map(((los && los.positionen) || []).map((p) => [nrKey(p && p.nr), p]));
  return (Array.isArray(standPositionen) ? standPositionen : []).map((p) => { const x = lv.get(nrKey(p.nr)) || {}; return { ...p, katalog: x.katalog || "", langtext: x.langtext || "", titel: x.titel || "" }; });
}

/** La Menge proposée par l'Aufmaß (les LN-Mengen saisies au Los) : ce qui dépasse le Soll, Ist + offen − Soll. */
export function aufmassUeberSoll(s) {
  const v = R3((+(s && s.ist) || 0) + (+(s && s.offen) || 0) - (+(s && s.soll) || 0));
  return v > 0 ? v : 0;
}

/**
 * Les lignes d'un Nachtrag. `stand` = les positions de losStand (lvLose.js : soll, ist, offen, rest) ;
 * `zeilen` = [{ nr, menge }] pour une position du LV (EP du LV, non modifiable) ou
 * [{ neu: true, nr, kurztext, einheit, preis, menge }] pour une Nachtragsposition hors LV (EP saisi, zur Freigabe).
 * Rend { zeilen, summe, summeCt, fehler, neuAnzahl }.
 */
export function ntBerechnen(stand, zeilen) {
  const pos = new Map(((stand && stand.positionen) || []).map((p) => [nrKey(p.nr), p]));
  const fehler = [], gesehen = new Set();
  const aus = (Array.isArray(zeilen) ? zeilen : []).map((z, i) => {
    const nr = nrKey(z && z.nr), menge = zahlLesen(z && z.menge);
    const wo = nr || `Zeile ${i + 1}`;
    if (!nr) fehler.push(`${wo}: Position fehlt`);
    else if (gesehen.has(nr)) fehler.push(`${nr}: doppelt`);
    gesehen.add(nr);
    if (!Number.isFinite(menge) || menge <= 0) fehler.push(`${wo}: Menge > 0 angeben`);
    if (z && z.neu) {
      const preis = zahlLesen(z.preis);
      if (pos.has(nr)) fehler.push(`${nr}: steht im LV — bitte als LV-Position wählen`);
      if (!clean(z.kurztext)) fehler.push(`${wo}: Kurztext fehlt`);
      if (!clean(z.einheit)) fehler.push(`${wo}: Einheit fehlt`);
      if (!Number.isFinite(preis) || preis < 0) fehler.push(`${wo}: EP angeben (≥ 0)`);
      const bct = Number.isFinite(menge) && Number.isFinite(preis) ? betragCt(menge, preis) : 0;
      return { neu: true, nr, kurztext: clean(z.kurztext), einheit: clean(z.einheit), preis: Number.isFinite(preis) ? ct(preis) / 100 : 0,
        menge: Number.isFinite(menge) ? R3(menge) : 0, betragCt: bct, betrag: bct / 100, preisFreigabe: "offen" };
    }
    const p = pos.get(nr);
    if (nr && !p) fehler.push(`${nr}: nicht im LV des Loses`);
    const preis = p ? +p.preis || 0 : 0;
    const bct = p && Number.isFinite(menge) ? betragCt(menge, preis) : 0;
    return { neu: false, nr, kurztext: p ? clean(p.kurztext) : "", einheit: p ? clean(p.einheit) : "", preis,
      menge: Number.isFinite(menge) ? R3(menge) : 0, betragCt: bct, betrag: bct / 100,
      soll: p ? p.soll : 0, ist: p ? p.ist : 0, offen: p ? p.offen : 0, rest: p ? p.rest : 0,
      sollNach: p && Number.isFinite(menge) ? R3(p.soll + menge) : 0 };
  });
  if (!aus.length) fehler.push("Keine Position gewählt");
  const summeCt = aus.reduce((s, z) => s + z.betragCt, 0);
  return { zeilen: aus, summeCt, summe: summeCt / 100, fehler, neuAnzahl: aus.filter((z) => z.neu).length };
}

const deZahl = (x) => String(R3(x)).replace(".", ",");
const deEuro = (x) => euro(+x || 0);   // n°91 : le montant passe par euro() de la maison (au centime, « 1.234,50 € »), plus composé à la main

/** Le Nachtrag pour projekteRepository.nachtragErfassen (le circuit d'aujourd'hui : erfasst → Prüfung → …). */
export function ntAusLv({ projektId, los, berechnung, betreff = "", begruendung = "", clientRequestId = "" }) {
  const b = berechnung;
  if (!b || b.fehler.length) throw new Error((b && b.fehler[0]) || "Nachtrag unvollständig");
  const name = clean(los && (los.kurz || los.projektNr));
  const zeilenText = b.zeilen.map((z) => `${z.nr}${z.neu ? " (neu)" : ""} ${z.kurztext}: ${deZahl(z.menge)} ${z.einheit} × ${deEuro(z.preis)} = ${deEuro(z.betrag)}`).join("; ");
  const freigabe = b.neuAnzahl ? ` · ⚠ ${b.neuAnzahl} Nachtragsposition(en) außerhalb des LV — EP zur Freigabe` : "";
  const eine = b.zeilen.length === 1 ? b.zeilen[0] : null;
  return {
    projektId, ref: `lv:${los.id}`, typ: "frei",
    betreff: clean(betreff) || `Nachtrag LV ${name}`.trim(),
    betrag: b.summe, menge: eine ? eine.menge : 0, einheit: eine ? eine.einheit : "",
    positionen: b.zeilen.map((z) => ({ nr: z.nr, kurztext: z.kurztext, einheit: z.einheit, preis: z.preis, menge: z.menge, ...(z.neu ? { neu: true } : {}) })),
    begruendung: [clean(begruendung), zeilenText + freigabe].filter(Boolean).join(" — "),
    ...(clean(clientRequestId) ? { clientRequestId: clean(clientRequestId) } : {}),
  };
}

/** Les Nachträge du Los (ref lv:<losId>) avec des positions hors LV encore « zur Freigabe ». */
export function ntFreigabeOffen(nachtraege, losId) {
  return (Array.isArray(nachtraege) ? nachtraege : []).filter((n) => n && n.ref === `lv:${losId}`
    && ["erfasst", "pruefung", "eingereicht"].includes(n.status)   // genehmigt = l'EP est accepté avec le Nachtrag
    && (n.positionen || []).some((p) => p && p.neu && p.preisFreigabe === "offen"));
}
