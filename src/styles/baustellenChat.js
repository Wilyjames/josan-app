// ============================================================
//  04.11.2026 · BAUSTELLEN-CHAT — la liste des fils (DispoChatFaeden.jsx).
//  Inhaber 04.11 (profil LN) : « ce n'est pas beau du tout cette fenêtre,
//  ça doit être optimisé et hyper méga mieux designé ».
//
//  · UN seul défilement : .bc-liste n'est PAS bornée (la page défile) ; les
//    fils archivés sont repliés dans .bc-archiv, la page reste courte.
//  · « Nur Lesen » : une ligne discrète (.bc-nurlesen), pas un bandeau.
//  · État : un point (.bc-punkt) et un mot, plus de liseré vert épais.
//  · Équipe : des prénoms en casse normale, jetons légers (.bc-chip).
//  UNIQUEMENT des jetons (var(--…), color-mix) — aucun hex, aucun rgba,
//  aucun dégradé, aucun !important, l'échelle --fs-* ; clair ET sombre.
// ============================================================
export const BAUSTELLEN_CHAT_CSS = `
.bc-ic{flex:0 0 auto;width:1.15em;height:1.15em;color:var(--tx-muted)}
.bc-nurlesen{display:flex;align-items:center;gap:var(--sp-2);margin:0 0 var(--sp-3);font-size:var(--fs-xs);line-height:1.4;color:var(--tx-muted)}
.bc-liste{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,22rem),1fr));gap:var(--sp-3);align-items:start;max-height:none;overflow:visible}
.bc-karte{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0;min-height:var(--tap);box-sizing:border-box;padding:var(--sp-3) var(--sp-4);border:1px solid var(--linie);border-radius:12px;background:var(--flaeche);color:var(--tinte);cursor:pointer;transition:border-color .15s ease,box-shadow .15s ease}
@media (hover:hover){.bc-karte:hover{border-color:color-mix(in srgb,var(--akzent) 55%,var(--linie));box-shadow:0 2px 10px color-mix(in srgb,var(--tinte) 8%,transparent)}}
.bc-karte:focus-visible{outline:2px solid var(--akzent);outline-offset:2px}
.bc-karte.ist-archiv{background:var(--flaeche-tief)}
.bc-karte.ist-archiv .bc-titel{color:var(--tx-body)}
.bc-kopf{display:flex;align-items:center;gap:var(--sp-2);min-width:0}
.bc-titel{flex:1 1 auto;min-width:0;font-size:var(--fs-md);font-weight:700;line-height:1.3;color:var(--tinte);overflow-wrap:break-word}
.bc-status{display:inline-flex;align-items:center;gap:6px;flex:0 0 auto;font-size:var(--fs-xs);font-weight:600;color:var(--tx-muted);white-space:nowrap}
.bc-punkt{display:inline-block;flex:0 0 auto;width:8px;height:8px;border-radius:50%;background:var(--st-neutral)}
.bc-status.ist-aktiv{color:var(--tx-body)}
.bc-status.ist-aktiv .bc-punkt{background:var(--st-ok)}
.bc-status.ist-archiv .bc-punkt{background:var(--st-neutral)}
.bc-neu{flex:0 0 auto;padding:2px 8px;border-radius:999px;font-size:var(--fs-3xs);font-weight:700;line-height:1.5;white-space:nowrap;color:var(--st-gefahr);background:var(--st-gefahr-fl)}
.bc-meta{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-1) var(--sp-3);font-size:var(--fs-xs);line-height:1.4;color:var(--tx-muted)}
.bc-meta-teil{display:inline-flex;align-items:center;gap:6px;min-width:0}
.bc-team{display:flex;flex-wrap:wrap;gap:6px;margin:0;padding:0;list-style:none}
.bc-chip{padding:2px 10px;border-radius:999px;border:1px solid var(--linie-weich);background:color-mix(in srgb,var(--tinte) 5%,var(--flaeche));font-size:var(--fs-xs);font-weight:500;line-height:1.5;letter-spacing:normal;text-transform:none;color:var(--tx-body);white-space:nowrap}
.bc-chip.bc-chip-mehr{color:var(--tx-muted);background:transparent}
.bc-archiv{margin-top:var(--sp-4);padding-top:var(--sp-2);border-top:1px solid var(--linie-weich)}
.bc-archiv-sum{display:flex;align-items:center;gap:var(--sp-2);min-height:var(--tap);cursor:pointer;list-style:none;font-size:var(--fs-sm);font-weight:700;color:var(--tx-muted)}
.bc-archiv-sum::-webkit-details-marker{display:none}
.bc-archiv-sum::before{content:"›";display:inline-block;width:1em;text-align:center;font-size:var(--fs-md);transition:transform .15s ease}
.bc-archiv[open]>.bc-archiv-sum::before{transform:rotate(90deg)}
.bc-archiv-sum:focus-visible{outline:2px solid var(--akzent);outline-offset:2px;border-radius:8px}
.bc-zahl{padding:1px 8px;border-radius:999px;font-size:var(--fs-3xs);font-weight:700;line-height:1.5;font-variant-numeric:tabular-nums;color:var(--tx-body);background:color-mix(in srgb,var(--tinte) 8%,var(--flaeche))}
.bc-archiv>.bc-liste{margin-top:var(--sp-2)}
@media (prefers-reduced-motion:reduce){.bc-karte,.bc-archiv-sum::before{transition:none}}
/* 07.11.2026 · Team-Chat Etappe 4 — Reaktionen (Team v37) : die Leiste ist eine feste Schale über der unteren Leiste (immer sichtbar, nie im Faden abgeschnitten — Kontrolle 8 Größen), Zähler unter der Blase ; « ☺ » nur mit Maus beim Überfahren. */
.rk-leiste{position:fixed;z-index:48;left:50%;transform:translateX(-50%);bottom:calc(84px + env(safe-area-inset-bottom,0px));display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:2px;width:max-content;max-width:calc(100vw - 24px);margin:0;padding:6px 8px;border-radius:24px;background:var(--flaeche);border:1px solid var(--linie-weich);box-shadow:0 8px 28px color-mix(in srgb,var(--tinte) 22%,transparent)}
.rk-wahl{min-width:40px;min-height:40px;padding:0;border:0;border-radius:999px;background:transparent;font-size:var(--fs-xl);line-height:1;cursor:pointer}
.rk-wahl.an,.rk-wahl:hover{background:color-mix(in srgb,var(--st-ok) 14%,transparent)}
.rk-zu{min-width:32px;min-height:32px;padding:0;border:0;background:transparent;color:var(--tx-muted);font-size:var(--fs-lg);cursor:pointer}
@media(max-width:340px){.rk-wahl{min-width:34px}}
.rk-zeile:not(:has(.rk-chip)){margin-top:0}
.rk-zeile{display:flex;flex-wrap:wrap;align-items:center;gap:4px;margin-top:4px}
.bub.me .rk-zeile{justify-content:flex-end}
.rk-chip{display:inline-flex;align-items:center;gap:4px;min-height:28px;padding:0 8px;border-radius:999px;border:1px solid var(--linie-weich);background:var(--flaeche);color:var(--tinte);font-size:var(--fs-xs);font-weight:700;font-variant-numeric:tabular-nums;cursor:pointer}
.rk-chip.an{border-color:var(--st-ok);background:color-mix(in srgb,var(--st-ok) 12%,transparent)}
.rk-chip:disabled{cursor:default}
.rk-plus{display:none;min-width:28px;min-height:28px;border:0;border-radius:999px;background:transparent;color:var(--tx-muted);font-size:var(--fs-md);cursor:pointer}
@media (hover:hover){.bub:hover .rk-plus,.rk-plus:focus-visible{display:inline-flex;align-items:center;justify-content:center}}
.rk-wahl:focus-visible,.rk-chip:focus-visible,.rk-plus:focus-visible{outline:2px solid var(--st-ok);outline-offset:1px}
/* — 07.11.2026 · TEAM-CHAT ÉTAPE 5 · les groupes (TeamGruppen.jsx) : une bande de puces qui défile au-dessus de la
   messagerie ; le fil et la gestion dans la fenêtre de la maison (.modal-bg). Rien de flottant ; aucun « … » (v37). — */
.tg-band{display:flex;flex-direction:column;gap:8px;padding:12px 16px;border-radius:16px;background:var(--flaeche);border:1px solid var(--linie);color:var(--tinte);min-width:0}
.tg-band-kopf{display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:var(--fs-md)}
.tg-neu,.tg-knopf{display:inline-flex;align-items:center;min-height:36px;padding:0 14px;border-radius:999px;border:1px solid color-mix(in srgb,var(--akzent) 45%,transparent);background:var(--flaeche);color:var(--akzent-tx);font:inherit;font-size:var(--fs-sm);font-weight:650;cursor:pointer;white-space:nowrap}
.tg-reihe{display:flex;gap:8px;overflow-x:auto;scrollbar-width:thin;padding-bottom:2px;min-width:0}
.tg-chip{flex:0 0 auto;display:flex;align-items:center;gap:10px;max-width:min(300px,80vw);min-height:52px;padding:8px 12px;border-radius:14px;border:1px solid var(--linie);background:var(--flaeche-tief);color:var(--tinte);font:inherit;text-align:left;cursor:pointer}
.tg-chip-t{display:flex;flex-direction:column;gap:2px;min-width:0;white-space:normal;overflow-wrap:break-word;hyphens:auto;line-height:1.3}
.tg-chip-t b{font-size:var(--fs-sm)}
.tg-chip-u{font-size:var(--fs-xs);color:var(--tx-muted);-webkit-hyphens:manual;hyphens:manual}   /* 14.11 · P3 P99 (A11Y-TUTO) : a 320, le sous-titre du fil coupait « Mitglie-der » (ORDRES-LOT-15 l.135, preuves-dt-final:PREUVE-TEAM-GRUPPEN-RESPONSIVE.md:13). Il heritait hyphens:auto de .tg-chip-t (l.67) et de .tg-kopf-t (l.80) ; ces deux-la gardent la cesure pour le NOM du groupe, qui peut etre long. Le sous-titre, lui, est une phrase courte et fixe : il se replie, il ne se coupe plus. Meme remede que kommRahmen.css l.465. */
.tg-offen,.tg-marke{flex:0 0 auto;padding:2px 8px;border-radius:999px;font-size:var(--fs-xxs);font-weight:700;color:var(--tinte);background:color-mix(in srgb,var(--gold) 28%,var(--flaeche))}
.tg-leer,.tg-hinweis{font-size:var(--fs-sm);color:var(--tx-muted)}
.tg-bild{flex:0 0 auto;display:inline-grid;place-items:center;border-radius:12px;object-fit:cover;font-size:var(--fs-xs);font-weight:700;color:var(--tinte);background:color-mix(in srgb,var(--akzent) 14%,var(--flaeche))}@media (max-width:360px){span.tg-bild{display:none}}   /* 14.11 · P3 P99 (A11Y-TUTO), decision M4 12:05Z : a 320, on RETIRE la place gardee a gauche quand il n'y a pas d'image de groupe, et rien ne change quand elle existe. GruppenBild (chat/components/TeamGruppen.jsx l.19-22) rend une <img class="tg-bild"> s'il y a une image, et sinon un <span class="tg-bild tg-bild-TYPE"> avec les initiales : le selecteur span.tg-bild ne touche donc QUE le cas sans image. La place rendue va au nom et au sous-titre (ORDRES-LOT-15 l.135 et l.147). Au-dessus de 360 px, rien ne bouge. */
.tg-bild-unterweisung{background:color-mix(in srgb,var(--gold) 26%,var(--flaeche))}
.tg-bild-projekt{background:color-mix(in srgb,var(--st-ok) 18%,var(--flaeche))}
.modal.tg-fenster{display:flex;flex-direction:column;width:min(640px,100%);max-height:calc(100dvh - 32px);min-width:0}
.modal.tg-form{overflow-y:auto}
.modal.tg-form>*{flex-shrink:0}
.tg-fenster-t{min-width:0;white-space:normal;overflow-wrap:break-word}
.tg-kopf{display:flex;align-items:center;gap:10px;min-width:0}
.tg-kopf-t{display:flex;flex-direction:column;gap:2px;min-width:0;overflow-wrap:break-word;hyphens:auto}
.tg-aktionen{display:flex;justify-content:flex-end;padding:8px 22px 0}
.tg-faden{flex:1 1 auto;min-height:120px;overflow-y:auto;display:flex;flex-direction:column;gap:10px;padding:12px 22px}
.tg-msg{align-self:flex-start;display:flex;flex-direction:column;gap:6px;max-width:88%;min-width:0;padding:10px 14px;border-radius:16px 16px 16px 6px;background:var(--flaeche-tief);border:1px solid var(--linie)}
.tg-mein{align-self:flex-end;border-radius:16px 16px 6px 16px;background:color-mix(in srgb,var(--st-ok) 14%,var(--flaeche))}
.tg-pflicht{border-color:color-mix(in srgb,var(--gold) 55%,transparent)}
.tg-msg-k{display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px;font-size:var(--fs-xs);color:var(--tx-muted)}
.tg-msg-k b{color:var(--tinte)}
.tg-msg-t{font-size:var(--fs-sm);line-height:1.5;white-space:pre-wrap;overflow-wrap:break-word;hyphens:auto}
.tg-bestaetigen{align-self:flex-start;min-height:40px;padding:0 14px;border-radius:12px;border:1px solid color-mix(in srgb,var(--st-ok) 45%,transparent);background:var(--flaeche);color:var(--tinte);font:inherit;font-size:var(--fs-sm);font-weight:650;cursor:pointer;white-space:normal;text-align:left}
.tg-ok{font-size:var(--fs-xs);font-weight:650;color:var(--st-ok)}
.tg-wer-best{font-size:var(--fs-xs);color:var(--tx-muted);overflow-wrap:break-word}
.tg-zurueck{align-self:flex-start;min-height:32px}
.tg-fenster .linkbtn{display:inline-flex;align-items:center;min-height:36px;padding:0 8px}
.tg-eingabe{display:flex;flex-direction:column;gap:8px;padding:12px 22px 16px;border-top:1px solid var(--linie)}
.modal>.tg-eingabe .tg-ta{margin:0;width:100%;box-sizing:border-box;resize:vertical;min-height:48px}
.tg-eingabe-z{display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:8px 16px}
.tg-check{display:inline-flex;align-items:center;gap:8px;min-height:36px;font-size:var(--fs-sm);cursor:pointer}
.tg-senden{min-height:44px}
.tg-typen{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,160px),1fr));gap:8px;margin:0 22px}
.tg-typ{display:flex;flex-direction:column;gap:4px;min-height:64px;padding:10px 12px;border-radius:12px;border:1px solid var(--linie);background:var(--flaeche);color:var(--tinte);font:inherit;text-align:left;cursor:pointer;overflow-wrap:break-word;hyphens:auto}
.tg-typ span{font-size:var(--fs-xs);color:var(--tx-muted)}
.tg-typ.an{border-color:var(--akzent);background:color-mix(in srgb,var(--akzent) 10%,var(--flaeche))}
.tg-typ:disabled:not(.an){opacity:.45;cursor:default}
.tg-bild-zeile{display:flex;flex-wrap:wrap;align-items:center;gap:12px;margin:12px 22px 0}
.tg-datei input{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.tg-leute{list-style:none;margin:0 22px;padding:0;display:flex;flex-direction:column;gap:4px;max-height:min(260px,40dvh);overflow-y:auto}
.tg-leute li{flex-shrink:0;display:flex;flex-wrap:wrap;align-items:center;gap:4px 12px;min-height:44px;padding:4px 8px;border-radius:10px;background:var(--flaeche-tief)}
.tg-leute-n{flex:1 1 140px;min-width:0;font-size:var(--fs-sm);overflow-wrap:break-word}
.tg-weg .tg-leute-n{text-decoration:line-through;color:var(--tx-muted)}
.tg-seite{font-size:var(--fs-xs);color:var(--tx-muted)}
.tg-nachweise{display:flex;flex-direction:column;gap:8px;padding:16px;border-radius:16px;background:var(--flaeche);border:1px solid var(--linie);color:var(--tinte);min-width:0}
.tg-nachweise .tg-leute-n{flex:none;font-weight:650}
.tg-nachweise ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}
.tg-nachweise li{display:flex;flex-direction:column;gap:2px;padding:8px 12px;border-radius:12px;background:var(--flaeche-tief)}
.tg-nw-t{font-size:var(--fs-sm);overflow-wrap:break-word}
.tg-neu:focus-visible,.tg-knopf:focus-visible,.tg-chip:focus-visible,.tg-typ:focus-visible,.tg-bestaetigen:focus-visible{outline:2px solid var(--akzent);outline-offset:2px}
@media (max-width:560px){.tg-aktionen,.tg-faden,.tg-eingabe{padding-left:12px;padding-right:12px}.tg-typen,.tg-leute,.tg-bild-zeile{margin-left:12px;margin-right:12px}}
@media (max-width:720px),(max-height:520px) and (max-width:1000px){.modal.tg-fenster{max-height:calc(100dvh - 16px)}.tg-band{padding:8px 12px}}
/* — 07.11.2026 · B.ma2 t-1 · « Mein Status » (ChatStatus.jsx) : une carte sobre en tête du chat MA, la puce à côté du nom
   dans la bulle. Jetons seulement, clair ET sombre ; rien de flottant ; tout se replie à 320 px. — */
.cst-karte{display:flex;flex-direction:column;gap:var(--sp-2);margin:0 0 var(--sp-3);padding:var(--sp-3) var(--sp-4);border:1px solid var(--linie);border-radius:12px;background:var(--flaeche);color:var(--tinte);min-width:0}
.cst-kopf{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-1) var(--sp-2);min-width:0;font-size:var(--fs-sm)}
.cst-kopf>.fns{min-width:0;overflow-wrap:break-word}
.cst-aendern{margin-left:auto}
.cst-puce{display:inline-flex;align-items:center;max-width:100%;min-width:0;padding:1px 8px;border-radius:999px;border:1px solid var(--linie-weich);background:color-mix(in srgb,var(--tinte) 5%,var(--flaeche));font-size:var(--fs-xxs);font-weight:600;line-height:1.5;color:var(--tx-body);white-space:normal;overflow-wrap:break-word}
.bub-n:has(.cst-puce){flex-wrap:wrap;row-gap:2px}
.bub-n .cst-puce{margin-left:2px;flex:0 1 auto}
.cst-puce.cst-gross{font-size:var(--fs-xs);padding:2px 10px}
.cst-form{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0}
.cst-vorschlaege,.cst-emojis{display:flex;flex-wrap:wrap;gap:6px;min-width:0}
.cst-chip{min-height:36px;padding:0 12px;border-radius:999px;border:1px solid var(--linie);background:var(--flaeche-tief);color:var(--tinte);font:inherit;font-size:var(--fs-xs);cursor:pointer}
.cst-emoji{min-width:40px;min-height:40px;padding:0;border-radius:999px;border:1px solid transparent;background:transparent;font-size:var(--fs-lg);line-height:1;cursor:pointer}
.cst-emoji.an{border-color:var(--st-ok);background:color-mix(in srgb,var(--st-ok) 14%,transparent)}
.cst-label{display:flex;flex-direction:column;gap:4px;font-size:var(--fs-xs);color:var(--tx-body);min-width:0}
.cst-label .inp{width:100%;box-sizing:border-box;min-width:0}
.cst-heute{display:inline-flex;align-items:center;gap:var(--sp-2);min-height:var(--tap);font-size:var(--fs-sm)}
.cst-knoepfe{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2)}
.cst-chip:focus-visible,.cst-emoji:focus-visible{outline:2px solid var(--akzent);outline-offset:2px}
@media (max-width:360px){.cst-karte{padding:var(--sp-2) var(--sp-3)}.cst-emoji{min-width:36px;min-height:36px}}
/* m-ST2 (C.rel-dt, t-1) : au téléphone, le FAB ✎ du chat (56 px, fixe à droite) ne mord plus sur « Abbrechen » / « Speichern » : la rangée lui laisse sa colonne. */
@media (max-width:620px){.cst-knoepfe{padding-right:64px}}
/* — 07.11.2026 · B.ma2 t-2 · Umfragen (ChatUmfrage.jsx) : la carte dans la bulle (une ligne par réponse, barre de part
   derrière le texte), le formulaire sous le fil. Jetons seulement, clair ET sombre ; cibles ≥ 40 px ; rien de flottant. — */
.umf-karte{display:flex;flex-direction:column;gap:6px;min-width:min(240px,100%);max-width:100%}
.umf-kopf{display:flex;align-items:flex-start;gap:6px;font-size:var(--fs-sm);line-height:1.4;min-width:0}
.umf-frage{min-width:0;overflow-wrap:break-word}
.umf-hinweis{font-size:var(--fs-xxs)}
.umf-liste{display:flex;flex-direction:column;gap:6px;margin:0;padding:0;list-style:none;min-width:0}
.umf-option{position:relative;display:flex;align-items:center;gap:8px;width:100%;min-height:40px;padding:6px 10px;border-radius:10px;border:1px solid var(--linie);background:var(--flaeche);color:var(--tinte);font:inherit;font-size:var(--fs-sm);text-align:left;cursor:pointer;overflow:hidden;box-sizing:border-box}
.umf-option.an{border-color:var(--st-ok)}
.umf-option:disabled{cursor:default}
.umf-balken{position:absolute;inset:0 auto 0 0;background:color-mix(in srgb,var(--st-ok) 16%,transparent);pointer-events:none}
.umf-marke,.umf-text,.umf-zahl{position:relative}
.umf-marke{flex:0 0 auto;color:var(--tx-muted)}
.umf-option.an .umf-marke{color:var(--st-ok)}
.umf-text{flex:1 1 auto;min-width:0;overflow-wrap:break-word}
.umf-zahl{flex:0 0 auto;font-size:var(--fs-xxs);font-weight:700;font-variant-numeric:tabular-nums;color:var(--tx-body)}
.umf-fuss{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 8px;font-size:var(--fs-xxs)}
.umf-beenden{min-height:32px}
.umf-option:focus-visible{outline:2px solid var(--akzent);outline-offset:2px}
.umf-form{display:flex;flex-direction:column;gap:var(--sp-2);margin:0 0 var(--sp-2);padding:var(--sp-3);border:1px solid var(--linie);border-radius:12px;background:var(--flaeche);min-width:0}
.umf-form-kopf{font-size:var(--fs-sm)}
.umf-form-zeile{display:flex;align-items:center;gap:6px;min-width:0}
.umf-form-zeile .inp{flex:1 1 auto;min-width:0;width:100%;box-sizing:border-box}
.umf-weg{flex:0 0 auto;min-width:40px;min-height:40px}
.umf-plus{align-self:flex-start;min-height:40px}
/* — 07.11.2026 · B.ma2 t-3 · Sprachnachrichten (ChatSprache.jsx) : 🎤 dans la rangée d'envoi, la barre de prise qui la
   remplace, le lecteur dans la bulle (▶, forme d'onde qui avance, durée). Jetons seulement ; cibles ≥ 40 px. — */
.spr-mikro{min-width:40px;min-height:40px}
/* MJ-S1 (C.rel-dt, t-3) : le libellé « Anhängen » (77 px) débordait du rond de 42 px du 📎 et recouvrait le 🎤 voisin.
   Dans la rangée, le 📎 garde son seul pictogramme ; le nom reste lu par aria-label et title. */
.chat-send-row .chat-anh-txt{display:none}
.spr-leiste{display:flex;flex:1 1 100%;flex-wrap:wrap;align-items:center;gap:6px 8px;min-width:0}
.spr-block{display:flex;flex:1 1 100%;flex-direction:column;gap:6px;min-width:0}
.spr-knopf{min-width:40px;min-height:40px}
.spr-senden{min-width:44px;min-height:44px}
.spr-punkt{flex:0 0 auto;width:10px;height:10px;border-radius:50%;background:var(--st-gefahr)}
@media (prefers-reduced-motion:no-preference){.spr-punkt{animation:spr-blink 1s steps(2,start) infinite}}
@keyframes spr-blink{to{opacity:.35}}
.spr-zeit,.spr-dauer{flex:0 0 auto;font-size:var(--fs-sm);font-weight:700;font-variant-numeric:tabular-nums;color:var(--tinte)}
.spr-pegel,.spr-welle{display:inline-flex;align-items:center;gap:1px;min-width:0;overflow:hidden;height:24px}
.spr-pegel{flex:1 1 60px}
.spr-pegel i,.spr-welle i{display:block;flex:1 1 0;min-width:1px;max-width:3px;border-radius:2px;background:var(--st-neutral)}   /* 08.11 B.design charte4b : jeton de statut, pas de texte (la barre est un état « inactif ») */
.spr-welle i.an{background:var(--st-ok)}
.spr-max,.spr-status{font-size:var(--fs-xxs);min-width:0}
.spr-vorhoeren{flex:1 1 160px;min-width:0;max-width:100%;height:40px}
.spr-fehler{flex:1 1 100%}
.spr-blase{display:flex;flex-wrap:wrap;align-items:center;gap:8px;min-width:min(200px,100%);max-width:100%}
.spr-play{flex:0 0 auto;width:40px;height:40px;border-radius:50%;border:0;background:var(--st-ok);color:var(--flaeche);font-size:var(--fs-md);line-height:1;cursor:pointer}
.spr-play:disabled{opacity:.6;cursor:default}
.spr-play:focus-visible{outline:2px solid var(--akzent);outline-offset:2px}
.spr-welle{flex:1 1 80px}
.spr-nv{flex:1 1 100%}
/* — 07.11.2026 · B.ma2 t-4 · Termin (ChatTermin.jsx), maquette Team partie MA : la carte au calendrier dans la bulle,
   « Zusagen / Zugesagt ✓ » ; le formulaire reprend celui des Umfragen. Jetons seulement ; cibles ≥ 40 px. — */
.ter-karte{display:flex;flex-direction:column;gap:8px;min-width:min(240px,100%);max-width:100%}
.ter-kopf{display:flex;align-items:flex-start;gap:10px;min-width:0}
.ter-blatt{flex:0 0 auto;display:flex;flex-direction:column;align-items:center;justify-content:center;width:44px;min-height:48px;border-radius:10px;border:1px solid var(--linie);background:var(--flaeche);overflow:hidden}
.ter-blatt b{display:block;width:100%;padding:2px 0;text-align:center;font-size:var(--fs-3xs);font-weight:800;letter-spacing:0;white-space:nowrap;hyphens:none;color:var(--flaeche);background:var(--st-gefahr)}
.ter-blatt span{font-size:var(--fs-lg);font-weight:800;line-height:1.3;color:var(--tinte);font-variant-numeric:tabular-nums}
.ter-text{display:flex;flex-direction:column;gap:2px;min-width:0}
.ter-titel{font-size:var(--fs-sm);line-height:1.35;overflow-wrap:break-word}
.ter-text small{font-size:var(--fs-xxs);color:var(--tinte);overflow-wrap:break-word}   /* m-T1 (C.rel-dt) : 4.42:1 en clair sur la bulle teintée avec --tx-body */
.ter-fuss{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px}
.ter-zusagen{min-height:40px;padding:0 16px;border-radius:999px;border:1px solid var(--st-ok);background:var(--flaeche);color:var(--tinte);font:inherit;font-size:var(--fs-sm);font-weight:700;cursor:pointer}
.ter-zusagen.an{background:color-mix(in srgb,var(--st-ok) 16%,var(--flaeche))}
.ter-zusagen:disabled{cursor:default;opacity:.7}
.ter-zusagen:focus-visible{outline:2px solid var(--akzent);outline-offset:2px}
.ter-absagen{min-height:32px}
.ter-abgesagt{align-self:flex-start;padding:2px 10px;border-radius:999px;font-size:var(--fs-xxs);font-weight:700;color:var(--st-gefahr);background:var(--st-gefahr-fl)}
.ter-karte.ist-abgesagt .ter-titel{text-decoration:line-through}
.ter-form-zeit{display:flex;flex-wrap:wrap;gap:var(--sp-2);min-width:0}
.ter-form-zeit .cst-label{flex:1 1 130px;min-width:min(100%,130px)}   /* plancher (flex-zeilen) : Tag et Uhrzeit gardent leur date lisible, puis passent à la ligne */
/* 08.11.2026 · B.ma2 · MJ-T2 (C.rel-dt rjyy/ycwf) : la barre d'onglets du MA est fixe en bas et
   recouvrait, à l'ouverture du fil, la rangée 🎤 📎 ➤ (1280×800) ou la zone de texte (1024×768).
   La saisie se montre au-dessus de la barre (fadenEndeZeigen, useTabbarHoehe.js) ; --ma-tabbar-h
   (0 si la barre n'est pas fixe) sert aussi de marge quand le navigateur l'amène à l'écran (focus). */
.ma-chat-eingabe{scroll-margin-bottom:calc(var(--ma-tabbar-h,0px) + var(--sp-2))}
/* MJ-T3 (C.rel-dt scsy) : si la saisie ne tient pas au-dessus du bouton flottant Josan, elle lui laisse sa
   largeur à droite (--ma-josan-platz, posée par josanPlatzSetzen ; 0 sinon). */
.ma-chat-eingabe{padding-right:var(--ma-josan-platz,0px)}
/* 08.11.2026 · B.ma2 · MJ-S2 (C.rel-dt nlb8) : .fns (gris) tombait à 3.12:1 sur le doré de la bulle de l'auteur (.bub.me, clair).
   « Sprachnachricht abgelaufen » et « Gelöscht » prennent la couleur de la bulle, en italique ; l'indication et le pied
   de l'Umfrage passent à --tinte dans la bulle de l'auteur. Mesuré : ma-chat-plus-kontrast.mjs, auteur et autrui. */
.spr-abgelaufen{color:inherit;font-style:italic;font-size:var(--fs-xs)}
.chat-geloescht{color:inherit;font-style:italic}
.bub.me .umf-hinweis,.bub.me .umf-fuss{color:var(--tinte)}
/* 08.11 · klassen-existieren : AudioAufnahme.jsx (dispoteam/audio, KOMM) pose ces deux classes sur des <div> sans style — définies ici, display:block = le rendu d'un div, aucun changement visible. */
.dta-block,.dta-start{display:block}
`;
