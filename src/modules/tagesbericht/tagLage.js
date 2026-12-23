// ============================================================
//  A2-TERRAIN · 23.12.2026 — INFO-STANDARD (ordre du Chef) : CE QUI COMPTE D'ABORD DANS « MEIN TAGESBERICHT ».
//
//  Clé `tagesbericht:lage_zuerst_1223`, livrée AUS (fiche docs/schalter/tagesbericht-lage-zuerst-1223.md).
//  Rien n'est lu en plus : le rapport déjà à l'écran et les étapes déjà lues par « Meine Ablauf-Schritte ».
//  Un jour « offen » est celui de `wocheAnsicht` (la même règle que la semaine à l'écran) ; aujourd'hui n'est jamais un retard.
//  Un jour hors de ce qui a été lu n'est ni « erfasst » ni « offen » : on ne le compte pas.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { berlinTagPlus } from "../../lib/dates.js";
import { wocheAnsicht, wocheVon } from "./kalenderZustand.js";

export const TAG_LAGE_SCHALTER = "tagesbericht:lage_zuerst_1223";
export function tagLageAn() { try { return schalterAn(TAG_LAGE_SCHALTER) === true; } catch { return false; } }

const T = (x) => String(x ?? "").trim();
const de = (t) => T(t).slice(0, 10).split("-").reverse().join(".");
const TAGE = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"];

/** @param bericht le rapport lu ; null = pas lu → null. @param gelesen { von, bis } ce que la lecture couvre.
 *  @param schritte les étapes ouvertes ; null = pas (encore) lues ou lecture tombée : la phrase n'en dit rien. */
export function tagLage({ bericht, heute, gelesen, schritte = null }) {
  if (!bericht || !gelesen || heute < gelesen.von || heute > gelesen.bis) return null;
  const montag = wocheVon(heute)[0].datum, vorige = berlinTagPlus(montag, -7), ab = vorige < gelesen.von ? gelesen.von : vorige;
  const woche = [...(ab < montag ? wocheAnsicht(bericht, vorige, heute).tage : []), ...wocheAnsicht(bericht, heute, heute).tage].filter((t) => t.datum >= ab);
  const fehlt = woche.filter((t) => t.zustand === "offen" && t.datum < heute), jetzt = woche.find((t) => t.datum === heute);
  const punkte = [];
  if (fehlt.length) punkte.push({ id: "tage", gruppe: "heute", anzahl: fehlt.length, einheit: fehlt.length === 1 ? "Tag" : "Tage",
    was: fehlt.length === 1 ? "Ein Arbeitstag ohne Eintrag" : `${fehlt.length} Arbeitstage ohne Eintrag`, wen: "Dich, nur deinen eigenen Bericht", seit: fehlt[0].datum, bis: "heute und später nachtragbar, keine feste Frist",
    warum: "Kein Text und kein Status wie Urlaub oder Krank eingetragen", folge: `${fehlt.length === 1 ? "Der Tag zählt" : "Die Tage zählen"} in Woche, Monat und Jahr als nicht erfasst`,
    tun: { text: `${TAGE[fehlt[0].wt]}, ${de(fehlt[0].datum)} nachtragen`, dran: "du", ziel: { tag: fehlt[0].datum } }, woher: `aus deinem Tagesbericht, ${de(ab)} bis ${de(heute)}`,
    eintraege: fehlt.map((t) => ({ id: t.datum, text: `${TAGE[t.wt]}, ${de(t.datum)}`, ziel: { tag: t.datum } })) });
  for (const z of schritte || []) {
    const frist = T(z.aufgabe.deadline).slice(0, 10), n = z.naechster, wer = n && (T(n.funktion_name) || T(n.funktion_id));
    punkte.push({ id: `schritt-${z.aufgabe.id}`, gruppe: frist && frist <= heute ? "heute" : frist && frist <= berlinTagPlus(montag, 6) ? "woche" : "spaeter", bisZeit: frist,
      was: T(z.schritt.titel), wen: [T(z.name), T(z.anlass)].filter(Boolean).join(" · "), seit: "", bis: !frist ? "" : frist < heute ? `überfällig seit ${de(frist)}` : de(frist),
      warum: `Schritt ${z.nr} von ${z.anzahl} im Ablauf ist noch nicht als erledigt gemeldet`, folge: wer ? `Der nächste Schritt bei ${wer} beginnt nicht` : "Der Ablauf wird nicht fertig",
      tun: { text: "Zum Schritt", dran: "du", ziel: { schritt: String(z.aufgabe.id) } }, woher: `aus dem Ablauf ${T(z.name)}` });
  }
  const s = (schritte || []).length, frei = !jetzt || jetzt.zustand === "frei";
  return { punkte, satz: [
    frei ? "Heute ist kein Arbeitstag." : jetzt.zustand === "erfasst" ? "Heute ist eingetragen." : "Für heute ist noch nichts eingetragen.",
    fehlt.length ? `Seit ${de(ab)} ${fehlt.length === 1 ? "fehlt ein Arbeitstag" : `fehlen ${fehlt.length} Arbeitstage`}.` : `Seit ${de(ab)} fehlt kein Arbeitstag.`,
    schritte == null ? "" : s ? `${s === 1 ? "Ein Ablauf-Schritt wartet" : `${s} Ablauf-Schritte warten`} auf dich.` : "" ].filter(Boolean).join(" ") };
}
