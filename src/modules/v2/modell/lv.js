// ============================================================
//  V2 · MODELL · lv.js (fenêtre V2, Lot F3, 18.12.2026) — PROJET, LOT, POSITION LV ET LA CONTRAINTE PROJET.
//  Concept V2 : 5.1 (« Projet, lot et position LV : identifiants métier, quantité, unité, validité, version, avenants —
//  détermine le rattachement et la quantité autorisée. Un lot ambigu reste à rapprocher. »), 6.1 (maillon 1 *Beauftragt* :
//  « distinguer quantité ferme, estimation répartie et volume déduit du planning » ; maillon 7 *Bilanz* : quantités
//  appelées rattachées aux positions LV ; « un forfait, une pièce et une heure ne s'additionnent pas. Une conversion doit
//  être documentée, datée et signalée »), 7.3 (contrôle bloquant Projet : « affectation au bon lot, quantité autorisée,
//  validité et conditions confirmées »). Étude V2·1 : E1-162, E1-200, E1-206, E1-259.
//
//  Le rattachement engagement → projet/lot vient du lecteur existant `dossier/lesen/projekte.js` (règle de l'app
//  einsatzProjektLos) ; ce fichier ne devine jamais un lot : « mehrdeutig » reste à rapprocher.
//  Verdicts dans les trois états du kern : bereit / zu_bestaetigen / nicht_moeglich (une donnée absente n'autorise jamais
//  « bereit »). Aucun montant en euros, aucune paie. PUR : importe seulement le kern et ./auftrag.js.
// ============================================================
import { istSegment, ueberlappt, enthaelt, istIsoTag } from "../kern/zeit.js"; import { ZUSTAENDE } from "../kern/vertrag.js";
import { nachPrioritaet } from "./auftrag.js";

const [BEREIT, ZU_BESTAETIGEN, NICHT_MOEGLICH] = ZUSTAENDE;
const txt = (v) => (v == null ? "" : String(v)).trim();
const istObjekt = (o) => !!o && typeof o === "object" && !Array.isArray(o);
const istMenge = (n) => typeof n === "number" && Number.isFinite(n) && n >= 0;
const ergebnis = (fehler) => ({ ok: fehler.length === 0, fehler });
const rund = (n) => Math.round(n * 1000) / 1000;

/** La clé d'une position : « projet#lot#position » (le lot peut manquer : projet sans lot). */
export const positionsSchluessel = (p) => [txt(p && p.projektId), txt(p && p.losId), txt(p && p.positionId)].join("#");
/** La clé de rattachement d'un engagement, dans la forme de projekte.js : « projet#lot » ou « projet ». */
export const losSchluessel = (p) => (txt(p && p.losId) ? `${txt(p.projektId)}#${txt(p.losId)}` : txt(p && p.projektId));

// ------------------------------------------------------------
//  1. La position LV
// ------------------------------------------------------------
/**
 * LvPosition = { projektId, losId?, positionId, text?, einheit, menge, gueltig?: Segment, version?,
 *                nachtraege?: [{ id, menge, einheit, ab?: minute }], bedingungenBestaetigt?: bool }
 *  · `menge` : la quantité autorisée de la commande d'origine, dans l'unité d'origine ;
 *  · `nachtraege` : avenants (une quantité dans une autre unité n'est jamais ajoutée) ;
 *  · `bedingungenBestaetigt` absent → les conditions ne sont pas confirmées (« zu bestätigen »).
 */
