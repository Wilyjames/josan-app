// ============================================================
//  V2 · MODELL · auftrag.js (fenêtre V2, Lot F1, 18.12.2026) — LA DEMANDE, LE CHANTIER, LA VERSION DU BESOIN.
//  Concept V2 : 2 (question 1 « Que devons-nous assurer ? »), 5.1 (Projet, Chantier, Engagement, Vacation et poste),
//  7.6 (entrée par poste : créneaux alternatifs admis, priorité contractuelle), 15 (Engagement : « Les volumes fermes et
//  exploratoires restent séparés »), 7.7 (« Une valeur manquante devient une hypothèse visible ou une question ciblée »).
//  Étude V2·1 : E1-041, E1-163, E1-164, E1-276 ; étude V2·2 : E2-298.
//
//  Ce fichier COMPLÈTE les formes du kern sans les modifier (kern/vertrag.js reste à R-A) : un Auftrag accompagne un
//  Bedarf par son engagementId ; un Bedarf sans Auftrag reste valable et garde le comportement d'avant.
//  Rien n'est complété en silence : une nature inconnue n'est ni protégée ni inventée, elle devient une question.
//  PUR : importe seulement le kern et anschluss/fingerabdruck.js (lui-même pur). Aucune clé lue ici : la porte est
//  modell/schalter.js (concept:v2_modell_1218, AUS).
// ============================================================
import { istSegment, ueberlappt, enthaelt, vereinigung, ohne, dauer, schichtSegment, plusTage, tagVon, istIsoTag } from "../kern/zeit.js";
import { fnv64 } from "../kern/verdikt.js";
import { stabilesJson } from "../anschluss/fingerabdruck.js";

// ------------------------------------------------------------
//  1. La nature de la demande (concept 2, question 1)
// ------------------------------------------------------------
/** Commande ferme · enveloppe contractuelle · besoin demandé · hypothèse commerciale. */
export const AUFTRAGSARTEN = Object.freeze(["fest", "rahmen", "angefragt", "hypothese"]);
export const AUFTRAGSART_TEXT = Object.freeze({
  fest: "feste Bestellung", rahmen: "Vertragsrahmen", angefragt: "angefragt", hypothese: "Hypothese",
});
/** Ce que la nature veut dire pour la décision (concept 5.1 : « l'existant à protéger » / « le travail à étudier »). */
export const AUFTRAGSART_ROLLE = Object.freeze({ fest: "schuetzen", rahmen: "pruefen", angefragt: "pruefen", hypothese: "pruefen" });
/** Volume ferme ou exploratoire (concept 15) ; l'enveloppe reste à part : elle n'est ni appelée ni exploratoire. */
export const VOLUMEN_KLASSE = Object.freeze({ fest: "fest", rahmen: "rahmen", angefragt: "erkundend", hypothese: "erkundend" });
export const VOLUMEN_KLASSE_TEXT = Object.freeze({ fest: "fest", rahmen: "im Vertragsrahmen", erkundend: "erkundend", unbekannt: "Art unbekannt" });

const txt = (v) => (v == null ? "" : String(v)).trim();
const istObjekt = (o) => !!o && typeof o === "object" && !Array.isArray(o);
const ergebnis = (fehler) => ({ ok: fehler.length === 0, fehler });
const gleichesSegment = (a, b) => a.von === b.von && a.bis === b.bis;

/**
 * Auftrag = { engagementId, art, quelle: { text, verweis? }, prioritaet?, kommerziell?, alternativen?: Segment[],
 *             volumen?: { menge, einheit }, baustelleId? }
 *  · `art` : une des AUFTRAGSARTEN ; absente → « Art unbekannt » (question, jamais une valeur par défaut).
 *  · `quelle.text` : d'où vient la demande (texte libre de la source ; aucun nom de personne).
 *  · `prioritaet` : priorité contractuelle, entier ≥ 1 (1 = la plus haute) ; absente → « nicht angegeben ».
 *  · `kommerziell` : l'état commercial tel que la source le dit (texte) ; absent → « nicht gelesen ».
 *  · `alternativen` : créneaux alternatifs admis (7.6), segments [von, bis) distincts du segment du Bedarf.
 */
