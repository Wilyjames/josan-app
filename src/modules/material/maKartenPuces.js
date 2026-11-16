// MA v22 · t-1 — les puces de la carte « Noch bei mir » : « zurück bis <date> » et
// « Abholung angefragt » (maquette : .mtc-m i.due / i.abh). LECTURE SEULE : deux champs
// OPTIONNELS de la position (rueckgabeBis, abholungAngefragt). Rien ne les écrit
// aujourd'hui (côté Dispo / Material-Manager en pause) : sans champ, aucune puce.
const TAGE = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];

function berlinTeile(iso) {
  const d = new Date(iso);
  if (!iso || Number.isNaN(d.getTime())) return null;
  const f = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", weekday: "short" })
    .formatToParts(d);
  const get = (t) => (f.find((p) => p.type === t) || {}).value;
  const wd = TAGE.find((t) => String(get("weekday")).startsWith(t));
  return { wd: wd || "", tag: get("day"), monat: get("month") };
}

export function kartenPuces(m) {
  const out = [];
  if (!m) return out;
  const t = berlinTeile(m.rueckgabeBis);
  if (t) out.push({ art: "frist", text: `zurück bis ${t.wd}., ${t.tag}.${t.monat}.`, ton: "amber" });
  if (m.abholungAngefragt === true) out.push({ art: "abh", text: "Abholung angefragt", ton: "blue" });
  return out;
}
