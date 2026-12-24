// ============================================================
//  NACHTRAG-MODELL-1203 (M11, 03.12.2026) — LE SEUL calcul du Nachtrag pour les projets du modèle
//  (bus coord/bus-1111 : travail/M3/NACHTRAG-MODELL-1203.md, §2–§5 = le classeur du propriétaire, §7 = décisions M3).
//  Interrupteur : read_from["projekte:nachtrag_modell_1203"] (AUS) ET projekt.nachtragModell === true.
//  AUS : rien de ce fichier n'est appelé.
//
//  PUR : ni React, ni stockage, ni horloge — `heute` (« JJJJ-MM-TT ») est un PARAMÈTRE.
//  Tous les montants se calculent en CENTIMES ENTIERS (D1) ; les champs en euros (budget, bezahltNetto, …)
//  sont ct / 100, exacts au centime, pour les écrans Tracker* existants qui lisent la forme de tracker.js.
//
//  Réutilisé, jamais recopié : tracker.js (mots de statut, seuils §2.6, dates, EDATE, MOIS, tuile),
//  trackerStatus.js (correspondance des statuts de l'app, dates « beantragt/genehmigt am », Menge genehmigt),
//  alarmZentrale.js (mots de la Handlung, Handlungsbedarf), trackerDaten.js (le pont des LN/factures/paiements).
//
//  Décisions M3 appliquées (§7) :
//   D1 cents entiers, aucune majoration, MwSt seulement net→brut · D2 Menge NT = registre SEUL (mengeNTManuell,
//   ntManuellNetto ignorés) · D3 fait foi = les quantités : budget € = Σ positions × prix ; payé/offen € = valeur LN
//   (quantités × prix) ; le « Budget DB » saisi et les montants des factures sont des INFORMATIONS, écarts signalés ·
//   D4 doublon = même Rechnungs-Nr. (ou même LN-Nr.) dans le MÊME Los, seule la 2ᵉ occurrence et les suivantes sont
//   « ⚠ Doppelt » et exclues · D5 « Beantragt » sans décision depuis > 14 jours → « nachfassen » · D6 « Entwurf »
//   compté seulement dans « Entwürfe » · D7 NT-Vorschlag = max(seuil, besoin prévisionnel), arrondi entier
//   supérieur, le même partout · D8 « erschöpft voraussichtlich » et besoin calculés depuis HEUTE (consommation
//   mesurée jusqu'au dernier LN payé) · D9 position à quantité 0 = « – », hors classement · D10 n° NT-<Los>-NNN par
//   Los (ordre d'ajout, la liste n'est jamais purgée : stable) · D11 prix FIGÉ dès « Beantragt » = le `preis` stocké
//   sur la position du Nachtrag ; en Entwurf le prix LV vivant · D12 aucune limite fixe · D13 transitions
//   contrôlées (modellSchritte) · D14 courbe par mois de paiement, budget du mois = LV + NT genehmigt à cette date
//   · D16 Bestell-Nr. et période par Los · D17 quantités LN par CLÉ de position (point final ignoré).
// ============================================================
import { STATUS, LN_STATUS, MOIS, statusVon, tagNr, isoVonTag, edate, kachelText, balken } from "./tracker.js";
import { beantragtAmVon, verlaufTs, mengeGenehmigtVon } from "./trackerStatus.js";
import { HANDLUNG, handlungsbedarf } from "./handlungsbedarf.js";
import { trackerProjekt, trackerParam } from "./trackerDaten.js"; import { rechnungMehrereLnAn, budgetBestelltAn } from "./trackerSchalter1204.js";   // M10-C5 pt 33 / pt 34 (AUS)
import { trackerParameter as w6Parameter } from "./trackerEinstellungen.js";
import { verlaufEhrlichAn, PROJEKT_OHNE_LN, projektBasisText } from "../../lib/zwilling/verlaufEhrlich.js";   // Z1 V394 (13.12) : clé zwilling:verlauf_ehrlich_1213 (AUS : hier)

export const NACHTRAG_MODELL_SCHALTER = "projekte:nachtrag_modell_1203";
/** D5 : un Nachtrag « Beantragt » sans décision depuis plus de N jours → nachfassen. */
export const NACHFASSEN_TAGE = 14;
export const MODELL_STANDARD = Object.freeze({ alarm: 0.25, warn: 0.4, ziel: 0.5, mwst: 0.19, toleranzEur: 1, nachfassenTage: NACHFASSEN_TAGE });
/** Les mots du registre (§3.1) + Storniert (D13). */
export const MODELL_STATUS = Object.freeze({ ENTWURF: "Entwurf", BEANTRAGT: "Beantragt", GENEHMIGT: "Genehmigt", ABGELEHNT: "Abgelehnt", STORNIERT: "Storniert" });
const AUS_APP = Object.freeze({ erfasst: "Entwurf", pruefung: "Entwurf", eingereicht: "Beantragt", genehmigt: "Genehmigt", abgerechnet: "Genehmigt", abgelehnt: "Abgelehnt", storniert: "Storniert" });
/** Le mot du modèle pour un statut de l'app (inconnu → null : la ligne est ignorée). */
export const modellStatus = (appStatus) => AUS_APP[String(appStatus || "")] || null;

