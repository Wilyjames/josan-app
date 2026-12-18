// ============================================================
//  V2 · MODELL · verbessern.js (C2-CITATIONS, lot 17b, 19.12.2026) — DÉCISION « AMÉLIORER L'ENTREPRISE » (concept 1.2).
//  Concept 1.2 : entrée « prévisions historiques, résultats, coûts, problèmes récurrents » → sortie « choix argumenté entre
//  réorganisation, formation, capacité de réserve ou investissement ».
//  Déjà là (non refait, non recalculé) :
//    · ziel/strategie.js `strategieVergleich` (8.5) : les options einstellung / schulung / langzeitmiete / umorganisation sur les
//      mêmes engagements, avec Std. gagnées, date de disponibilité, coût (ou « nicht gemessen »), hypothèses ;
//    · modell/entscheidung.js `wiederkehr` : l'inédit et l'habituel non résolu ;
//    · modell/verstehen.js `ursacheVerstehen` : la cause n'est « belegt » qu'avec sa preuve (3.1) ;
//    · zeit/zeitachse.js `fehlerMasse` : la prévision comparée à la référence simple (13.4).
//  Ajouté ici : la LECTURE de ces résultats en un choix argumenté parmi les quatre catégories de 1.2.
//    · Un problème récurrent ne compte comme argument que si sa cause est « belegt » (jamais une coïncidence).
//    · Si la prévision n'a pas battu la référence simple, les gains restent des hypothèses : stand « nur_annahme ».
//    · Classement : problèmes récurrents ouverts traités ↓, Std. gagnées ↓, coût connu ↑ (inconnu en dernier), disponibilité ↑.
//    · Rien n'est exécuté : la sortie est une proposition (kopie). Lohn/Projekte : manuell, auf Wunsch des Chefs.
//  PUR : aucun import. Aucun écran ne l'appelle ; la clé est dans ./schalter1219.js.
// ============================================================

/** Les quatre catégories de 1.2 et l'option de strategieVergleich qui les porte (concept 1.2 ↔ 8.5). */
export const KATEGORIEN = Object.freeze({
  umorganisation: "Umorganisation",
  schulung: "Schulung",
  einstellung: "Reservekapazität",
  langzeitmiete: "Investition",
});

/** Quelle catégorie répond à une cause, selon l'art du nœud cause (« art:id ») — concept 3.1 / 8.5. */
export const PASST_ZU = Object.freeze({
  person: ["schulung", "einstellung"], funktion: ["schulung", "einstellung"], qualifikation: ["schulung"],
  fahrzeug: ["langzeitmiete"], material: ["langzeitmiete"], artikel: ["langzeitmiete"], bett: ["langzeitmiete"], unterkunft: ["langzeitmiete"],
  ablauf: ["umorganisation"], zuteilung: ["umorganisation"], posten: ["umorganisation"], baustelle: ["umorganisation"], buero: ["umorganisation"],
});

const txt = (v) => (v == null ? "" : String(v)).trim();
const artVon = (k) => txt(k).split(":")[0];
const std = (min) => `${String(Math.round((min / 60) * 10) / 10).replace(".", ",")} Std.`;

/**
 * @param o.strategie     résultat de strategieVergleich (lu, jamais modifié) ; absent → « nicht gelesen »
 * @param o.wiederkehrend [{ signatur, anzahl, offen, einstufung, ursache?: sortie de ursacheVerstehen, ursacheKnoten?: « art:id » }]
 * @param o.prognose      sortie de fehlerMasse (zeit/zeitachse.js) ; absente → « nicht gemessen »
 * @returns { stand, empfehlung, kategorien, begruendung, gegen, nichtGezaehlt, hinweis, kopie }
 */
