// 25.12.2026 · EIN DOSSIER in Wilys Fenster (zwilling:dossier_1225 ; Vertrag : lib/zwilling/dossier1225.js). PUR : was die Karte in welcher Zeile sagt. Kein Wort ohne Angabe im Dossier.
import { anzeigeTag } from "../../../lib/dates.js";
import { dossierGewaehlt, dossierStand } from "../../../lib/zwilling/dossier1225.js";
import { restSatz } from "../../../lib/zwilling/loesen/beweis-rest.js";
import { DIENST } from "../../../lib/zwilling/loesen/vertrag.js";

export const uhr = (iso) => { const d = new Date(iso); return Number.isNaN(d.getTime()) ? "" : new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" }).format(d); };
const gross = (t) => (t ? t[0].toUpperCase() + t.slice(1) : "");
/** « p-rolle-teamleiter » : ein Schlüssel der Datenbank ist kein Name. */
const nameRein = (t) => (/^[a-z0-9]+(?:[-_:][a-z0-9]+)+$/u.test(t || "") ? "" : t || "");
/** « Fr 26.12. · 06:00–14:00 · Sipo » : nur, was da ist. */
export const dingZeile = (d) => { const ort = nameRein(d.name), leute = [...new Set((d.namen || []).map(nameRein).filter(Boolean))], wer = leute.length && !leute.includes(ort) ? `${leute.slice(0, 2).join(", ")}${leute.length > 2 ? ` +${leute.length - 2}` : ""}` : "";   // zuerst, um wen es geht ; dann der Ort
  return { id: d.id, an: d.gewaehlt, name: wer || ort, wo: wer ? ort : "", tag: d.tag ? anzeigeTag(d.tag) : "", rest: [d.von && d.bis ? `${d.von}–${d.bis}` : d.von || "", d.funktion || ""].filter(Boolean).join(" · ") }; };
/** Steht der Tag schon im Titel, steht er nicht noch einmal darunter. */
export const tagNeu = (z, titel) => (z.tag && String(titel || "").includes(z.tag) ? "" : z.tag);
/** Zum Ab- und Anwählen muss jede Zeile sagen, was sie ist. */
export const alleLesbar = (zeilen) => zeilen.every((z) => z.name || z.tag || z.rest);
export const MODUS_WORT = Object.freeze({ simulation: "Probe. Am Plan ändert sich nichts.", vorschau: "Vorschau. Am Plan ändert sich nichts.", verlauf: "So war es. Hier lässt sich nichts mehr ändern." });
/** « Liegt bei Kraftstoff seit 10:20 » */
export function liegtSatz(d) { const b = d.liegtBei; if (!b) return ""; const w = (DIENST[b.dienst] || "").replace(/^(?:die|den|das) /u, ""); return w ? `Liegt bei: ${w}, seit ${uhr(b.seit)}` : ""; }

const WORT = Object.freeze({ eingetragen: "eingetragen", gesendet: "gesendet", zugesagt: "zugesagt", geprueft: "geprüft", nicht_gelesen: "nicht nachgelesen" });
/**
 * Der Beweis in EINER Zeile. → { satz, ton: 'ok'|'offen'|'unbekannt' } oder null (noch nichts getan).
 * « Gelöst um 14:05, geprüft » nur, wenn alles nachgelesen ist ; ein misslungenes Nachlesen heißt nie « gelöst ».
 */
export function beweisZeile(d) {
  const stand = dossierStand(d); if (stand === "offen") return null;
  const letzte = new Map(), da = new Set(dossierGewaehlt(d).map((x) => x.id)); for (const b of d.beweis) if (da.has(b.ding)) letzte.set(b.ding, b);
  const l = [...letzte.values()], um = uhr(l.map((b) => b.am).sort().at(-1)); if (stand === "geprueft") return { satz: `Gelöst um ${um}, geprüft`, ton: "ok" };
  const zahl = new Map(); for (const b of l) zahl.set(b.stand, (zahl.get(b.stand) || 0) + 1); const offen = da.size - l.length, teile = [...zahl].map(([s, n]) => (da.size === 1 ? WORT[s] : `${n} ${WORT[s]}`)); if (offen) teile.push(`${offen} offen`);
  return { satz: `${gross(teile.join(", "))}, ${um}`, ton: stand === "unbekannt" ? "unbekannt" : "offen" };
}
/** Ist für alles Gewählte schon etwas getan ? Dann kein zweiter Druck. */
export const schonGedrueckt = (d) => { const da = new Set(d.beweis.map((b) => b.ding)), l = dossierGewaehlt(d); return l.length > 0 && l.every((x) => da.has(x.id)); };
export const wirkungenVon = (d) => Object.fromEntries(d.loesungen.filter((x) => x.wirkung).map((x) => [x.id, x.wirkung]));

/** Eine Schicht ohne Leute hat keine offene Zusage, aber auch keine : das heißt nicht « gelöst ». */
/** Die Quelle sagt : gelöst. Fehlt der Person noch die Fahrt oder das Bett, steht das da, nicht « gelöst » allein (dieselben Worte wie in « Mein Zwilling »). → { satz, ton } | null */
export function gelesenZeile(art, lagen, um, selbst = false) {
  const l = [...lagen]; if (!l.length || !l.every((m) => geloestIst(art, m))) return null;
  const da = (k) => ["Fahrt", "Bett"].filter((w) => l.some((m) => m.rest && (m.rest[k] || []).includes(w))), fehlt = da("fehlt"), rest = restSatz({ fehlt, unklar: da("unklar").filter((w) => !fehlt.includes(w)) });
  return rest ? { satz: rest, ton: "offen" } : { satz: `${selbst ? "Gelöst" : "Schon gelöst"}, ${um} geprüft`, ton: "ok" };
}
export const geloestIst = (art, m) => !!m && m.offen === false && (art !== "zusage" || m.zugesagt === true);
