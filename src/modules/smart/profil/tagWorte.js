// Z4 · 23.12.2026 — les petits mots du jour, sortis de rechner.js et tag.js tels quels. La carte du soir du Mitarbeiter (MaAbend) n'a besoin que d'eux ;
// pris là-bas, ils faisaient descendre sur son téléphone les compteurs du bureau et tout le savoir de l'assistant. N'IMPORTE RIEN.
const TAGE = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const txt = (v) => String(v == null ? "" : v).trim();
export function tagKurz(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(txt(iso));
  return m ? `${TAGE[new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])).getUTCDay()]} ${m[3]}.${m[2]}.` : "";
}
export function plusTage(iso, n) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(txt(iso));
  return m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3] + n)).toISOString().slice(0, 10) : "";
}
export const ABEND_AB = 16;
export function berlinStunde(jetzt) {
  return +new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", hourCycle: "h23" }).formatToParts(jetzt).find((x) => x.type === "hour").value;
}
