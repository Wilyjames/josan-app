// S2, 25.12.2026 (Prüfung von Z0) — DIE IST-ZEITEN EINES TAGES ODER EINER WOCHE FREIGEBEN. « Gib die Stunden der KW 51 frei, außer die von Enno », « Gib die Ist-Zeit von Enno von gestern frei ».
// Dieselbe Tür wie der Knopf « Freigeben » der Zeiterfassung (zeitbefund/repository.js#istSetzen, Marke « ok ») : Recht `sonder.ist_freigabe`, abgeschlossener Monat und geänderte Zeiten prüft sie selbst.
// Freigegeben wird nur, was die Karte zeigt ; eine Schicht ohne Ist-Zeit bleibt liegen und wird genannt. « Rückgängig » setzt jede Marke, wie sie war.
import { txt, klein, nein, kwIm, maVon, orteImSatz, homonym } from "../handelnBueroHilfe.js"; import { personenImSatz } from "../handelnEmpfaenger.js"; import { wer, kurz } from "./geldHilfe.js"; import { anzeigeTag, berlinTag, berlinTagPlus, isoWeek } from "../../../lib/dates.js";
import { grundIm, ohneGrund, tagVergangen, zahlText } from "./geldZeitWorte.js"; import { NICHT, schichtenAm, stempel, basis } from "./geldZeiten.js";

