// ============================================================
//  V2 · ÉCRANS · tafelZusatz/rahmenTafel.js (compte 3, K-CONCEPT-TAFEL, lot T3, 20.12.2026) — concept 8.2 ④ et ⑥, 8.3 :
//   · l.594 « Préserver la réserve définie par la direction » → ziel/rahmen.js `reserveSollPruefen` ;
//   · l.596 « Minimiser les changements tardifs, les kilomètres, les notifications et la charge induite » → `aenderungsLast` ;
//   · l.611 « Effet d'une acquisition : heures de service rendues possibles et coût restant à instruire » → `erwerbWirkung`.
//  Les trois moteurs existaient sans écran (0 importeur). Ils lisent ici les variantes du jumeau inversé sur le PLAN RÉEL
//  déjà chargé, par la MÊME chaîne que inverse/reelWelt.js `zielEcht` : ziel/lesen/realZustand.js → la nuit la plus tendue
//  (ziel/angespannt.js) → la recherche de haus/hausSchalter.js `sucheFuer()` (référence, sparsam, robust). Rien n'est recalculé
//  autrement, rien n'est écrit.
//  Rien d'inventé :
//   · aucune réserve fixée par la direction n'est enregistrée dans l'app → « Vorgabe der Geschäftsführung: nicht festgelegt »,
//     et la comparaison se fait contre le standard du moteur (RESERVE_SOLL_STANDARD = 1, « eine Rückfalllösung », concept 8.1),
//     dit comme tel ;
//   · kilomètres : aucune distance dans l'état → « nicht gemessen » (moteur) ;
//   · acquisition : une personne de plus pour CHAQUE fonction des postes ouverts, disponible sur tout l'horizon (même situation
//     rejouée, concept 8.3) ; aucun prix enregistré → « Preis nicht festgelegt », jamais un montant.
//     Mesurée sans les renforts externes fictifs de realZustand (leviers « intern » + « erwerb »).
//  À l'écran : des nombres de variantes, de personnes à prévenir et d'heures ; aucun nom, aucun id, aucune Baustelle, aucun
//  montant. Copie (echte_daten AUS) ou plan non chargé : « nicht gelesen ». Sans droit « plan » (sicht.js) : rien.
//  Clé concept:v2_reserve_soll_1220, livrée AUS (fiche docs/schalter/concept-v2-reserve-soll-1220.md) : AUS → rien n'est
//  calculé ni rendu, écran identique à l'octet.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { realZustand } from "../../ziel/lesen/realZustand.js";
import { angespanntesteNacht, TAGE_STANDARD } from "../../ziel/angespannt.js";
import { reserveSollPruefen, aenderungsLast, erwerbWirkung, RESERVE_SOLL_STANDARD } from "../../ziel/rahmen.js";
import { sucheFuer } from "../haus/hausSchalter.js";
import { funktionR2 } from "../../anschluss/echt.js";
import { plusTage, stundenText } from "../../kern/index.js";

export const V2_RESERVE_SOLL = "concept:v2_reserve_soll_1220";
export const reserveSollAn = () => { try { return schalterAn(V2_RESERVE_SOLL) === true; } catch { return false; } };

export const NICHT_GELADEN_RAHMEN = "nicht gelesen: der Wochenplan ist in dieser Sitzung nicht geladen";
export const PREIS_NICHT_FESTGELEGT = "Preis nicht festgelegt";
export const VORGABE_TEXT = `Reserve-Vorgabe der Geschäftsführung: nicht festgelegt · geprüft gegen den Standard ${RESERVE_SOLL_STANDARD} (eine Rückfalllösung, Konzept 8.1)`;

const liste = (v) => (Array.isArray(v) ? v : []);
const txt = (v) => (v == null ? "" : String(v)).trim();
const geladen = (stand) => !!stand && Array.isArray(stand.weeks) && stand.weeks.length > 0;
const personen = (n) => `${n} ${n === 1 ? "Person" : "Personen"}`;
const mehr = (min) => (min > 0 ? `+${stundenText(min)}` : stundenText(min));

