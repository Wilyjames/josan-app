// ============================================================
//  LEISTUNGSNACHWEISE · AUSGABE UND RÜCKGABE, je Baustelle und KW.
//
//  Inhaber, 31.10.2026 (~09:12Z, laut Auftrag des Koordinators) : « Pareil
//  pour les Leistungsnachweis. Il n'y a pas un coin où … on voit les Rückgabe
//  de Leistungsnachweis. Et ça doit être par Kalenderwoche. »
//
//  WAS HIER AUSGABE UND RÜCKGABE IST (ENTSCHIEDEN, K1-AUSGABE-RUECKGABE) :
//   · AUSGABE  = je Baustellenbox und Woche die LN-Pflicht, an Sakra/MA
//                ausgegeben (`lnBaustellenboxen`, nachweispflichtig). Sie ist
//                « noch draußen », solange nichts zurück ist (`angefordert`),
//                « zur Unterschrift », wenn der LN digital vorbereitet ist
//                (`abgeleitet`), und wieder offen, wenn die Rückgabe
//                abgelehnt wurde.
//   · RÜCKGABE = der ausgefüllte/unterschriebene LN, der zurückgekommen ist :
//                `eingereicht` (zu prüfen), `abgelehnt`, `akzeptiert`,
//                `unterschrieben`.
//  Gelesen wird NUR, was `lnBaustellenboxen` schon liest (dieselbe Regel wie
//  der Reiter « Ohne LN (Zeitraum) ») ; keine zweite Statusregel, nichts wird
//  geschrieben. Die Woche einer Box ist die ihres Wochenblatts, als
//  Hausschlüssel `kwSchluessel(kwVon(week.monday))`.
// ============================================================
import { lnBaustellenboxen } from "./management.js";
import { LN_QUELLE_META } from "./logic.js";
import { kwVon, kwSchluessel, datumDe } from "../gemeinsam/modulNavigation.js";

export const LN_ZURUECK = Object.freeze(["eingereicht", "akzeptiert", "unterschrieben"]);
export const LN_RUECKGABE = Object.freeze(["eingereicht", "abgelehnt", "akzeptiert", "unterschrieben"]);

const AUSGABE_MARKE = {
  angefordert: { text: "noch draußen", ton: "amber" },
  abgeleitet: { text: "zur Unterschrift", ton: "blue" },
  abgelehnt: { text: "abgelehnt · erneut offen", ton: "red" },
  zurueck: { text: "zurück", ton: "green" },
};
const RUECKGABE_MARKE = {
  eingereicht: { text: "zu prüfen", ton: "blue" },
  abgelehnt: { text: "abgelehnt", ton: "red" },
  akzeptiert: { text: "angenommen", ton: "green" },
  unterschrieben: { text: "unterschrieben", ton: "green" },
};

function quelleWort(box) {
  if (box.quelle === "plan") return "digital (App)";
  if (!box.quelle) return box.lnStatus === "akzeptiert" ? "Haken im Plan" : "";
  return (LN_QUELLE_META[box.quelle] || {}).label || box.quelle;
}

function zeitraum(box) {
  const a = datumDe(box.von), b = datumDe(box.bis);
  if (!a) return "";
  return a === b ? a : `${a.slice(0, 6)}–${b.slice(0, 6)}`;
}

/** Ausgabe-, Rückgabe- und MA-Liste aus allen Wochenblättern. `weeks` =
 *  data.weeks ; `undefined`, wenn nicht gelesen. */
export function lnAusgabeRueckgabe(weeks, lnState = {}, sd = null, dokumente = null) {
  if (!Array.isArray(weeks)) return undefined;
  const ausgabe = [], rueckgabe = [], maAnfragen = [];
  for (const week of weeks) {
    if (!week || !week.blocks) continue;
    const k = kwVon(week.monday);
    const kws = k ? [kwSchluessel(k)] : [];
    for (const box of lnBaustellenboxen(week, lnState || {}, sd, dokumente)) {
      if (!box.nachweisPflichtig) continue;
      const st = box.lnStatus;
      const zurueck = LN_ZURUECK.includes(st);
      const basis = { baustelle: box.title, datum: box.von, kws, lnStatus: st, box, ohneDatum: true };
      const titel = `LN ${zeitraum(box)}`.trim();
      const meta = [box.kunde, box.anr].filter(Boolean);
      ausgabe.push({
        ...basis, id: `a:${box.key}`, titel,
        meta: [...meta, box.sakra ? `Sakra ${box.sakra}` : ""].filter(Boolean),
        marke: zurueck ? AUSGABE_MARKE.zurueck : (AUSGABE_MARKE[st] || AUSGABE_MARKE.angefordert),
        offen: !zurueck, status: zurueck ? "zurueck" : "offen",
      });
      if (LN_RUECKGABE.includes(st)) {
        const q = quelleWort(box);
        rueckgabe.push({
          ...basis, id: `r:${box.key}`, titel,
          meta: [...meta, q ? `Quelle: ${q}` : ""].filter(Boolean),
          marke: RUECKGABE_MARKE[st], status: st === "eingereicht" ? "offen" : "erledigt",
        });
        if (st === "eingereicht" && box.quelle === "mitarbeiter") {
          maAnfragen.push({ ...basis, id: `m:${box.key}`, titel, meta: [...meta, "vom Mitarbeiter eingereicht"], marke: RUECKGABE_MARKE.eingereicht });
        }
      }
    }
  }
  return { ausgabe, rueckgabe, maAnfragen };
}
