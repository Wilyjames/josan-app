// ============================================================
//  V2 · LIBELLÉ « BEDINGUNGEN » (concept 10.2, tableau des libellés, ligne Bedingungen ; audit QUELLEN L4) —
//  « 107 Std. nach Ursache · Überschneidungen noch offen » ; geste « Betroffene Schichten » (la réconciliation).
//  « Remplacer la mention des chevauchements par le total distinct dès qu'il est établi » : le total distinct n'est établi
//  que si CHAQUE condition qui bloque des heures porte sa carte par Schicht (`schichten`, zwillingRegler/stundenKette.js
//  `bedingungenMessen`, rendue quand hotfix:stunden_einmal_1215 est AN) ; sinon « Überschneidungen noch offen ».
//  Entrée : la sortie de bedingungenMessen, telle que la Lage l'a déjà calculée (rien n'est relu). PUR.
//  Rien d'inventé : file pas lue → « nicht gelesen » ; aucune heure liée → « nicht gemessen », jamais 0.
// ============================================================
const R1 = (x) => Math.round(x * 10) / 10;
const de = (x) => Number(x).toLocaleString("de-DE", { maximumFractionDigits: 1 });
const istZahl = (x) => typeof x === "number" && Number.isFinite(x);

/** Les heures DISTINCTES de plusieurs cartes { schichtId: Std. } (une Schicht bloquée deux fois ne compte qu'une fois). */
export function verschiedeneStunden(karten = []) {
  const je = new Map();
  for (const k of karten) for (const [id, h] of Object.entries(k || {})) if (istZahl(h)) je.set(id, Math.max(je.get(id) || 0, h));
  let s = 0;
  for (const h of je.values()) s += h;
  return { stunden: R1(s), schichten: je.size };
}

/**
 * @param bed  [{ key, label, faelle, stunden, einheit, gemessen?, ungelesen?, schichten? }] (bedingungenMessen)
 * @returns { satz, zahl, umfang, aktion, ton, gesamt, verschieden, mehrfach, ursachen[] }
 */
export function bedingungenLibell(bed) {
  const l = Array.isArray(bed) ? bed : null;
  const leer = (satz, zahl) => ({ satz, zahl, umfang: "", aktion: null, ton: "ungemessen", gesamt: null, verschieden: null, mehrfach: null, ursachen: [] });
  if (!l || !l.length || l.every((b) => b && b.ungelesen === true)) return leer("Bedingungen nicht gelesen", "nicht gelesen");
  const mitStd = l.filter((b) => b && istZahl(b.stunden) && b.stunden > 0);
  const inFaellen = l.filter((b) => b && !istZahl(b.stunden) && Number(b.faelle) > 0);
  const umfang = inFaellen.length ? `außerdem ${inFaellen.map((b) => `${b.label}: ${b.faelle} ${b.faelle === 1 ? "Fall" : "Fälle"}`).join(", ")}` : "";
  if (!mitStd.length) {
    if (inFaellen.length) return { ...leer("Keine Stunden einer Ursache zugeordnet", "nicht gemessen"), umfang };
    const ohne = l.filter((b) => b && (b.gemessen === false || b.faelle == null)).length;
    return { ...leer("Keine Stunden durch Bedingungen blockiert", ohne ? `${ohne} ${ohne === 1 ? "Bedingung" : "Bedingungen"} nicht gemessen` : ""), ton: ohne ? "ungemessen" : "ok" };
  }
  const gesamt = R1(mitStd.reduce((s, b) => s + b.stunden, 0));
  const alleKarten = mitStd.every((b) => b.schichten && typeof b.schichten === "object");
  const v = alleKarten ? verschiedeneStunden(mitStd.map((b) => b.schichten)) : null;
  const mehrfach = v ? R1(gesamt - v.stunden) : null;
  const ursachen = [...mitStd].sort((a, b) => b.stunden - a.stunden || String(a.key).localeCompare(String(b.key)))
    .map((b) => ({ key: b.key, label: b.label, stunden: R1(b.stunden), schichten: b.schichten ? Object.keys(b.schichten).length : null }));
  return {
    satz: `${de(gesamt)} Std. nach Ursache`,
    zahl: v ? `${de(v.stunden)} Std. ohne Überschneidung${mehrfach > 0 ? ` · ${de(mehrfach)} Std. mehrfach gezählt` : ""}` : "Überschneidungen noch offen",
    umfang, aktion: "Betroffene Schichten", ton: "warnung",
    gesamt, verschieden: v ? v.stunden : null, mehrfach, ursachen,
  };
}