// ---------- petites aides (pures) ----------
const EPS = 1e-7;
const txt = (x) => String(x ?? "").replace(/\s+/g, " ").trim();
const schluessel = (x) => txt(x).toLowerCase();
const nrKey = (x) => txt(x).replace(/\.+$/, "");
const istZahl = (x) => x !== null && x !== undefined && x !== "" && Number.isFinite(typeof x === "number" ? x : Number(String(x).replace(",", ".")));
const num = (x) => (istZahl(x) ? (typeof x === "number" ? x : Number(String(x).replace(",", "."))) : 0);
/** Euros → centimes entiers (demi loin de zéro, sans l'erreur binaire : 270,465 → 27047). */
export const ct = (euro) => { const n = num(euro); const a = Math.round(Math.abs(n) * 100 + EPS); return n < 0 ? -a : a; };
/** Centimes × quantité → centimes entiers. */
export const ctMal = (preisCt, menge) => { const v = preisCt * num(menge); const a = Math.round(Math.abs(v) + EPS); return v < 0 ? -a : a; };
/** Revue M3 (6) : le montant au prix EXACT, un seul arrondi à la fin : ct = round(prix × quantité × 100). */
export const betragCt = (preis, menge) => { const v = num(preis) * num(menge) * 100; const a = Math.round(Math.abs(v) + EPS); return v < 0 ? -a : a; };
/** Net → brut, et l'inverse, au centime. */
export const brutto = (nettoCt, mwst) => ctMal(nettoCt, 1 + mwst);
export const nettoAusBrutto = (bruttoCt, mwst) => { const v = bruttoCt / (1 + mwst); const a = Math.round(Math.abs(v) + EPS); return v < 0 ? -a : a; };
const eur = (c) => c / 100;
/** ROUNDUP(x, 0) pour x ≥ 0, sans l'erreur des flottants. */
const aufrunden = (x) => Math.ceil(x - 1e-9);
const istAlarm = (s) => /alarm|erschöpft/i.test(s || "");
const istAchtung = (s) => /achtung/i.test(s || "");

/** Le code d'un Los pour le n° de Nachtrag (D10) : les chiffres de `kurz`, sinon les 3 derniers du Projekt-Nr., sinon le rang. */
export function losCode(los, rang = 0) {
  const k = /(\d+)\D*$/.exec(txt(los && los.kurz)); if (k) return k[1];
  const p = /(\d{3})\D*$/.exec(txt(los && los.projektNr)); if (p) return p[1];
  return String(rang + 1).padStart(3, "0");
}
export const ntNummer = (code, i) => `NT-${code}-${String(i).padStart(3, "0")}`;

/** Les paramètres du modèle (défauts du classeur, Parameter D5–D10). Un seuil absent ou invalide prend le défaut. */
export function modellParameter(p = {}) {
  const z = (k) => (istZahl(p && p[k]) && num(p[k]) >= 0 ? num(p[k]) : MODELL_STANDARD[k]);
  return { alarm: z("alarm"), warn: z("warn"), ziel: z("ziel"), mwst: z("mwst"), toleranzEur: z("toleranzEur"), nachfassenTage: istZahl(p && p.nachfassenTage) && num(p.nachfassenTage) >= 0 ? num(p.nachfassenTage) : q1FristWirkt("relance", "nachtrag", NACHFASSEN_TAGE, { einheit: "tage", ...((p && p.fristPortee) || {}) }),   // Q1 #66 (zwilling:q1_konzept_1213) : projet, puis Frist du Regler, puis 14 ; AUS : z()
    beginn: tagNr(txt(p && p.beginn)) !== null ? txt(p.beginn) : "", ende: tagNr(txt(p && p.ende)) !== null ? txt(p.ende) : "" };
}

/** Le projet est-il du modèle ? (drapeau explicite + au moins un Los). */
export const modellProjekt = (projekt) => !!(projekt && projekt.nachtragModell === true && Array.isArray(projekt.lose) && projekt.lose.some(Boolean));

// ---------- §2.2 / D10 / D11 : le registre ----------
/**
 * Une ligne = un Nachtrag × une position, pour les Nachträge « lv:<losId> » des Lose du projet.
 * `lose` : forme neutre (positions { nr, kurztext, preis, einheit }) ; `nachtraege` : ceux de l'app, dans l'ordre stocké.
 */
