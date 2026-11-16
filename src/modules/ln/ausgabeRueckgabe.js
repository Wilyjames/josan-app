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
//
//  DER STAND, EIN WORTSCHATZ FÜR BEIDE SEITEN (DELTA K1-BAU-AR2, Auflage (1)
//  aus #43 6542130872) — derselbe wie Kraftstoff und Material :
//    offen     — nichts zurück (`angefordert`, `abgeleitet`) oder die
//                Rückgabe abgelehnt, die Pflicht ist wieder offen ;
//    zurueck   — zurück, zu prüfen (`eingereicht`) ;
//    erledigt  — angenommen oder unterschrieben.
//  Ausgabe und Rückgabe EINER Box tragen denselben Stand : der eine Filter der
//  Ordnungsleiste zeigt auf beiden Seiten dieselben Boxen.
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

/** Der Stand einer LN-Box : « offen » | « zurueck » | « erledigt ». */
export function lnStand(lnStatus) {
  if (lnStatus === "eingereicht") return "zurueck";
  if (lnStatus === "akzeptiert" || lnStatus === "unterschrieben") return "erledigt";
  return "offen";
}

/** Die Stand-Knöpfe der Ordnungsleiste, derselbe Wortschatz für beide Spalten (wie Kraftstoff, Material). */
export const LN_AR_STAND = Object.freeze({ id: "status", label: "Stand", optionen: Object.freeze([
  Object.freeze({ wert: "offen", label: "offen" }),
  Object.freeze({ wert: "zurueck", label: "zurück · zu prüfen" }),
  Object.freeze({ wert: "erledigt", label: "erledigt" }),
]) });

/** Die Worte des Reiters. Unter einem Stand- oder Baustellenfilter behauptet
 *  der Leertext keine Wochen-Tatsache (#43 6542130872, Auflage 1). */
export function lnArWorte(filter = {}) {
  const gefiltert = !!(filter && (String(filter.status || "").trim() || String(filter.baustelle || "").trim()));
  return {
    ausgabeUnter: "LN-Pflicht je Baustelle und Leistungszeitraum (Periodizität des Kunden), an Sakra/MA ausgegeben.",   // AUD-D08-422 (04.11.2026)
    rueckgabeUnter: "Ausgefüllt oder unterschrieben zurück: zu prüfen, angenommen, abgelehnt.",
    leerAusgabe: gefiltert ? "Kein ausgegebener LN passt zu dieser Auswahl." : "In dieser Woche ist kein LN ausgegeben.",
    leerRueckgabe: gefiltert ? "Kein zurückgekommener LN passt zu dieser Auswahl." : "In dieser Woche ist noch kein LN zurückgekommen.",
  };
}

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
      const zurueck = LN_ZURUECK.includes(st), stand = lnStand(st);
      const basis = { baustelle: box.title, datum: box.von, kws, lnStatus: st, box, ohneDatum: true };
      const titel = `LN ${zeitraum(box)}`.trim();
      const meta = [box.kunde, box.anr].filter(Boolean);
      ausgabe.push({
        ...basis, id: `a:${box.key}`, titel,
        meta: [...meta, box.sakra ? `Sakra ${box.sakra}` : ""].filter(Boolean),
        marke: zurueck ? AUSGABE_MARKE.zurueck : (AUSGABE_MARKE[st] || AUSGABE_MARKE.angefordert),
        offen: !zurueck, status: stand,
      });
      if (LN_RUECKGABE.includes(st)) {
        const q = quelleWort(box);
        rueckgabe.push({
          ...basis, id: `r:${box.key}`, titel,
          meta: [...meta, q ? `Quelle: ${q}` : ""].filter(Boolean),
          marke: RUECKGABE_MARKE[st], status: stand,
        });
        if (st === "eingereicht" && box.quelle === "mitarbeiter") {
          maAnfragen.push({ ...basis, id: `m:${box.key}`, titel, meta: [...meta, "vom Mitarbeiter eingereicht"], marke: RUECKGABE_MARKE.eingereicht });
        }
      }
    }
  }
  return { ausgabe, rueckgabe, maAnfragen };
}

/** REV-LN 1111 · P062-7 — les Rückgaben « zu prüfen » de la semaine AFFICHÉE
 *  (la vue « Ausgabe · Rückgabe » s'ouvre sur elle) et celles des AUTRES
 *  semaines, comptées à part : le badge dit ce que la vue ouverte montre. */
export function rueckgabeZuPruefen(rueckgabe, monday) {
  const k = kwVon(monday), s = k ? kwSchluessel(k) : null;
  let hier = 0, andere = 0;
  for (const e of Array.isArray(rueckgabe) ? rueckgabe : []) {
    if (!e || e.status !== "zurueck") continue;
    if (s && Array.isArray(e.kws) && e.kws.includes(s)) hier++; else andere++;
  }
  return { hier, andere };
}
