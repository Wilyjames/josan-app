// ============================================================
//  ZIEL → PLAN · zielPlan1224/wily.js (ZWILLING-SMART-4, 24.12.2026) — T4 lot 4 : « Baustelle X, 12 Leute, KW 2 » DIT À WILY.
//  Clé zwilling:ziel_drei_plaene_1224 (AUS : les deux gestes ne « passent » jamais ; rien n'est lu, rien n'est chargé).
//  Deux gestes de bureau, à la forme de assistent/voll1224/haus-plan.js (`lesen` prépare et n'écrit rien ; la porte écrit après le « Ja » ;
//  le retour est nommé dans ZP_WIDERRUF, lu par lib/assistent/auftragLauf.js) :
//   · zp_ziel  : la phrase du but → les trois plans du même calcul que la page (dreiPlaene.js), comme RÉPONSE, avec « Nimm Plan A / B / C » ;
//   · zp_nimm  : « Nimm Plan B » → la carte « Ja » avec ce qui sera écrit ; après le oui, UN Rückgängig.
//  Ce fichier reste léger : le calcul et les portes sont chargés à la demande (ils tirent les moteurs V2 et lib/woche.js).
//  Le dernier calcul d'une personne est gardé 10 minutes (comme le cas ouvert de la ville chez Wily) : « Nimm Plan B » sans calcul récent le dit.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";

const SCHALTER = "zwilling:ziel_drei_plaene_1224";
const an = () => { try { return schalterAn(SCHALTER) === true; } catch { return false; } };
export const ZP_GEDAECHTNIS_MS = 10 * 60 * 1000;
export const ZP_TUEREN_NAMEN = Object.freeze({ NEHMEN: "zielPlanUebernehmen", ZURUECK: "zielPlanUebernehmenZurueck" });
/** porte de l'aller → { porte du retour, phrase } (même forme que widerruf1224/haus.js). */
export const ZP_WIDERRUF = Object.freeze({ zielPlanUebernehmen: { porte: "zielPlanUebernehmenZurueck", text: "Die neue Baustelle mit ihrem Team wieder aus dem Plan nehmen" } });

const txt = (v) => (v == null ? "" : String(v)).trim();
const klein = (v) => txt(v).toLocaleLowerCase("de");
const punkt = (s) => (/[.!?…]$/u.test(txt(s)) ? txt(s) : `${txt(s)}.`);
const LEUTE = /(\d{1,3})\s*(?:leuten?|personen|mann|mitarbeiter(?:n|innen)?|kolleg(?:en|innen))(?![\p{L}])/iu;
const KW = /(?:^|[^\p{L}])kw\s*(\d{1,2})(?!\d)/iu;
const ANFANG = /^(?:bitte\s+)?(?:(?:plane?|besetze?|mache?|rechne?|suche?|finde?|zeige?)\s+(?:mir\s+)?(?:(?:einen|den|drei)\s+pl[aä]ne?\s+für\s+)?|(?:ich\s+brauche|wir\s+brauchen|brauche)\s+)?(?:(?:für|auf)\s+)?(?:die\s+|eine\s+)?(?:neue\s+)?(?:baustelle\b|\d{1,3}\s*(?:leute|personen|mann|mitarbeiter))/iu;
const TAGE = [["mo", 0], ["di", 1], ["mi", 2], ["do", 3], ["fr", 4], ["sa", 5], ["so", 6]];

/**
 * La phrase du but, PURE. → null (une autre phrase) ou { baustelle, anzahl, kw, tage?, von?, bis?, fehlt: [mot] }.
 * `orte` : les chantiers du plan (le plus long d'abord) ; un chantier dit qui n'y est pas reste le nom donné : un chantier NEUF est permis.
 */
