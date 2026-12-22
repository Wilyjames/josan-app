// EINSTELLEN EINFACH 1222 — une ligne sous chaque réglage : son origine, sa date, le responsable. PUR.
import { DROLE_LABEL } from "../../../../../lib/roles.js";

const TAG = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric" });
/** D'où vient la valeur, depuis quand, et qui doit réagir (AU-9.4). Rien de lu : rien de dit. */
export function herkunftText(r) {
  const h = r.heute || {}, d = h.seit ? new Date(h.seit) : null, wer = ["frist", "soll", "profilziel"].includes(r.art) ? (r.orte || []).map((o) => /^prof\.(.+)$/.exec(o)).filter(Boolean).map((m) => DROLE_LABEL[m[1]]).filter(Boolean)[0] : null;
  return [h.herkunft && h.herkunft.text ? `${h.herkunft.text}${d && !Number.isNaN(d.getTime()) ? `, seit ${TAG.format(d)}` : ""}` : "", wer ? `Zuständig: ${wer}` : ""].filter(Boolean).join(" · ");
}
