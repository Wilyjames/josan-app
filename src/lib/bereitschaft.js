// ============================================================
//  SCHICHT-BEREITSCHAFT — Konzept Optimierung 08.08 §3.1, logique PURE.
//
//  « L'Einsatzplanung ne doit pas uniquement montrer qui travaille.
//    Elle doit montrer si la Schicht est réellement PRÊTE. »
//
//  Chaque contrôle est fourni par l'appelant (les règles vivent chez
//  leurs modules — convention darfName/gesperrt/gueltigeBaustellen) ;
//  ici on ne fait que compter, expliquer et PROPOSER. Quatre niveaux :
//  Kritisch · Heute bearbeiten · Beobachten · Bereit — l'Einsatzleiter
//  voit d'abord ce qui risque de ne pas pouvoir être exécuté.
// ============================================================

/** Un contrôle : { ok, bereich, text, blockierend?, loesung? }.
 *  `blockierend` = sans lui la Schicht ne PEUT pas partir (personnel,
 *  planbarkeit, horaire) — il pèse double et peut rendre Kritisch seul. */
const check = (ok, bereich, text, { blockierend = false, loesung = null } = {}) =>
  ({ ok: !!ok, bereich, text, blockierend, loesung });

/**
 * Entrées (toutes optionnelles sauf `personen`) :
 *  personen: [{ name, funktion, bestaetigt: bool, nichtPlanbar: grund|null,
 *              warnung: grund|null, abwesend: grund|null, doppelt: bool }]
 *  zeitOk: l'horaire est exploitable (format valide)
 *  fahrer: { noetig: bool, vorhanden: bool, name? }   — conducteur AVEC véhicule roulant
 *  fahrgemeinschaft: "bestaetigt" | "vorschlag" | "offen" | "unnoetig"
 *  unterkunft: { fehlt: n, pruefen: n }                — depuis la colonne 🏠
 *  material: { geplant: n, problem: n }                — positions du jour
 *  stundenBisStart: heures jusqu'au départ (null = inconnue)
 *  ersatzKandidaten: [names]                           — §3.1 « solutions »
 *  fahrerKandidaten: [names]
 *  unterkunftFrei: n                                   — places libres connues
 *  hinweise: [{ name, text }]                          — ce qui suit l'homme
 *            (Stellungnahme ouverte) : signalé, jamais bloquant
 */
