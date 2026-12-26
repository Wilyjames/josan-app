// ============================================================
//  T3 · LA NUIT AU SERVEUR (24.12.2026, ZWILLING-SMART-3) — CE QUE L'APP TIENT EN MÉMOIRE, LU PAR LE SERVEUR. Lecture seule.
//  Les mêmes clés que l'app : lib/v2Zufuhr.js (plan, Stammdaten, Verfügbarkeit, Anträge, Qualifikationen) et v2/anschluss/zusatz.js (Fuhrpark, Material,
//  Unterkünfte, Verwaltung). Une source tombée lève : la nuit n'est pas calculée, l'app calcule elle-même le matin.
//  La paie n'entre pas (PAIE_FELDER) : le calcul ne la lit pas, le banc le prouve (même résultat sans elle).
//  DIFFÉRENCE DÉCLARÉE : les Zusagen (state:conf) ne sont pas lues. Elles changent des phrases, pas le plan gardé ; l'app rejoue tout avant de proposer.
// ============================================================
import { kvLesen } from "../ks-schaetz-waechter/kvQuelle.js";
import { unpackWeek } from "../../../src/lib/woche.js";
import { normSd } from "../../../src/lib/lohn.js";
import { tagEnde } from "../../../src/lib/ladeplan.js";
import { zusatzLesen } from "../../../src/modules/v2/anschluss/zusatz.js";
import { WER_DA_SCHALTER, standWirksam, tageDer, werDaSetzen } from "../../../src/lib/verfuegbarkeit/wirksam1226.js";
import { preiseAus, regelnAus } from "../../../src/modules/planspielFassung/direkt/kosten/preiseAus.js";
import { karteAus } from "../../../src/modules/planspiel1215/host/innenWege1223.js";
import { cacheSchluessel, hav } from "../../../src/lib/geo.js";
import { STANDARD_SCHALTER, standardSatz } from "../../../src/modules/standardwerte/katalog.js";

const TAG = 86400000, objekt = (x) => !!x && typeof x === "object" && !Array.isArray(x);
export const PAIE_FELDER = Object.freeze(["loehne", "social", "zuschlaege", "funktionsZusaetze", "vma", "preis", "chefTel", "fuelBudget"]);
/** Les semaines utiles à demain : quatre avant (repos, série de jours), deux après. Un tag illisible est gardé. */
export const VOR_TAGE = 28, NACH_TAGE = 21;
export function nachtWochen(idx, heute) {
  const h = Date.parse(`${heute}T12:00:00Z`);
  return [...new Set(idx || [])].filter((t) => { const e = tagEnde(t); return !e || (e.getTime() >= h - VOR_TAGE * TAG && e.getTime() <= h + NACH_TAGE * TAG); });
}
/** Les semaines que `waehlen(tags)` garde, dans la forme de l'app. */
export async function planLesen({ db, karte, waehlen }) {
  const ausKv = await kvLesen(db, "plan:index", karte, null), tabellen = !(karte.planung === "kv" || karte.planung === "dual");   // absent = « tables » (TEAM_STANDARD)
  const zeilen = tabellen ? (await db.planWochen()).filter((z) => z && z.tag) : [], idx = [...new Set([...(ausKv || []), ...zeilen.map((z) => z.tag)])];
  if (!idx.length) throw new Error("plan:index nicht lesbar");
  const tags = waehlen(idx), meine = zeilen.filter((z) => tags.includes(z.tag));
  if (meine.some((z) => !z.monday)) throw new Error("plan_wochen: Woche ohne Montag");
  const gelesen = meine.length ? await db.planWochenLesen([...new Set(meine.map((z) => z.monday))]) : [], aus = [];
  for (const tag of tags) {
    const z = meine.find((x) => x.tag === tag);
    if (!z) { const p = await kvLesen(db, `plan:week:${tag}`, karte, null); if (p) aus.push(unpackWeek(p)); continue; }
    const am = gelesen.filter((g) => g && g.montag === z.monday), g = am.find((x) => x.woche && x.woche.tag === tag) || (am.length === 1 && zeilen.filter((x) => x.monday === z.monday).length === 1 ? am[0] : null);
    if (!g || !g.woche) throw new Error("plan: Woche der Tabellen nicht gelesen");
    aus.push(unpackWeek(g.woche));
  }
  return aus.filter(Boolean).sort((a, b) => String(a.monday).localeCompare(String(b.monday)));
}
/** « Wer ist da? » (plan:verfuegbarkeit_woche_1226) : les lignes des semaines lues, pour la règle unique. Clé éteinte : rien n'est lu. Illisible : lève, comme les autres sources. */
export async function werDaLesen({ db, karte, weeks }) {
  werDaSetzen(null); if (karte[WER_DA_SCHALTER] !== "an") return false;
  const m = weeks.map((w) => tageDer([w])[0]).filter(Boolean).sort(); if (!m.length) return false;
  const r = await db.werDa(m[0], m[m.length - 1]); if (!objekt(r) || !Array.isArray(r.zeilen)) throw new Error("Verfügbarkeit der Woche nicht lesbar");
  return werDaSetzen(r);
}
/**
 * Les prix connus, comme la page (planspielFassung/direkt/kosten/preiseAus.js) : ils ne servent qu'à départager deux plans égaux. Ils restent dans l'entrée du calcul
 * (zwilling_nacht_lauf, fermée à tous, vidée à la fin) ; le résultat n'en contient aucun. Une lecture tombée : null, la nuit se calcule sans prix.
 */