export function zielAusSatz(satz, { orte = [] } = {}) {
  const s = txt(satz).replace(/\s+/gu, " ");
  if (!s || /\?\s*$/u.test(s) || !ANFANG.test(s)) return null;
  const leute = LEUTE.exec(s), kw = KW.exec(s);
  if (!leute && !kw) return null;
  const k = klein(s), bekannt = orte.map(txt).filter(Boolean).find((o) => k.includes(klein(o)));
  let baustelle = bekannt || "";
  if (!baustelle) {
    const m = /baustelle\s+(.+?)(?=\s*(?:,|;|\bmit\b|\bin\s+(?:der\s+)?kw\b|\bkw\b|\bfür\s+\d|\bvon\s+\d|\bab\s+\d|\d{1,3}\s*(?:leute|personen|mann|mitarbeiter)|$))/iu.exec(s);
    baustelle = m ? txt(m[1]).replace(/^(?:„|"|«)|(?:“|"|»)$/gu, "") : "";
  }
  const uhr = /(\d{1,2})(?::(\d{2}))?\s*(?:uhr\s*)?(?:bis|-|–)\s*(\d{1,2})(?::(\d{2}))?\s*uhr/iu.exec(s);
  const zwei = (n, m) => `${String(n).padStart(2, "0")}:${m || "00"}`;
  const bisTag = /\b(mo|di|mi|do|fr|sa|so)\w*\s+bis\s+(mo|di|mi|do|fr|sa|so)\w*/iu.exec(s);
  const idx = (w) => (TAGE.find(([t]) => klein(w).startsWith(t)) || [null, null])[1];
  const tage = bisTag && idx(bisTag[1]) != null && idx(bisTag[2]) != null && idx(bisTag[1]) <= idx(bisTag[2]) ? Array.from({ length: idx(bisTag[2]) - idx(bisTag[1]) + 1 }, (_, i) => idx(bisTag[1]) + i) : null;
  const fehlt = [...(baustelle ? [] : ["Baustelle"]), ...(leute ? [] : ["Anzahl der Personen"]), ...(kw ? [] : ["Kalenderwoche"])];
  return { baustelle, anzahl: leute ? Number(leute[1]) : null, kw: kw ? Number(kw[1]) : null, ...(tage ? { tage } : {}),
    ...(uhr && Number(uhr[1]) < 24 && Number(uhr[3]) <= 24 ? { von: zwei(uhr[1], uhr[2]), bis: zwei(Number(uhr[3]) === 24 ? 0 : uhr[3], uhr[4]) } : {}), fehlt };
}

/** « Nimm Plan B », « Übernimm B », « Plan C übernehmen ». → "A" | "B" | "C" | null. */
export function planBuchstabe(satz) {
  const m = /^(?:bitte\s+)?(?:(?:nimm|übernimm|uebernimm|wähle?|trage?|setze?)\s+(?:den\s+)?(?:plan\s+)?([abc])(?:\s+(?:ein|um))?|plan\s+([abc])\s+(?:übernehmen|nehmen|eintragen|wählen))\s*[.!]*$/iu.exec(txt(satz));
  return m ? (m[1] || m[2]).toUpperCase() : null;
}

// ---- le dernier calcul, par personne --------------------------------------------------
const LETZTE = new Map();
/** Bancs seulement. */
export const zpVergessen = () => LETZTE.clear();
const merken = (wer, wert, jetzt) => { if (txt(wer)) LETZTE.set(klein(wer), { ...wert, um: jetzt.getTime() }); };
const letztes = (wer, jetzt) => { const x = LETZTE.get(klein(wer)); return x && jetzt.getTime() - x.um <= ZP_GEDAECHTNIS_MS ? x : null; };

const antwortBauen = (kopf, { mehr = [], chips = [] } = {}) => ({ sprache: "de", art: "antwort", kurz: true, saetze: [{ text: punkt(kopf), kopf: true }, ...mehr.filter(Boolean).map((t) => ({ text: punkt(t) }))], gesten: [], ...(chips.length ? { vorschlaege: chips.map((t) => ({ text: t, frage: t })) } : {}) });
const heuteVon = (jetzt) => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(jetzt);