export function schichtBereitschaft({
  personen = [], zeitOk = true, fahrer = null, fahrgemeinschaft = "unnoetig",
  unterkunft = null, material = null, stundenBisStart = null,
  ersatzKandidaten = [], fahrerKandidaten = [], unterkunftFrei = 0,
  hinweise = [],
} = {}) {
  const checks = [];
  const echte = personen.filter((p) => p && String(p.name || "").trim());

  // ---- le personnel : la condition de toutes les autres ----
  checks.push(check(echte.length > 0, "personal",
    echte.length ? `${echte.length} Mitarbeiter eingeplant` : "niemand eingeplant",
    { blockierend: true,
      loesung: !echte.length && ersatzKandidaten.length
        ? `verfügbar: ${ersatzKandidaten.slice(0, 3).join(", ")}` : null }));

  checks.push(check(zeitOk, "zeit",
    zeitOk ? "Uhrzeit gültig" : "Uhrzeit fehlt oder ungültig — zählt sonst 0 Stunden",
    { blockierend: true }));

  // ---- chaque personne : planbar, présente, confirmée, unique ----
  const nichtPlanbar = echte.filter((p) => p.nichtPlanbar);
  checks.push(check(!nichtPlanbar.length, "verwaltung",
    nichtPlanbar.length
      ? nichtPlanbar.map((p) => `${p.name}: ${p.nichtPlanbar}`).join(" · ")
      : "alle planbar",
    { blockierend: true,
      loesung: nichtPlanbar.length && ersatzKandidaten.length
        ? `Ersatz verfügbar: ${ersatzKandidaten.slice(0, 3).join(", ")}` : null }));

  const abwesend = echte.filter((p) => p.abwesend);
  checks.push(check(!abwesend.length, "abwesenheit",
    abwesend.length
      ? abwesend.map((p) => `${p.name}: ${p.abwesend}`).join(" · ")
      : "niemand abwesend",
    { blockierend: true,
      loesung: abwesend.length && ersatzKandidaten.length
        ? `Ersatz verfügbar: ${ersatzKandidaten.slice(0, 3).join(", ")}` : null }));

  const offenBest = echte.filter((p) => !p.bestaetigt && !p.abwesend && !p.nichtPlanbar);
  checks.push(check(!offenBest.length, "bestaetigung",
    offenBest.length
      ? `${offenBest.length} nicht bestätigt: ${offenBest.map((p) => p.name).slice(0, 4).join(", ")}`
      : "alle bestätigt"));

  const doppelt = echte.filter((p) => p.doppelt);
  checks.push(check(!doppelt.length, "konflikt",
    doppelt.length
      ? `${doppelt.map((p) => p.name).join(", ")}: am selben Tag mehrfach eingeplant`
      : "keine Zeitkonflikte"));

  const warnungen = echte.filter((p) => p.warnung);
  checks.push(check(!warnungen.length, "dokumente",
    warnungen.length
      ? warnungen.map((p) => `${p.name}: ${p.warnung}`).join(" · ")
      : "Dokumente in Ordnung"));

  // ---- ce qui suit l'homme : Stellungnahme ouverte (niveau 1, 08.08.2026).
  //      JAMAIS bloquant : la Schicht part, mais l'Einsatzleiter le sait —
  //      y compris sur un tout autre chantier que celui de l'affaire.
  if (hinweise.length)
    checks.push(check(false, "hinweis",
      hinweise.map((h) => `${h.name}: ${h.text}`).join(" · "),
      { loesung: "Schuldfrage in Notation & Stellungnahme entscheiden" }));

  // ---- le trajet : conducteur + véhicule, Fahrgemeinschaft ----
  if (fahrer && fahrer.noetig)
    checks.push(check(fahrer.vorhanden, "fahrer",
      fahrer.vorhanden ? `Fahrer: ${fahrer.name || "vorhanden"}` : "kein Fahrer mit einsetzbarem Fahrzeug",
      { loesung: !fahrer.vorhanden && fahrerKandidaten.length
        ? `möglich: ${fahrerKandidaten.slice(0, 3).join(", ")}` : null }));

  if (fahrgemeinschaft !== "unnoetig")
    checks.push(check(fahrgemeinschaft === "bestaetigt", "fahrgemeinschaft",
      fahrgemeinschaft === "bestaetigt" ? "Fahrgemeinschaft bestätigt"
        : fahrgemeinschaft === "vorschlag" ? "Fahrgemeinschaft vorgeschlagen — noch nicht bestätigt"
          : "Fahrt noch nicht organisiert",
      { loesung: fahrgemeinschaft === "vorschlag" ? "Vorschlag im Fahrgemeinschaft-Cockpit bestätigen" : null }));

  // ---- le toit ----
  if (unterkunft && (unterkunft.fehlt > 0 || unterkunft.pruefen > 0)) {
    checks.push(check(false, "unterkunft",
      `${unterkunft.fehlt || 0} ohne Unterkunft` + (unterkunft.pruefen ? `, ${unterkunft.pruefen} Adresse prüfen` : ""),
      { loesung: unterkunftFrei > 0 ? `${unterkunftFrei} freie Plätze in aktiven Unterkünften` : null }));
  } else if (unterkunft) {
    checks.push(check(true, "unterkunft", "Unterkunft gedeckt"));
  }

  // ---- le matériel ----
  if (material && material.geplant > 0)
    checks.push(check(!(material.problem > 0), "material",
      material.problem > 0
        ? `${material.problem} Material-Position(en) mit Problem`
        : `${material.geplant} Material-Position(en) geplant`));

  // ---- le score : les blockierend pèsent double ----
  const gewicht = (c) => (c.blockierend ? 2 : 1);
  const gesamt = checks.reduce((s, c) => s + gewicht(c), 0);
  const erfuellt = checks.reduce((s, c) => s + (c.ok ? gewicht(c) : 0), 0);
  const prozent = gesamt > 0 ? Math.round((erfuellt / gesamt) * 100) : 100;
  const offen = checks.filter((c) => !c.ok);
  const blockiert = offen.some((c) => c.blockierend);

  // ---- le niveau : ce qui risque VRAIMENT de ne pas partir, d'abord ----
  let stufe = "bereit";
  if (offen.length) {
    const bald = stundenBisStart != null && stundenBisStart <= 24;
    const heute = stundenBisStart != null && stundenBisStart <= 72;
    if (blockiert && (bald || stundenBisStart == null)) stufe = "kritisch";
    else if (bald || (blockiert && heute)) stufe = "kritisch";
    else if (heute || blockiert) stufe = "heute";
    else stufe = "beobachten";
  }
  return { prozent, stufe, offen, checks, blockiert };
}

export const BEREITSCHAFT_FARBE = {
  // 05.09 : `bereit` suit C.green (styles.js) — #3E7A4C rendait 4,36:1 sur le
  // beige #F1ECE2 de la pastille « BEREIT », mesuré par a9-r01 à la Porte.
  kritisch: "#A2332F", heute: "#A0601F", beobachten: "#8A6A1F", bereit: "#376E44",   // M8 21.11 : sous du texte blanc, #B06A22 = 4,26:1 et #B0893C = 3,24:1 → 5,0:1 (même teinte, plus dense)
};
export const BEREITSCHAFT_WORT = {
  kritisch: "Kritisch", heute: "Heute bearbeiten", beobachten: "Beobachten", bereit: "Bereit",
};