export function modellRegister(lose = [], nachtraege = [], param = {}, heute = "") {
  const P = modellParameter(param); const heuteTag = tagNr(txt(heute));
  const losIndex = new Map(lose.map((l, i) => [l.id, i]));
  const laufend = new Map();   // losId → compteur (D10)
  const zeilen = [];
  for (const n of Array.isArray(nachtraege) ? nachtraege : []) {
    if (!n) continue;
    const m = /^lv:(.+)$/.exec(txt(n.ref)); if (!m || !losIndex.has(m[1])) continue;
    const wort = modellStatus(n.status); if (!wort) continue;
    const los = lose[losIndex.get(m[1])];
    const i = (laufend.get(los.id) || 0) + 1; laufend.set(los.id, i);
    const ntNr = ntNummer(losCode(los, losIndex.get(los.id)), i);
    const lv = new Map((los.positionen || []).filter(Boolean).map((p) => [nrKey(p.nr), p]));
    const beantragtAm = wort === MODELL_STATUS.ENTWURF ? null : (beantragtAmVon(n) || null);
    const bTag = beantragtAm ? tagNr(beantragtAm.slice(0, 10)) : null;
    const alterTage = wort === MODELL_STATUS.BEANTRAGT && bTag !== null && heuteTag !== null ? heuteTag - bTag : null;
    const gAm = verlaufTs(n, "genehmigt");
    const gueltig = (Array.isArray(n.positionen) ? n.positionen : []).filter((p) => p && nrKey(p.nr));
    if (!gueltig.length) {   // revue M3 (7) : un NT sans position reste VISIBLE (« ⚠ ohne Position »), compté à part, sans effet sur les positions
      zeilen.push({ schluessel: `${n.id}:-`, nachtragId: n.id, ntNr, nrApp: txt(n.nr), losId: los.id, appStatus: n.status, status: wort, ohnePosition: true,
        position: "", kurztext: txt(n.betreff) || "?", einheit: "", imLv: false, preisCt: 0, preis: 0, preisFix: false, mengeBeantragt: 0, betragBeantragtCt: 0,
        mengeGenehmigt: null, mengeFehlt: false, betragGenehmigtCt: 0, bruttoCt: 0, betragApp: num(n.betrag),
        beantragtAm: beantragtAm ? beantragtAm.slice(0, 10) : null, genehmigtAm: gAm ? gAm.slice(0, 10) : null,
        alterTage, ueberfaellig: alterTage !== null && alterTage > P.nachfassenTage, bemerkung: txt(n.begruendung), ...(n.auto ? { auto: txt(n.auto) } : {}) });   // projekte:ln_stand_massgeblich_1211 : un Entwurf CALCULÉ (lnStandMassgeblich.js) se dit
    }
    gueltig.forEach((p, j) => {
      const nr = nrKey(p.nr);
      const lvPos = lv.get(nr) || null;
      // D11 : Entwurf → le prix du LV, vivant ; dès Beantragt → le prix stocké sur la position (figé au passage à « eingereicht »
      // par le geste du modèle, cf. preisFixPatch), sinon celui du LV.
      const preisRoh = wort === MODELL_STATUS.ENTWURF || !istZahl(p.preis) ? (lvPos ? num(lvPos.preis) : 0) : num(p.preis);
      const preisCt = ct(preisRoh);
      const mengeBeantragt = num(p.menge);
      const genehmigt = wort === MODELL_STATUS.GENEHMIGT;
      const mg = genehmigt ? mengeGenehmigtVon(p) : null;
      const betragGenehmigtCt = genehmigt ? betragCt(preisRoh, mg || 0) : 0;
      zeilen.push({ schluessel: `${n.id}:${j}`, nachtragId: n.id, ntNr, nrApp: txt(n.nr), losId: los.id, appStatus: n.status, status: wort,
        position: nr, kurztext: lvPos ? txt(lvPos.kurztext) : (txt(p.kurztext) || "?"), einheit: lvPos ? txt(lvPos.einheit) : txt(p.einheit), imLv: !!lvPos,
        preisCt, preis: preisRoh, preisFix: wort !== MODELL_STATUS.ENTWURF && istZahl(p.preis),
        mengeBeantragt, betragBeantragtCt: betragCt(preisRoh, mengeBeantragt),
        mengeGenehmigt: mg, mengeFehlt: genehmigt && mg == null, betragGenehmigtCt, bruttoCt: brutto(betragGenehmigtCt, P.mwst),
        beantragtAm: beantragtAm ? beantragtAm.slice(0, 10) : null, genehmigtAm: gAm ? gAm.slice(0, 10) : null,
        alterTage, ueberfaellig: alterTage !== null && alterTage > P.nachfassenTage, bemerkung: txt(n.begruendung), ...(n.auto ? { auto: txt(n.auto) } : {}) });
    });
  }
  return zeilen;
}

/** D11 (revue M3, 4) : les prix à FIGER au passage à « eingereicht » = le prix du LV du Los, maintenant, par position
 *  (y compris pour un Entwurf saisi par l'ancien circuit avec un autre prix). Rend { [nr tel que stocké]: preis } ou null. */
export function preiseFixFuer(nachtrag, los) {
  const lv = new Map(((los && los.positionen) || []).filter(Boolean).map((p) => [nrKey(p.nr), p]));
  const aus = {};
  for (const p of (nachtrag && Array.isArray(nachtrag.positionen) ? nachtrag.positionen : [])) { const q = p && lv.get(nrKey(p.nr)); if (q && istZahl(q.preis)) aus[txt(p.nr)] = num(q.preis); }
  return Object.keys(aus).length ? aus : null;
}

/** Le prochain n° de Nachtrag d'un Los (D10) : un de plus que le nombre de Nachträge déjà rattachés à ce Los. */
export function naechsteNtNr(los, rang, nachtraege = []) {
  const n = (Array.isArray(nachtraege) ? nachtraege : []).filter((x) => x && txt(x.ref) === `lv:${los && los.id}` && modellStatus(x.status)).length;
  return ntNummer(losCode(los, rang), n + 1);
}

// ---------- §2.5 / D4 : les LN ----------
const zeileLeer = (a) => !a || (!txt(a.ln) && !txt(a.datum) && !txt(a.rechnungNr) && !istZahl(a.rechnungBrutto) && !txt(a.bezahltAm)
  && !Object.values(a.mengen || {}).some((v) => v !== null && v !== undefined && v !== ""));

