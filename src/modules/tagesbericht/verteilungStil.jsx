// ============================================================
//  ZWILLING · LE STYLE T16 DES CARTES DE VERTEILUNG DU COCKPIT (repris tel quel de l'ancienne VerteilungKarte).
//  R214 (13.12.2026, clé zwilling:alt_rueckbau_1213) : la carte « Verteilung übernehmen » est retirée (le catalogue du
//  Regler la remplace) ; son style reste ici, au caractère près, pour la carte « Profil-Verteilung » qui le reprend.
// ============================================================
// M40-V16 (04.12) PORTE VISUELLE T16 (style cible M3, règles 1–10 ; référence : le Planungsassistant, comme T7/T12) :
// DEUX graisses (400 / --fw-text, libellés, puces et boutons compris), l'échelle --t-*, les jetons --sp-* / --bd / --r-* / --tap (aucun px en dur),
// les 3 variantes de bouton (tb-knopf-prim, tb-knopf, discret) à la hauteur des champs (--tap, --r-s : plus de pilule), icônes au trait du
// design system (LinienIcon, aria-hidden), une seule puce (.pa2-chip), lignes de liste régulières séparées par --bd-soft (plus de cartes en
// croissant), en-têtes de parties repliables avec chevron et compteur en puce, la raison d'un élément refusé en tb-hinweis sous la ligne.
const KNOPF = { flex: "0 0 auto", minHeight: "var(--tap)", maxWidth: "100%", gap: "var(--sp-2)", paddingInline: "var(--sp-4)", borderRadius: "var(--r-s)",
  fontSize: "var(--t-text)", fontWeight: "var(--fw-text)" };
const S = Object.freeze({
  karte: { display: "grid", gap: "var(--sp-3)", minWidth: 0, padding: "var(--sp-4)", background: "var(--flaeche)", color: "var(--tinte)",
    border: "var(--bd)", borderRadius: "var(--r2)", boxShadow: "var(--sh-1)", overflowWrap: "anywhere" },
  kopf: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: "var(--sp-2)", minWidth: 0 },
  h: { margin: 0, display: "flex", flex: "1 1 auto", alignItems: "center", gap: "var(--sp-2)", minWidth: 0, fontSize: "var(--t-kopf)", fontWeight: "var(--fw-text)", color: "var(--tinte)", lineHeight: 1.25 },
  ic: { display: "inline-grid", placeItems: "center", flex: "0 0 auto", width: "var(--tap)", height: "var(--tap)", borderRadius: "var(--r-s)",
    background: "var(--st-neutral-fl)", color: "var(--tinte)" },
  h4: { margin: 0, fontSize: "var(--t-text)", fontWeight: "var(--fw-text)", color: "var(--tinte)", lineHeight: 1.3 },
  satz: { margin: 0, fontSize: "var(--t-text)", fontWeight: "var(--fw-text)", color: "var(--tinte)", lineHeight: 1.45 },
  text: { margin: 0, fontSize: "var(--t-text)", fontWeight: 400, color: "var(--tinte)", lineHeight: 1.45 },
  chips: { display: "flex", flexWrap: "wrap", gap: "var(--sp-2)", minWidth: 0, margin: 0, padding: 0, listStyle: "none" },
  chip: { display: "inline-flex", alignItems: "center", fontWeight: "var(--fw-text)", cursor: "default", maxWidth: "100%" },
  zahlChip: { display: "inline-flex", alignItems: "center", fontWeight: "var(--fw-text)", cursor: "inherit", fontVariantNumeric: "tabular-nums", marginInlineStart: "auto" },
  teil: { minWidth: 0, border: "var(--bd-soft)", borderRadius: "var(--r-m)", background: "var(--flaeche-hoch)", overflow: "clip" },
  summary: { display: "flex", alignItems: "center", gap: "var(--sp-2)", minHeight: "var(--tap)", padding: "var(--sp-2) var(--sp-3)", cursor: "pointer", listStyle: "none" },
  chevron: { display: "inline-grid", placeItems: "center", flex: "0 0 auto", color: "var(--tx-muted)", transition: "transform var(--tr-fix)" },
  liste: { display: "grid", minWidth: 0, margin: 0, padding: 0, listStyle: "none" },
  zeile: { display: "grid", gap: "var(--sp-1)", minWidth: 0, padding: "var(--sp-3)", borderTop: "var(--bd-soft)", background: "var(--flaeche)" },
  wahl: { display: "flex", alignItems: "flex-start", gap: "var(--sp-3)", minWidth: 0, cursor: "pointer" },
  fest: { display: "flex", alignItems: "flex-start", gap: "var(--sp-3)", minWidth: 0 },
  haken: { flex: "0 0 auto", inlineSize: "1.25rem", blockSize: "1.25rem", margin: "0.1em 0 0", accentColor: "var(--akzent-tx)", cursor: "pointer" },
  schloss: { display: "inline-grid", placeItems: "center", flex: "0 0 auto", inlineSize: "1.25rem", blockSize: "1.25rem", marginTop: "0.1em", color: "var(--tx-muted)" },
  zeileText: { display: "grid", gap: "var(--sp-1)", minWidth: 0 },
  zeileKopf: { fontSize: "var(--t-text)", fontWeight: "var(--fw-text)", color: "var(--tinte)", lineHeight: 1.4 },
  zeileMeta: { fontSize: "var(--t-klein)", fontWeight: 400, color: "var(--tx-muted)", lineHeight: 1.45 },
  gruppe: { display: "grid", gap: "var(--sp-3)", minWidth: 0, padding: "var(--sp-4)", background: "var(--flaeche-hoch)", border: "var(--bd-soft)", borderRadius: "var(--r-m)" },
  gesten: { display: "flex", flexWrap: "wrap", alignItems: "center", gap: "var(--sp-2)", minWidth: 0 },
  knopf: KNOPF,
  leise: { ...KNOPF, paddingInline: "var(--sp-3)", background: "transparent", borderColor: "transparent", boxShadow: "none", color: "var(--tinte)" },
  feld: { display: "grid", gap: "var(--sp-1)", minWidth: 0, maxWidth: "36rem", fontSize: "var(--t-klein)", fontWeight: "var(--fw-text)", color: "var(--tinte)" },
  eingabe: { minHeight: "var(--tap)", width: "100%", boxSizing: "border-box", padding: "0 var(--sp-3)", font: "inherit", fontSize: "var(--t-text)", fontWeight: 400,
    color: "var(--tinte)", background: "var(--flaeche)", border: "var(--bd)", borderRadius: "var(--r-s)" },
  versionZeile: { display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "var(--sp-2) var(--sp-3)", minWidth: 0,
    padding: "var(--sp-3)", borderTop: "var(--bd-soft)", background: "var(--flaeche)" },
  versionText: { display: "grid", gap: "var(--sp-1)", flex: "1 1 14rem", minWidth: 0 },
  muted: { color: "var(--tx-muted)" },
});
// Le chevron du design system (LinienIcon « chevron », même tracé « m9 6 6 6-6 6 », grille 24, trait 1,8) : il n'est pas encore dans
// LinienIcon sur la base prod ecb654f141 (il y arrive par l'intégration 6) ; dessiné ici à l'identique pour ne pas toucher le composant commun.
const Chevron = ({ size = 18 }) => (
  <svg className="linien-icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d="m9 6 6 6-6 6" /></svg>);
export { S as VERTEILUNG_STIL, Chevron as VerteilungChevron };
