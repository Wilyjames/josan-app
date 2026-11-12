// ============================================================
//  08.10.2026 · WORTLAUT 516 — LE LEISTUNGSNACHWEIS DÉRIVÉ DU PLAN COMPTE.
//
//  « ouvre le server...tume montre comment unterschreiben..il ya pasl
//  ecran....ce que u vois n est que pour la demo.. » (le propriétaire, CEO, 17 h 25).
//  Mesuré sur la production : huit Leistungsnachweise dérivés (507) étaient
//  rangés dans la Dokumentenablage, et l'écran Leistungsnachweise comptait
//  « 35 OHNE LN », parce qu'il ne lisait que state:ln, le magasin des
//  FICHIERS déposés par la Sakra. Le Baustellen-Postfach lisait pareil.
//
//  Ici, UNE lecture pour tous les écrans : la pièce dérivée se retrouve par
//  les `sids` qu'elle porte (les Schichten de ses lignes, posés par
//  `lnwEntwurf`), la dernière version de sa chaîne l'emporte, et son état
//  se lit sur elle : signée, ou à signer. Fichier pur, sans magasin.
// ============================================================
const txt = (v) => String(v == null ? "" : v).trim();

/** Un Leistungsnachweis de la Dokumentenablage, encore en circulation. */
export const istLnwDokument = (d) => /^LNW-/i.test(txt(d && d.vorlage)) && txt(d && d.zustand) !== "archiviert";

const rang = (d) => [Number(d.version) || 1, txt(d.erstelltAm)];
const neuer = (a, b) => {
  const [va, ama] = rang(a); const [vb, amb] = rang(b);
  return va > vb || (va === vb && ama > amb);
};

/** L'index `sid -> dernière pièce` des Leistungsnachweise dérivés. Une liste
 *  absente rend un index vide : « rien de lu », et les écrans le savent par
 *  `dokumente === null` chez l'appelant, pas par cet index. */
export function abgeleiteteLnIndex(dokumente) {
  const index = new Map();
  if (!Array.isArray(dokumente)) return index;
  for (const d of dokumente) {
    if (!istLnwDokument(d) || !Array.isArray(d.sids)) continue;
    for (const sid of d.sids) {
      const s = txt(sid); if (!s) continue;
      const alt = index.get(s);
      if (!alt || neuer(d, alt)) index.set(s, d);
    }
  }
  return index;
}

/** La pièce dérivée d'UNE Schicht : `{ lnStatus, dokument }` ou `null`.
 *  `lnStatus` vaut « unterschrieben » dès qu'une zone est signée, sinon
 *  « abgeleitet » (à signer). */
export function abgeleiteterLn(index, sid) {
  const d = index && typeof index.get === "function" ? index.get(txt(sid)) : null;
  if (!d) return null;
  const signiert = (Array.isArray(d.unterschriften) && d.unterschriften.length > 0) || d.zustand === "unterschrieben";
  return {
    lnStatus: signiert ? "unterschrieben" : "abgeleitet",
    dokument: {
      id: d.id, version: d.version || 1, zustand: d.zustand || "", vorlage: d.vorlage,
      zeitraum: d.zeitraum || null,
      unterschriften: Array.isArray(d.unterschriften) ? d.unterschriften.length : 0,
      offen: Array.isArray(d.zuErgaenzen) ? d.zuErgaenzen.filter((z) => z && z.pflicht).length : 0,
    },
  };
}
