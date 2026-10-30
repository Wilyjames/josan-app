// ============================================================
//  QCM D13 (30.10.2026, Entscheid des Inhabers) — DIE IDENTITÄT DER
//  PERSONEN IN DEN PLAN-ZELLEN, IN ETAPPEN.
//
//  Frage des QCM : « Identité des personnes ». Antwort, wörtlich :
//  « a) Oui, par étapes ».
//
//  WAS DAS PROBLEM IST, und es ist im Haus schon zweimal teuer geworden.
//  Eine Plan-Zelle nennt ihre Person mit einem TEXT (`gemeldet`,
//  `abgerechnet`); die Kennung (`maId`, `abMaId`) ist ein Feld, das es
//  geben KANN (`woche.js`: « Posés … pas de champ `maId` du tout — et se lit
//  par le nom, comme prévu »). Die Paie findet den Menschen darum PAR SON
//  NOM (`scripts/v10/balayage/lauf3-namen-formen.mjs`, §①). Ein Leerzeichen
//  zu viel in den Stammdaten, und der Mann war nicht mehr da: keine
//  Personalnummer, und seine Zuschläge fielen (Defekt n°320). Eine Fiche,
//  die am 30.09. entfernt wurde, zahlte « 0,00 € » weiter (Szenario S15).
//
//  WAS DIESE DATEI TUT: sie sagt je Zelle, WER die Person ist — oder dass
//  man es nicht weiss. Sie schreibt nichts.
//
//  DIE AUTORITÄT IST NICHT HIER. Wer ein Name ist, entscheiden die Türen des
//  Hauses: `maByName` (die Lebenden) und `ausgeschiedenerStamm` (das
//  Austritts-Register, das von sich aus zurücktritt, wenn eine lebende Fiche
//  den Namen trägt). Diese Datei RUFT sie und baut keine zweite Lesart. Neu
//  ist nur eine Frage, die keine der beiden stellt: IST DIE ANTWORT
//  EINDEUTIG ? Zwei lebende Fichen mit demselben Namen — der Fall, den der
//  Inhaber unter D14 als « doublons » kennt — beantworten `find` und
//  `gleicherName` mit der ERSTEN. Ein Lauf, der daraufhin eine Kennung
//  schreibt, verfestigt einen Zufall. Gruppiert wird mit
//  `namensSchluessel`, und das ist dieselbe Rechnung wie `gleicherName`
//  (format.js: `gleicherName = namensSchluessel(a) === namensSchluessel(b)`)
//  — keine zweite Lesart, nur dieselbe, gezählt.
//
//  DIE ETAPPEN, und die Reihenfolge ist die Antwort (« par étapes ») :
//   ① ZÄHLEN — nur lesen. Wie viele Zellen tragen einen Namen, wie viele
//     davon schon eine Kennung, wie viele Namen sind eindeutig, wie viele
//     ausgeschieden, wie viele mehrdeutig, wie viele unbekannt.
//   ② DIE EINDEUTIGEN — schreibt die Kennung, und zwar NUR in ein leeres
//     Feld. Eine Kennung, die schon da steht, wird nie überschrieben
//     (dieselbe Grenze, die der Inhaber unter D12 gezogen hat).
//   ③ DIE AUSGESCHIEDENEN — eigene Etappe, weil das Austritts-Register eine
//     andere Autorität ist und die Paie es nur im Rückblick liest.
//   ④ FÜR DIE HAND — mehrdeutig und unbekannt. Diese Etappe schreibt NIE.
//     Sie macht eine Liste, und ein Mensch entscheidet (D14: « Liste
//     chiffrée pour vous (sans noms), puis correction à la main »).
//  Was DANACH kommt — die Leser von Namen auf Kennungen umstellen — ist
//  nicht diese Etappe und nicht dieses Los. Solange eine Zelle keine
//  Kennung trägt, bleibt der Name die Autorität.
//
//  DIE NAMEN SIND HIER DATEN, KEINE ANZEIGE. Die Zusammenfassung zählt und
//  nennt Zell-Schlüssel (`b2:t3:p0`); die Namen stehen nur im Befund, der
//  neben den Daten liegt, für die Hand, die sie korrigiert.
//  Bank : src/__tests__/qcm/d13-personen-identitaet.test.js
// ============================================================
import { clean, namensSchluessel } from "../format.js";
import { maByName } from "../lohn.js";
import { ausgeschiedenerStamm } from "../stammdaten.js";

