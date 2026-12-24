// ============================================================
//  24.12.2026 · Lohn-Lektüre (Los 4), Fehler 8 — ZU VIEL VOM LOHN ABGEZOGEN.
//  Der Beleg wurde nach dem bestätigten Lohnabzug nach oben korrigiert : das Kraftstoff-Konto steht im Plus, und niemand
//  sagte es dem Lohn. Die Glocke kommt immer ; sie bewegt kein Geld. Bank : __tests__/paie-1224-8-zu-viel-abgezogen.test.js
//  `lohn:abzug_erstattung_1224` (AUS) : dazu ein Knopf im Lohn « Zu viel abgezogen: zurückzahlen », nie von selbst.
//  Fiche : docs/schalter/lohn-abzug-erstattung-1224.md. Bank : __tests__/paie-1224-erstattung.test.js
// ============================================================
import { euro } from "../../lib/format.js";
import { schalterAn } from "../../lib/schalterKarte.js";
import { rund2, saldoAus } from "./logic.js";
import { erstattetSumme } from "./erstattung1224.js";

export const ABZUG_ERSTATTUNG_SCHALTER = "lohn:abzug_erstattung_1224";
export const erstattungAn = () => { try { return schalterAn(ABZUG_ERSTATTUNG_SCHALTER) === true; } catch { return false; } };

/** Was für diese Person zu viel abgezogen ist : das Plus am Konto, höchstens so viel, wie bestätigte Lohnabzüge noch tragen.
 *  Eine aufgerechnete Rückzahlung zählt nicht (sie hat nie das Konto bewegt). Rückgabe { betrag, zeilen: [{ l, frei }] }. */
export function zuVielAbgezogen(S, maId) {
  const saldo = saldoAus(((S && S.bewegungen) || []).filter((b) => b && b.maId === maId));
  const zeilen = ((S && S.lohnabzuege) || [])
    .filter((l) => l && maId && l.maId === maId && l.status === "bestaetigt" && !l.rueckzahlungId && +l.betrag > 0)
    .map((l) => ({ l, frei: rund2(+l.betrag - erstattetSumme(l)) })).filter((z) => z.frei > 0)
    .sort((a, b) => String(b.l.bestaetigtAm || "").localeCompare(String(a.l.bestaetigtAm || "")));
  return { betrag: Math.max(0, rund2(Math.min(saldo, zeilen.reduce((s, z) => s + z.frei, 0)))), zeilen };
}

const glockeId = (maId, betrag) => `ks-abzug-zu-viel:${maId}:${Math.round(betrag * 100)}`;
/** Die Glocke an den Lohn, oder null. Gleicher Betrag = dieselbe Glocke. */
export function zuVielGlocke(S, maId) {
  const { betrag, zeilen } = zuVielAbgezogen(S, maId);
  if (!(betrag > 0)) return null;
  const l = zeilen[0].l;
  return { an: "dispo:lohn", typ: "kraftstoff_lohnabzug", prioritaet: "wichtig", id: glockeId(maId, betrag),
    titel: "Zu viel vom Lohn abgezogen",
    text: `${l.maName || l.maId}: Ein Tankbeleg wurde nach dem Abzug korrigiert. ${euro(betrag)} sind zu viel abgezogen (Abzug ${euro(l.betrag)}, Lohn ${l.monat}). Bitte prüfen und entscheiden, wie die Person das Geld zurückbekommt. Von selbst passiert nichts.`,
    ziel: { view: "lohn" } };
}

/** Alle Personen mit zu viel abgezogenem Geld (Liste für den Schirm des Lohns). */
export function zuVielListe(S) {
  return [...new Set(((S && S.lohnabzuege) || []).map((l) => l && l.maId).filter(Boolean))]
    .map((maId) => { const z = zuVielAbgezogen(S, maId); return { maId, betrag: z.betrag, maName: z.zeilen.length ? z.zeilen[0].l.maName || maId : maId }; })
    .filter((x) => x.betrag > 0);
}

/** DIE PORTE, in der Reihe von state:fuelreq. Rechnet selbst neu : der zweite Klick (oder die zweite Person) findet nichts
 *  mehr und wird abgewiesen. Monat : der erste, der weder abgeschlossen noch für diese Person freigegeben ist. */
export async function abzugErstattenRoh({ maId, betrag, bearbeiter = null, rolle = null, schreibRechte = null } = {}, H) {
  if (!erstattungAn()) throw new Error("„Zu viel abgezogen: zurückzahlen“ ist nicht eingeschaltet");
  const rf = H.rechtFehler(rolle, schreibRechte); if (rf) throw new Error(rf);
  const S = H.norm(await H.sGet(H.KEY, null));
  const z = zuVielAbgezogen(S, maId);
  if (!(z.betrag > 0)) throw new Error("Es ist nichts mehr zurückzuzahlen. Vielleicht wurde das Geld gerade schon zurückgegeben. Bitte neu laden.");
  if (rund2(+betrag) !== z.betrag) throw new Error(`Der Betrag hat sich geändert (jetzt ${euro(z.betrag)}). Bitte neu laden und noch einmal prüfen.`);
  const gewuenscht = H.monatHeute(), zu = await H.freigabeSperre(gewuenscht, maId, true); if (zu) throw new Error(zu);
  const monat = await H.ersterOffenerMonat(gewuenscht, maId);
  await H.monatsTor(monat);
  const am = new Date().toISOString(), neu = new Map(), gegen = []; let rest = z.betrag;
  for (const { l, frei } of z.zeilen) {
    const teil = rund2(Math.min(rest, frei)); if (!(teil > 0)) break;
    rest = rund2(rest - teil);
    neu.set(l.id, { ...l, erstattungen: [...(l.erstattungen || []), { id: H.uid(), monat, betrag: teil, von: bearbeiter, am }] });
    gegen.push({ id: H.uid(), maId, betrag: -teil, grund: "lohnabzug_storno", refId: l.id, notiz: `Zu viel abgezogen (Lohn ${l.monat}) — zurück mit Lohn ${monat}`, zugeordnetVon: bearbeiter, zugeordnetAm: am, createdAt: am });
  }
  await H.sSet(H.KEY, { ...S, bewegungen: [...S.bewegungen, ...gegen], lohnabzuege: S.lohnabzuege.map((l) => neu.get(l.id) || l) });
  const name = z.zeilen[0].l.maName || maId;
  await H.glockeWeg(glockeId(maId, z.betrag));
  await H.melde({ an: "ma:" + maId, typ: "kraftstoff_lohnabzug", prioritaet: "wichtig", id: `ks-abzug-zurueck:${gegen[0].id}`, titel: "Geld zurück mit dem Lohn",
    text: `${euro(z.betrag)} wurden zu viel abgezogen. Du bekommst sie mit dem Lohn ${monat} zurück.`, ziel: { tab: "antr", bereich: "kraftstoff" } });
  await H.logEreignis({ domaene: "kraftstoff", aktion: "lohnabzug_erstattet", akteur: bearbeiter || "Lohn", rolle: rolle || null, ref: [...neu.keys()].join(","), vorher: "bestaetigt", nachher: "bestaetigt",
    grund: "Beleg nach dem Lohnabzug korrigiert", details: { mitarbeiter: name, betrag: euro(z.betrag), monat, abzuege: [...neu.values()].map((l) => l.monat), wer: bearbeiter } });
  return { maId, betrag: z.betrag, monat };
}
