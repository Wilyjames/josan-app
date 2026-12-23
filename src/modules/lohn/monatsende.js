// ============================================================
//  30.10.2026 · W2-e LOHN-MONATSENDE (K3, Audit 15 ; Leitstand-3 nach #20
//  6523689966 / 6523758105) — 15-M4 (Sammel-PDF der Nachweise) und 15-M6
//  (offene Konstate je Mitarbeiter, zweite Rückfrage vor der Freigabe).
//  15-M2 (Verwaltungs-Übersicht aus dem Cache) : repository.js, Ende.
//  15-H1 (Sammel-Freigabe) baut K1 ; 15-H2 baut W1L-RIEGEL-a ; 15-M5 : FRAGE.
//
//  Reine Funktionen : kein Magasin, kein Netz. Die Schirme (LohnBereich,
//  NachweisSammelPdf.jsx) reichen die Daten herein, die sie schon haben.
//  Bank : __tests__/k3-lohn-monatsende-m2-m4-m6.test.js
// ============================================================
import { tt } from "../../i18n.js";
import { nachweisMonat, kategorienAusDaten, azkVormonatAuto, azkMerkKey, istBueroKategorie, nachweisAufteilung } from "./nachweis.js";
import { azkKorrekturenFuer } from "./azk.js";
import { azkKetteSchirm, azkGuthabenBezahlbarSchirm } from "./azkAuszahlungMonat.js"; import { azkEinstellungenFuer } from "./azkEinstellungenRegel.js";   // K1-AZK : die AZK-Einstellungen (Soll, Startsaldo, Grenzen), wie NachweisTab
import { istFreigegeben } from "./repository.js"; import { nachweisFicheSicht } from "./nachweisFiche.js"; import { ausgeschiedenerStamm } from "../../lib/stammdaten.js";

// ---------- 15-M6 ----------
/** Die zweite Rückfrage vor der Freigabe, solange Schichten dieses Mitarbeiters auf ihr Konstat warten —
 *  `null` wenn keine wartet (dann bleibt es bei der einen Rückfrage von heute). */
export function konstatRueckfrage(name, n) {
  const z = +n || 0;
  if (z <= 0) return null;
  return {
    titel: `${tt("Trotzdem freigeben?")} ${name}`,
    text: `${z} ${z === 1 ? tt("Schicht wartet") : tt("Schichten warten")} ${z === 1 ? tt("auf das Konstat der Durchführung und ist in dieser Summe NICHT enthalten.") : tt("auf das Konstat der Durchführung und sind in dieser Summe NICHT enthalten.")}`,
    details: tt("Wird jetzt freigegeben, kommen diese Stunden später als Nachtrag. Besser zuerst die Durchführung klären."),
    gefahr: true,
    okLabel: tt("Ohne diese Schichten freigeben"),
  };
}
/** Der Zähler der Mitarbeiter-Zeile, oder `null`. */
export const konstatZaehlerText = (n) => ((+n || 0) > 0
  ? `⏳ ${n} ${(+n === 1) ? tt("Schicht wartet auf Konstat") : tt("Schichten warten auf Konstat")}` : null);

// ---------- 15-M4 ----------
/** Der Baustellen-Nachweis EINES Mitarbeiters, nach demselben Rezept wie der Einzel-Nachweis
 *  (NachweisTab : Kategorien → Aufteilung → AZK-Kette → nachweisMonat). `null` für reine Büro-Kräfte. */