/** Le statut et la valeur de chaque LN d'UN Los (D4 : doublon dans le Los, la 1re occurrence compte). */
export function modellLn(los, param = {}, heute = "") {
  const P = modellParameter(param); const heuteTag = tagNr(txt(heute));
  const preis = new Map((los.positionen || []).filter(Boolean).map((p) => [nrKey(p.nr), num(p.preis)]));
  const lnGesehen = new Set(), reGesehen = new Set(); const reDoppelt = !rechnungMehrereLnAn();   // M10-C5 pt 33
  return (los.abrufe || []).map((a, index) => {
    let status, bezahltZukunft = false;
    const bezTag = tagNr(txt(a && a.bezahltAm));
    const lnK = schluessel(a && a.ln), reK = schluessel(a && a.rechnungNr);
    if (zeileLeer(a)) status = LN_STATUS.LEER;
    else if (!lnK) status = LN_STATUS.LN_FEHLT;
    else if (lnGesehen.has(lnK) || (reDoppelt && reK && reGesehen.has(reK))) status = LN_STATUS.DOPPELT;
    else if (!reK || num(a.rechnungBrutto) <= 0) status = LN_STATUS.RE_FEHLT;
    // revue M3 (5) : une date de paiement saisie = « Bezahlt », comme le classeur, même future (⚠ bezahltZukunft, information).
    else if (bezTag !== null) { status = LN_STATUS.BEZAHLT; bezahltZukunft = heuteTag !== null && bezTag > heuteTag; }
    else status = LN_STATUS.RE_OFFEN;
    // revue M3 (3) : seules les lignes VALIDES (payées ou facture ouverte) réservent leur n° pour le contrôle des doublons.
    if (status === LN_STATUS.BEZAHLT || status === LN_STATUS.RE_OFFEN) { lnGesehen.add(lnK); reGesehen.add(reK); }
    const mengen = {};
    for (const [k, v] of Object.entries((a && a.mengen) || {})) { const nk = nrKey(k); if (nk) mengen[nk] = (mengen[nk] || 0) + num(v); }   // D17 : par clé
    const unbekannt = Object.keys(mengen).filter((k) => !preis.has(k) && mengen[k] !== 0);
    const wertNettoCt = status ? Object.entries(mengen).reduce((s, [k, m]) => s + betragCt(preis.get(k) || 0, m), 0) : 0;
    const wertBruttoCt = status ? brutto(wertNettoCt, P.mwst) : null;
    const reCt = ct(a && a.rechnungBrutto); const reNettoCt = nettoAusBrutto(reCt, P.mwst);
    const abweichungCt = status && reCt !== 0 ? reCt - wertBruttoCt : null;
    return { index, ln: txt(a && a.ln), status, mengen, unbekannt, wertNettoCt, wertBruttoCt, wertBrutto: wertBruttoCt === null ? null : eur(wertBruttoCt),
      abweichungCt, abweichung: abweichungCt === null ? null : eur(abweichungCt), abweichungSignal: abweichungCt !== null && Math.abs(abweichungCt) > ct(P.toleranzEur),
      rechnungNr: txt(a && a.rechnungNr), rechnungBruttoCt: reCt, rechnungBrutto: eur(reCt), rechnungNettoCt: reNettoCt, datum: txt(a && a.datum), bezahltAm: txt(a && a.bezahltAm),
      bezahltZukunft, validiert: !!(a && a.validiert === true), kurvenDatum: status === LN_STATUS.BEZAHLT ? txt(a.bezahltAm) : null };
  });
}

// ---------- §2.4 / §2.6–§2.8 : un Los ----------
/** D5 + §3.3 : la Handlung d'une position. */
export function modellHandlung(z) {
  if (istAlarm(z.status)) return z.ntBeantragt > 0 ? HANDLUNG.NACHFASSEN : HANDLUNG.JETZT;
  if (z.ntUeberfaellig) return HANDLUNG.NACHFASSEN;
  if (z.ntBedarf > 0) return HANDLUNG.EINPLANEN;
  if (istAchtung(z.status)) return HANDLUNG.BEOBACHTEN;
  return HANDLUNG.NICHTS;
}

