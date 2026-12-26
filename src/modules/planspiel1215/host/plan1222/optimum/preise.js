// ============================================================
//  OPTIMUM — LE PRIX D'UNE OPTION, quand il est ENTIÈREMENT connu (26.12.2026). PUR. Sert seulement à départager deux options égales (kombination.js, opt.preis).
//  La même règle que la page (planspiel-direkt/seite/kosten.js, `von`) : trajets aller et retour, nuits, un montant par véhicule qui change.
//  Un kilométrage seulement estimé, un prix ou une nuit sans montant : null, jamais 0. Aucun montant ne sort d'ici vers l'écran.
//
//  PREISE = { km: [[personId, Baustelle, km]] (Tankanfragen), kmMatrix: [[personId, Baustelle, km]] (mesuré), tarif (kostenWelt.js#tarifAus),
//             nacht: [[Baustelle, €]] (le dernier prix payé), standard: { nacht, fahrzeug } | null, bett: { km, min }, kmh }
// ============================================================
const L = (x) => (Array.isArray(x) ? x : []), klein = (x) => String(x ?? "").trim().toLowerCase(), r2 = (v) => Math.round(v * 100) / 100;
const zahl = (v) => (v != null && v !== "" && Number.isFinite(Number(v)) ? Number(v) : null);

/** Le montant d'une distance, ou null : la règle de trajet n'est pas complète. */
export function fahrtBetrag(tarif, km) {
  const T = tarif || {};
  if (T.regel === "km_satz") return zahl(T.kmSatz) == null ? null : r2(km * T.kmSatz);
  return [T.preis, T.verbrauch, T.toleranz].some((v) => zahl(v) == null) ? null : r2(km * (1 + T.toleranz / 100) * T.verbrauch / 100 * T.preis);
}

/** PREISE → (option) → centimes | null. PREISE absent : null, et l'étape « prix » n'existe pas. */
export function preisLeser(P) {
  if (!P || !P.tarif) return null;
  const KM = new Map(), NACHT = new Map(L(P.nacht).map(([b, eur]) => [klein(b), zahl(eur)])), std = P.standard || {}, bett = P.bett || {}, kmh = zahl(P.kmh);
  for (const [p, b, km] of [...L(P.kmMatrix), ...L(P.km)]) if (zahl(km) != null) KM.set(`${p}|${klein(b)}`, Number(km));   // la Tankanfrage de la personne passe devant la mesure
  return (option) => {
    const je = new Map(), wagen = new Set(); let eur = 0;
    for (const x of L(option && option.wahl)) {
      if (x.zustand === "nicht_moeglich") continue;
      for (const b of L(x.besetzung)) if (b.neu) { const k = `${b.personId}|${klein(x.baustelle)}`; je.set(k, (je.get(k) || 0) + 1); }
      if (x.fahrzeug && x.fahrzeug.art !== "bleibt") wagen.add(x.fahrzeug.fahrzeugId);
    }
    for (const [k, n] of je) {
      const km = KM.get(k); if (km == null || !kmh) return null;
      const haus = km >= bett.km || Math.round(km / kmh * 60) >= bett.min, weg = fahrtBetrag(P.tarif, km * 2); if (weg == null) return null;
      eur += r2(weg * (haus ? 1 : n));
      if (haus) { const nacht = NACHT.get(k.slice(k.indexOf("|") + 1)) ?? zahl(std.nacht); if (nacht == null) return null; eur += n * nacht; }
    }
    if (wagen.size) { if (zahl(std.fahrzeug) == null) return null; eur += wagen.size * std.fahrzeug; }
    return Math.round(eur * 100);
  };
}
