// ============================================================
//  23.12.2026 (Chef, Prod, Telefon) — EINE FRIST, DIE NUR DIE WACHE ZEIT ZÄHLT.
//
//  « Ce message d'erreur est toujours là à l'ouverture de la page » : « Quelle fehlt : Verwaltung ». Gemessen in der Produktion, Telefon,
//  kein einziger gescheiterter Abruf : der Server hatte in 0,1 s geantwortet. Aber das Telefon rechnete beim Start 2 bis 3 s am Stück ; in dieser
//  Zeit läuft setTimeout weiter ab, die Antwort liegt schon da und wird erst danach zugestellt. Die Frist war abgelaufen, die App meldete einen
//  Ausfall, den es nicht gab.
//  Hier zählt je Schlag höchstens HOECHSTENS_MS : ein Stillstand von 3 s kostet die Frist eine halbe Sekunde. Ein Server, der wirklich nicht
//  antwortet, wird genauso sicher bemerkt, denn dann schlägt die Uhr normal. Eine Lücke über SCHLAF_MS ist kein Rechnen, sondern ein schlafendes
//  Telefon (Tasche, anderer Tab) : sie zählt ganz, damit eine tote Leitung beim Aufwachen sofort auffällt wie bisher.
//  EINE Uhr für alle offenen Fristen (beim Start sind es Dutzende). Blatt : kein Import.
// ============================================================
export const TAKT_MS = 250;
export const HOECHSTENS_MS = 500;
export const SCHLAF_MS = 15000;

const offen = new Set();   // { rest, fn }
let uhr = null; let zuletzt = 0;

function abrechnen(mindestens = 0) {
  const n = Date.now(), luecke = Math.max(n - zuletzt, mindestens), d = luecke > SCHLAF_MS ? luecke : Math.min(luecke, HOECHSTENS_MS); zuletzt = n;
  if (d > 0) for (const e of offen) e.rest -= d;
}
function stellen() {
  if (uhr !== null) { clearTimeout(uhr); uhr = null; }
  if (!offen.size) return;
  let ms = TAKT_MS; for (const e of offen) if (e.rest < ms) ms = e.rest;
  ms = Math.max(0, ms);
  uhr = setTimeout(() => {
    uhr = null; abrechnen(ms);
    const faellig = [...offen].filter((e) => e.rest <= 0); for (const e of faellig) offen.delete(e);
    stellen();
    for (const e of faellig) { try { e.fn(); } catch (x) { console.error(x); } }
  }, ms);
}

/** Ruft `fn` nach `ms` wacher Zeit. Gibt die Abmeldung zurück. */
export function wachFrist(fn, ms) {
  if (offen.size) abrechnen(); else zuletzt = Date.now();
  const e = { rest: Math.max(0, Number(ms) || 0), fn }; offen.add(e); stellen();
  return () => { if (!offen.delete(e)) return; if (!offen.size) stellen(); };
}
/** Nur für Bänke : wie viele Fristen laufen. */
export const _offeneFristen = () => offen.size;