// projekte:ln_stand_massgeblich_1211 (AUS : `lnVerbrauch` absent, le calcul d'hier à l'opération près) — `lnVerbrauch` = { mengen: {nr: q},
//  lnNummern, letzterTag } (lnStandMassgeblich.js#lnVerbrauch) : la consommation d'une position = les LN ENVOYÉS (ils font foi) + les LN
//  payés d'une LN-Nr. sans LN envoyé ; Rest, statut, Reichweite et NT-Vorschlag la suivent. L'argent (payé, offen) reste celui des factures.
export function modellLos(los, { rang = 0, register = [], param = {}, heute = "", lnVerbrauch = null } = {}) {
  const P = modellParameter(param); const L = los || {};
  const heuteTag = tagNr(txt(heute)); const beginn = tagNr(P.beginn), ende = tagNr(P.ende);
  const ln = modellLn(L, P, heute);
  const reg = register.filter((r) => r.losId === L.id);
  const bezahlt = ln.filter((x) => x.status === LN_STATUS.BEZAHLT), offen = ln.filter((x) => x.status === LN_STATUS.RE_OFFEN);
  // §2.7 : le dernier LN payé (LN-Datum, sinon date de paiement) ; mois depuis Projektbeginn, plancher 1.
  const lnDaten = bezahlt.map((x) => tagNr(x.datum)).filter((t) => t !== null);
  const zahlDaten = bezahlt.map((x) => tagNr(x.bezahltAm)).filter((t) => t !== null);
  const daten = lnDaten.length ? lnDaten : zahlDaten;
  const lnV = lnVerbrauch && typeof lnVerbrauch === "object" ? lnVerbrauch : null; const lnTag = lnV ? tagNr(txt(lnV.letzterTag)) : null;   // ln_stand_massgeblich_1211
  if (lnTag !== null) daten.push(lnTag);
  const letzterTag = daten.length ? Math.max(...daten) : null;
  const monateAbStart = letzterTag === null ? 0 : Math.max(1, beginn === null ? 1 : (letzterTag - beginn) / MOIS);
  const zuKurz = !daten.length && verlaufEhrlichAn();   // Z1 V394 (13.12) : sous la clé, pas de projection sans rythme (voir tracker.js)
  const restMonate = ende === null || heuteTag === null ? 0 : Math.max(0, (ende - heuteTag) / MOIS);   // D8 : depuis heute
  const summe = (gruppe, nr) => gruppe.reduce((s, x) => s + (x.mengen[nr] || 0), 0);
  const lnSchon = lnV ? new Set((lnV.lnNummern || []).map(schluessel)) : null;   // ln_stand_massgeblich_1211 : une LN-Nr. envoyée ne compte qu'une fois, par son LN
  const ohneLn = (gruppe) => (lnSchon ? gruppe.filter((x) => !lnSchon.has(schluessel(x.ln))) : gruppe);
  const regPos = (nr, st) => reg.filter((r) => r.position === nr && r.status === st);

  const positionen = (L.positionen || []).filter(Boolean).map((p, zeile) => {
    const nr = nrKey(p.nr), preisRoh = num(p.preis), preisCt = ct(p.preis), mengeLV = num(p.mengeLV);
    const gen = regPos(nr, MODELL_STATUS.GENEHMIGT), bea = regPos(nr, MODELL_STATUS.BEANTRAGT);
    const mengeNT = gen.reduce((s, r) => s + (r.mengeGenehmigt || 0), 0);              // D2 : le registre seul
    const gesamt = mengeLV + mengeNT;
    const lvBetragCt = betragCt(preisRoh, mengeLV);
    const betragGesamtCt = lvBetragCt + gen.reduce((s, r) => s + r.betragGenehmigtCt, 0);   // D11 : NT au prix figé
    const mengeBezahlt = summe(bezahlt, nr);
    const mengeVerbraucht = lnV ? summe(ohneLn(bezahlt), nr) + (+((lnV.mengen || {})[nr]) || 0) : mengeBezahlt, rest = gesamt - mengeVerbraucht;
    const betragBezahltCt = betragCt(preisRoh, mengeBezahlt);
    const restAnteil = gesamt === 0 ? 0 : rest / gesamt;
    const status = statusVon(restAnteil, gesamt, P);                                     // D9 : gesamt 0 → « – »
    const inOffenenRE = summe(ohneLn(offen), nr);
    const verbrauch = monateAbStart > 0 ? mengeVerbraucht / monateAbStart : 0;
    const reichweite = verbrauch > 0 && !zuKurz ? rest / verbrauch : null;
    const erschoepftAm = verbrauch > 0 && !zuKurz && heuteTag !== null ? isoVonTag(heuteTag + Math.floor(reichweite * MOIS + 1e-9)) : null;   // D8
    const ntSchwelle = istAlarm(status) ? Math.max(0, aufrunden(gesamt * P.ziel - rest)) : 0;            // R
    const ntBedarf = verbrauch > 0 && !zuKurz ? Math.max(0, aufrunden(verbrauch * restMonate - rest)) : 0;          // W (D8)
    const ntVorschlag = Math.max(ntSchwelle, ntBedarf);                                                  // D7
    const z = { zeile, nr, nrAnzeige: txt(p.nrAnzeige) || txt(p.nr), kurztext: txt(p.kurztext), einheit: txt(p.einheit), preisCt, preis: preisRoh, lvBetragCt, mengeLV, mengeNT, gesamt,
      betragGesamtCt, betragGesamt: eur(betragGesamtCt), mengeBezahlt, betragBezahltCt, betragBezahlt: eur(betragBezahltCt),
      rest, betragRestCt: betragGesamtCt - betragBezahltCt, betragRest: eur(betragGesamtCt - betragBezahltCt), restAnteil, status,
      inOffenenRE, restNachOffenenRE: rest - inOffenenRE, jeBezahltemLN: bezahlt.length ? mengeBezahlt / bezahlt.length : 0,
      ntSchwelle, ntBedarf, ntVorschlag, ntVorschlagCt: betragCt(preisRoh, ntVorschlag),
      ntBeantragt: bea.reduce((s, r) => s + r.mengeBeantragt, 0), ntUeberfaellig: bea.some((r) => r.ueberfaellig),
      verbrauch, reichweite, erschoepftAm, erschoepftVorEnde: erschoepftAm !== null && ende !== null && tagNr(erschoepftAm) < ende,
      ohneMenge: !(gesamt > 0) };
    if (lnV) Object.assign(z, { mengeLn: +((lnV.mengen || {})[nr]) || 0, mengeVerbraucht, lnMassgeblich: true });   // ln_stand_massgeblich_1211 (AN seulement : AUS, l'objet d'hier)
    z.handlung = modellHandlung(z);
    return z;
  });

  const sum = (f) => positionen.reduce((s, p) => s + f(p), 0);
  // D3 : le budget = Σ positions × prix. Revue M3 (M1) : PAYÉ, RESTE et OFFEN suivent le classeur (G8, I5) = factures brutes ÷ (1 + MwSt) ;
  // la valeur LN (quantités × prix) des LN payés est une INFORMATION (écart affiché, jamais compté).
  const budgetPosCt = sum((p) => p.betragGesamtCt);
  // M10-C5 pt 34 (clé projekte:budget_bestellt_referenz_1204, AUS = hier) : budget commandé saisi = la référence, à la place du LV netto
  const budgetCt = budgetBestelltAn() && istZahl(L.budgetNetto) ? ct(L.budgetNetto) + budgetPosCt - sum((p) => p.lvBetragCt) : budgetPosCt;
  const bezahltCt = nettoAusBrutto(bezahlt.reduce((s, x) => s + x.rechnungBruttoCt, 0), P.mwst), restCt = budgetCt - bezahltCt;
  const restAnteil = budgetCt === 0 ? 0 : restCt / budgetCt;
  const reOffenCt = nettoAusBrutto(offen.reduce((s, x) => s + x.rechnungBruttoCt, 0), P.mwst);
  const lnWertBezahltCt = sum((p) => p.betragBezahltCt), lnWertOffenCt = offen.reduce((s, x) => s + x.wertNettoCt, 0);
  const lvNettoCt = sum((p) => p.lvBetragCt);
  const budgetDbCt = istZahl(L.budgetNetto) ? ct(L.budgetNetto) : null;
  const nt = (st) => reg.filter((r) => r.status === st && !r.ohnePosition);   // revue M3 (7) : un NT sans position est compté À PART (kpi.ohnePosition)
  const anzahl = (st) => new Set(nt(st).map((r) => r.nachtragId)).size;
  const kpi = { lvNettoCt, lvNetto: eur(lvNettoCt), budgetCt, budget: eur(budgetCt), bezahltCt, bezahltNetto: eur(bezahltCt), restCt, restNetto: eur(restCt), restAnteil,
    status: statusVon(restAnteil, budgetCt, P), statusKurz: budgetCt > 0 ? statusVon(restAnteil, budgetCt, P, { kurz: true }) : "",
    lnBezahlt: bezahlt.length, reOffenCt, reOffenNetto: eur(reOffenCt), restNachOffenenRECt: restCt - reOffenCt, restNachOffenenRE: eur(restCt - reOffenCt), reOffenAnzahl: offen.length,
    posAlarm: positionen.filter((p) => istAlarm(p.status)).length, posAchtung: positionen.filter((p) => istAchtung(p.status)).length,
    ntVorschlagCt: sum((p) => p.ntVorschlagCt), ntVorschlagEur: eur(sum((p) => p.ntVorschlagCt)),
    letzterBezahlterLN: letzterTag === null ? null : isoVonTag(letzterTag), monateAbStart,
    // D3 : informations comparées
    budgetDbCt, budgetDbAbweichungCt: budgetDbCt === null ? null : budgetDbCt - budgetPosCt,
    lnWertBezahltCt, lnWertOffenCt, lnWertAbweichungCt: lnWertBezahltCt - bezahltCt,   // revue M3 (M1) : LN × prix − facture nette, information
    bezahltZukunft: bezahlt.filter((x) => x.bezahltZukunft).length,                       // revue M3 (5) : ⚠ « Zahlungsdatum in der Zukunft »
    // §2.9 / D6 : le registre du Los
    entwuerfe: anzahl(MODELL_STATUS.ENTWURF), beantragtOffen: anzahl(MODELL_STATUS.BEANTRAGT), genehmigt: anzahl(MODELL_STATUS.GENEHMIGT), abgelehnt: anzahl(MODELL_STATUS.ABGELEHNT),
    beantragtOffenCt: nt(MODELL_STATUS.BEANTRAGT).reduce((s, r) => s + r.betragBeantragtCt, 0), genehmigtCt: nt(MODELL_STATUS.GENEHMIGT).reduce((s, r) => s + r.betragGenehmigtCt, 0),
    ueberfaellig: new Set(nt(MODELL_STATUS.BEANTRAGT).filter((r) => r.ueberfaellig).map((r) => r.nachtragId)).size,
    balken: balken(restAnteil, 86) };
  kpi.genehmigtBruttoCt = brutto(kpi.genehmigtCt, P.mwst);
  kpi.ohnePosition = new Set(reg.filter((r) => r.ohnePosition).map((r) => r.nachtragId)).size;   // revue M3 (7)
  if (zuKurz) kpi.prognoseVerlauf = { ln: 0, text: PROJEKT_OHNE_LN }; else if (verlaufEhrlichAn()) kpi.prognoseBasis = { ln: daten.length, text: projektBasisText(daten.length) };   // Z1 V394 (AN seulement)
  // La ligne SUMME du tableau des positions (§1.3 H28/J28/L28) : en quantités × prix, comme le classeur.
  const sRestCt = budgetCt - lnWertBezahltCt, sAnteil = budgetCt === 0 ? 0 : sRestCt / budgetCt;
  const summeZeile = { betragGesamt: kpi.budget, betragBezahlt: eur(lnWertBezahltCt), betragRest: eur(sRestCt), restAnteil: sAnteil, status: statusVon(sAnteil, budgetCt, P) };
  // L'Alarm-Zentrale du Los (§1.6 / §3.3) : positions classées par % Rest croissant (départage : ordre du LV), D9 hors classement.
  // revue M3 (6) : tri stable (% Rest, puis ordre du LV), sans clé additionnée.
  const zeilen = positionen.filter((p) => !p.ohneMenge).map((p) => ({ ...p, restQuote: p.restAnteil, bezahlt: p.mengeBezahlt, erschoepft: p.erschoepftAm, ntInPruefung: 0 }))
    .sort((a, b) => (a.restAnteil - b.restAnteil) || (a.zeile - b.zeile));
  const titel = txt(L.titel);
  const block = { id: L.id, projektNr: txt(L.projektNr), titel, parameter: { ...P, firma: txt(param.auftraggeber) || "Auftraggeber" }, letzterBezahlt: kpi.letzterBezahlterLN,
    monateAbStart, budget: { soll: kpi.budget, restQuote: restAnteil, status: kpi.status }, zeilen, ohneMenge: positionen.filter((p) => p.ohneMenge).map((p) => p.nr),
    ln, abrufe: L.abrufe || [], posAlarm: kpi.posAlarm, posAchtung: kpi.posAchtung };
  if (kpi.prognoseVerlauf) block.prognoseVerlauf = kpi.prognoseVerlauf; if (kpi.prognoseBasis) block.prognoseBasis = kpi.prognoseBasis;   // Z1 V394 (AN seulement)
  block.handlungsbedarf = handlungsbedarf(block);
  return { losId: L.id, rang, code: losCode(L, rang), titel, projektNr: txt(L.projektNr), bestellNr: txt(L.bestellNr), zeitraum: L.zeitraum || null,
    ln, positionen, summe: summeZeile, kpi, kachel: kachelText(kpi), register: reg, alarm: block };
}

