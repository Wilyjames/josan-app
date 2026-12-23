// ============================================================
//  M9 (05.12.2026) · AUDIT DES ÉCRANS TAGESBERICHT / NETZ allumés par l'intégration 5 (tâche M3 07:55Z). Jetons seulement.
//  Mesuré dans l'app réelle sous la carte des clés de prod exacte (banc src/__tests__/m9-audit-netz-1205/) :
//   ① DEUX graisses par carte (400 / --fw-text), comme les cartes premium de l'intégration 5 (Das Netz lernt, Was wäre,
//      Entlastung, Pause) : dans le Cockpit le primaire perdait 600 contre le 700 de tagesbericht.js et les <b> de « So
//      entscheidet das Netz » étaient en 800 ; « Meine Ablauf-Schritte » (titre 700, étape et Frist 650).
//   ② La valeur d'une liste (JosanWahl) va à la ligne au lieu d'être coupée : « So lange wie die F… » (Was wäre),
//      « 1 · Verkehrsschilder bestell… » (Einstellung testen), à 1280 (règle déjà appliquée au téléphone, refonte/basis.js:100).
//   ③ Le repère « ≡ » des titres de section (::before, Abläufe et Aufträge) : --tbd-nacht en sombre est le bleu nuit de la
//      carte (1,2:1, invisible) → --tx-muted sur --flaeche-hoch, comme les autres repères en sombre.
//  Le contraste du primaire Tagesbericht (.tb-knopf-prim) : primaerKnopf.js ③ ④.
//   ④ (05.12, lot E) les icônes au trait qui remplacent les emoji du Netz (netzLinien.jsx, clé netz:audit_bild_1205) : posées
//      sur la ligne du texte, jamais écrasées dans un bouton flexible.
// ============================================================
export const REFONTE_TAGESBERICHT_NETZ_CSS = `
.shell .content [data-anker="tagesbericht.netz.cockpit"] :is(.tb-knopf-prim.tb-knopf-prim,b,strong){font-weight:var(--fw-text)}
.shell .content [data-anker="tagesbericht.ablauf.meine"][data-anker] :is(h3,.tb-ablauf-titel,.tb-ablauf-stand){font-weight:var(--fw-text)}
.shell .content [data-anker="tagesbericht.netz.cockpit"] .jw .jw-wert{white-space:normal;overflow-wrap:break-word;text-overflow:clip;overflow:visible}
[data-theme=dark] .shell .tb-modul[data-design] :is([data-anker="tagesbericht.team.auftraege"],[data-anker="tagesbericht.ablauf"]){--tb3r-sek:var(--tx-muted);--tb3r-sek-fl:var(--flaeche-hoch)}
.shell .tb-netz-ic{display:inline-block;flex:0 0 auto;vertical-align:-.2em}
.shell button.tb-hinweis > .tb-netz-ic{margin-inline-end:.35em}
/* Q10 (13.12) : en sombre, le bouton principal or des écrans Team (« Auftrag senden », Abläufe, Stamm…) prenait --tbd-ink (clair) sur l'or = 1,5:1 ; l'encre de l'or, comme partout (--akzent-tinte). tagesbericht.js est figé à l'octet avant le bloc premium, d'où la règle ici, plus spécifique (0,6,0 > 0,5,0). */
[data-theme=dark] .tb-modul[data-design] .tb-knopf.tb-knopf-prim.tb-knopf-prim{color:var(--akzent-tinte)}
/* 23.12 · CSS-BUERO : « Wird geladen … » garde un écran de place, la suite ne saute plus (principe de .skel-lade). */
@media (min-width:768px){.tb-mz.tb-modul:has(>.tb-hinweis[role="status"]){padding-bottom:100vh;padding-bottom:100svh}}
`;
