// ============================================================
//  M9 (04.12.2026) · HOTFIX SCHRIFT — « les écritures ici sont grossières, ça doit être comme sur le
//  Planungsassistant » (propriétaire, 04.12). Deux endroits, de l'aspect seulement (aucun texte, aucune logique) :
//   ① PlanungsPanel.jsx:551, le bloc « Frei geworden » (.pa2-frei) : la phrase « An diesem Tag lässt die
//      Planungsregel keinen offenen Posten … » (.pa2-leer, styles.js : --fs-lg, encre, fond --st-warn-fl franc)
//      devient une NOTE du Planungsassistent : --t-klein, 400, --tx-muted, fond adouci. Les autres .pa2-leer
//      du Planungsassistent ne changent pas (portée .pa2-frei).
//   ② la bannière « Unterkunft-Fälle » du Wochenplan (App.jsx, marque data-uk-faelle) : ses puces .wchip
//      suivent .pa2-chip (--t-klein, --fw-text, sans majuscules) ; le lien « Antworten » et le compteur 💬
//      prennent la couleur de LEUR puce, sans graisse propre : une couleur, une graisse par puce.
//      Les .wchip des autres bannières ne changent pas (portée data-uk-faelle).
//   ③ (cahier M3 DESIGN-PROJEKTE-LN-1204) la bande sombre du module LN (ZentraleBand, data-anker
//      « zentrale.leistungsnachweise » : Zu prüfen · Fehlend · Abrechnung · Woche · Archiv) : l'onglet ouvert
//      n'est plus la pilule moutarde pleine (.shell .zentrale-glied.an, --nacht-gold) mais un onglet du design
//      marqué discrètement (voile clair, filet d'or, trait d'or en bas) ; le compteur (.seg-badge, posé par
//      bandGlieder, M9 C-3) devient un petit badge aligné dans SA colonne, même taille partout (--t-mikro,
//      --fw-text, chiffres tabulaires) — il n'hérite plus du titre. Les bandes des autres modules ne changent pas.
//   ③bis même module, mode SANS bande (ui:entete_alle n'y met pas les zones) : ModulKopf + ModulBereiche de
//      LnStrukturKopf (.ln-mgmt[data-anker="ln"] > .mod-kopf + .mod-bereiche). Au-delà du pouce (> 640 px) : les cinq
//      onglets tiennent sur UNE ligne en 1280 (« Archiv » tombait seul sur une 2e ligne) ; l'onglet ouvert n'est plus la
//      pilule moutarde pleine mais le même marquage discret que la bande ; titres inactifs --rf-creme sur --rf-nacht-hoch
//      (contraste AA mesuré au banc). Au pouce, le soulignement d'hier ne change pas.
//   ④ (ordre propriétaire 04.12, via M3) la carte « Plan geändert — Dokumente warten auf Aktualisierung »
//      (PlanVeraltetLeiste.jsx, data-anker « plan-veraltet.leiste ») passe EN BAS du Postfach (App.jsx) et devient
//      une liste compacte : une ligne par pièce (nom · méta --t-klein muted), un bouton secondaire de taille normale
//      (pas de gros bouton blanc), un repli « Alle N anzeigen » au-delà de 3 pièces. Le « surlignage beige partiel »
//      du titre sur la capture est la SÉLECTION de texte du navigateur (::selection, or à 28 %), pas un fond.
//  Jetons de la maison seulement ; le sombre suit par les jetons. Banc : src/__tests__/m9-schrift-1204/.
// ============================================================
export const REFONTE_SCHRIFT_ASSISTENT_CSS = `
.pa2-frei .pa2-leer{font-size:var(--t-klein);font-weight:400;line-height:1.5;color:var(--tx-muted);background:color-mix(in srgb,var(--st-warn-fl) 45%,transparent)}
.geld-banner[data-uk-faelle] .wchip{font-size:var(--t-klein);font-weight:var(--fw-text);text-transform:none;letter-spacing:normal}
.geld-banner[data-uk-faelle] .wchip .linkbtn,.geld-banner[data-uk-faelle] .wchip em{font:inherit;color:inherit;text-decoration:underline;text-underline-offset:2px}
.geld-banner[data-uk-faelle] .wchip em{text-decoration:none}
.shell .zentrale:not([data-kompakt]):not([data-anker^="zentrale.tagesbericht"]) .zentrale-glied{grid-template-columns:36px minmax(0,1fr) auto}
.shell .zentrale:not([data-kompakt]):not([data-anker^="zentrale.tagesbericht"]) .zentrale-glied.an{background:color-mix(in srgb,var(--nacht-elfenbein) 11%,transparent);border-color:color-mix(in srgb,var(--nacht-gold) 70%,transparent);box-shadow:inset 0 -2px 0 var(--nacht-gold)}
.shell .zentrale:not([data-kompakt]):not([data-anker^="zentrale.tagesbericht"]) .zentrale-glied.an .zentrale-glied-t{color:var(--nacht-elfenbein)}
.shell .zentrale:not([data-kompakt]):not([data-anker^="zentrale.tagesbericht"]) .zentrale-glied.an .zentrale-glied-u{color:var(--nacht-dunst)}
.shell .zentrale:not([data-kompakt]):not([data-anker^="zentrale.tagesbericht"]) .zentrale-glied.an .zentrale-glied-ic{background:color-mix(in srgb,var(--nacht-gold) 18%,transparent);color:var(--nacht-gold)}
.shell .zentrale:not([data-kompakt]):not([data-anker^="zentrale.tagesbericht"]) .zentrale-glied .seg-badge{justify-self:end;align-self:center;display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;min-width:22px;height:22px;margin:0;padding:0 3px;border-radius:999px;font-size:var(--t-mikro);font-weight:var(--fw-text);font-style:normal;line-height:1;font-variant-numeric:tabular-nums;background:color-mix(in srgb,var(--nacht-elfenbein) 14%,transparent);color:var(--nacht-elfenbein)}
.shell .zentrale:not([data-kompakt]):not([data-anker^="zentrale.tagesbericht"]) .zentrale-glied.an .seg-badge{background:var(--nacht-gold);color:var(--akzent-tinte)}
[data-anker="plan-veraltet.leiste"].pvl{margin:var(--sp-4) 0 0;padding:var(--sp-3) var(--sp-4);min-width:0;font-size:var(--t-text);line-height:1.4}
[data-anker="plan-veraltet.leiste"] .pvl-kopf{display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:var(--sp-1) var(--sp-2);min-width:0}
[data-anker="plan-veraltet.leiste"] .pvl-titel{font-size:var(--t-text);font-weight:var(--fw-stark);min-width:0;overflow-wrap:break-word}
[data-anker="plan-veraltet.leiste"] .pvl-zahl{font-size:var(--t-klein);color:var(--tx-muted);white-space:nowrap}
[data-anker="plan-veraltet.leiste"] .pvl-zahl b{font-weight:var(--fw-text);color:inherit}
[data-anker="plan-veraltet.leiste"] .pvl-satz{margin:2px 0 var(--sp-2);font-size:var(--t-klein);line-height:1.5;color:var(--tx-muted)}
[data-anker="plan-veraltet.leiste"] .pvl-liste{list-style:none;margin:0;padding:0}
[data-anker="plan-veraltet.leiste"] .pvl-zeile{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--sp-1) var(--sp-3);min-width:0;padding:var(--sp-2) 0;border-top:var(--bd-soft)}
[data-anker="plan-veraltet.leiste"] .pvl-zeile:first-child{border-top:none}
[data-anker="plan-veraltet.leiste"] .pvl-text{flex:1 1 14rem;min-width:0;display:flex;flex-wrap:wrap;align-items:baseline;gap:0 var(--sp-2);overflow-wrap:break-word}
[data-anker="plan-veraltet.leiste"] .pvl-name{font-size:var(--t-text);font-weight:var(--fw-text)}
[data-anker="plan-veraltet.leiste"] .pvl-meta{font-size:var(--t-klein);color:var(--tx-muted);font-variant-numeric:tabular-nums}
[data-anker="plan-veraltet.leiste"] .pvl-tun{display:grid;justify-items:end;gap:2px;margin-left:auto;flex:0 0 auto}
[data-anker="plan-veraltet.leiste"] .pvl-knopf{min-height:32px;padding:5px 12px;font-size:var(--t-klein);font-weight:var(--fw-text);line-height:1.2;white-space:nowrap;width:auto;border-radius:var(--r-s);background:transparent;box-shadow:none}
[data-anker="plan-veraltet.leiste"] .pvl-knopf:not(:disabled):hover{background:color-mix(in srgb,var(--nacht-gold) 10%,transparent)}
[data-anker="plan-veraltet.leiste"] .pvl-grund{font-size:var(--t-mikro);color:var(--tx-muted);background:none;padding:0;margin:0}
[data-anker="plan-veraltet.leiste"] .pvl-alle{margin-top:var(--sp-2);font-size:var(--t-klein);font-weight:var(--fw-text)}
@media (max-width:640px){[data-anker="plan-veraltet.leiste"] .pvl-text{display:block}[data-anker="plan-veraltet.leiste"] .pvl-meta{display:block}}
@media (min-width:641px){
.shell .content .ln-mgmt[data-anker="ln"]>.mod-kopf+.mod-bereiche{grid-template-columns:repeat(auto-fit,minmax(min(100%,132px),1fr))}
.shell .content .ln-mgmt[data-anker="ln"]>.mod-kopf+.mod-bereiche .mod-bereich.an{background:color-mix(in srgb,var(--nacht-elfenbein) 11%,var(--rf-nacht-hoch));border-color:color-mix(in srgb,var(--nacht-gold) 70%,transparent);box-shadow:inset 0 -2px 0 var(--nacht-gold);color:var(--rf-creme)}
.shell .content .ln-mgmt[data-anker="ln"]>.mod-kopf+.mod-bereiche .mod-bereich.an::before{background:var(--nacht-gold)}
.shell .content .ln-mgmt[data-anker="ln"]>.mod-kopf+.mod-bereiche .mod-bereich.an .ln-card-t{color:var(--nacht-elfenbein)}
.shell .content .ln-mgmt[data-anker="ln"]>.mod-kopf+.mod-bereiche .mod-bereich.an .mod-bereich-zahl{background:var(--nacht-gold);color:var(--akzent-tinte)}
}
`;