// ---------- §2.9 / D14 : la vue mensuelle ----------
/** Garde contre une date absurde saisie (an 9999) : pas une limite métier (D12), un arrêt de boucle. */
const MONATE_SCHUTZ = 1200;
/** De Projektbeginn au mois de Projektende (sinon au mois de heute) ; sans Projektbeginn : []. Aucun plafond (D12). */
export function modellMonate(lose, { param = {}, heute = "" } = {}) {
  const P = modellParameter(param);
  if (tagNr(P.beginn) === null) return [];
  const bis = tagNr(P.ende) ?? tagNr(txt(heute));
  if (bis === null) return [];
  const out = [];
  for (let m = 0; (tagNr(edate(P.beginn, m)) <= bis || m === 0) && m < MONATE_SCHUTZ; m++) {
    const naechster = tagNr(edate(P.beginn, m + 1)), von = tagNr(edate(P.beginn, m));
    const jeLos = lose.map((x) => {
      // D14 : budget connu à la fin du mois = LV + NT genehmigt jusque-là (date inconnue : compté depuis toujours).
      const budgetCt = (budgetBestelltAn() && x.kpi.budgetDbCt !== null ? x.kpi.budgetDbCt : x.kpi.lvNettoCt) + x.register.filter((r) => r.status === MODELL_STATUS.GENEHMIGT && (tagNr(r.genehmigtAm) === null || tagNr(r.genehmigtAm) < naechster))
        .reduce((s, r) => s + r.betragGenehmigtCt, 0);
      const bez = x.ln.filter((l) => l.status === LN_STATUS.BEZAHLT && tagNr(l.bezahltAm) !== null);
      // revue M3 (M1) : comme le classeur (§2.9), factures brutes payées ÷ (1 + MwSt), au mois du paiement.
      const imMonatCt = nettoAusBrutto(bez.filter((l) => { const t = tagNr(l.bezahltAm); return t >= von && t < naechster; }).reduce((s, l) => s + l.rechnungBruttoCt, 0), P.mwst);
      const bisherCt = nettoAusBrutto(bez.filter((l) => tagNr(l.bezahltAm) < naechster).reduce((s, l) => s + l.rechnungBruttoCt, 0), P.mwst);
      const restEndeCt = budgetCt - bisherCt;
      return { losId: x.losId, budgetCt, budget: eur(budgetCt), bezahltCt: imMonatCt, bezahltNetto: eur(imMonatCt), restEndeCt, restEnde: eur(restEndeCt),
        alarmGrenze: eur(betragCt(budgetCt / 100, P.alarm)), restAnteil: budgetCt === 0 ? 0 : restEndeCt / budgetCt };
    });
    const bud = jeLos.reduce((s, j) => s + j.budgetCt, 0);
    out.push({ monat: edate(P.beginn, m), lose: jeLos, restAnteilGesamt: bud === 0 ? 0 : jeLos.reduce((s, j) => s + j.restEndeCt, 0) / bud, alarm: P.alarm });
  }
  return out;
}

