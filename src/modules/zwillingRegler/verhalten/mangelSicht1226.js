// ============================================================
//  ES FEHLEN LEUTE · IN DER KARTE « Abdeckung der nächsten Wochen » (JUMEAU-2, 26.12.2026 ; clé plan:verfuegbarkeit_woche_1226) — PUR.
//  Hat die Einsatzleitung für eine Woche etwas gesagt, zählt der wahre Mangel (lib/verfuegbarkeit/mangel1226.js): « Bedarf 48 · verfügbar 34 · es fehlen 14 », welche Schichten zuerst, wer noch könnte.
//  Hat sie nichts gesagt, bleiben die Zahlen von heute ; daneben steht nur, wie viele nicht geprüft sind. Schlüssel aus: derselbe Befund, derselbe Gegenstand.
// ============================================================
import { funktionKlar } from "./abdeckungBefund1214.js";
import { pruefSatz } from "../../../lib/verfuegbarkeit/mangel1226.js";

const L = (x) => (Array.isArray(x) ? x : []), TAG = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"], kw = (w) => `KW ${String(w.kw).padStart(2, "0")}`;
const tagText = (iso) => `${TAG[new Date(`${iso}T12:00:00Z`).getUTCDay()]} ${iso.slice(8)}.${iso.slice(5, 7)}.`;
const aufzaehlen = (l, max, rest) => `${l.slice(0, max).join(" ; ")}${l.length > max ? ` ; ${rest(l.length - max)}` : ""}`;
/** « es fehlen 14 (9 Sakra, 5 Sicherungsposten) » in den Worten der Karte. */
const fehltText = (m) => (m.fehlen ? `${m.fehlen === 1 ? "es fehlt" : "es fehlen"} ${m.fehlen} (${m.funktionen.filter((f) => f.fehlen > 0).map((f) => `${f.fehlen} ${f.kurz}`).join(", ")})` : "niemand fehlt");
export const zuerstText = (m) => (m.schichten.length ? `Zuerst: ${aufzaehlen(m.schichten.map((s) => `${tagText(s.iso)} ${s.ort || "ohne Ort"}${s.uhrzeit ? `, ${s.uhrzeit}` : ""}, ${s.offen} ${s.kurz}`), 3, (n) => `${n} weitere`)}.` : "");
/** Woher die Zahl kommt: « 2 da, aber ohne passende Funktion ». */
export const ohneFunktionText = (m) => { const n = new Set(m.koenntenNoch.filter((x) => x.grund !== "nachweis").map((x) => x.maId || x.name)).size; return m.fehlen && n ? `${n} da, aber ohne passende Funktion` : ""; };
/** Je Person einmal, mit der Funktion, die fehlt. */
export function nochText(m) {
  const je = new Map(); for (const x of m.koenntenNoch) { const k = x.maId || x.name; if (!je.has(k)) je.set(k, `${x.name} (für ${x.kurz} fehlt ${x.grund === "nachweis" ? "der Nachweis" : "die Funktion"})`); }
  return je.size ? `Da und frei, aber nicht für diese Funktion: ${aufzaehlen([...je.values()], 3, (n) => `${n} weitere`)}.` : "Sonst ist niemand frei, der es noch könnte.";
}

