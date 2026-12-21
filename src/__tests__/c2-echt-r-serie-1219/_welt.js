// C2-ECHT-R-SERIE (I161) — aide de banc : des états « déjà chargés » RÉALISTES et INVENTÉS (aucune personne réelle),
// au format que l'app dépose dans appStand (weeks compactées, sd, verf, qualis, antraege…). Rien n'est lu de la paie.
// Codes de fonction de la maison : SIPO → 100, SAKRA → 150 (normFunktion).
export const MONTAG = { KW51: "2026-12-14T11:00:00.000Z", KW52: "2026-12-21T11:00:00.000Z" };
const TAGE = { KW51: ["2026-12-14", "2026-12-15", "2026-12-16", "2026-12-17", "2026-12-18", "2026-12-19", "2026-12-20"],
  KW52: ["2026-12-21", "2026-12-22", "2026-12-23", "2026-12-24", "2026-12-25", "2026-12-26", "2026-12-27"] };
/** Un Kasten : `tage` = [[jour 0-6, "hh:mm-hh:mm"]], `leute` = [[funktion, [kürzel, id] | null]] (null = poste ouvert). */
export function kasten(titel, tage, leute, soll = null) {
  const days = Array.from({ length: 7 }, () => ({}));
  const titles = Array(7).fill("");
  for (const [t, uhr] of tage) { days[t] = { uhrzeit: uhr }; titles[t] = titel; }
  const zaehl = {};
  for (const [f] of leute) zaehl[f] = (zaehl[f] || 0) + 1;
  return { titles, days, soll: soll || Object.entries(zaehl).map(([funktion, anzahl]) => ({ funktion, anzahl })),
    pers: leute.map(([funktion, wer]) => ({ perDay: Array.from({ length: 7 }, (_, i) => {
      if (!tage.some(([t]) => t === i)) return {};
      const w = typeof wer === "function" ? wer(i) : wer;
      return w ? { gemeldet: w[0], maId: w[1], funktion } : { funktion };
    }) })) };
}
export const woche = (kw, blocks) => ({ tag: `${kw}-2026`, monday: MONTAG[kw], blocks });
export const P = (n) => [`MA-${String(n).padStart(2, "0")}`, `e${String(n).padStart(2, "0")}`];
/** verf : { id: { tag: "ja"|"nein" } } — `frei` = { n: [jours 0-6] } ; les autres jours « nein ». */
export function verfuegbar(kw, frei) {
  const v = {};
  for (const [n, tage] of Object.entries(frei)) v[P(n)[1]] = Object.fromEntries(TAGE[kw].map((d, i) => [d, tage.includes(i) ? "ja" : "nein"]));
  return v;
}
export const quali = (n, name, ablauf = "2027-06-30") => ({ maId: P(n)[1], name: `Prüfungsschein ${name}`, ablauf });
/** L'état complet. `weeks` : liste de semaines ; `week` : celle montrée. */
export function stand({ weeks, week = weeks[weeks.length - 1], personen, verf, qualis, antraege = [], ...extra }) {
  return { weeks, week, sd: { mitarbeiter: personen.map((n) => ({ id: P(n)[1], name: `Person ${P(n)[0]}`, kuerzel: P(n)[0] })) },
    verf, antraege, qualis, ...extra };
}