/** Die Etappen, in der Reihenfolge der Antwort. `schreibt` sagt, ob eine
 *  Etappe überhaupt schreiben darf. */
export const ETAPPEN = Object.freeze([
  Object.freeze({ nr: 1, name: "zaehlen", schreibt: false,
    was: "Nur lesen: wie viele Zellen tragen einen Namen, und was weiss das Haus über ihn." }),
  Object.freeze({ nr: 2, name: "eindeutige", schreibt: true,
    was: "Die Kennung der eindeutigen lebenden Fiche, nur in ein leeres Feld." }),
  Object.freeze({ nr: 3, name: "ausgeschiedene", schreibt: true,
    was: "Die Kennung aus dem Austritts-Register, nur in ein leeres Feld." }),
  Object.freeze({ nr: 4, name: "fuer_die_hand", schreibt: false,
    was: "Mehrdeutig und unbekannt: eine Liste, ein Mensch entscheidet." }),
]);

export const etappeVon = (nr) => ETAPPEN.find((e) => e.nr === Number(nr)) || null;

/** Die beiden Felder einer Zeile, und wo ihre Kennung steht. */
export const FELDER = Object.freeze([
  Object.freeze({ feld: "gemeldet", kennung: "maId" }),
  Object.freeze({ feld: "abgerechnet", kennung: "abMaId" }),
]);

/** Jede Plan-Zelle, die eine Person nennt, aus einer entfalteten Woche.
 *  Rendu: [{ schluessel, bi, tag, pi, feld, kennungsFeld, name, id }] */
export function personenZellen(week) {
  const out = [];
  if (!week || !Array.isArray(week.blocks)) return out;
  week.blocks.forEach((b, bi) => {
    if (!b || !Array.isArray(b.pers)) return;
    b.pers.forEach((p, pi) => {
      const perDay = (p && p.perDay) || [];
      for (let tag = 0; tag < 7; tag++) {
        const pd = perDay[tag] || {};
        for (const { feld, kennung } of FELDER) {
          const name = clean(pd[feld]);
          if (!name) continue;
          out.push({ schluessel: `b${bi}:t${tag}:p${pi}`, bi, tag, pi,
            feld, kennungsFeld: kennung, name, id: clean(pd[kennung]) });
        }
      }
    });
  });
  return out;
}

/** Wie viele LEBENDE Fichen diesen Namen tragen. Dieselbe Rechnung wie
 *  `gleicherName`, nur gezählt statt beim ersten Treffer abgebrochen. */
export function lebendeMitNamen(sd, name) {
  const k = namensSchluessel(name);
  if (!k) return [];
  return ((sd && sd.mitarbeiter) || []).filter((m) => m && namensSchluessel(m.name) === k);
}

/** Das Urteil über eine Zelle: welcher Fall, und welche Kennung (wenn eine).
 *  Die Autorität sind `maByName` und `ausgeschiedenerStamm`; mehrdeutig
 *  heisst: das Haus würde antworten, aber die Antwort ist ein Zufall. */
export function urteil(zelle, sd) {
  const name = clean(zelle && zelle.name);
  if (!name) return { fall: "ohne_name", id: "" };
  if (clean(zelle.id)) return { fall: "hat_schon_kennung", id: clean(zelle.id) };
  const lebende = lebendeMitNamen(sd, name);
  if (lebende.length > 1) return { fall: "mehrdeutig", id: "", anzahl: lebende.length };
  const ma = maByName(sd, name);
  if (ma && clean(ma.id)) return { fall: "eindeutig", id: clean(ma.id) };
  if (ma) return { fall: "fiche_ohne_kennung", id: "" };
  const aus = ausgeschiedenerStamm(sd, name);
  if (aus && clean(aus.id)) return { fall: "ausgeschieden", id: clean(aus.id) };
  return { fall: "unbekannt", id: "" };
}

/** Welche Etappe einen Fall anfasst. "" heisst: keine. */
export const ETAPPE_JE_FALL = Object.freeze({
  eindeutig: 2, ausgeschieden: 3, mehrdeutig: 4, unbekannt: 4, fiche_ohne_kennung: 4,
  hat_schon_kennung: 0, ohne_name: 0,
});

/** Der Plan einer Etappe über eine Menge Wochen.
 *  `wochen` = [{ tag, week }]. Schreibt nichts: gibt Befehle zurück. */