export function pruefeAuftrag(a, bedarf = null) {
  const f = [];
  if (!istObjekt(a)) return ergebnis(["Auftrag: kein Objekt"]);
  if (!txt(a.engagementId)) f.push("Auftrag: engagementId fehlt");
  if (a.art != null && !AUFTRAGSARTEN.includes(a.art)) f.push(`Auftrag: art unbekannt (${txt(a.art) || "leer"})`);
  if (a.quelle != null && (!istObjekt(a.quelle) || !txt(a.quelle.text))) f.push("Auftrag: quelle braucht einen Text");
  if (a.prioritaet != null && (!Number.isInteger(a.prioritaet) || a.prioritaet < 1)) f.push("Auftrag: prioritaet muss eine ganze Zahl ≥ 1 sein");
  if (a.kommerziell != null && typeof a.kommerziell !== "string") f.push("Auftrag: kommerziell muss Text sein");
  if (a.alternativen != null) {
    if (!Array.isArray(a.alternativen)) f.push("Auftrag: alternativen muss eine Liste sein");
    else a.alternativen.forEach((s, i) => {
      if (!istSegment(s)) f.push(`Auftrag.alternativen[${i}]: kein gültiges Zeitfenster [von, bis) in Minuten`);
      else if (bedarf && istSegment(bedarf.segment) && gleichesSegment(s, bedarf.segment)) f.push(`Auftrag.alternativen[${i}]: gleich dem Zeitfenster des Bedarfs`);
      else if (a.alternativen.slice(0, i).some((t) => istSegment(t) && gleichesSegment(s, t))) f.push(`Auftrag.alternativen[${i}]: doppelt`);
    });
  }
  if (a.volumen != null) {
    if (!istObjekt(a.volumen)) f.push("Auftrag: volumen muss ein Objekt sein");
    else {
      if (typeof a.volumen.menge !== "number" || !Number.isFinite(a.volumen.menge) || a.volumen.menge < 0) f.push("Auftrag.volumen: menge muss eine Zahl ≥ 0 sein");
      if (!txt(a.volumen.einheit)) f.push("Auftrag.volumen: einheit fehlt");
    }
  }
  if (bedarf && txt(bedarf.engagementId) && txt(a.engagementId) && txt(bedarf.engagementId) !== txt(a.engagementId)) f.push("Auftrag: gehört zu einem anderen Engagement");
  return ergebnis(f);
}

/** Ce qu'on sait de la demande, en allemand, sans rien compléter (les manques sont dits, jamais remplacés). */
export function auftragLesen(a = {}) {
  const art = AUFTRAGSARTEN.includes(a && a.art) ? a.art : null;
  return {
    engagementId: txt(a && a.engagementId),
    art,
    artText: art ? AUFTRAGSART_TEXT[art] : "Art unbekannt",
    rolle: art ? AUFTRAGSART_ROLLE[art] : "unbekannt",
    quelle: a && istObjekt(a.quelle) && txt(a.quelle.text) ? txt(a.quelle.text) : "Quelle nicht angegeben",
    prioritaet: a && Number.isInteger(a.prioritaet) && a.prioritaet >= 1 ? a.prioritaet : null,
    prioritaetText: a && Number.isInteger(a.prioritaet) && a.prioritaet >= 1 ? `Priorität ${a.prioritaet}` : "Priorität nicht angegeben",
    kommerziell: a && txt(a.kommerziell) ? txt(a.kommerziell) : "nicht gelesen",
  };
}