/** Le plan que l'app tient : l'état entier (15 sources) s'il est là, sinon les semaines et les noms que Wily a déjà. */
async function standVon(o, mit) {
  if (mit && mit.stand) return mit.stand;
  try { const s = (await import("../v2/anschluss/appStand.js")).appStand(); if (s && Array.isArray(s.weeks) && s.weeks.length) return s; } catch { /* la lecture de Wily suit */ }
  const d = (o.welt && o.welt.data) || {};
  return Array.isArray(d.weeks) ? { weeks: d.weeks, sd: d.stammdaten || null, verf: null } : null;
}

/** Une ligne par plan, telle que Wily la dit : le même chiffre que sur la page. */
export function planSatz(p) {
  const mittel = p.mittel.filter((m) => m.gelesen && !m.leer).map((m) => m.text);
  return `Plan ${p.buchstabe} · ${p.titel}: ${p.stunden} besetzt, ${p.schichten} von ${p.schichtenGefragt} Schichten mit ganzem Team, ${p.personen} eigene ${p.personen === 1 ? "Person" : "Personen"}`
    + `${p.externPosten ? `, ${p.externPosten} Posten extern` : ""}${p.nachweisOffen ? `, ${p.nachweisOffen} ${p.nachweisOffen === 1 ? "Nachweis" : "Nachweise"} zu bestätigen` : ""}`
    + `${mittel.length ? `. ${mittel.join(". ")}` : ""}${!p.betraegeVerborgen && p.kosten ? `. Kosten: ${p.kosten}` : ""}`;
}

async function zielLesen(o, mit = null) {
  const orte = [...new Set((((o.welt && o.welt.data && o.welt.data.weeks) || []).flatMap((w) => ((w && w.blocks) || []).flatMap((b) => (b && b.titles) || []))).map(txt).filter(Boolean))].sort((a, b) => b.length - a.length);
  const z = zielAusSatz(o.satz, { orte });
  if (!z) return { halt: "Das habe ich nicht als Ziel gelesen. Zum Beispiel: Baustelle Nord, 12 Leute, KW 2" };
  if (z.fehlt.length) return { halt: `Es fehlt noch: ${z.fehlt.join(", ")}. Zum Beispiel: Baustelle Nord, 12 Leute, KW 2` };
  const stand = await standVon(o, mit);
  if (!stand) return { halt: "Der Plan ist nicht gelesen. Öffne den Wochenplan, dann rechne ich die drei Pläne." };
  const { dreiPlaene, betragRolleFuer: betragRolle } = await import("./dreiPlaene.js");
  const jetzt = o.jetzt || new Date(), drole = o.kontext && o.kontext.drole;
  const frage = { heute: heuteVon(jetzt), ziel: { baustelle: z.baustelle, anzahl: z.anzahl, kw: z.kw, ...(z.tage ? { tage: z.tage } : {}), ...(z.von ? { von: z.von, bis: z.bis } : {}) }, rolle: betragRolle(drole ? { drole } : undefined) };
  //  dans un Worker, pour que la fenêtre de Wily reste vivante ; un banc qui pose ses propres options calcule ici
  const r = mit && mit.opt ? dreiPlaene(stand, { ...frage, ...mit.opt }) : await (await import("./hintergrund.js")).dreiPlaeneHinten(stand, frage);
  if (!r.gelesen) return { halt: r.woche ? `Der Wochenplan der ${r.woche.text} ist noch nicht geladen. Öffne diese Woche im Wochenplan, dann rechne ich die drei Pläne.` : "Der Plan ist nicht gelesen. Öffne den Wochenplan, dann rechne ich die drei Pläne." };
  merken(o.kontext && o.kontext.person && o.kontext.person.name, { r, stand }, jetzt);
  const k = r.ziel, zeilen = [["Baustelle", k.baustelle], ["Woche", k.woche.text], ["Tage", k.tage.map((t) => t.name).join(", ")], ["Schicht", k.schicht.text], ["Team", k.team.map((p) => `${p.anzahl} × ${p.funktion}`).join(", ")]];
  if (!r.plaene.length) return { zeilen, antwort: antwortBauen(r.satz, { mehr: k.annahmen.map((a) => a.text) }) };
  return { zeilen, antwort: antwortBauen(r.satz, { mehr: [...r.plaene.map(planSatz), ...k.annahmen.map((a) => a.text), "Der Wochenplan ändert sich erst, wenn du einen Plan nimmst und Ja sagst"], chips: r.plaene.map((p) => { const t = `Nimm Plan ${p.buchstabe}`; return { text: t, frage: t }; }) }) };
}