export function verbesserungWaehlen({ strategie = null, wiederkehrend = [], prognose = null } = {}) {
  const hinweis = "Vorschlag auf Kopie: nichts wird ausgeführt. Lohn und Projekte bleiben manuell.";
  if (!strategie || !Array.isArray(strategie.optionen)) {
    return Object.freeze({ stand: "nicht_gelesen", empfehlung: null, kategorien: [], begruendung: ["Strategievergleich nicht gelesen"], gegen: [], nichtGezaehlt: [], hinweis, kopie: true });
  }
  // ① problèmes récurrents : seule une cause belegt compte
  const zaehlt = [], nichtGezaehlt = [];
  for (const w of Array.isArray(wiederkehrend) ? wiederkehrend : []) {
    if (!w || w.einstufung !== "wiederkehrend") continue;
    const u = w.ursache;
    const knoten = txt(w.ursacheKnoten);   // le nœud ressource de la cause (ex. « fahrzeug:F1 »), donné par l'appelant
    if (!u || u.belegt !== true || !knoten) { nichtGezaehlt.push(`${txt(w.signatur)}: Ursache nicht belegt — zählt nicht als Argument`); continue; }
    const passt = PASST_ZU[artVon(knoten)] || [];
    if (!passt.length) { nichtGezaehlt.push(`${txt(w.signatur)}: Ursache ${knoten} keiner Kategorie zuordenbar`); continue; }
    zaehlt.push({ signatur: txt(w.signatur), offen: Number(w.offen) || 0, anzahl: Number(w.anzahl) || 0, knoten, passt });
  }
  // ② la prévision a-t-elle battu la référence simple ? (13.4)
  const prognoseOk = !!(prognose && prognose.besserAlsReferenz === true);
  const prognoseText = !prognose ? "Prognosegüte nicht gemessen" : prognoseOk ? "Prognose besser als die einfache Referenz" : "Prognose nicht besser als die einfache Referenz — Gewinne bleiben Annahmen";
  // ③ chaque option de strategieVergleich, rangée dans sa catégorie
  const zeilen = strategie.optionen.filter((o) => o && KATEGORIEN[o.art]).map((o) => {
    const probleme = zaehlt.filter((p) => p.passt.includes(o.art));
    const offen = probleme.reduce((s, p) => s + p.offen, 0);
    const gewinn = Number.isFinite(o.gewonnenMinuten) ? o.gewonnenMinuten : 0;
    const kosten = o.kosten && typeof o.kosten.betrag === "number" ? o.kosten.betrag : null;
    const fuer = [], gegen = [];
    if (probleme.length) fuer.push(`behebt ${probleme.length === 1 ? "das wiederkehrende Problem" : `${probleme.length} wiederkehrende Probleme`} ${probleme.map((p) => p.signatur).join(", ")} (${offen} offen, Ursache belegt)`);
    if (gewinn > 0) fuer.push(`${std(gewinn)} mehr Dienst möglich ab ${txt(o.verfuegbarAb)}`);
    else gegen.push("kein zusätzlicher Dienst im Horizont");
    if (kosten == null) gegen.push("Kosten nicht gemessen");
    else fuer.push(`Kosten bekannt: ${o.kosten.text || kosten}`);
    for (const a of o.annahmen || []) gegen.push(`Annahme: ${txt(a)}`);
    return { optionId: o.id, art: o.art, kategorie: KATEGORIEN[o.art], label: o.label, offen, gewinn, kosten, verfuegbarAb: txt(o.verfuegbarAb), fuer, gegen,
      empfehlbar: offen > 0 || gewinn > 0 };
  });
  const sortiert = zeilen.slice().sort((a, b) => b.offen - a.offen || b.gewinn - a.gewinn
    || (a.kosten ?? Infinity) - (b.kosten ?? Infinity) || (a.verfuegbarAb < b.verfuegbarAb ? -1 : a.verfuegbarAb > b.verfuegbarAb ? 1 : 0) || (a.optionId < b.optionId ? -1 : 1));
  const beste = sortiert.find((z) => z.empfehlbar) || null;
  const kategorien = Object.entries(KATEGORIEN).map(([art, name]) => {
    const z = sortiert.find((x) => x.art === art);
    return Object.freeze(z ? { kategorie: name, art, optionId: z.optionId, platz: sortiert.indexOf(z) + 1, fuer: z.fuer, gegen: z.gegen }
      : { kategorie: name, art, optionId: null, platz: null, fuer: [], gegen: ["keine Option dieser Art im Vergleich"] });
  });
  if (!beste) {
    return Object.freeze({ stand: "keine_empfehlung", empfehlung: null, kategorien, begruendung: ["Keine Option bringt mehr Dienst oder behebt ein belegtes wiederkehrendes Problem", prognoseText], gegen: [], nichtGezaehlt, hinweis, kopie: true });
  }
  const zweite = sortiert.filter((z) => z !== beste && z.empfehlbar)[0];
  const begruendung = [...beste.fuer, prognoseText];
  if (zweite) begruendung.push(`vor „${zweite.kategorie}“: ${beste.offen !== zweite.offen ? "mehr belegte wiederkehrende Probleme behoben" : beste.gewinn !== zweite.gewinn ? "mehr zusätzlicher Dienst" : (beste.kosten ?? Infinity) !== (zweite.kosten ?? Infinity) ? "geringere bekannte Kosten" : beste.verfuegbarAb !== zweite.verfuegbarAb ? "früher verfügbar" : "gleichwertig, Reihenfolge nach Kennung"}`);
  return Object.freeze({
    stand: prognoseOk ? "begruendet" : "nur_annahme",
    empfehlung: Object.freeze({ optionId: beste.optionId, kategorie: beste.kategorie, label: beste.label }),
    kategorien, begruendung, gegen: beste.gegen, nichtGezaehlt, hinweis, kopie: true,
  });
}