export function pruefeLvPosition(p) {
  const f = [];
  if (!istObjekt(p)) return ergebnis(["LV-Position: kein Objekt"]);
  if (!txt(p.projektId)) f.push("LV-Position: projektId fehlt");
  if (!txt(p.positionId)) f.push("LV-Position: positionId fehlt");
  if (!txt(p.einheit)) f.push("LV-Position: einheit fehlt");
  if (!istMenge(p.menge)) f.push("LV-Position: menge muss eine Zahl ≥ 0 sein");
  if (p.gueltig != null && !istSegment(p.gueltig)) f.push("LV-Position: gueltig ist kein gültiges Zeitfenster");
  if (p.bedingungenBestaetigt != null && typeof p.bedingungenBestaetigt !== "boolean") f.push("LV-Position: bedingungenBestaetigt muss true oder false sein");
  if (p.nachtraege != null) {
    if (!Array.isArray(p.nachtraege)) f.push("LV-Position: nachtraege muss eine Liste sein");
    else p.nachtraege.forEach((n, i) => {
      if (!istObjekt(n) || !txt(n.id)) f.push(`LV-Position.nachtraege[${i}]: id fehlt`);
      else {
        if (!istMenge(n.menge)) f.push(`LV-Position.nachtraege[${i}]: menge muss eine Zahl ≥ 0 sein`);
        if (!txt(n.einheit)) f.push(`LV-Position.nachtraege[${i}]: einheit fehlt`);
        if (n.ab != null && !Number.isInteger(n.ab)) f.push(`LV-Position.nachtraege[${i}]: ab muss eine Minute sein`);
      }
    });
  }
  return ergebnis(f);
}

/**
 * La quantité autorisée à l'instant `zeitpunkt` (minute) : commande + avenants en vigueur, dans l'unité d'origine.
 * Un avenant dans une autre unité n'est pas ajouté : il est listé (`nichtAddierbar`).
 * @returns { menge, einheit, nachtraege: [id], nichtAddierbar: [{ id, einheit }] } — null si la position est illisible.
 */
export function autorisierteMenge(p, zeitpunkt = null) {
  if (!pruefeLvPosition(p).ok) return null;
  let menge = p.menge;
  const nachtraege = [], nichtAddierbar = [];
  for (const n of Array.isArray(p.nachtraege) ? p.nachtraege : []) {
    if (n.ab != null && zeitpunkt != null && n.ab > zeitpunkt) continue;
    if (txt(n.einheit) !== txt(p.einheit)) { nichtAddierbar.push({ id: txt(n.id), einheit: txt(n.einheit) }); continue; }
    menge += n.menge; nachtraege.push(txt(n.id));
  }
  return { menge: rund(menge), einheit: txt(p.einheit), nachtraege, nichtAddierbar };
}

// ------------------------------------------------------------
//  2. Les unités : jamais additionnées, converties seulement par une règle documentée et datée (6.1)
// ------------------------------------------------------------
/**
 * Regel = { id, von, nach, faktor, ab: "YYYY-MM-DD", bis?: "YYYY-MM-DD" (exclu), quelle, begruendung }
 * `umrechnen` choisit la règle en vigueur le jour `tag` ; sans règle → « nicht umrechenbar » (jamais un facteur 1 implicite).
 * @returns { wert, einheit, regel, hinweis } | { wert: null, einheit: null, regel: null, hinweis }
 */
export function umrechnen(menge, von, nach, tag, regeln = []) {
  if (!istMenge(menge)) return { wert: null, einheit: null, regel: null, hinweis: "Menge nicht gemessen" };
  if (txt(von) === txt(nach)) return { wert: menge, einheit: txt(nach), regel: null, hinweis: "" };
  if (!istIsoTag(tag)) return { wert: null, einheit: null, regel: null, hinweis: "Datum fehlt: Umrechnung nicht datierbar" };
  const passend = (Array.isArray(regeln) ? regeln : []).filter((r) => istObjekt(r) && txt(r.von) === txt(von) && txt(r.nach) === txt(nach)
    && typeof r.faktor === "number" && Number.isFinite(r.faktor) && r.faktor > 0 && txt(r.quelle) && txt(r.begruendung)
    && istIsoTag(r.ab) && r.ab <= tag && (!r.bis || (istIsoTag(r.bis) && tag < r.bis)))
    .sort((a, b) => (a.ab < b.ab ? 1 : a.ab > b.ab ? -1 : txt(a.id).localeCompare(txt(b.id))));
  if (!passend.length) return { wert: null, einheit: null, regel: null, hinweis: `${txt(von)} → ${txt(nach)}: nicht umrechenbar (keine dokumentierte Regel)` };
  const r = passend[0];
  return { wert: rund(menge * r.faktor), einheit: txt(nach), regel: txt(r.id),
    hinweis: `umgerechnet ${txt(von)} → ${txt(nach)} nach Regel ${txt(r.id)} (gültig ab ${r.ab.split("-").reverse().join(".")}, Quelle: ${txt(r.quelle)})` };
}

