// ============================================================
//  AUTO-LN pour DOK · 14.12.2026 — « MEIN DIGITALER ZWILLING » SANS MOT DE PAIE NI « nicht lesbar » CHEZ LE MITARBEITER.
//  Sous ma:mein_zwilling_sichtbar_1214 ET la vue du Mitarbeiter (sicht « ma ») seulement ; AUS ou vue du bureau : la
//  chaîne telle quelle (l'app d'aujourd'hui à l'octet). AFFICHAGE SEUL : aucun calcul, aucune source, aucun montant
//  touché (ketteBauen reste ce qu'il est ; on ne réécrit que des libellés déjà calculés).
//   · une source illisible ne s'affiche pas chez lui : son domaine disparaît de la vue, la pastille « N nicht lesbar » et
//     les mentions partielles (« Bußgeld/Lohnabzug nicht lesbar », « Kaution nicht lesbar »…) aussi ;
//   · les libellés de ses retenues disent « Abzug » / « einbehalten » / « Büro », jamais « Lohn », « Lohnabzug » ni
//     « Lohnbuchhaltung » ;
//   · son domaine « Lohn » (23.12, ordre du Chef) garde ses mots : « Lohnabrechnung » est celui de son Profil.
// ============================================================
const ERSATZ = Object.freeze([
  [/wird vom Lohn einbehalten/g, "wird einbehalten"],
  [/vom Lohn einbehalten/g, "einbehalten"],
  [/die Lohnbuchhaltung entscheidet/g, "das Büro entscheidet"],
  [/der Lohnbuchhaltung/g, "des Büros"],
  [/Lohnbuchhaltung/g, "Büro"],
  [/Lohnabzug/g, "Abzug"],
  [/Lohnabrechnung/g, "Abrechnung"],
  [/\bLohn\b/g, "Abrechnung"],
]);
/** Un libellé sans mot de paie. */
export function ohneLohnwort(s) {
  if (typeof s !== "string" || !/lohn/i.test(s)) return s;
  let t = s;
  for (const [m, n] of ERSATZ) t = t.replace(m, n);
  return t;
}
const FELDER = ["titel", "detail", "zustand", "grund", "wer"];
function fadenOhne(f) {
  const g = { ...f };
  for (const k of FELDER) if (k in g) g[k] = ohneLohnwort(g[k]);
  if (g.geste && typeof g.geste === "object") g.geste = { ...g.geste, text: ohneLohnwort(g.geste.text) };
  return g;
}

/** La chaîne pour la vue du Mitarbeiter, sous la clé ; sinon la même chaîne (même objet). */
export function maKetteOhneLohnwort(kette, { an = false, sicht = "ma" } = {}) {
  if (!an || sicht !== "ma" || !kette || !Array.isArray(kette.bereiche)) return kette;
  const bereiche = kette.bereiche.filter((b) => b && b.lesbar)
    .map((b) => (b.bereich === "lohn" ? b : { ...b, titel: ohneLohnwort(b.titel), teil: null, faeden: (b.faeden || []).map(fadenOhne) }));
  return { ...kette, bereiche, zusammenfassung: { ...(kette.zusammenfassung || {}), nichtLesbar: [] } };
}