async function nimmLesen(o) {
  const b = planBuchstabe(o.satz), jetzt = o.jetzt || new Date(), x = letztes(o.kontext && o.kontext.person && o.kontext.person.name, jetzt);
  if (!b) return { halt: "Welchen Plan? Sag zum Beispiel: Nimm Plan B" };
  if (!x) return { halt: "Ich habe gerade keine Pläne für dich gerechnet. Sag zuerst das Ziel, zum Beispiel: Baustelle Nord, 12 Leute, KW 2" };
  const p = x.r.plaene.find((y) => y.buchstabe === b);
  if (!p) return { halt: `Plan ${b} gibt es in dieser Rechnung nicht. Es gibt: ${x.r.plaene.map((y) => y.buchstabe).join(", ")}.` };
  const { auftragAus } = await import("./uebernehmen.js");
  const { vorbereiten } = await import("./betten.js");
  const a = await vorbereiten(auftragAus(p, x.r, x.stand), x.stand, { drole: o.kontext && o.kontext.drole, schreibRechte: (o.welt && o.welt.data && o.welt.data.stammdaten && o.welt.data.stammdaten.schreibrechte) || null });
  if (!a.ok) return { halt: a.halt };
  return { zeilen: a.zeilen, offen: a.offen, schritt: { porte: ZP_TUEREN_NAMEN.NEHMEN, args: a.args, text: a.text } };
}

const istZiel = (s, welt) => { if (!an()) return false; const orte = [...new Set((((welt && welt.data && welt.data.weeks) || []).flatMap((w) => ((w && w.blocks) || []).flatMap((b) => (b && b.titles) || []))).map(txt).filter(Boolean))]; return !!zielAusSatz(s, { orte }); };
export const ZP_GESTEN = Object.freeze([
  { id: "zp_ziel", titel: "Ein Ziel, drei Pläne", auftrag: "plan-schreiben", ansichten: ["plan"], recht: ["plan"], re: ANFANG, passt: istZiel, lesen: zielLesen },
  { id: "zp_nimm", titel: "Plan übernehmen", auftrag: "plan-schreiben", ansichten: ["plan"], recht: ["plan"], re: /^(?:bitte\s+)?(?:(?:nimm|übernimm|uebernimm|wähle?|trage?|setze?)\s+(?:den\s+)?(?:plan\s+)?[abc](?:\s+(?:ein|um))?|plan\s+[abc]\s+(?:übernehmen|nehmen|eintragen|wählen))\s*[.!]*$/iu, passt: () => an(), lesen: nimmLesen },
]);
/** Les deux portes, chargées au premier appel. */
export function zpTueren() {
  const echt = async () => (await import("./uebernehmen.js")).zielPlanTuerenFaul();
  return { [ZP_TUEREN_NAMEN.NEHMEN]: async (args) => (await echt())[ZP_TUEREN_NAMEN.NEHMEN](args), [ZP_TUEREN_NAMEN.ZURUECK]: async (args) => (await echt())[ZP_TUEREN_NAMEN.ZURUECK](args) };
}
/** Bancs : le geste avec un plan et des options donnés. */
export const _zielLesenMit = zielLesen;