export const ZEITFREI_TUER = "istWocheFreigeben1225";
const AUSSER = /[,\s]+(?:außer|ausser|bis\s+auf|ohne|nur\s+nicht|aber\s+nicht|nicht\s+aber)\s+(?!.*\bgrund\b)(.+)$/iu, ZEITWORT = /\b(?:stunden|ist-?zeit(?:en)?|arbeitszeit(?:en)?|zeiten|stundenzettel)\b/iu;
const montagVon = (iso) => berlinTagPlus(iso, -((new Date(`${iso}T12:00:00Z`).getUTCDay() + 6) % 7));
/** Tag, KW, « letzte Woche », « diese Woche » : { von, bis } in der Vergangenheit ; null : nicht gesagt. */
export function freiZeitraum(satz, jetzt) {
  const heute = berlinTag(jetzt), kw = kwIm(satz), ende = (mo) => { const so = berlinTagPlus(mo, 6); return so > heute ? heute : so; };
  if (kw != null) { let mo = montagVon(heute); for (let n = 0; n < 53 && isoWeek(new Date(`${mo}T12:00:00Z`)) !== kw; n += 1) mo = berlinTagPlus(mo, -7); return isoWeek(new Date(`${mo}T12:00:00Z`)) === kw ? { von: mo, bis: ende(mo) } : null; }
  if (/\b(?:letzte[nr]?|vorige[nr]?|vergangene[nr]?)\s+woche\b/iu.test(satz)) { const mo = berlinTagPlus(montagVon(heute), -7); return { von: mo, bis: berlinTagPlus(mo, 6) }; }
  if (/\b(?:diese[nr]?|der)\s+woche\b/iu.test(satz)) { const mo = montagVon(heute); return { von: mo, bis: ende(mo) }; }
  const t = tagVergangen(satz, jetzt); return t ? { von: t, bis: t } : null;
}
const spanne = (v) => (v.von === v.bis ? anzeigeTag(v.von) : `${anzeigeTag(v.von)} bis ${anzeigeTag(v.bis)}`);
const min = (z) => { const m = (x) => { const [h, k] = txt(x).split(":").map(Number); return h * 60 + (k || 0); }; let d = m(z.ist.bis) - m(z.ist.von); if (d <= 0) d += 1440; return d - (Number(z.ist.pause) || 0); };
async function freiLesen(o) {
  const satz = ohneGrund(o.satz), a = AUSSER.exec(satz), kopf = a ? satz.slice(0, a.index) : satz, leute = maVon(o.welt), P = personenImSatz(kopf, leute), X = a ? personenImSatz(a[1], leute) : { personen: [], mehrdeutig: [] };
  const { istFreigabeRolleFehler, IST_MARKE_OK } = await import("../../zeitbefund/abrechnung.js"), f = istFreigabeRolleFehler(o.kontext.drole); if (f) return { halt: f }; if (P.mehrdeutig.length || X.mehrdeutig.length) return { halt: homonym([...P.mehrdeutig, ...X.mehrdeutig]) };
  if (a && !X.personen.length) return { halt: `Wen soll ich auslassen? „${txt(a[1]).replace(/[.!]+$/u, "")}“ kenne ich nicht.` };
  const v = freiZeitraum(kopf, o.jetzt) || (a && freiZeitraum(satz, o.jetzt)); if (!v) return { halt: "Welcher Tag oder welche Woche? Zum Beispiel: Gib die Stunden der KW 51 frei" }; if (v.von > berlinTag(o.jetzt)) return { halt: "Diese Zeit kommt erst noch." };
  const S = await (o.lesen.schichtenAm ? o.lesen.schichtenAm(v.von, null, null, v.bis) : schichtenAm(v.von, null, null, v.bis)), zeilen = [["Zeit", spanne(v)], ["Person", P.personen.length ? P.personen.map((p) => p.name).join(", ") : "alle"], ...(X.personen.length ? [["Nicht dabei", X.personen.map((p) => p.name).join(", ")]] : [])]; if (!S) return { zeilen, halt: NICHT };
  const orte = orteImSatz(kopf, o.welt); if (orte.length) zeilen.push(["Baustelle", orte.join(", ")]); const ist = (l, z) => l.some((p) => (z.person.maId && p.maId ? z.person.maId === p.maId : klein(z.person.name) === klein(p.name))), l = S.zeilen.filter((z) => (!P.personen.length || ist(P.personen, z)) && !ist(X.personen, z) && (!orte.length || orte.includes(txt(z.plan && z.plan.baustelle)))); if (!l.length) return { zeilen, halt: "In dieser Zeit steht keine Schicht im Plan." };
  const da = l.filter((z) => z.ist && z.ist.von && z.ist.bis), offen = da.filter((z) => z.ist.abgleich !== IST_MARKE_OK), ohne = l.length - da.length; if (!offen.length) return { zeilen, fertig: true, halt: da.length ? "Diese Ist-Zeiten sind schon alle freigegeben." : `Hier ist noch keine Ist-Zeit eingetragen. Sag zum Beispiel: Fordere die fehlenden Ist-Zeiten an` };
  const je = new Map(); for (const z of offen) je.set(z.person.name, (je.get(z.person.name) || 0) + min(z)); const namen = [...je.entries()].sort((x, y) => x[0].localeCompare(y[0], "de")), abw = offen.filter((z) => z.plan && z.plan.von && (z.plan.von !== z.ist.von || z.plan.bis !== z.ist.bis));
  return { zeilen: [...zeilen, ["Ist-Zeiten", `${offen.length}, zusammen ${zahlText(namen.reduce((s, [, m]) => s + m, 0) / 60)} Stunden`], ...namen.slice(0, 12).map(([n, m]) => [n, `${zahlText(m / 60)} Stunden`]), ...(namen.length > 12 ? [["Dazu", `${namen.length - 12} weitere Personen`]] : [])],
    offen: [...(abw.length ? [`Anders als geplant: ${kurz(abw.slice(0, 6).map((z) => `${z.person.name} am ${anzeigeTag(z.tag)}, ${z.ist.von} bis ${z.ist.bis} statt ${z.plan.von} bis ${z.plan.bis}`))}${abw.length > 6 ? ` und ${abw.length - 6} weitere` : ""}.`] : []), ...(ohne ? [`Ohne Ist-Zeit und darum nicht dabei: ${ohne} ${ohne === 1 ? "Schicht" : "Schichten"}.`] : []), "Mit diesen Zeiten rechnet danach der Lohn."],
    schritt: { porte: ZEITFREI_TUER, args: { ab: v.von, bis: v.bis, weekTag: S.weekTag, ids: offen.map((z) => [z.id, stempel(z)]), grund: grundIm(o.satz), ...wer(o) }, text: offen.length === 1 ? `Die Ist-Zeit von ${offen[0].person.name} am ${anzeigeTag(offen[0].tag)} freigeben` : `${offen.length} Ist-Zeiten freigeben` } };
}
export const ZEITFREI_GESTEN = Object.freeze([{ id: "zeiten-freigeben", titel: "Ist-Zeiten freigeben", auftrag: "aufgabe-zuweisen", ansichten: ["zeit", "cockpit", "lohnauto", "durchfuehrung", "ln"], recht: null, alle: false,
  re: /^(?:bitte\s+)?(?:(?:gib|gebe?)\b.*\bfrei(?=[\s,.!]|$)|(?:genehmig|bestätig)\S*\s.*\b(?:stunden|ist-?zeit(?:en)?|zeiten)\b)|\b(?:stunden|ist-?zeiten?|zeiten)\b.*\bfreigeben\b/iu, passt: (s) => (/\b(?:kw|woche)\b|\baußer\b|\bohne\b/iu.test(s) || !/\d{1,2}\.\d{1,2}\./u.test(s)) && ZEITWORT.test(s) && !/\?\s*$/u.test(s) && !/(?:\b|\B(?=[äöüÄÖÜ]))(?:urlaub|überstunden|lohn|konto|antrag|anfrage|tank\p{L}*|karte)\b/iu.test(s), lesen: freiLesen }]);