// ------------------------------------------------------------
//  3. Maillon 1 *Beauftragt* : ferme, estimation répartie, volume déduit du planning — trois colonnes (6.1)
// ------------------------------------------------------------
export const BEAUFTRAGT_ARTEN = Object.freeze(["fest", "verteilt", "geplant"]);
export const BEAUFTRAGT_TEXT = Object.freeze({ fest: "fest beauftragt", verteilt: "Schätzung, verteilt", geplant: "aus dem Plan abgeleitet" });

/** Eintraege = [{ positionKey?, art: fest|verteilt|geplant, menge, einheit }] → par unité, trois nombres jamais additionnés. */
export function beauftragtLesen(eintraege = []) {
  const je = {}, unklar = [];
  for (const [i, e] of (Array.isArray(eintraege) ? eintraege : []).entries()) {
    if (!istObjekt(e) || !BEAUFTRAGT_ARTEN.includes(e.art) || !istMenge(e.menge) || !txt(e.einheit)) { unklar.push(i); continue; }
    const k = txt(e.einheit);
    je[k] = je[k] || { fest: 0, verteilt: 0, geplant: 0 };
    je[k][e.art] = rund(je[k][e.art] + e.menge);
  }
  return { je, unklar };
}

// ------------------------------------------------------------
//  4. Maillon 7 *Bilanz* : les quantités appelées rattachées aux positions (6.1)
// ------------------------------------------------------------
/**
 * Abrufe = [{ id, positionKey?, losKey?, menge, einheit }] → par position : quantité appelée dans son unité.
 *  · positionKey connu → rattaché ; sinon, un seul candidat dans le lot de même unité → rattaché ; plusieurs → à rapprocher ;
 *  · unité différente de la position → « nicht addierbar », jamais ajoutée.
 * @returns { je: { [positionKey]: { menge, einheit, abrufe: [id] } }, zuKlaeren: [{ id, warum, kandidaten }] }
 */
export function abrufeZuordnen(abrufe = [], positionen = []) {
  const pos = (Array.isArray(positionen) ? positionen : []).filter((p) => pruefeLvPosition(p).ok);
  const je = Object.fromEntries(pos.map((p) => [positionsSchluessel(p), { menge: 0, einheit: txt(p.einheit), abrufe: [] }]));
  const zuKlaeren = [];
  for (const a of Array.isArray(abrufe) ? abrufe : []) {
    if (!istObjekt(a) || !txt(a.id)) continue;
    if (!istMenge(a.menge) || !txt(a.einheit)) { zuKlaeren.push({ id: txt(a.id), warum: "Menge oder Einheit fehlt", kandidaten: [] }); continue; }
    let kandidaten;
    if (txt(a.positionKey)) kandidaten = pos.filter((p) => positionsSchluessel(p) === txt(a.positionKey));
    else if (txt(a.losKey)) kandidaten = pos.filter((p) => losSchluessel(p) === txt(a.losKey) && txt(p.einheit) === txt(a.einheit));
    else kandidaten = [];
    if (kandidaten.length === 0) { zuKlaeren.push({ id: txt(a.id), warum: "keine passende LV-Position", kandidaten: [] }); continue; }
    if (kandidaten.length > 1) { zuKlaeren.push({ id: txt(a.id), warum: "mehrere LV-Positionen möglich", kandidaten: kandidaten.map(positionsSchluessel).sort() }); continue; }
    const p = kandidaten[0], k = positionsSchluessel(p);
    if (txt(p.einheit) !== txt(a.einheit)) { zuKlaeren.push({ id: txt(a.id), warum: `nicht addierbar: ${txt(a.einheit)} statt ${txt(p.einheit)}`, kandidaten: [k] }); continue; }
    je[k].menge = rund(je[k].menge + a.menge); je[k].abrufe.push(txt(a.id));
  }
  return { je, zuKlaeren };
}