export async function preiseHolen({ db, karte, sd, weeks }) {
  try {
    const l = (k) => kvLesen(db, k, karte, null), an = karte[STANDARD_SCHALTER] === "an";
    const [fuhrpark, tank, roh, matrix, uk, projekte, werte, geo, route] = await Promise.all([l("state:fuhrpark"), l("state:fuelreq"), l("state:unterkunft_entscheidung_regeln"), l("state:distanzmatrix"), l("state:unterkunft_entscheidungen"), l("state:projekte"),
      an ? db.standardwerte() : null, db.praefix("geo:"), db.praefix("route:")]);
    return await preiseAus({ sd, fuhrpark, tank: tank || {}, regeln: regelnAus(roh, tank || {}), matrix, uk: uk || {}, satz: an ? standardSatz(werte) : null, karte: karteAus({ geo, route }, { schluessel: cacheSchluessel, hav }), weeks, projekte });
  } catch (e) { console.warn("zwilling-nacht: Preise nicht gelesen:", String((e && e.message) || e).slice(0, 120)); return null; }
}
/** L'état, dans la forme de appStand(). null = « nicht gelesen », jamais une liste vide inventée. */
export async function standLesen({ db, karte, heute }) {
  const l = (k) => kvLesen(db, k, karte, null), weeks = await planLesen({ db, karte, waehlen: (idx) => nachtWochen(idx, heute) });
  // Fuhrpark, Material, Unterkünfte, Verwaltung : la lecture de l'app elle-même. Une clé tombée y devient null (« nicht gelesen ») : ici elle doit lever.
  let gefallen = null; const lesen = async (k) => { try { return await l(k); } catch (e) { gefallen ||= e; throw e; } };
  const [sdRoh, verf, antraege, qualis, teil] = await Promise.all([l("app:stammdaten"), l("state:verf"), l("state:antraege"), l("state:qualis"), zusatzLesen({ lesen, dossierSichtbar: () => true })]);
  if (gefallen) throw new Error("Quelle nicht lesbar", { cause: gefallen });
  if (!objekt(sdRoh) || !Array.isArray(sdRoh.mitarbeiter)) throw new Error("Stammdaten nicht lesbar");
  const sd = { ...normSd(sdRoh) }; for (const k of PAIE_FELDER) delete sd[k];
  await werDaLesen({ db, karte, weeks });
  const preise = await preiseHolen({ db, karte, sd: sdRoh, weeks });
  return standWirksam({ ...(preise ? { preise } : {}), weeks, sd, verf: objekt(verf) ? verf : null, antraege: Array.isArray(antraege) ? antraege : null, qualis: Array.isArray(qualis) ? qualis : null, ...teil });
}
