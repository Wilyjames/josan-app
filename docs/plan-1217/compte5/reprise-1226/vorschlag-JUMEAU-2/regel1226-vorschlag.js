// WER IST DA? · DIE EINE REGEL — Vorschlag von JUMEAU-2 für SMART-2 (26.12.2026), nach VERFUEGBARKEIT-FORM-1226.md. SMART-2 entscheidet; Ziel: src/lib/verfuegbarkeit/regel1226.js
const T = (x) => String(x ?? "").trim();
const montagVon = (t) => { const d = new Date(`${t}T12:00:00Z`); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10); };
export function werIstDa({ maId, tag, zeilen, maWort, urlaub, krank, austritt }) {
  const mo = montagVon(tag), wt = Math.round((Date.parse(tag) - Date.parse(mo)) / 864e5) + 1, self = maWort === "nein" ? "nein" : maWort ? "ja" : null;
  const a = (wort, quelle, text) => ({ wort, quelle, text, widerspruch: self && quelle !== "selbst" && self !== wort ? { selbst: self } : null });
  if (austritt && austritt < tag) return a("nein", "austritt", "arbeitet nicht mehr hier");
  const l = (zeilen || []).filter((z) => T(z.ma_id) === T(maId) && T(z.woche) <= mo).sort((x, y) => (x.woche < y.woche ? 1 : -1)), dies = l.find((z) => z.woche === mo);
  if (dies ? dies.stand === "weg" : l[0] && l[0].stand === "weg") return a("nein", "weg", "arbeitet nicht mehr hier");
  if (urlaub) return a("nein", "urlaub", "Urlaub"); if (krank) return a("nein", "krank", "nicht da");
  if (dies) return dies.stand === "nicht" && (!dies.tage || dies.tage.includes(wt)) ? a("nein", "leitung", "nicht verfügbar") : a("ja", "leitung", "verfügbar");
  return self ? a(self, "selbst", self === "ja" ? "verfügbar" : "nicht verfügbar") : a("offen", null, "nicht geprüft");
}