/**
 * Le mandat que la demande impose (concept 5.1 et 8.1), dans la forme lue par ziel/mandat.js (`geschuetzt`, `ziel.neue`).
 *  · ferme → protégé ; enveloppe, demandé, hypothèse → à étudier ;
 *  · nature inconnue → à étudier, NON protégé, avec une hypothèse visible et une question ciblée (concept 7.7).
 * Les Aufträge inconnus du Bedarf sont signalés, jamais ajoutés.
 * @returns { geschuetzt, ziel: { neue }, annahmen: [{ feld, text }], fragen: [{ feld, text, entscheidet }] }
 */
export function mandatAusAuftraegen(auftraege = [], bedarfe = null) {
  const bekannt = Array.isArray(bedarfe) ? new Set(bedarfe.map((b) => txt(b && b.engagementId))) : null;
  const geschuetzt = [], neue = [], annahmen = [], fragen = [];
  const gesehen = new Set();
  for (const a of (Array.isArray(auftraege) ? auftraege : [])) {
    const l = auftragLesen(a);
    if (!l.engagementId || gesehen.has(l.engagementId)) continue;
    gesehen.add(l.engagementId);
    if (bekannt && !bekannt.has(l.engagementId)) {
      fragen.push({ feld: "ziel", text: `Auftrag ${l.engagementId} hat keinen Bedarf im Ausgangszustand. Welche Schicht ist gemeint?`, entscheidet: true });
      continue;
    }
    if (l.rolle === "schuetzen") geschuetzt.push(l.engagementId);
    else neue.push(l.engagementId);
    if (!l.art) {
      annahmen.push({ feld: "geschuetzt", text: `Angenommen: ${l.engagementId} ist nicht geschützt, weil die Art der Anfrage fehlt.` });
      fragen.push({ feld: "art", text: `Ist ${l.engagementId} eine feste Bestellung, ein Vertragsrahmen, eine Anfrage oder eine Hypothese?`, entscheidet: true });
    }
  }
  const sort = (x) => [...x].sort();
  return { geschuetzt: sort(geschuetzt), ziel: { neue: sort(neue) }, annahmen, fragen };
}

/**
 * Les volumes par unité, fermes et exploratoires SÉPARÉS (concept 15) : aucune somme ne mélange deux classes.
 * @returns { [einheit]: { fest, rahmen, erkundend, unbekannt } } (nombres ; une classe sans Auftrag vaut 0, une unité
 *          sans aucun volume n'apparaît pas) et `ohneVolumen` : les engagementId sans volume déclaré.
 */
export function volumenGetrennt(auftraege = []) {
  const je = {}, ohneVolumen = [];
  for (const a of (Array.isArray(auftraege) ? auftraege : [])) {
    if (!istObjekt(a)) continue;
    const v = a.volumen;
    if (!istObjekt(v) || typeof v.menge !== "number" || !Number.isFinite(v.menge) || v.menge < 0 || !txt(v.einheit)) {
      if (txt(a.engagementId)) ohneVolumen.push(txt(a.engagementId));
      continue;
    }
    const k = AUFTRAGSARTEN.includes(a.art) ? VOLUMEN_KLASSE[a.art] : "unbekannt";
    const e = txt(v.einheit);
    je[e] = je[e] || { fest: 0, rahmen: 0, erkundend: 0, unbekannt: 0 };
    je[e][k] += v.menge;
  }
  return { je, ohneVolumen: ohneVolumen.sort() };
}

/**
 * L'ordre de traitement par priorité contractuelle (7.6) : 1 d'abord ; sans priorité à la fin ; à égalité, la commande
 * ferme d'abord, puis l'identifiant. L'ordre d'entrée ne change jamais le résultat.
 */
