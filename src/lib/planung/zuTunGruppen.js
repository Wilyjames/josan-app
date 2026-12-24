// ============================================================
//  07.10.2026 · Wortlaut 379 — « le systeme de notification du
//  plannungsassistanz doit etre optimiser...sinon la liste peut etre tres
//  tres longue et c est pas bon..optimise pour que ca reste confortable ».
//
//  La liste « Zu tun » posait UNE ligne par poste ouvert : un seul chantier
//  de sept postes faisait sept lignes identiques au mot près (« Di., 13.10.
//  Ludwigshafen · 150 SA · Posten offen », trois fois de suite). La capture
//  de Proprietaire en montre seize pour deux Baustellen.
//
//  CE QUE CE FICHIER FAIT, ET RIEN DE PLUS. Il range les points de `zuTun`
//  (lib/planung/wochenVorschlag.js), sans en perdre ni en inventer :
//    · par JOUR, dans l'ordre de la semaine ;
//    · dans un jour, les postes ouverts d'un même Kasten deviennent UNE
//      ligne, avec le compte par fonction (« 3 × 150 SA, 2 × 425 WS HFE ») ;
//    · un conflit de la porte reste une ligne à lui : chacun appelle son
//      propre geste (« Ersatz vorschlagen »), on ne le noie pas dans un
//      compte.
//  La somme des comptes est toujours égale au nombre de points reçus : le
//  banc le vérifie, pour qu'un regroupement ne devienne jamais un oubli.
// ============================================================

export const ZU_TUN_FILTER = Object.freeze({ ALLE: "alle", KONFLIKTE: "konflikte", OFFEN: "offen" });

/**
 * @param {Array<{art:string,bi:number,pi:number,d:number,datum:string,baustelle?:string,funktion?:string}>} punkte
 * @param {{offenArt:string, filter?:string}} opts  `offenArt` : la valeur de ZU_TUN.OFFEN
 * @returns {{tage:Array<{d:number,datum:string,anzahl:number,offen:number,konflikte:number,
 *   zeilen:Array<{art:"offen",bi:number,baustelle:string,anzahl:number,funktionen:Array<{funktion:string,anzahl:number}>}
 *          |{art:"einzeln",punkt:object}>}>, anzahl:number, offen:number, konflikte:number}}
 */
export function zuTunGruppieren(punkte, { offenArt, filter = ZU_TUN_FILTER.ALLE } = {}) {
  const alle = Array.isArray(punkte) ? punkte.filter(Boolean) : [];
  const zaehlOffen = alle.filter((p) => p.art === offenArt).length;
  const gesamt = { anzahl: alle.length, offen: zaehlOffen, konflikte: alle.length - zaehlOffen };
  const gewaehlt = alle.filter((p) => filter === ZU_TUN_FILTER.OFFEN ? p.art === offenArt
    : filter === ZU_TUN_FILTER.KONFLIKTE ? p.art !== offenArt : true);

  const tage = new Map();
  for (const p of gewaehlt) {
    const d = Number.isInteger(p.d) ? p.d : -1;
    if (!tage.has(d)) tage.set(d, { d, datum: p.datum || "", anzahl: 0, offen: 0, konflikte: 0, zeilen: [], _kasten: new Map() });
    const t = tage.get(d);
    t.anzahl++;
    if (p.art === offenArt) {
      t.offen++;
      let z = t._kasten.get(p.bi);
      if (!z) {
        z = { art: "offen", bi: p.bi, baustelle: p.baustelle || "", anzahl: 0, ohneFunktion: 0, funktionen: [], _f: new Map() };
        t._kasten.set(p.bi, z);
        t.zeilen.push(z);
      }
      z.anzahl++;
      if (p.ohneFunktion) { z.ohneFunktion++; continue; }   // 24.12 : « Funktion fehlt » se dit en mots, pas comme une fonction « — »
      const f = String(p.funktion || "").trim() || "—";
      let fz = z._f.get(f);
      if (!fz) { fz = { funktion: f, anzahl: 0 }; z._f.set(f, fz); z.funktionen.push(fz); }
      fz.anzahl++;
    } else {
      t.konflikte++;
      t.zeilen.push({ art: "einzeln", punkt: p });
    }
  }
  const liste = [...tage.values()].sort((a, b) => a.d - b.d).map((t) => {
    // Un conflit passe AVANT les postes ouverts du jour : il demande un geste.
    const zeilen = [...t.zeilen.filter((z) => z.art === "einzeln"), ...t.zeilen.filter((z) => z.art === "offen")]
      .map((z) => (z.art === "offen"
        ? { art: z.art, bi: z.bi, baustelle: z.baustelle, anzahl: z.anzahl, funktionen: z.funktionen, ...(z.ohneFunktion ? { ohneFunktion: z.ohneFunktion } : {}) }
        : z));
    return { d: t.d, datum: t.datum, anzahl: t.anzahl, offen: t.offen, konflikte: t.konflikte, zeilen };
  });
  return { tage: liste, ...gesamt };
}

/** « 3 × 150 SA, 1 × 300 SAS » — le détail d'une ligne de postes ouverts. */
export function funktionenText(funktionen) {
  return (funktionen || []).map((f) => (f.anzahl > 1 ? `${f.anzahl} × ${f.funktion}` : f.funktion)).join(", ");
}