// ---------- le projet ----------
/**
 * Tout le modèle d'un projet (forme neutre de trackerDaten.trackerProjekt) : { param, lose, cockpit, monate, register }.
 * `nachtraege` = les Nachträge de l'app (tous ; filtrés par ref lv:<losId> des Lose de CE projet).
 */
export function nachtragModell(projekt, { nachtraege = [], param = {}, heute = "", lnVerbrauch = null } = {}) {   // lnVerbrauch : { [losId]: … } (ln_stand_massgeblich_1211 ; AUS absent)
  const P = { ...modellParameter(param), auftraggeber: txt(param && param.auftraggeber) };
  const lose = (projekt && Array.isArray(projekt.lose) ? projekt.lose : []).filter(Boolean);
  const register = modellRegister(lose, nachtraege, P, heute);
  const ml = lose.map((l, rang) => modellLos(l, { rang, register, param: P, heute, ...(lnVerbrauch ? { lnVerbrauch: lnVerbrauch[l.id] || { mengen: {}, lnNummern: [], letzterTag: null } } : {}) }));
  const s = (f) => ml.reduce((a, x) => a + f(x.kpi), 0);
  const budgetCt = s((k) => k.budgetCt), restCt = s((k) => k.restCt);
  const restAnteil = budgetCt === 0 ? 0 : restCt / budgetCt;
  const cockpit = { budgetCt, budget: eur(budgetCt), bezahltCt: s((k) => k.bezahltCt), bezahltNetto: eur(s((k) => k.bezahltCt)), restCt, restNetto: eur(restCt), restAnteil,
    status: budgetCt > 0 ? statusVon(restAnteil, budgetCt, P, { kurz: true }) : "", lnBezahlt: s((k) => k.lnBezahlt),
    restNachOffenenRE: eur(s((k) => k.restNachOffenenRECt)), reOffenNetto: eur(s((k) => k.reOffenCt)), reOffenAnzahl: s((k) => k.reOffenAnzahl),
    posAlarm: s((k) => k.posAlarm), loseMitAlarm: ml.filter((x) => x.kpi.posAlarm > 0).length, ntVorschlagCt: s((k) => k.ntVorschlagCt), ntVorschlagEur: eur(s((k) => k.ntVorschlagCt)),
    entwuerfe: s((k) => k.entwuerfe), ohnePosition: s((k) => k.ohnePosition), lnWertAbweichungCt: s((k) => k.lnWertAbweichungCt), bezahltZukunft: s((k) => k.bezahltZukunft), beantragtOffen: s((k) => k.beantragtOffen), genehmigt: s((k) => k.genehmigt), abgelehnt: s((k) => k.abgelehnt), ueberfaellig: s((k) => k.ueberfaellig) };
  return { modell: true, param: P, lose: ml, cockpit, monate: modellMonate(ml, { param: P, heute }), register };
}

