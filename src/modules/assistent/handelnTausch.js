// ============================================================
//  JOSAN HANDELN (S2-HANDELN, 23.12.2026, ABNAHME-2 rouge 1) — « TAUSCHE A UND B » : LE JUGE DU PLANUNGSASSISTENT, AVANT LE OUI.
//
//  Josan disait « nicht beurteilbar » et offrait quand même son oui, quand le Planungsassistent refusait le même échange. Ici, les deux
//  jouent LE MÊME calcul (planenSmart/planung/saetze.js `tauschLauf`, `tauschGeht`) : chaque personne est jugée à sa nouvelle place, dans la
//  semaine d'après. Refusé : la raison, pas de oui. Pas jugé (une source n'est pas lue) : la raison, pas de oui non plus.
//  Rien n'est écrit ici. Clé `josan:zwilling_eins_1223` (par l'appelant, handelnEmpfaenger.js).
// ============================================================
import { tauschPlaetze } from "../../lib/assistent/planTausch.js";
import { anzeigeTag, dayDate } from "../../lib/dates.js";

const txt = (v) => String(v == null ? "" : v).trim();
export const TAUSCH_NICHT_GELESEN = "Nicht geprüft: Der Plan und seine Regeln sind noch nicht ganz gelesen. Es wird nichts getauscht. Frag gleich noch einmal.";
const p = (stand, text) => ({ art: "tausch", stand, text });

/** Les sources déjà lues par Josan (assistCtx.js ne rend un contexte que quand TOUTES sont lues), à la forme du juge. */
export function standAusKontext(weeks, ctx) {
  const k = ctx && ctx.tuerKontext; if (!k) return null;
  return { weeks, week: null, sd: k.stammdaten, verf: k.verfuegbarkeit, antraege: k.antraege, qualis: k.qualis };
}
async function richten({ week, weeks, args, d, ctxFuer, stammdaten }) {
  const [S, { inRuhe }, { richterHolen }, { medizinVorab }] = await Promise.all([import("../planenSmart/planung/saetze.js"), import("../../lib/planung/inRuhe.js"),
    import("../planenSmart/planung/laden.js"), import("../verwaltung/medizinUrteil.js")]);
  const ctx = ctxFuer(dayDate(week.monday, d)), matrix = (ctx && ctx.tuerKontext && ctx.tuerKontext.distanzMatrix) || null;
  return medizinVorab(async () => inRuhe(S.tauschLauf({ week, a: args.personen[0], b: args.personen[1], d, ctxFuer, stammdaten, richter: await richterHolen({ matrix, ersatz: standAusKontext(weeks, ctx) }) })));
}

/** Deuxième passe d'un échange. `richter` : bancs. → le befehl avec son brouillon, ses contrôles, et `blockiert` sauf si tout tient. */
export async function tauschLesen(befehl, { welt = null, richter = richten } = {}) {
  const autonomie = (befehl.pruefungen || []).filter((x) => x && x.art === "autonomie");
  const { args } = befehl.gruppe; const data = (welt && welt.data) || {}; const weeks = Array.isArray(data.weeks) ? data.weeks : null;
  const zeilen = [["Person", args.personen.join(" und ")], ["Wann", anzeigeTag(args.iso)]];
  const fertig = (pruefungen, mehr = []) => ({ ...befehl, blockiert: pruefungen.some((x) => x.stand === "verweigert"), entwurf: { art: "schicht", zeilen: [...zeilen, ...mehr] }, pruefungen: [...(pruefungen.some((x) => x.stand === "verweigert") && !/:vorbereitet$/.test(txt(befehl.auftrag && befehl.auftrag.id)) ? [] : autonomie), ...pruefungen] });   // refusé : pas de phrase « nach deinem Ja »
  if (!weeks || typeof welt.ctxFuer !== "function") return fertig([p("verweigert", TAUSCH_NICHT_GELESEN)]);
  const r = tauschPlaetze({ weeks, args, stammdaten: data.stammdaten });
  if (!r.ok) return fertig([p("verweigert", r.refus.text)]);
  const week = weeks[r.wi]; const wohin = [[r.a.name, r.pb], [r.b.name, r.pa]].map(([n, x]) => [n, `${x.baustelle} (${txt(x.z.funktion) || "ohne Funktion"})`]);
  const falsch = Object.entries(args.ziel || {}).map(([n, soll]) => [n, soll, ([[r.a.name, r.pb], [r.b.name, r.pa]].find(([x]) => x === n) || [])[1]]).find(([, soll, x]) => x && txt(x.baustelle).toLowerCase() !== soll.toLowerCase());
  if (falsch) return fertig([p("verweigert", `${falsch[0]} soll nach ${falsch[1]}, beim Tausch wäre es ${txt(falsch[2].baustelle)}. Es wird nichts getauscht.`)], wohin);
  const [e, S, { zuBestaetigen }] = await Promise.all([
    richter({ week, weeks, args: { ...args, personen: [r.a.name, r.b.name] }, d: r.tag, ctxFuer: welt.ctxFuer, stammdaten: data.stammdaten }).catch(() => null), import("../planenSmart/planung/saetze.js"), import("../../lib/planung/wochenVorschlag.js")]);
  if (!e || !e.seiten) return fertig([p("verweigert", !e ? TAUSCH_NICHT_GELESEN : e.fehlt ? `${e.fehlt} ist an diesem Tag nicht eingeplant.` : `${e.mehrere} hat an diesem Tag mehrere Schichten. Bitte im Plan von Hand tauschen.`)], wohin);
  if (S.tauschGeht(e)) {
    const noch = e.seiten.map((s) => [s.kommt, zuBestaetigen(s.fakten)]).filter(([, l]) => l.length);
    return fertig([p("ok", "Beide Seiten geprüft: der Tausch geht."), ...noch.map(([n, l]) => p("offen", `${n}, noch zu bestätigen: ${l.join(" · ")}`))], wohin);
  }
  const nein = e.seiten.filter((s) => !s.ok);
  return fertig(nein.length ? nein.map((s) => p("verweigert", `${s.kommt} kann nicht auf ${txt(s.stelle.baustelle) || "diese Baustelle"}: ${S.tauschGrundText(s)}`)) : [p("verweigert", S.TAUSCH_UNGEPRUEFT)], wohin);
}