export function nachPrioritaet(auftraege = []) {
  const rang = (a) => (Number.isInteger(a && a.prioritaet) && a.prioritaet >= 1 ? a.prioritaet : Infinity);
  const artRang = (a) => { const i = AUFTRAGSARTEN.indexOf(a && a.art); return i < 0 ? AUFTRAGSARTEN.length : i; };
  return [...(Array.isArray(auftraege) ? auftraege : [])].filter(istObjekt).sort((x, y) =>
    (rang(x) - rang(y)) || (artRang(x) - artRang(y)) || txt(x.engagementId).localeCompare(txt(y.engagementId)));
}

/**
 * Les créneaux admis d'un engagement (7.6) : celui du Bedarf d'abord, puis les alternatifs valables, sans doublon.
 * Un alternatif ne remplace jamais le créneau demandé : il est une possibilité à proposer.
 */
export function zulaessigeSegmente(bedarf, auftrag = null) {
  const out = [];
  const add = (s) => { if (istSegment(s) && !out.some((t) => gleichesSegment(s, t))) out.push({ von: s.von, bis: s.bis }); };
  add(bedarf && bedarf.segment);
  if (auftrag && Array.isArray(auftrag.alternativen)) auftrag.alternativen.forEach(add);
  return out;
}

// ------------------------------------------------------------
//  2. Le chantier : identifiant stable, lieu, horaires d'accès, dépendances (concept 5.1)
// ------------------------------------------------------------
const UHR = /^([01]\d|2[0-4]):([0-5]\d)$/;
const uhrOk = (u) => UHR.test(txt(u)) && (!txt(u).startsWith("24") || txt(u) === "24:00");
export const WOCHENTAGE = Object.freeze(["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"]);

/**
 * Baustelle = { id, ort?: Text, zugang?: [{ tag: 1..7 (Mo..So), von: "HH:MM", bis: "HH:MM" }], abhaengigkeiten?: [id] }
 *  · `zugang` absent → horaires d'accès « nicht gelesen » (jamais « toujours ouvert ») ; liste vide → aucun accès.
 *  · Une fenêtre dont la fin précède le début traverse minuit (même règle que kern.schichtSegment).
 */
export function pruefeBaustelle(b) {
  const f = [];
  if (!istObjekt(b)) return ergebnis(["Baustelle: kein Objekt"]);
  if (!txt(b.id)) f.push("Baustelle: id fehlt");
  if (b.ort != null && typeof b.ort !== "string") f.push("Baustelle: ort muss Text sein");
  if (b.zugang != null) {
    if (!Array.isArray(b.zugang)) f.push("Baustelle: zugang muss eine Liste sein");
    else b.zugang.forEach((z, i) => {
      if (!istObjekt(z)) { f.push(`Baustelle.zugang[${i}]: kein Objekt`); return; }
      if (!Number.isInteger(z.tag) || z.tag < 1 || z.tag > 7) f.push(`Baustelle.zugang[${i}]: tag muss 1 (Mo) bis 7 (So) sein`);
      for (const k of ["von", "bis"]) if (!uhrOk(z[k])) f.push(`Baustelle.zugang[${i}]: ${k} ist keine Uhrzeit HH:MM`);
      if (txt(z.von) && txt(z.von) === txt(z.bis)) f.push(`Baustelle.zugang[${i}]: von und bis gleich`);
    });
  }
  if (b.abhaengigkeiten != null && (!Array.isArray(b.abhaengigkeiten) || b.abhaengigkeiten.some((x) => !txt(x)))) f.push("Baustelle: abhaengigkeiten muss eine Liste von IDs sein");
  return ergebnis(f);
}

/** Jour de la semaine ISO (1 = lundi … 7 = dimanche) d'un jour « YYYY-MM-DD ». */
export function wochentag(iso) {
  if (!istIsoTag(iso)) throw new TypeError(`Datum ungültig: ${iso}`);
  const [j, m, d] = iso.split("-").map(Number);
  const w = new Date(Date.UTC(j, m - 1, d)).getUTCDay();
  return w === 0 ? 7 : w;
}