export function nachweisBaustelleFuer({ ma, monat, sd, einsaetze = [], ist = {}, befund = null, quellen = {} }) {
  if (!ma) return null;
  const q = quellen || {};
  const feiertage = (sd && sd.zuschlaege && sd.zuschlaege.feiertage) || [];
  const katVon = (m) => kategorienAusDaten({ monat: m, ma, antraege: q.antraege || [],
    schulungen: (q.verwaltung && q.verwaltung.schulungen) || [], buero: q.buero || [], feiertage, einsaetze, sd, ist, befund });
  const v = nachweisFicheSicht(sd, einsaetze, ma);   // M3.w10d · lohn:gruppe_maid_1122 : AN et nom partagé, la vue de CETTE fiche et SES Einsätze pour le moteur ; catégories et schirm gardent le sd complet (portes w9 / w10d) ; AUS = mêmes objets
  const aufteilung = nachweisAufteilung({ monat, name: ma.name, kategorien: katVon(monat), einsaetze: v.einsaetze });
  if (aufteilung.nurBuero) return null;
  const merk = q.merk || {};
  const merkKey = azkMerkKey(ma.id, monat, "baustelle");
  const hand = merk[merkKey] != null ? +merk[merkKey].azkVormonat || 0 : null;
  const azkKorrekturen = azkKorrekturenFuer(q.azkKorrekturen || [], { maId: ma.id, bereich: "baustelle" });
  const azkEinstellungen = azkEinstellungenFuer(q.azkEinstellungen || [], { maId: ma.id, bereich: "baustelle" });   // K1-AZK (fix/azk-sammelpdf) : sonst rechnete das Sammel-PDF mit dem Vertrags-Soll, das Einzel-PDF mit der Einstellung
  const azkVormonat = hand != null ? hand : (azkVormonatAuto({ monat, name: ma.name, sd: v.sd, einsaetze: v.einsaetze, ist, befund,
    kategorienVon: (m) => katVon(m).filter((k) => !istBueroKategorie(k)), merk, maId: ma.id, bereich: "baustelle",
    sollStunden: null, azkKorrekturen, azkEinstellungen }) || 0);
  const schirm = { monat, ma, sd, einsaetze, ist, befund, merk, antraege: q.antraege || [], schulungen: (q.verwaltung && q.verwaltung.schulungen) || [], buero: q.buero || [], azkEinstellungen, azkKorrekturen }; const kette = azkKetteSchirm(schirm);   // paie A2 : l'Aufbau du mois d'avant (versé ce mois) et le solde payable — les MÊMES que l'Einzel-Nachweis (NachweisTab) ; sans eux le Sammel-PDF imprimait un autre Gesamt que le Lohn-Monat
  return nachweisMonat({ monat, name: ma.name, sd: v.sd, einsaetze: v.einsaetze, ist, befund, kategorien: aufteilung.baustelleKategorien, azkVormonat, azkKorrekturen, azkEinstellungen, azkVormonatAufbau: kette.vormonatAufbau, azkBezahlbar: kette.bezahlbar, azkGuthabenBezahlbar: azkGuthabenBezahlbarSchirm({ ...schirm, bereich: "baustelle", nurBuero: false, sollStunden: null }) });
}

/** P7-LOHN (23.12.2026) : wer im Monat freigegeben ist — auch wer ausgetreten ist und keine Fiche mehr hat. Der Knopf zählt
 *  und das Sammel-PDF druckt dieselbe Liste (vorher zählte der Knopf die Ausgetretenen nicht : nur sie frei → Knopf tot). */
export function sammelFreigegebene({ sd, monat, freigaben = {} }) {
  const lebend = (sd && sd.mitarbeiter) || [];   // 06.11.2026 · AUDIT L-M11 (même racine que L-B5) : le MA SORTI dans le mois (fiche retirée, registre sd.austritte) dont la paie est libérée sous son id a son Stundenzettel au Sammel-PDF
  const alle = [...lebend, ...Object.entries((sd && sd.austritte) || {}).filter(([id, e]) => e && e.name && !lebend.some((m) => m && m.id === id) && ausgeschiedenerStamm(sd, id)).map(([id, e]) => ({ id, name: e.name, vertrag: e.vertrag || "", ausgeschieden: true }))];
  return alle.filter((ma) => ma && ma.id && istFreigegeben(freigaben, monat, ma.id));
}
/** Die Nachweise für das Sammel-PDF : je Mitarbeiter, dessen Lohn für `monat` FREIGEGEBEN ist, sein
 *  Baustellen-Nachweis (Seite mit Marke « Baustelle »). Ohne Freigabe kein Blatt (Audit 15-M4 : « nur für
 *  bestätigte und freigegebene Zeilen » — bestätigt ist der Nachweis von sich aus). Rend `[{ ma, n }]`,
 *  nach Name sortiert. */
export function sammelNachweise({ sd, monat, einsaetze = [], ist = {}, befund = null, quellen = {}, freigaben = {} }) {
  return sammelFreigegebene({ sd, monat, freigaben })
    .map((ma) => ({ ma, n: nachweisBaustelleFuer({ ma, monat, sd, einsaetze, ist, befund, quellen }) }))
    .filter((x) => x.n && Array.isArray(x.n.zeilen) && x.n.zeilen.length)
    .map((x) => ({ ...x, n: { ...x.n, bereich: "baustelle" } }))
    .sort((a, b) => String(a.ma.name).localeCompare(String(b.ma.name), "de"));
}