/**
 * Le PONT : le projet de l'app → le modèle. Réutilise trackerDaten.trackerProjekt (LN, factures du Rechnungsausgang,
 * paiement, clés de position sans point final) et les Parameter W6 (seuils, TVA, dates = Zeitraum du projet).
 * D2 : mengeNT (manuelle) et ntManuellNetto que pose le pont ne sont PAS lus ici. `daten` = { reg, zuordnung, nachtraege }.
 */
export function modellStand(projekt, daten = {}, { heute = "", lnVerbrauch = null } = {}) {   // lnVerbrauch : ln_stand_massgeblich_1211 (AUS absent)
  const tp = trackerParam(projekt); const w = w6Parameter(projekt || {});
  const t = (projekt && projekt.tracker) || {};
  const fp = q1Portee({ projekt: [projekt && projekt.id, projekt && projekt.titel] });   // Q1 #67 (zwilling:q1_konzept_1213) : la Frist du projet ; AUS : {} (aucun champ ajouté)
  const param = { ...tp, auftraggeber: w.auftraggeber, nachfassenTage: t.nachfassenTage, ...(Object.keys(fp).length ? { fristPortee: fp } : {}) };
  const stand = nachtragModell(trackerProjekt(projekt, { reg: daten.reg || [], zuordnung: daten.zuordnung || {} }, tp), { nachtraege: daten.nachtraege || [], param, heute, ...(lnVerbrauch ? { lnVerbrauch } : {}) });
  return { ...stand, vertrag: { auftraggeber: w.auftraggeber, vergabeNr: w.vergabeNr, massnahme: w.massnahme } };
}

// ---------- D13 : les transitions du modèle, posées sur le circuit de l'app ----------
/**
 * Les gestes offerts depuis un statut de l'app, et les pas du circuit d'aujourd'hui qui les font
 * (nachtrag.js#NACHTRAG_UEBERGANG ; aucun pas neuf, les gardes du dépôt et du serveur jugent).
 * `stornoAn` : le chemin genehmigt → storniert existe-t-il (nachtrag.js#nachtragNaechste) ?
 * Rend [{ nach, schritte: [appStatus…], entscheiden: bool, motif: bool }].
 */
export function modellSchritte(appStatus, { stornoAn = false } = {}) {
  switch (appStatus) {
    case "erfasst": return [{ nach: MODELL_STATUS.BEANTRAGT, schritte: ["pruefung", "eingereicht"], entscheiden: false, motif: false }];
    case "pruefung": return [{ nach: MODELL_STATUS.BEANTRAGT, schritte: ["eingereicht"], entscheiden: false, motif: false }];
    case "eingereicht": return [{ nach: MODELL_STATUS.GENEHMIGT, schritte: ["genehmigt"], entscheiden: true, motif: false },
      { nach: MODELL_STATUS.ABGELEHNT, schritte: ["abgelehnt"], entscheiden: true, motif: true }];
    case "genehmigt": return stornoAn ? [{ nach: MODELL_STATUS.STORNIERT, schritte: ["storniert"], entscheiden: true, motif: true }] : [];
    default: return [];
  }
}

/**
 * D10 : le Nachtrag que le NT-Antrag écrit au registre (porte projekteRepository.nachtragErfassen).
 * `antrag` = ntAntrag.js#ntAntrag(…) ; positions L > 0 ; prix = celui du LV aujourd'hui (il se fige au « Beantragt », D11).
 */
export function ntAntragZuNachtrag({ projektId, los, rang = 0, antrag, nachtraege = [], begruendung = "" } = {}) {
  const pos = ((antrag && antrag.zeilen) || []).filter((z) => z.beantragt && !z.fehler)
    .map((z) => ({ nr: z.nr, kurztext: z.kurztext, einheit: z.einheit, preis: z.preis, menge: z.antrag }));
  if (!pos.length) return null;
  const ntNr = naechsteNtNr(los, rang, nachtraege);
  const nettoCt = pos.reduce((s, p) => s + betragCt(p.preis, p.menge), 0);
  return { projektId, ref: `lv:${los.id}`, typ: "budget", betreff: `${ntNr} · Mengenermittlung ${txt(los.kurz) || txt(los.projektNr) || ntNr}`,
    betrag: eur(nettoCt), menge: pos.length === 1 ? pos[0].menge : 0, einheit: pos.length === 1 ? pos[0].einheit : "",
    positionen: pos, begruendung: txt(begruendung) || ntNr, ntNr };
}
export { STATUS, LN_STATUS };
import { q1FristWirkt, q1Portee } from "../zwillingRegler/leitstand/fristenWirken.js";   // Z1 HF2 Q1 ② (zwilling:q1_konzept_1213) — import en bas (aucune ligne décalée)
