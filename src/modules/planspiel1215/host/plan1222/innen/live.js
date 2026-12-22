// C2-PLAN-QUELLEN 1222 — l'état live du Zwilling dans SON bâtiment (clé fix:planspiel_innen_grund_1222).
// La ville a déjà lu netz_zwilling_verlauf (28 jours) : aucun appel de plus. Des nombres et des dates, pour tout le réseau ;
// la paie n'est jamais comptée, une Aktion d'essai non plus ; une liste que le serveur ne rend pas est dite, jamais 0.
export const LIVE_TAGE = 28;
const SCHUTZ = /(lohn|loehne|paie|vorschuss|abwesen|krank|urlaub)/i;
const obj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
const ms = (v) => { const t = Date.parse(v || ""); return Number.isFinite(t) ? t : null; };
const TAG = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric" });
const wort = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;

/** La phrase, ou null si rien n'est lu. */
export function liveSatz(verlauf) {
  if (!obj(verlauf) || verlauf.fehler) return null;
  const l = (k, f) => (Array.isArray(verlauf[k]) ? verlauf[k].filter((z) => obj(z) && f(z) && !SCHUTZ.test(`${z.ablauf_id || ""} ${z.signal || ""} ${z.quelle || ""}`)) : null);
  const vs = l("vorschlaege", () => true), vg = l("vorgaenge", () => true), ak = l("aktionen", (z) => z.simuliert !== true && !!z.erledigt_am);
  if (!vs && !vg && !ak) return null;
  const offen = vg ? vg.filter((z) => z.stand === "offen").length : null;
  const teile = [vs && vs.length ? wort(vs.length, "Vorschlag", "Vorschläge") : null,
    vg && vg.length ? `${wort(vg.length, "Vorgang", "Vorgänge")}${offen ? ` (davon ${offen} offen)` : ""}` : null,
    ak && ak.length ? wort(ak.length, "ausgeführte Aktion", "ausgeführte Aktionen") : null].filter(Boolean);
  const fehlt = [!vs && "Vorschläge", !vg && "Vorgänge", !ak && "Aktionen"].filter(Boolean);
  const letzte = [...(vs || []).map((z) => ms(z.erstellt_am)), ...(vg || []).flatMap((z) => [ms(z.eroeffnet_am), ms(z.geschlossen_am)]), ...(ak || []).map((z) => ms(z.erledigt_am))].filter((t) => t != null);
  return [`Live-Zustand des ganzen Netzes, letzte ${LIVE_TAGE} Tage: ${teile.length ? teile.join(", ") : "nichts gelaufen"}.`,
    letzte.length ? `Zuletzt am ${TAG.format(letzte.reduce((a, b) => Math.max(a, b)))}.` : "",
    fehlt.length ? `${fehlt.join(" und ")}: nicht gelesen.` : ""].filter(Boolean).join(" ");
}