/**
 * @param stand  appStand() (données réelles) ou null (copie, rien lu)
 * @param o.heute « AAAA-MM-JJ » (Berlin)
 * @param o.suche la recherche (défaut sucheFuer(), comme zielEcht)
 * @returns { gelesen, grund?, vorgabe, reserve: [{ titel, text, unterSoll }], reserveHinweis, last: [{ titel, text }],
 *   erwerb: [{ text }], erwerbText, stand: { kaesten, offen } }
 */
export function rahmenTafel(stand, { heute, suche = sucheFuer() } = {}) {
  if (!geladen(stand) || !txt(heute)) return Object.freeze({ gelesen: false, grund: NICHT_GELADEN_RAHMEN });
  const bis = plusTage(heute, TAGE_STANDARD);
  const rz = realZustand({ wochen: stand.weeks, stammdaten: stand.sd || null, verf: stand.verf || null, von: heute, bis });
  if (!rz.zustand.engagements.length) return Object.freeze({ gelesen: false, grund: "nicht gelesen: keine Schicht in dieser Woche" });
  const nacht = angespanntesteNacht(rz.zustand, { von: heute, tage: TAGE_STANDARD });
  const mandat = { ...rz.mandat, robustheit: nacht.stoerung ? [nacht.stoerung] : [] };
  const roh = suche(mandat, rz.zustand, { analyse: false });
  const ergebnis = { varianten: [roh.referenz, roh.sparsam, roh.robust].filter(Boolean) };
  const res = reserveSollPruefen(ergebnis);   // aucune Vorgabe enregistrée : le standard du moteur, dit comme tel
  const last = aenderungsLast(ergebnis, { bestehend: rz.zustand.bestehend });
  // 8.3 : une personne de plus par fonction des postes ouverts, sur tout l'horizon ; aucun prix enregistré
  const offen = new Set(liste(rz.mandat.ziel && rz.mandat.ziel.neue));
  const funktionen = [...new Set(rz.zustand.engagements.filter((e) => offen.has(e.engagementId)).flatMap((e) => liste(e.posten).map((p) => txt(p.funktion))))].filter(Boolean).sort();
  const seg = [{ von: Math.min(...rz.zustand.engagements.map((e) => e.segment.von)), bis: Math.max(...rz.zustand.engagements.map((e) => e.segment.bis)) }];
  const aktionen = funktionen.map((f, i) => ({ id: `erwerb:${i + 1}`, label: `1 Person mehr (${funktionR2(f)})`,
    ressourcen: [{ typ: "person", id: `erwerb:${i + 1}:1`, verfuegbar: seg, eigenschaften: { funktionen: [f], hebel: "erwerb", bestaetigt: false, fiktiv: true, kosten: { betrag: null, quelle: "nicht erfasst" } } }] }));
  // Effet mesuré contre le plan TENU par les personnes de l'entreprise : leviers « intern » + l'acquisition seulement — sans
  // les renforts externes fictifs de realZustand (« verstaerkung »), qui couvrent d'avance tout poste ouvert (gain toujours 0).
  const erwerb = aktionen.length ? erwerbWirkung({ mandat: { ...rz.mandat, robustheit: [], hebel: ["intern", "erwerb"] }, zustand: rz.zustand, aktionen, suche }) : null;
  return Object.freeze({
    gelesen: true,
    stand: { kaesten: rz.stand.kaesten, offen: rz.stand.offen },
    vorgabe: VORGABE_TEXT,
    reserve: res.zeilen.map((z) => ({ titel: z.titel, unterSoll: z.unterSoll, text: z.text })),
    reserveHinweis: res.hinweis,
    last: last.zeilen.map((z) => ({ titel: z.titel,
      text: `„${z.titel}“: ${z.aenderungen} ${z.aenderungen === 1 ? "Änderung" : "Änderungen"} · ${personen(z.benachrichtigungen)} zu benachrichtigen · Kilometer ${z.kilometer}` })),
    erwerb: erwerb ? erwerb.einzeln.map((x) => ({ text: `${x.label}: ${mehr(x.gewinn)} Dienst möglich · ${x.kosten.betrag == null ? PREIS_NICHT_FESTGELEGT : "Preis nur für berechtigte Profile"}` })) : [],
    erwerbText: erwerb ? null : "keine offenen Posten: keine Anschaffung zu prüfen",
  });
}