export function mitMangel(befund, { abdeckung = null, oeffnen = null } = {}) {
  const wochen = L(abdeckung && abdeckung.wochen).filter((w) => w && w.mangel); if (!befund || !wochen.length) return befund;
  const los = typeof oeffnen === "function" ? (w) => () => oeffnen(w) : () => null, je = new Map(wochen.map((w) => [`${w.isoJahr || ""}-${w.kw}`, w]));
  const zeilen = L(befund.zeilen).map((z) => {
    const w = je.get(z.key); if (!w) return z; const m = w.mangel, p = pruefSatz(m);
    if (!m.gesagt) return p ? { ...z, ...(z.knoepfe ? { knoepfe: { ...z.knoepfe, nach: [z.knoepfe.nach, `· ${p}`].filter(Boolean).join(" ") } } : { grund: [z.grund, p].filter(Boolean).join(" · ") }) } : z;
    const title = los(w) ? `Öffnet ${kw(w)} im Plan` : "Auf diesem Schirm nicht verfügbar.", { knoepfe: _k, ...rest } = z;
    return { ...rest, wer: `Bedarf ${m.bedarf}`, was: `verfügbar ${m.verfuegbar}`, ton: m.fehlen ? "rot" : p ? "orange" : "ok", grund: m.fehlen ? "" : ["niemand fehlt", p].filter(Boolean).join(" · "),
      ...(m.fehlen ? { knoepfe: { vor: `${m.fehlen === 1 ? "Es fehlt" : "Es fehlen"} ${m.fehlen}:`, nach: [ohneFunktionText(m), p].filter(Boolean).map((t) => `· ${t}`).join(" "), liste: m.funktionen.filter((f) => f.fehlen > 0).map((f) => ({ text: `${f.fehlen} × ${funktionKlar({ code: f.code, funktion: f.kurz })}`, title, los: los(w), anker: "zwilling.plan-abdeckung-funktion" })) } } : {}),
      warum: [...(m.fehlen ? [zuerstText(m), nochText(m)] : []), "Gezählt wird je Tag und Funktion, jede Person einmal am Tag. Wer nicht da ist, zählt nicht, auch wenn er im Plan steht.",
        ...(m.geprueft ? ["Die Einsatzleitung hat diese Woche geprüft."] : [])].filter(Boolean) };
  });
  const gesagt = wochen.filter((w) => w.mangel.gesagt), aus = { ...befund, zeilen: zeilen.map((z, i) => [z, i]).sort(([a, i], [b, j]) => (a.ton === "rot" ? 0 : a.ton === "orange" ? 1 : 2) - (b.ton === "rot" ? 0 : b.ton === "orange" ? 1 : 2) || i - j).map(([z]) => z) };
  if (!gesagt.length) return aus;
  const luecke = gesagt.filter((w) => w.mangel.fehlen > 0), heute = (w) => (w.mangel && w.mangel.gesagt ? w.mangel.fehlen : Number.isFinite(w.defizitSicher) ? w.defizitSicher : 0), alle = L(abdeckung.wochen), offen = alle.filter((w) => heute(w) > 0);
  if (!luecke.length && offen.length) return aus;   // die Lücke liegt in einer Woche, für die niemand etwas gesagt hat: der Satz von heute
  const titel = luecke.length ? luecke.slice(0, 2).map((w) => `${kw(w)}: ${fehltText(w.mangel)}`).join(" · ") : `${gesagt.map(kw).join(", ")}: niemand fehlt`, erste = luecke[0] || null, p = pruefSatz((erste || gesagt[0]).mangel), kontext = [erste ? ohneFunktionText(erste.mangel) : "", p].filter(Boolean).join(" · ");
  const aktion = erste && los(erste) ? { text: `${kw(erste)} im Plan öffnen`, anker: "zwilling.plan-abdeckung-oeffnen", los: los(erste) } : befund.aktion || null;
  const zahlen = L(befund.zahlen).map((z, i) => (i === 0 ? { ...z, n: offen.reduce((n, w) => n + heute(w), 0), ton: offen.length ? "rot" : "ok" } : i === 1 ? { ...z, n: `${offen.length} von ${alle.length}`, ton: offen.length ? "orange" : "ok" } : z));
  return { ...aus, titel, zahlen, aktion, ruhig: !offen.length && befund.ruhig === true, ruhigText: titel, ...(befund.kurz1215 ? { kurz1215: { satz: titel, kontext, ton: offen.length ? "rot" : p ? "orange" : "ok", aktion } } : {}) };
}
