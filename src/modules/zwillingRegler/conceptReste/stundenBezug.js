// ============================================================
//  N6 · 24.12.2026 — « STUNDEN IM SPIEL » FÜR DIE FÄLLE OHNE GENANNTE SCHICHT.
//  Bisher stand « nicht gemessen », weil der Fall selbst keine Schicht nennt. Die Schichten stehen im Plan, der Bezug steht im
//  Antrag, im Fuhrpark oder in der Kennung des Falls ; hier wird er gelesen :
//    · Bestätigung offen (Sammelfall)   → die geplanten, noch nicht bestätigten Schichten ab heute ;
//    · Abwesenheit offen (Sammelfall)   → die Schichten der Antragsteller in den beantragten Tagen ;
//    · Führerschein läuft ab            → die Schichten der Person nach dem Ablauf ;
//    · TÜV läuft ab                     → die Schichten « nach dem Ablauf » der Person, die das Fahrzeug an dem Tag hat ;
//    · Schichttausch offen              → die getauschte Schicht ;
//    · Leistungsnachweis eingereicht    → die Schichten seiner Woche und Baustelle, deren LN eingereicht ist.
//  → Liste der Schichten (leer = gelesen, keine betroffen) oder null (kein Bezug bekannt oder Quelle nicht gelesen). Rein.
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { gleicherName } from "../../../lib/format.js";
import { abwesenheitUnentschieden } from "../../abwesenheit/logic.js";
import { selbstLesen } from "../../../lib/assistent/selbstLesen1224.js";

const txt = (v) => String(v == null ? "" : v).trim();
const tag = (v) => { const s = txt(v), m = /^(\d{1,2})\.(\d{1,2})\.(\d{2}|\d{4})$/.exec(s); return m ? `${m[3].length === 2 ? "20" + m[3] : m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}` : s.slice(0, 10); };
const ABWESEND = new Set(["urlaub", "krank"]);   // dieselbe Regel wie die Quelle des Falls (App.jsx abwesenheitOffen)

/** Diese Fälle betreffen Geld, Bestand oder Rechte : keine Schicht fällt aus, solange sie offen sind. */
export const OHNE_SCHICHT = new Set(["rechnung_ueberfaellig", "lv_alarm", "stunden_ohne_lv", "traeger_ohne_recht", "nk_bewertung_offen", "nk_wirksamkeit_offen", "nk_frist_ueberschritten",
  "bestand_niedrig", "beleg_fehlt", "kraftstoff_offen", "aufgabe_ueberfaellig", "lohn_abrechnung_ungesehen", "monat_nicht_abschliessbar", "dokument_auffaelligkeit"]);
export const BRAUCHT = Object.freeze({ abwesenheit_offen: "antraege", fahrzeug_tuev_laeuft_ab: "fuhrpark", tausch_offen: "sonstige" });

export function schichtenAusBezug(e, schichten, { heute = "", antraege = null, fuhrpark = null, sonstige = null } = {}) {
  if (!e || !Array.isArray(schichten)) return null;
  const plan = schichten.filter((s) => s && s.geplant), nach = (t) => (t && t >= heute ? t : heute), id = txt(e.id);
  if (e.regel === "schicht_unbestaetigt" && id.endsWith(":gesamt")) return plan.filter((s) => s.iso >= heute && !s.bestaetigt);
  if (e.regel === "abwesenheit_offen" && id.endsWith(":gesamt")) {
    if (!Array.isArray(antraege)) return null;
    const l = antraege.filter((a) => a && !a.deletedAt && ABWESEND.has(a.typ) && abwesenheitUnentschieden(a.status) && tag(a.von));
    return plan.filter((s) => l.some((a) => gleicherName(s.name, a.name) && s.iso >= tag(a.von) && s.iso <= (tag(a.bis) || tag(a.von))));
  }
  if (e.regel === "fuehrerschein_laeuft_ab" && txt(e.person)) { const ab = nach(tag(e.frist)); return plan.filter((s) => gleicherName(s.name, e.person) && s.iso >= ab); }
  if (e.regel === "fahrzeug_tuev_laeuft_ab") {
    const fz = id.split(":").pop(), z = fuhrpark && Array.isArray(fuhrpark.zuordnungen) ? fuhrpark.zuordnungen.filter((x) => x && txt(x.fahrzeugId) === fz) : null, ab = nach(tag(e.frist));
    return z ? plan.filter((s) => s.iso >= ab && z.some((x) => gleicherName(s.name, x.mitarbeiterName) && tag(x.von) <= s.iso && (!txt(x.bis) || tag(x.bis) >= s.iso))) : null;
  }
  if (e.regel === "tausch_offen") {
    const a = Array.isArray(sonstige) ? sonstige.find((x) => x && txt(x.id) === id.slice(id.indexOf(":") + 1)) : null, r = a && a.schichtRef;
    return r ? plan.filter((s) => s.weekTag === r.weekTag && s.block === Number(r.block) && s.tag === Number(r.tag) && (!txt(a.name) || gleicherName(s.name, a.name))) : null;
  }
  if (e.regel === "ln_ruecklauf_zu_pruefen") { const m = /^[^:]+:(?:kl:)?([^|]+)\|(\d+)/.exec(id); return m ? schichten.filter((s) => s.weekTag === m[1] && s.block === Number(m[2]) && s.ln && s.ln.st === "eingereicht") : null; }
  return null;
}

const CACHE = {};
const LESEN = { antraege: ["state:antraege", (x) => (Array.isArray(x) ? x : null)], sonstige: ["state:sonstige_antraege", (x) => (Array.isArray(x) ? x : x && Array.isArray(x.antraege) ? x.antraege : null)], fuhrpark: ["state:fuhrpark", (x) => (x && Array.isArray(x.zuordnungen) ? x : null)] };
/** Liest nur, was ein Fall dieses Schirms braucht, einmal in fünf Minuten. */
export function useBezugQuellen(an, faelle) {
  const [, neu] = useState(0), was = an ? [...new Set((faelle || []).map((e) => e && BRAUCHT[e.regel]).filter(Boolean))].sort().join(",") : "";
  useEffect(() => {
    let lebt = true;
    for (const w of was ? was.split(",") : []) {
      if (CACHE[w] && Date.now() - CACHE[w].am < 300000) continue;
      CACHE[w] = { am: Date.now(), wert: CACHE[w] ? CACHE[w].wert : null };
      const [k, form] = LESEN[w];
      selbstLesen(async () => form(await (await import("../../../lib/storage.js")).sGet(k, null))).then((r) => { if (r.da) CACHE[w].wert = r.wert; else CACHE[w].am = 0; if (lebt) neu((n) => n + 1); });
    }
    return () => { lebt = false; };
  }, [was]);
  const antraege = (CACHE.antraege || {}).wert || null, fuhrpark = (CACHE.fuhrpark || {}).wert || null, sonstige = (CACHE.sonstige || {}).wert || null;
  return useMemo(() => ({ antraege, fuhrpark, sonstige }), [antraege, fuhrpark, sonstige]);
}
