// ============================================================
//  PLANSPIEL · C2-KONZEPT-RESTE P12 (22.12.2026) — LA LECTURE pour fahrtAnalyse1222.js (clé planspiel:fahrt_analyse_1222 ; AUS : jamais
//  chargé). LECTURE SEULE, par les portes de l'écran Fahrgemeinschaft. Une source indispensable tombée → { fehlt: [noms] }, jamais une
//  liste vide. Les distances viennent seulement des points DÉJÀ connus de l'app : aucune adresse ne part vers l'extérieur ; un point
//  inconnu = distance inconnue (le calcul groupe alors par lieu, sans kilomètres).
// ============================================================
export async function fahrtLesen({ weeks, sd }) {
  const [S, F, R, U, FP, V, W, D, G, FL] = await Promise.all([import("../../../lib/storage.js"), import("../../../lib/leseFehler.js"), import("../../fahrgemeinschaft/repository.js"), import("../../unterkunft/repository.js"), import("../../fuhrpark/repository.js"),
    import("../../../lib/verlauf.js"), import("../../../lib/woche.js"), import("../../../lib/dates.js"), import("../../../lib/geo.js"), import("../../fuhrpark/logic.js")]);
  const eins = async (name, k, f) => { try { const w = await f(); return F.leseFehlerFuer(k) ? { name, w: null } : { name, w: w ?? null }; } catch { return { name, w: null }; } };
  const [roh, fg, fahrten, regeln, fp, uk, log] = await Promise.all([
    eins("Vorschläge", R.FAHRG_VORSCHLAG_KEY, () => S.sGet(R.FAHRG_VORSCHLAG_KEY, {})), eins("Fahrgemeinschaften", R.FAHRGN_KEY, () => R.fahrgemeinschaftenRepository.liste()),
    eins("Fahrten", "state:fahrgemeinschaft", () => R.fahrgemeinschaftRepository.liste()), eins("Regeln", R.FAHRG_REGELN_KEY, () => R.fgRegelnRepository.lesen()),
    eins("Fuhrpark", "state:fuhrpark", () => FP.fuhrparkRepository.uebersicht()), eins("Unterkunft", "state:unterkunft", () => U.unterkunftRepository.liste()),
    eins("Verlauf", "state:eventlog", () => V.verlaufListeGezielt({ aktionen: ["vorschlaege_berechnet"] })),
  ]);
  const fehlt = [roh, fg, fahrten, regeln, fp, uk].filter((x) => x.w == null).map((x) => x.name);
  if (!Array.isArray(weeks)) fehlt.unshift("Wochenplan");
  if (!sd || !Array.isArray(sd.mitarbeiter)) fehlt.push("Mitarbeiter");
  if (fehlt.length) return { fehlt };
  const adressen = [...new Set([...sd.mitarbeiter.map((m) => m && m.start), ...uk.w.map((u) => u && u.adresse), ...Object.values(sd.baustellenAdr || {})].filter((a) => typeof a === "string" && a.trim()))], punkt = new Map();
  await G.geoCacheVorladen(adressen).catch(() => 0);
  const { slug } = await import("../../../lib/format.js");
  for (const a of adressen) { const p = G.GEO[await G.cacheSchluessel("geo:", slug(a.trim()))]; if (p) punkt.set(a, p); }
  const dist = (a, b) => (!a || !b ? null : a === b ? 0 : punkt.get(a) && punkt.get(b) ? Math.round(G.hav(punkt.get(a), punkt.get(b)) * 1.3 * 10) / 10 : null);
  return { fehlt: [], weeks, mitarbeiter: sd.mitarbeiter, baustellenAdr: sd.baustellenAdr || {}, wert: roh.w, fahrgemeinschaften: fg.w, fahrten: fahrten.w, fgRegeln: regeln.w, unterkuenfte: uk.w,
    fahrzeuge: fp.w.fahrzeuge || [], zuordnungen: fp.w.zuordnungen || [], fuehrerscheine: fp.w.fuehrerscheine || {}, verlauf: log.w, dist,
    regeln: { weekEinsaetze: W.weekEinsaetze, tagIso: (m, t) => { const x = D.dayDate(m, t); return x ? D.berlinTag(x) : ""; }, sperre: FL.fahrzeugNutzungssperre } };
}
