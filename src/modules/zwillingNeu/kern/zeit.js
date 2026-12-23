// ZWILLING NEU — jours et heures de la liste, à Berlin, en « TT.MM.JJJJ ». PUR.
const WT = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const FMT = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", hour12: false, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" });
/** Un instant → { tag, uhr } à Berlin. */
export function berlinJetzt(ms) { const p = {}; for (const x of FMT.formatToParts(new Date(ms))) p[x.type] = x.value; return { tag: `${p.year}-${p.month}-${p.day}`, uhr: `${p.hour === "24" ? "00" : p.hour}:${p.minute}` }; }
/** Ce que l'app écrit d'un jour (ISO, instant, « 05.10.2026 », « 05.10.26 ») → « AAAA-MM-JJ », sinon null. Un instant avec fuseau se lit à Berlin. */
export function isoTag(v) {
  const t = String(v ?? "").trim(); let m;
  if (/^\d{4}-\d{2}-\d{2}T.*(Z|[+-]\d{2}:?\d{2})$/.test(t)) { const ms = Date.parse(t); return Number.isFinite(ms) ? berlinJetzt(ms).tag : null; }
  if ((m = /^(\d{4}-\d{2}-\d{2})/.exec(t))) return m[1];
  if ((m = /^(\d{1,2})\.(\d{1,2})\.(\d{4}|\d{2})/.exec(t))) return `${m[3].length === 2 ? `20${m[3]}` : m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`;
  return null;
}
/** Une heure écrite sans fuseau (« 2030-01-09T21:00 ») est une heure de Berlin, quelle que soit la machine : son instant en ISO. Le reste passe tel quel. */
export function berlinInstant(v) {
  const t = String(v ?? "").trim(); if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/.test(t)) return v ?? null;
  const alsUtc = Date.parse(`${t}Z`), versatz = (ms) => { const b = berlinJetzt(ms); return Date.parse(`${b.tag}T${b.uhr}:00Z`) - Math.floor(ms / 6e4) * 6e4; };
  let ms = alsUtc - versatz(alsUtc); ms = alsUtc - versatz(ms); return new Date(ms).toISOString();
}
export const deTag = (iso) => (iso ? iso.split("-").reverse().join(".") : null);
export const tagePlus = (iso, n) => new Date(Date.parse(`${iso}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
/** Jusqu'à quand, court : « heute, 14:00 Uhr », « morgen », « 28.12.2026 ». */
export function bisText(v, heute) {
  const iso = isoTag(v); if (!iso) return null;
  const uhr = (/, (\d{2}:\d{2}) Uhr$/.exec(wannText(v, null) || "") || [])[1], tag = iso === heute ? "heute" : iso === tagePlus(heute, 1) ? "morgen" : deTag(iso);
  return uhr ? `${tag}, ${uhr} Uhr` : tag;
}
/** Une échéance écrite par bisText est-elle passée ? « heute », « morgen » : non. */
export const vorbei = (bis, heute) => { const iso = isoTag(bis); return !!iso && iso < heute; };
/** « Bis: » devant une date passée ne dit pas que c'est en retard (réception h98, point 6). */
export const bisKopf = (e, sonst = "Bis:") => (e.vorbei || (e.seit && e.seit === e.tag) ? "Überfällig seit:" : sonst);
/** « Mi 23.12.2026 » */
export const tagWort = (iso) => (iso ? `${WT[new Date(`${iso}T12:00:00Z`).getUTCDay()]} ${deTag(iso)}` : null);
/** « Mi 23.12.2026, 21:35 Uhr » ; sans heure connue : le jour seul ; sans jour : null. */
export function wannText(beginn, tag) {
  const b = String(beginn ?? "").trim(), iso = isoTag(b) || isoTag(tag); if (!iso) return null;
  const uhr = /T.*(Z|[+-]\d{2}:?\d{2})$/.test(b) && Number.isFinite(Date.parse(b)) ? berlinJetzt(Date.parse(b)).uhr : (/(?:T|^)(\d{2}:\d{2})/.exec(b) || [])[1];
  return `${tagWort(iso)}${uhr ? `, ${uhr} Uhr` : ""}`;
}
