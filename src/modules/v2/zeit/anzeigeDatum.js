// ============================================================
//  V2 · zeit/anzeigeDatum.js (compte 2, I158 C2-REGLES-ECRAN, 19.12.2026) — règle d'écran n° 4 du Chef : aucune date
//  ISO à l'écran, TT.MM.JJJJ. Rend un texte où chaque date ISO est écrite à l'allemande :
//   « 2026-12-18 »                → « 18.12.2026 »
//   « 2026-12-18 21:50 UTC »      → « 18.12.2026, 22:50 »   (instant avec fuseau : heure de Berlin)
//   « 2026-12-18T21:50:00Z »      → « 18.12.2026, 22:50 »
//   « 2026-12-18 21:50 » (sans fuseau) → « 18.12.2026 21:50 »
//  Le reste du texte est rendu tel quel. Pur, sans lookbehind. Valeur absente → « nicht gelesen ».
// ============================================================
const ISO = /\b(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::\d{2}(?:\.\d+)?)?(?:\s?(Z|UTC|[+-]\d{2}:?\d{2})(?![\w:]))?)?/g;

const berlin = (ms) => {
  const t = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
    .formatToParts(new Date(ms)).reduce((a, p) => ({ ...a, [p.type]: p.value }), {});
  return `${t.day}.${t.month}.${t.year}, ${t.hour}:${t.minute}`;
};

export function anzeigeDatum(wert) {
  if (wert == null || wert === "") return "nicht gelesen";
  return String(wert).replace(ISO, (alles, j, m, t, hh, mm, zone) => {
    if (hh == null) return `${t}.${m}.${j}`;
    if (zone == null) return `${t}.${m}.${j} ${hh}:${mm}`;
    const off = zone === "Z" || zone === "UTC" ? "Z" : zone.length === 5 ? `${zone.slice(0, 3)}:${zone.slice(3)}` : zone;
    const ms = Date.parse(`${j}-${m}-${t}T${hh}:${mm}:00${off}`);
    return Number.isNaN(ms) ? `${t}.${m}.${j} ${hh}:${mm}` : berlin(ms);
  });
}
