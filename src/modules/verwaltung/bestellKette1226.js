// VERWALTUNG · EINE BESTELLUNG, EINE KETTE (Z1, 26.12.2026, Auftrag COORD) — bestellt → geliefert → Rechnung, mit den Papieren dazu. Der Schirm und Wily lesen beide hier, darum sagen sie dasselbe.
// Nur was eingetragen ist : ohne Papier heißt es « noch nicht da », nie geraten. Die Papiere liegen an der Bestellung (`papiere`), ein entferntes bleibt mit Grund stehen (`weg`). PUR.
import { anzeigeTag, berlinTag } from "../../lib/dates.js";
const txt = (v) => String(v == null ? "" : v).replace(/\s+/gu, " ").trim(), tag = (v) => { const x = txt(v); if (!x) return ""; const iso = /T/u.test(x) ? berlinTag(new Date(x)) : x.slice(0, 10); return /^\d{4}-\d{2}-\d{2}$/u.test(iso) ? anzeigeTag(iso) : ""; };
export const PAPIER_NAME = Object.freeze({ lieferschein: "Lieferschein", rechnung: "Rechnung" });
export const papiereVon = (b, art = "") => ((b && b.papiere) || []).filter((p) => p && p.dateiId && !p.weg && (!art || p.art === art));
/** Die drei Schritte in ihrer Reihenfolge : { id, name, da, text, papiere }. */
export function bestellKette(b) {
  const x = b || {}, geliefert = x.status === "geliefert", bestellt = geliefert || x.status === "bestellt", ls = papiereVon(x, "lieferschein"), re = papiereVon(x, "rechnung"), am = tag(x.geliefertAm);
  return [
    { id: "bestellt", name: "Bestellt", da: bestellt, text: bestellt ? tag(x.datum) : "noch nicht bestellt", papiere: [] },
    { id: "geliefert", name: "Geliefert", da: geliefert, text: geliefert ? am : "noch nicht da", papiere: ls, art: "lieferschein" },
    { id: "rechnung", name: "Rechnung", da: re.length > 0, text: re.length ? [tag(re[re.length - 1].am), +x.betrag > 0 ? "" : "Betrag fehlt"].filter(Boolean).join(", ") : "noch nicht da", papiere: re, art: "rechnung" },
  ];
}
/** « bestellt am 12.12.2026, geliefert am 15.12.2026 mit Lieferschein, Rechnung noch nicht da » */
export function ketteText(b) {
  const [o, g, r] = bestellKette(b), ls = g.papiere.length > 0;
  return [o.da ? `bestellt${o.text ? ` am ${o.text}` : ""}` : "noch nicht bestellt", g.da ? `geliefert${g.text ? ` am ${g.text}` : ""}${ls ? " mit Lieferschein" : ""}` : `noch nicht da${ls ? ", der Lieferschein liegt schon hier" : ""}`, r.da ? `Rechnung da${/Betrag fehlt/u.test(r.text) ? ", ihr Betrag fehlt" : ""}` : "Rechnung noch nicht da"].join(", ");
}
/** Die Bestellung mit einem Papier mehr, oder mit einem entfernten. Wirft, wenn es nicht passt ; dasselbe Papier zweimal ist einmal. */
export function papierDazu(b, { art, dateiId, name = "", am, von = null }) {
  if (!PAPIER_NAME[art] || !txt(dateiId)) throw new Error("Bitte Lieferschein oder Rechnung wählen"); const l = (b.papiere || []); if (l.some((p) => p && p.dateiId === dateiId && !p.weg)) return b;
  return { ...b, papiere: [...l, { art, dateiId, name: txt(name) || PAPIER_NAME[art], am, von: txt(von) || null }] };
}
export function papierWeg(b, { dateiId, grund, am, von = null }) {
  if (!txt(grund)) throw new Error("Grund ist Pflicht"); if (!papiereVon(b).some((p) => p.dateiId === dateiId)) throw new Error("Dieses Papier hängt nicht mehr an der Bestellung");
  return { ...b, papiere: b.papiere.map((p) => (p && p.dateiId === dateiId && !p.weg ? { ...p, weg: { am, von: txt(von) || null, grund: txt(grund) } } : p)) };
}