/** Les fenêtres d'accès réelles (minutes epoch, heure de Berlin) qui touchent `segment`. */
export function zugangsFenster(baustelle, segment) {
  if (!istSegment(segment) || !baustelle || !Array.isArray(baustelle.zugang)) return [];
  const erster = plusTage(tagVon(segment.von), -1), letzter = tagVon(segment.bis - 1);
  const out = [];
  for (let d = erster; d <= letzter; d = plusTage(d, 1)) {
    const w = wochentag(d);
    for (const z of baustelle.zugang) {
      if (!istObjekt(z) || z.tag !== w || !uhrOk(z.von) || !uhrOk(z.bis) || txt(z.von) === txt(z.bis)) continue;
      const s = schichtSegment(d, txt(z.von), txt(z.bis));
      if (ueberlappt(s, segment)) out.push(s);
    }
  }
  return vereinigung(out);
}

/**
 * Le segment tient-il dans les horaires d'accès du chantier ?
 * @returns { zustand: "ja" | "nein" | "unbekannt", text, ausserhalb: Segment[] }
 *  · horaires non lus → « unbekannt » (jamais un refus, jamais un accord) ;
 *  · une partie hors accès → « nein » avec les morceaux hors accès.
 */
export function zugangPruefen(baustelle, segment) {
  if (!istSegment(segment)) return { zustand: "unbekannt", text: "Zeitfenster ungültig", ausserhalb: [] };
  if (!baustelle || !Array.isArray(baustelle.zugang)) return { zustand: "unbekannt", text: "Zugangszeiten nicht gelesen", ausserhalb: [] };
  const fenster = zugangsFenster(baustelle, segment);
  const ausserhalb = ohne([segment], fenster);
  if (!ausserhalb.length && enthaelt(fenster, segment)) return { zustand: "ja", text: "innerhalb der Zugangszeiten", ausserhalb: [] };
  return { zustand: "nein", text: "außerhalb der Zugangszeiten", ausserhalb };
}

/** Le lieu : connu, ou « Ort nicht bekannt » et les trajets ne sont pas calculables (concept 5.1, 10 « Carte »). */
export function ortLesen(baustelle) {
  const ort = baustelle && txt(baustelle.ort);
  return ort ? { bekannt: true, text: ort } : { bekannt: false, text: "Ort nicht bekannt – Fahrten nicht berechenbar" };
}

// ------------------------------------------------------------
//  3. La vacation : pause et version du besoin (concept 5.1 « Vacation et poste »)
// ------------------------------------------------------------
/**
 * Les pauses d'un Bedarf (`pausen` : Segment[]) : chacune DANS le segment, aucune ne se recouvre.
 * Une pause ne libère pas la personne (elle reste sur place) : elle ne compte que pour les heures travaillées.
 */
export function pruefePausen(bedarf) {
  const f = [];
  if (!bedarf || bedarf.pausen == null) return ergebnis(f);
  if (!Array.isArray(bedarf.pausen)) return ergebnis(["Bedarf: pausen muss eine Liste sein"]);
  bedarf.pausen.forEach((p, i) => {
    if (!istSegment(p)) { f.push(`Bedarf.pausen[${i}]: kein gültiges Zeitfenster`); return; }
    if (!istSegment(bedarf.segment) || !enthaelt(bedarf.segment, p)) f.push(`Bedarf.pausen[${i}]: liegt nicht in der Schicht`);
    if (bedarf.pausen.slice(0, i).some((q) => istSegment(q) && ueberlappt(p, q))) f.push(`Bedarf.pausen[${i}]: überlappt eine andere Pause`);
  });
  return ergebnis(f);
}

/** Minutes travaillées = durée du segment − pauses (union, bornée au segment) ; pauses invalides → null (« nicht gemessen »). */
export function arbeitsMinuten(bedarf) {
  if (!bedarf || !istSegment(bedarf.segment)) return null;
  if (!pruefePausen(bedarf).ok) return null;
  const rest = ohne([bedarf.segment], Array.isArray(bedarf.pausen) ? bedarf.pausen : []);
  return rest.reduce((s, x) => s + dauer(x), 0);
}

