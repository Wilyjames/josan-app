// ============================================================
//  Z1 / AUTO-RES (14.12.2026) — LES « MAINS » DU PILOTE DES RESSOURCES : chaque geste passe par la PORTE qui existe déjà.
//    (① aufgabe_anlegen retiré le 14.12 : le Netz porte déjà ces faits — une seule main.)
//    (② psa_bestellentwurf retiré le 14.12 : porté par le Netz, S112 → materialbestellung.)
//    ③ fg_analyse         → la fonction du bouton « Analyse aktualisieren » (FgVorschlaege.analysieren), seulement pour
//                           la Baustelle et le jour affichés ; elle rend true quand l'analyse est enregistrée, sinon erreur
//                           (rien n'est tracé ; rejoué au passage suivant).
//  Une main ne lit ni n'écrit rien d'autre que sa porte. Jamais la paie.
// ============================================================

/** ③ La main « Fahrgemeinschaft-Analyse » : la fonction du bouton, pour la Baustelle et le jour affichés seulement. */
export function fgAnalyseHand({ analysieren, baustelle, datum }) {
  if (typeof analysieren !== "function") return null;
  return async (geste) => {
    if (!geste || geste.baustelle !== baustelle || geste.tag !== datum) throw new Error("nicht angezeigt");
    const ok = await analysieren();
    if (ok !== true) throw new Error("Analyse nicht gespeichert");
    return "ok";
  };
}

/** ③ La situation que le planificateur lit, tirée de ce que FgVorschlaege a déjà en main. */
export function fgLage({ datum, baustelle, eintraege, vorschlaege }) {
  if (!datum || !baustelle) return { einsaetze: [], fgLetzteAnalyse: {} };
  const maIds = [...new Set((eintraege || []).map((e) => e && (e.maId || e.name)).filter(Boolean))];
  const k = `${baustelle}|${datum}`;
  const schonDa = (vorschlaege || []).some((v) => v && v.datum === datum
    && String(v.baustelle || "").trim().toLowerCase() === String(baustelle).trim().toLowerCase());
  return { einsaetze: [{ baustelle, tag: datum, maIds }], fgLetzteAnalyse: schonDa ? { [k]: "da" } : {} };
}

/** ③ Prêt seulement quand chaque adresse de départ connue est géocodée (sinon l'analyse calculerait sans distance). */
export function fgAdressenGeladen({ eintraege, mitarbeiter, koords, gleich }) {
  const k = koords || {};
  for (const e of eintraege || []) {
    const m = (mitarbeiter || []).find((x) => gleich(x.name, e.name));
    if (m && m.start && k[m.start] === undefined) return false;
  }
  return true;
}