const repo = async () => (await import("../../zeitbefund/repository.js")).zeitbefundRepository, kanalVon = (p) => (["lohn", "lnb"].includes(p) ? p : "einsatzleiter");
/** Schreibt die Marke Schicht für Schicht ; was nicht ging, wird mit Namen gesagt. */
async function marken(l, { profil, von, grund }) {
  const R = await repo(), gut = [], weg = []; for (const { z, marke } of l) { try { await R.istSetzen({ ...basis(z), von: z.ist.von, bis: z.ist.bis, pause: z.ist.pause ?? null, abgleich: marke, erwartet: { von: z.ist.von, bis: z.ist.bis, pause: z.ist.pause ?? null }, planNetto: z.plan ? z.plan.netto : null, akteur: von, rolle: profil, kanal: kanalVon(profil), grund, langBestaetigt: true }); gut.push(z); } catch (e) { weg.push(`${z.person.name} am ${anzeigeTag(z.tag)} (${txt(e && e.message).replace(/[.\s]+$/u, "")})`); } }
  return { gut, weg };
}
export const zeitFreiTueren = () => ({
  [ZEITFREI_TUER]: async ({ ab, bis, weekTag, ids = [], grund = "", profil, von } = {}) => {
    const { istFreigabeRolleFehler, IST_MARKE_OK } = await import("../../zeitbefund/abrechnung.js"), f = istFreigabeRolleFehler(profil); if (f) return nein("recht", f); const S = await schichtenAm(ab, null, weekTag, bis); if (!S) return nein("nicht_gelesen", NICHT);
    const l = ids.map(([id, s]) => S.zeilen.find((z) => z.id === id && stempel(z) === s)), neu = l.filter((z) => !z).length, r = await marken(l.filter(Boolean).map((z) => ({ z, marke: IST_MARKE_OK })), { profil, von, grund }); if (!r.gut.length) return nein("nicht_moeglich", r.weg[0] || "Diese Schichten haben sich inzwischen geändert. Es wurde nichts gemacht.");
    return { ok: true, frei: r.gut.map((z) => ({ id: z.id, marke: z.ist.abgleich ?? null, ist: [z.ist.von, z.ist.bis] })), hinweis: [neu ? `${neu} inzwischen geändert und darum nicht freigegeben` : "", r.weg.length ? `Nicht freigegeben: ${kurz(r.weg)}` : ""].filter(Boolean).join(". ") || null };
  },
  istWocheFreigeben1225Zurueck: async ({ ab, bis, weekTag, profil, von, ergebnis } = {}) => {
    const g = (ergebnis && ergebnis.frei) || []; if (!g.length) return nein("nichts", "Hier ist nichts zurückzunehmen."); const { IST_MARKE_OK } = await import("../../zeitbefund/abrechnung.js"), S = await schichtenAm(ab, null, weekTag, bis); if (!S) return nein("nicht_gelesen", NICHT);
    const l = g.map((x) => ({ marke: x.marke, z: S.zeilen.find((z) => z.id === x.id && z.ist && z.ist.abgleich === IST_MARKE_OK && z.ist.von === x.ist[0] && z.ist.bis === x.ist[1]) })), r = await marken(l.filter((x) => x.z), { profil, von, grund: "Freigabe zurückgenommen" }); return r.gut.length === g.length ? { ok: true } : nein("teilweise", `${g.length - r.gut.length} von ${g.length} Zeiten blieben freigegeben. ${kurz(r.weg)}`.trim());
  },
});