/**
 * La version du besoin : empreinte du contenu qui fait varier la décision (segment, postes, pauses, teilbar, chantier).
 * Même contenu → même version, quel que soit l'ordre des postes ou des clés ; un Bedarf illisible → null.
 */
export function bedarfVersion(bedarf) {
  if (!istObjekt(bedarf) || !istSegment(bedarf.segment) || !txt(bedarf.engagementId)) return null;
  const posten = (Array.isArray(bedarf.posten) ? bedarf.posten : []).filter(istObjekt)
    .map((p) => ({ funktion: txt(p.funktion), anzahl: p.anzahl, team: p.team == null ? null : txt(p.team) }))
    .sort((a, b) => stabilesJson(a).localeCompare(stabilesJson(b)));
  const pausen = (Array.isArray(bedarf.pausen) ? bedarf.pausen : []).filter(istSegment)
    .map((p) => ({ von: p.von, bis: p.bis })).sort((a, b) => a.von - b.von || a.bis - b.bis);
  const kern = { e: txt(bedarf.engagementId), b: txt(bedarf.baustelle), s: { von: bedarf.segment.von, bis: bedarf.segment.bis },
    p: posten, pa: pausen, t: bedarf.teilbar === true };
  return `bv-${fnv64(stabilesJson(kern))}`;
}

/** Un besoin a-t-il changé depuis la version lue ? « unbekannt » si l'une des deux versions manque. */
export function bedarfGeaendert(gelesenVersion, bedarf) {
  const jetzt = bedarfVersion(bedarf);
  if (!txt(gelesenVersion) || !jetzt) return { zustand: "unbekannt", jetzt };
  return { zustand: jetzt === txt(gelesenVersion) ? "gleich" : "geaendert", jetzt };
}

// ------------------------------------------------------------
//  LOT 21 (compte 3, 20.12.2026) · concept 7.6 « Entrée par poste … et sa priorité contractuelle ». AJOUT SEULEMENT, ICI et
//  non dans kern/vertrag.js (banc auditreste « kern/vertrag.js n'est pas modifié ») : kern.pruefeBedarf reste à l'octet ; ces
//  fonctions ne sont appelées que derrière la clé concept:v2_vertrag_prioritaet_1220 (modell/schalter.js).
//  Une priorité absente n'est jamais inventée : « nicht hinterlegt ».
//  Forme : `prioritaet` (entier ≥ 1, 1 = la plus haute) sur le poste, sinon sur le Bedarf, sinon sur l'Auftrag (engagement).
// ------------------------------------------------------------
export const PRIORITAET_NICHT_HINTERLEGT = "Vertragliche Priorität nicht hinterlegt";
const prio = (v) => (Number.isInteger(v) && v >= 1 ? v : null);

/** La priorité, si elle est posée, doit être un entier ≥ 1 (Bedarf et chaque poste). */
export function pruefePostenPrioritaet(b) {
  const f = [];
  if (!istObjekt(b)) return ergebnis(["Bedarf: kein Objekt"]);
  if (b.prioritaet != null && prio(b.prioritaet) == null) f.push("Bedarf: prioritaet muss eine ganze Zahl ≥ 1 sein");
  (Array.isArray(b.posten) ? b.posten : []).forEach((p, i) => {
    if (istObjekt(p) && p.prioritaet != null && prio(p.prioritaet) == null) f.push(`Bedarf.posten[${i}]: prioritaet muss eine ganze Zahl ≥ 1 sein`);
  });
  return ergebnis(f);
}

/**
 * Un poste par place (« 3 SI » = trois postes), avec sa priorité contractuelle et d'où elle vient.
 * @returns [{ posten, engagementId, funktion, nr, prioritaet, quelle: "Posten"|"Bedarf"|"Auftrag"|null, text }]
 */
