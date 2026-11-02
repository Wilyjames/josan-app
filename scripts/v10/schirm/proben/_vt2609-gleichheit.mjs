// ============================================================
//  VT2609 · LAUF 3 · LE JUGE DE « MÊME NOMBRE PARTOUT » — PUR, SANS AUCUN
//  IMPORT. (Concept docs/KONZEPT-VOLLUNTERNEHMENSTEST-LAUF-3-2026-10-08.md §7.)
//
//  POURQUOI IL VIT SEUL. Ce fichier est la LOI de la règle transversale, et
//  c'est lui que le banc éprouve (témoin positif, témoin négatif). Un banc qui
//  devrait tirer les lecteurs d'écran avec lui tirerait aussi le navigateur, le
//  coffre des comptes et la barre latérale : la loi se jugerait alors à travers
//  l'instrument. Elle n'a besoin de rien — ni page, ni oracle, ni monde : tout
//  entre par l'appel. Le module des lecteurs la RÉ-EXPORTE, pour que les sondes
//  n'aient qu'un chemin à connaître.
// ============================================================

// ============================================================
//  ① LE JUGE — PUR. Aucune page, aucun oracle importé : tout entre par
//  l'appel, et c'est ce qui le rend éprouvable au banc.
// ============================================================

/** Deux euros sont-ils le même ? Le centime fait foi (0,005 €). */
export const gleichEuro = (a, b, eps = 0.005) =>
  a != null && b != null && Math.abs(Number(a) - Number(b)) < eps;

/**
 *  LA RÈGLE « MÊME NOMBRE PARTOUT », JUGÉE.
 *
 *  @param name    le nom de la valeur, tel que le rapport la nommera.
 *  @param oracle  ce que l'oracle dit (nombre), ou `null` quand la valeur
 *                 n'est pas tenue par l'oracle — le juge compare alors les
 *                 écrans ENTRE EUX, et le dit.
 *  @param lesungen `[{ schirm, anker, roh, wert }]` — une par écran qui montre
 *                 cette valeur. `wert` à `null` = cet écran ne l'a pas rendue.
 *  @param eps     la tolérance, en euros ou en unités de la valeur.
 *
 *  @returns `{ name, oracle, gelesen, fehlend, paare, abweichungen,
 *              gegenOrakel, urteil, satz }` où `urteil` vaut :
 *    · "einig"        — au moins deux écrans l'ont rendue, toutes égales, et
 *                       égales à l'oracle quand il y en a un.
 *    · "abweichung"   — deux écrans se contredisent, ou un écran contredit
 *                       l'oracle. `paare` nomme chaque couple fautif.
 *    · "ein_leser"    — un seul écran l'a rendue : la règle ne se MESURE pas
 *                       ici (ce n'est ni un vert ni un rouge), et `satz` dit
 *                       lesquels manquaient.
 *    · "kein_leser"   — aucun écran ne l'a rendue.
 */
export function gleichUeberall({ name, oracle = null, lesungen = [], eps = 0.005 } = {}) {
  const liste = (Array.isArray(lesungen) ? lesungen : []).map((l) => ({
    schirm: String((l && l.schirm) || "?"),
    anker: (l && l.anker) || null,
    roh: l && l.roh != null ? String(l.roh) : null,
    wert: l && l.wert != null && Number.isFinite(Number(l.wert)) ? Number(l.wert) : null,
  }));
  const gelesen = liste.filter((l) => l.wert != null);
  const fehlend = liste.filter((l) => l.wert == null).map((l) => l.schirm);
  const paare = [];
  for (let i = 0; i < gelesen.length; i++) {
    for (let j = i + 1; j < gelesen.length; j++) {
      if (!gleichEuro(gelesen[i].wert, gelesen[j].wert, eps)) {
        paare.push({ a: gelesen[i].schirm, b: gelesen[j].schirm,
          wertA: gelesen[i].wert, wertB: gelesen[j].wert,
          delta: Math.round((gelesen[i].wert - gelesen[j].wert) * 100) / 100 });
      }
    }
  }
  const gegenOrakel = oracle == null ? [] : gelesen
    .filter((l) => !gleichEuro(l.wert, oracle, eps))
    .map((l) => ({ schirm: l.schirm, wert: l.wert,
      delta: Math.round((l.wert - Number(oracle)) * 100) / 100 }));
  const abweichungen = paare.length + gegenOrakel.length;
  const urteil = abweichungen ? "abweichung"
    : gelesen.length === 0 ? "kein_leser"
      : gelesen.length === 1 ? "ein_leser" : "einig";
  const noms = gelesen.map((l) => `${l.schirm} = ${l.wert}`).join(" · ");
  const satz = urteil === "einig"
    ? `${name} : ${gelesen.length} écrans disent le même nombre${oracle == null ? "" : ` que l'oracle (${oracle})`} — ${noms}`
    : urteil === "abweichung"
      ? `${name} : ${abweichungen} écart(s) — ${[
        ...paare.map((p) => `${p.a} (${p.wertA}) contre ${p.b} (${p.wertB}), delta ${p.delta}`),
        ...gegenOrakel.map((g) => `${g.schirm} (${g.wert}) contre l'oracle (${oracle}), delta ${g.delta}`),
      ].join(" ; ")}`
      : urteil === "ein_leser"
        ? `${name} : UN SEUL écran l'a rendue (${noms}) — la règle « même nombre partout » ne se mesure pas sur un seul lecteur${fehlend.length ? ` ; muets : ${fehlend.join(", ")}` : ""}`
        : `${name} : AUCUN écran ne l'a rendue${fehlend.length ? ` (muets : ${fehlend.join(", ")})` : ""}`;
  return { name, oracle, gelesen, fehlend, paare, abweichungen, gegenOrakel, urteil, satz };
}

