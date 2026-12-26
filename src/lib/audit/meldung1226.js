// SMART-1 · 26.12.2026 (Schlüssel audit:meldung_1226, AUS) — DIE LETZTE STUFE DER AUDIT-PROBE : die Meldung an den Auftraggeber steht fertig geschrieben da.
// Rein : aus der gezogenen Probe (lib/audit/probe.js) und, wenn es dazu passt, aus dem Nachweis-Paket. Nichts wird gelesen, nichts gespeichert, nichts gesendet : das tut die Person selbst.
// Offen und nicht geprüft bleiben zwei Dinge, wie in der Probe. Nie « vollständig ».
import { schalterAn } from "../schalterKarte.js";

export const AUDIT_MELDUNG_SCHALTER = "audit:meldung_1226";
export const auditMeldungAn = () => { try { return schalterAn(AUDIT_MELDUNG_SCHALTER) === true; } catch { return false; } };

const txt = (v) => (v == null ? "" : String(v).trim()), L = (v) => (Array.isArray(v) ? v : []);
const tag = (iso) => { const m = /^(\d{4})-(\d\d)-(\d\d)/.exec(txt(iso)); return m ? `${m[3]}.${m[2]}.${m[1]}` : ""; };
const stand = (iso) => { const d = new Date(iso); return Number.isNaN(d.getTime()) ? "" : `${new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric" }).format(d)}, ${new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" }).format(d)} Uhr`; };
/** « 1 Schicht », « 260 Schichten » : die Probe schreibt « Schicht(en) », in einem Brief steht das Wort ausgeschrieben. */
const teil = (x) => `${x.zahl == null ? "" : `${x.zahl} `}${txt(x.text).replace(/(\p{L})\((\p{L}{1,3})\)/gu, (_, a, b) => (Number(x.zahl) === 1 ? a : a + b))}`.trim().replace(/\.$/u, "");
/** Eine Zahl reiht sich mit Komma an ; ein ganzer Satz beginnt neu. */
const zeile = (z) => { const t = L(z.teile).map((x) => ({ t: teil(x), satz: x.zahl == null })).filter((x) => x.t).reduce((r, x) => (r ? `${r}${x.satz && /^\p{Lu}/u.test(x.t) ? ". " : ", "}${x.t}` : x.t), ""); return `- ${txt(z.bezeichnung)}${t ? `: ${t}` : ""}`; };
/** Gehört dieses Paket zu dieser Probe ? Eine jüngere Probe macht ein altes Paket unbrauchbar für den Text. */
const passt = (paket, probe) => !!paket && Number.isFinite(Number(paket.anzahl)) && Date.parse(paket.erstelltAm) >= Date.parse(probe.erstelltAm);

/** → { betreff, text } oder null (keine Probe gezogen : es gibt nichts zu melden). */
export function auditMeldung({ probe = null, paket = null } = {}) {
  if (!probe || !L(probe.zeilen).length) return null;
  const z = probe.zeitraum || {}, wo = txt(probe.ziel && (probe.ziel.bezeichnung || probe.ziel.id)), von = tag(z.von), bis = tag(z.bis), wann = von && bis ? (von === bis ? `am ${von}` : `vom ${von} bis ${bis}`) : "";
  const gruppe = (titel, l) => (l.length ? [`${titel}:`, ...l.map(zeile), ""] : []), je = (g) => L(probe.zeilen).filter((x) => x.gedeckt === g), offen = je(false), nie = je(null), um = stand(probe.erstelltAm);
  const p = passt(paket, probe) ? paket : null, luecken = p ? L(p.luecken).length : 0;
  return {
    betreff: `Nachweise zur Baustelle ${wo}${von && bis ? `, ${von === bis ? von : `${von} bis ${bis}`}` : ""}`,
    text: ["Guten Tag,", "", `wir haben die Unterlagen zur Baustelle ${wo}${wann ? ` ${wann}` : ""} geprüft${um ? ` (Stand ${um})` : ""}.`, "",
      ...gruppe("Belegt", je(true)), ...gruppe("Noch offen", offen), ...gruppe("Noch nicht geprüft", nie),
      ...(p ? [`Das Nachweis-Paket enthält ${p.anzahl} ${Number(p.anzahl) === 1 ? "Dokument" : "Dokumente"}${luecken ? `, ${luecken} ${luecken === 1 ? "Lücke ist" : "Lücken sind"} darin genannt` : ""}.`, ""] : []),
      ...(offen.length || nie.length ? ["Die offenen Punkte klären wir und melden uns wieder.", ""] : []), "Mit freundlichen Grüßen"].join("\n"),
  };
}
/** Die Adresse, die das E-Mail-Programm der Person mit dem Text öffnet. Ohne Empfänger : den wählt sie. */
export const meldungMail = ({ betreff = "", text = "" } = {}) => `mailto:?subject=${encodeURIComponent(betreff)}&body=${encodeURIComponent(text.replace(/\r?\n/gu, "\r\n"))}`;
/** Hat dieser Schritt der Kette inzwischen seine Tür in der Akte ? */
export const meldungTuer = (schritt) => !!schritt && schritt.code === "meldung_vorbereiten" && auditMeldungAn();
export const MELDUNG_TUER_WORT = "In der Akte unter Audit-Probe: Meldung vorbereiten";
export const MELDUNG_WIRKUNG_WORT = "Eine Aufgabe geht an die zuständige Stelle. Der Text steht in der Akte bereit. Gesendet wird er von der Person selbst.";