// ------------------------------------------------------------
//  5. La contrainte Projet dans la faisabilité (7.3) : bon lot, quantité autorisée, validité, conditions confirmées
// ------------------------------------------------------------
const grund = (code, text) => ({ code, text });

/**
 * @param o.bedarfe     [{ engagementId, segment, lv?: { positionKey, menge, einheit } }] — ce que l'engagement consommerait
 * @param o.zuordnung   sortie de projekteLesen (dossier/lesen/projekte.js) : { zustand, beziehungen, nichtZugeordnet, ohneProjekt }
 * @param o.positionen  LvPosition[]
 * @param o.abgerufen   sortie d'abrufeZuordnen(...).je (quantités déjà appelées) ; absent → « nicht gelesen »
 * @param o.auftraege   Auftrag[] (F1) : ordre de consommation par priorité contractuelle ; absent → ordre des identifiants
 * @param o.regeln      règles de conversion (umrechnen), `tag` du calcul
 * @returns [{ engagementId, zustand, gruende: [{ code, text }], position, frei, umrechnung }]
 */
export function projektPruefen({ bedarfe = [], zuordnung = null, positionen = [], abgerufen = null, auftraege = [], regeln = [], tag = null } = {}) {
  const pos = new Map((Array.isArray(positionen) ? positionen : []).filter((p) => pruefeLvPosition(p).ok).map((p) => [positionsSchluessel(p), p]));
  const zuLos = new Map(), mehrdeutig = new Set(), ohne = new Set();
  const zuordnungGelesen = !!zuordnung && zuordnung.zustand === "gelesen";
  if (zuordnungGelesen) {
    for (const b of zuordnung.beziehungen || []) if (b && b.von && b.nach) zuLos.set(txt(b.von.id), txt(b.nach.id));
    for (const n of zuordnung.nichtZugeordnet || []) mehrdeutig.add(txt(n.engagementId));
    for (const id of zuordnung.ohneProjekt || []) ohne.add(txt(id));
  }
  // ordre de consommation : priorité contractuelle (F1), puis identifiant ; un engagement sans Auftrag vient après
  const mitAuftrag = nachPrioritaet((Array.isArray(auftraege) ? auftraege : []).filter((a) => a && bedarfe.some((b) => txt(b.engagementId) === txt(a.engagementId))));
  const rang = new Map(mitAuftrag.map((a, i) => [txt(a.engagementId), i]));
  const reihe = [...(Array.isArray(bedarfe) ? bedarfe : [])].filter((b) => b && txt(b.engagementId))
    .sort((a, b) => (rang.has(txt(a.engagementId)) ? rang.get(txt(a.engagementId)) : Infinity) - (rang.has(txt(b.engagementId)) ? rang.get(txt(b.engagementId)) : Infinity)
      || txt(a.engagementId).localeCompare(txt(b.engagementId)));
  const verbraucht = new Map();                         // positionKey → quantité déjà prise par les engagements précédents
  const out = [];
  for (const b of reihe) {
    const id = txt(b.engagementId), g = [];
    let zustand = BEREIT, position = null, frei = null, umrechnung = null;
    const schlechter = (z) => { if (ZUSTAENDE.indexOf(z) > ZUSTAENDE.indexOf(zustand)) zustand = z; };
    if (!zuordnungGelesen) { schlechter(ZU_BESTAETIGEN); g.push(grund("ZUORDNUNG_NICHT_GELESEN", "Projektzuordnung nicht gelesen")); }
    else if (mehrdeutig.has(id)) { schlechter(ZU_BESTAETIGEN); g.push(grund("LOS_MEHRDEUTIG", "Los nicht eindeutig – mit dem Projektmanager klären")); }
    else if (ohne.has(id) || !zuLos.has(id)) { schlechter(ZU_BESTAETIGEN); g.push(grund("KEIN_LOS", "keinem Projekt oder Los zugeordnet")); }
    const lv = istObjekt(b.lv) ? b.lv : null;
    if (!lv || !txt(lv.positionKey)) { schlechter(ZU_BESTAETIGEN); g.push(grund("KEINE_POSITION", "keine LV-Position angegeben")); }
    else if (!pos.has(txt(lv.positionKey))) { schlechter(ZU_BESTAETIGEN); g.push(grund("POSITION_NICHT_GELESEN", "LV-Position nicht gelesen")); }
    else {
      const p = pos.get(txt(lv.positionKey));
      position = positionsSchluessel(p);
      if (zuLos.has(id) && zuLos.get(id) !== losSchluessel(p) && zuLos.get(id) !== txt(p.projektId)) {
        schlechter(NICHT_MOEGLICH); g.push(grund("FALSCHES_LOS", `LV-Position gehört zu ${losSchluessel(p)}, die Schicht zu ${zuLos.get(id)}`));
      }
      if (istSegment(p.gueltig) && istSegment(b.segment) && !enthaelt(p.gueltig, b.segment)) {
        schlechter(NICHT_MOEGLICH);
        g.push(grund("AUSSERHALB_GUELTIGKEIT", ueberlappt(p.gueltig, b.segment) ? "Schicht reicht über die Gültigkeit der LV-Position hinaus" : "LV-Position zu diesem Zeitpunkt nicht gültig"));
      }
      if (p.bedingungenBestaetigt !== true) { schlechter(ZU_BESTAETIGEN); g.push(grund("BEDINGUNGEN_OFFEN", "Bedingungen der LV-Position nicht bestätigt")); }
      const erlaubt = autorisierteMenge(p, istSegment(b.segment) ? b.segment.von : null);
      if (erlaubt.nichtAddierbar.length) g.push(grund("NACHTRAG_ANDERE_EINHEIT", `Nachtrag in anderer Einheit nicht addiert: ${erlaubt.nichtAddierbar.map((n) => `${n.id} (${n.einheit})`).join(", ")}`));
      let bedarf = null;
      if (istMenge(lv.menge) && txt(lv.einheit)) {
        umrechnung = umrechnen(lv.menge, lv.einheit, erlaubt.einheit, tag || null, regeln);
        bedarf = umrechnung.wert;
        if (bedarf == null) { schlechter(ZU_BESTAETIGEN); g.push(grund("NICHT_UMRECHENBAR", umrechnung.hinweis)); }
      } else { schlechter(ZU_BESTAETIGEN); g.push(grund("MENGE_FEHLT", "benötigte Menge nicht gemessen")); }
      const schonAbgerufen = abgerufen && abgerufen[position] && abgerufen[position].einheit === erlaubt.einheit ? abgerufen[position].menge : null;
      if (schonAbgerufen == null) { schlechter(ZU_BESTAETIGEN); g.push(grund("ABRUFE_NICHT_GELESEN", "bisherige Abrufe nicht gelesen")); }
      else {
        frei = rund(erlaubt.menge - schonAbgerufen - (verbraucht.get(position) || 0));
        if (bedarf != null) {
          if (bedarf > frei) { schlechter(NICHT_MOEGLICH); g.push(grund("MENGE_UEBERSCHRITTEN", `benötigt ${zahl(bedarf)} ${erlaubt.einheit}, frei ${zahl(Math.max(0, frei))} ${erlaubt.einheit}`)); }
          else verbraucht.set(position, rund((verbraucht.get(position) || 0) + bedarf));
        }
      }
    }
    out.push({ engagementId: id, zustand, gruende: g, position, frei, umrechnung });
  }
  return out;
}

const zahl = (n) => String(n).replace(".", ",");