export function postenPrioritaet(bedarf, auftrag = null) {
  if (!istObjekt(bedarf) || !Array.isArray(bedarf.posten)) return [];
  const eng = txt(bedarf.engagementId);
  const vonAuftrag = istObjekt(auftrag) && txt(auftrag.engagementId) === eng ? prio(auftrag.prioritaet) : null;
  const out = [], zaehler = new Map();   // funktion → nombre de postes déjà posés
  bedarf.posten.forEach((p) => {
    if (!istObjekt(p) || !txt(p.funktion) || !Number.isInteger(p.anzahl) || p.anzahl < 1) return;
    const [wert, quelle] = prio(p.prioritaet) != null ? [p.prioritaet, "Posten"] : prio(bedarf.prioritaet) != null ? [bedarf.prioritaet, "Bedarf"]
      : vonAuftrag != null ? [vonAuftrag, "Auftrag"] : [null, null];
    for (let i = 0; i < p.anzahl; i++) {
      const nr = (zaehler.get(txt(p.funktion)) || 0) + 1; zaehler.set(txt(p.funktion), nr);
      out.push({ posten: `${eng}#${txt(p.funktion)}#${nr}`, engagementId: eng, funktion: txt(p.funktion), nr, prioritaet: wert, quelle,
        text: wert == null ? PRIORITAET_NICHT_HINTERLEGT : `Vertragliche Priorität ${wert}` });
    }
  });
  return out;
}

// ------------------------------------------------------------
//  LOT 21 (compte 3, 20.12.2026) · concept 7.6 — les postes de plusieurs besoins, rangés par priorité contractuelle.
//  Appelé seulement derrière concept:v2_vertrag_prioritaet_1220 (modell/schalter.js, vertragPrioritaet). Index en Map.
//  Ordre : priorité 1 d'abord ; « nicht hinterlegt » à la fin ; à égalité la commande ferme d'abord, puis l'identifiant du
//  poste. L'ordre d'entrée ne change jamais le résultat. Rien n'est inventé : sans priorité, le poste le dit.
// ------------------------------------------------------------
export function postenNachPrioritaet(bedarfe = [], auftraege = []) {
  const je = new Map((Array.isArray(auftraege) ? auftraege : []).filter((a) => istObjekt(a) && txt(a.engagementId)).map((a) => [txt(a.engagementId), a]));
  const posten = [];
  for (const b of Array.isArray(bedarfe) ? bedarfe : []) {
    const a = istObjekt(b) ? je.get(txt(b.engagementId)) || null : null;
    const art = a && AUFTRAGSARTEN.includes(a.art) ? a.art : null;
    for (const p of postenPrioritaet(b, a)) posten.push({ ...p, art, artText: art ? AUFTRAGSART_TEXT[art] : "Art unbekannt" });
  }
  const artRang = (x) => (x.art ? AUFTRAGSARTEN.indexOf(x.art) : AUFTRAGSARTEN.length);
  posten.sort((x, y) => ((x.prioritaet ?? Infinity) - (y.prioritaet ?? Infinity)) || (artRang(x) - artRang(y)) || x.posten.localeCompare(y.posten));
  const ohne = posten.filter((p) => p.prioritaet == null).length;
  return Object.freeze({
    posten, gesamt: posten.length, ohnePrioritaet: ohne,
    quelle: !posten.length ? null : ohne === 0 ? "Vertrag" : ohne === posten.length ? "nicht hinterlegt" : "gemischt",
    text: !posten.length ? "Keine Posten gelesen" : ohne === 0 ? "Posten nach vertraglicher Priorität"
      : `${PRIORITAET_NICHT_HINTERLEGT}: ${ohne} von ${posten.length} ${posten.length === 1 ? "Posten" : "Posten"}`,
  });
}