export function etappenPlan(wochen, sd, etappeNr = 1) {
  const et = etappeVon(etappeNr);
  const zaehlung = { zellen: 0, mit_name: 0, hat_schon_kennung: 0, eindeutig: 0,
    ausgeschieden: 0, mehrdeutig: 0, unbekannt: 0, fiche_ohne_kennung: 0 };
  const befehle = [], fuerDieHand = [];
  for (const w of wochen || []) {
    const week = (w && w.week) || null;
    const tag = clean(w && w.tag) || clean(week && week.tag);
    for (const z of personenZellen(week)) {
      zaehlung.zellen++;
      zaehlung.mit_name++;
      const u = urteil(z, sd);
      if (zaehlung[u.fall] !== undefined) zaehlung[u.fall]++;
      const ziel = ETAPPE_JE_FALL[u.fall] || 0;
      if (ziel === 4) {
        fuerDieHand.push({ woche: tag, schluessel: z.schluessel, feld: z.feld,
          name: z.name, grund: u.fall, ...(u.anzahl ? { anzahl: u.anzahl } : {}) });
        continue;
      }
      if (!et || !et.schreibt || ziel !== et.nr) continue;
      // Nur in ein LEERES Feld. `urteil` hat das schon entschieden
      // (`hat_schon_kennung` kommt hier nie an) — die Bedingung steht
      // trotzdem da, weil der Befehl ohne sie gelesen werden könnte.
      if (clean(z.id)) continue;
      befehle.push({ woche: tag, schluessel: z.schluessel, bi: z.bi, tag: z.tag, pi: z.pi,
        feld: z.kennungsFeld, wert: u.id, name: z.name, grund: u.fall });
    }
  }
  return { etappe: et, zaehlung, befehle, fuer_die_hand: fuerDieHand };
}

/** Die Probe vor dem Schreiben. Rein.
 *  « par étapes » heisst auch: eine Etappe, die nicht schreiben darf, hat
 *  keinen einzigen Befehl, und kein Befehl überschreibt eine Kennung. */
export function planStimmt(plan) {
  if (!plan || !plan.zaehlung) return { ok: false, grund: "kein Plan" };
  const et = plan.etappe;
  if (!et) return { ok: false, grund: "keine Etappe" };
  if (!et.schreibt) {
    return plan.befehle.length
      ? { ok: false, grund: `Etappe ${et.nr} (${et.name}) schreibt nicht, hat aber ${plan.befehle.length} Befehl(e)` }
      : { ok: true, grund: "" };
  }
  if (plan.befehle.some((b) => !clean(b.wert)))
    return { ok: false, grund: "ein Befehl ohne Kennung" };
  if (plan.befehle.some((b) => !["maId", "abMaId"].includes(b.feld)))
    return { ok: false, grund: "ein Befehl auf ein anderes Feld als maId/abMaId" };
  const fall = et.nr === 2 ? "eindeutig" : "ausgeschieden";
  if (plan.befehle.some((b) => b.grund !== fall))
    return { ok: false, grund: `Etappe ${et.nr} darf nur « ${fall} » anfassen` };
  if (plan.befehle.length !== plan.zaehlung[fall])
    return { ok: false, grund: `${plan.befehle.length} Befehl(e) für ${plan.zaehlung[fall]} Zelle(n) « ${fall} »` };
  const doppelt = new Set();
  for (const b of plan.befehle) {
    const k = `${b.woche}|${b.schluessel}|${b.feld}`;
    if (doppelt.has(k)) return { ok: false, grund: `zwei Befehle auf ${k}` };
    doppelt.add(k);
  }
  return { ok: true, grund: "" };
}

/** Was die Zusammenfassung zeigen darf: Zahlen und Zell-Schlüssel, nie Namen.
 *  Die Namen stehen im Befund, der neben den Daten liegt. */
export function ohneNamen(plan) {
  return {
    etappe: plan.etappe ? { nr: plan.etappe.nr, name: plan.etappe.name } : null,
    zaehlung: plan.zaehlung,
    befehle: plan.befehle.map(({ woche, schluessel, feld }) => ({ woche, schluessel, feld })),
    fuer_die_hand: plan.fuer_die_hand.map(({ woche, schluessel, feld, grund }) =>
      ({ woche, schluessel, feld, grund })),
  };
}
