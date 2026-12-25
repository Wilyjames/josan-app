// ============================================================
//  M13 · 05.12.2026 · AUDIT ASSISTENT (V8, décision M3 08:20Z) — le Josan-Assistent sans CAPITALES.
//  Mesuré sous la carte de prod exacte (afd5b1e51c, md5 ef46ff04285f) : « DAS WICHTIGSTE FÜR HEUTE »,
//  « JOSAN », « GEMEINT », « ZEIT », « EINGEPLANT », « FREI », « ABWESENDE », « ZU BEACHTEN », « FRAGE » /
//  « AUFTRAG » / « NOCH NICHT LESBAR » étaient des mots écrits normalement, mis en capitales par la feuille
//  (styles.js l.16600/16613/16653/19168/19225, refonte/assistenz.js l.284). Mêmes mots, même taille, même
//  couleur : seule la casse et l'espacement des lettres reviennent au texte. Les codes de qualification
//  (« 100 SI », .ja-pille) sont des sigles : ils restent tels quels.
//  Posé juste AVANT BREITE_FEIN → REFONTE → MOBIL_FEIN (fin gardée par ui-bilanz) ; il l emporte par la spécificité (.shell + classe doublée), pas par l ordre.
// ============================================================
export const ASSISTENT_MODUL_CSS = `
.shell .ja-briefing.ja-briefing,.shell .ja-wer.ja-wer,.shell .ja-vst-wort.ja-vst-wort,.shell .ja-block-t.ja-block-t,
.shell .ja-hinweise-t.ja-hinweise-t,.shell .kat-wrap .kat-marke.kat-marke,.shell .kat-wrap .kat-hinweis.kat-hinweis,.shell .ja.ja-gross .ja-briefing.ja-briefing{text-transform:none;letter-spacing:.01em}
.shell .ja-ic .linien-icon{display:block}
.shell .kat-gruppe>summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:var(--sp-2);min-height:44px}
.shell .kat-gruppe>summary::-webkit-details-marker{display:none}
.shell .kat-gruppe>summary .kat-gruppe-titel{flex:1 1 auto;min-width:0}
.shell .kat-wrap .kat-gruppe>summary{padding-right:18px}
.shell .kat-wrap .kat-gruppe>summary .kat-gruppe-titel{border-bottom:0}
.shell .kat-wrap .kat-gruppe[open]>summary{border-bottom:1px solid var(--rfa-weich,var(--rand))}
.shell .kat-gruppe>summary .kat-gruppe-n{flex:0 0 auto;font-size:var(--fs-sm);color:var(--tx-muted);font-variant-numeric:tabular-nums}
.shell .kat-gruppe>summary .linien-icon{flex:0 0 auto;color:var(--tx-muted);transition:transform .15s}
.shell .kat-gruppe[open]>summary .linien-icon{transform:rotate(90deg)}
@media (prefers-reduced-motion:reduce){.shell .kat-gruppe>summary .linien-icon{transition:none}}
/* 24.12.2026 · CSS-BUERO — L'ASSISTANT AU CALME (ordre du Chef, 17:15 : « fais attention au CSS, c'est trop moche »).
   Une réponse = une phrase, des lignes séparées par un trait fin, un seul bouton plein. Aucune boîte dans la boîte, le gras pour les titres et les noms seulement. */
.jz-titel,.jz-rest{display:block}
.jz-reihe{display:flex;flex-wrap:wrap;gap:8px 40px;margin:0}
.jz-titel+.jz-reihe{margin-top:8px}
.jz-reihe .kpi.jz.jz.jz{position:relative;display:inline-flex;flex-flow:column;gap:0;min-width:0;min-height:0;width:auto;margin:0;padding:0;border:0;border-radius:0;background:none;box-shadow:none;overflow:visible}
.jz-reihe .kpi.jz.jz+.jz::before{content:"";position:absolute;left:-20px;top:6px;bottom:6px;width:1px;background:var(--linie)}
.jz-reihe .kpi.jz.jz.jz:only-child{flex-flow:row wrap;align-items:baseline;gap:0 8px}
.jz-reihe .kpi.jz.jz>.ka{display:none}
.jz-reihe .kpi.jz.jz>.kv.kv{display:inline;margin:0;font-size:22px;line-height:28px;font-weight:650;letter-spacing:-.01em;color:var(--tinte);font-variant-numeric:tabular-nums}
.jz-reihe .kpi.jz.jz[data-ton=gefahr]>.kv.kv{color:var(--st-gefahr)}
.jz-reihe .kpi.jz.jz>.ja-karte-z.ja-karte-z{display:inline;margin:0;font-size:14px;line-height:21px;font-weight:400;color:var(--tx-body)}
.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort .ja-kopf .jz-rest,.jz-rest.jz-rest{margin-top:8px;font-weight:400}
.shell .ja.ja.ja.ja.ja .ja-frage{align-items:center;min-height:0;padding:6px 6px 6px 16px;border-radius:12px 12px 4px 12px;box-shadow:none}
.shell .ja.ja.ja.ja.ja .ja-frage .ja-frage-t{font-size:15px;line-height:20px;font-weight:500}
.shell .ja.ja.ja.ja.ja .ja-frage .ja-ic{width:32px;height:32px;min-width:32px;min-height:32px;background:none;font-size:15px}
.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort{gap:12px;box-shadow:none}
.shell .ja.ja.ja.ja.ja:not(.ja-gross) .ja-antwort.ja-antwort,.shell .ja.ja.ja.ja.ja:not(.ja-gross) section.jab.jab{padding:12px 0 4px;border:0;border-top:1px solid var(--linie-weich);border-radius:0;background:none;box-shadow:none}
.shell .ja.ja.ja.ja.ja.ja-gross .ja-antwort.ja-antwort,.shell .ja.ja.ja.ja.ja.ja-gross section.jab.jab{padding:16px 20px 20px;border:1px solid var(--linie-weich);border-radius:12px;box-shadow:none}
.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort .ja-antwort-kopf{min-height:32px;padding:0;border:0;gap:8px}
.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort .ja-antwort-kopf .ja-marke{width:24px;height:24px;font-size:12.5px}
.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort .ja-antwort-kopf .ja-wer{font-size:14px;line-height:21px;font-weight:600;color:var(--tinte)}
.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort .ja-antwort-kopf .ja-zeit{font-size:12.5px;line-height:18px;color:var(--tx-muted)}
.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort .ja-antwort-kopf .ja-ic{margin:-6px 0 -6px auto}
.shell .ja.ja.ja.ja.ja.ja-gross .ja-antwort.ja-antwort .ja-antwort-kopf .ja-ic{margin-right:-10px}
.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort .ja-verstanden{display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px;margin:0;padding:0;border:0}
.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort .ja-verstanden .ja-chips{gap:4px 16px;margin:0}
.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort .ja-verstanden .ja-vst-chip{display:inline-flex;align-items:center;min-height:32px;padding:0;border:0;border-radius:4px;background:none;font-size:12.5px;line-height:18px;font-weight:500;color:var(--tinte);text-decoration:underline dotted;text-underline-offset:4px}
.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort .ja-verstanden .ja-vst-chip .ja-vst-wort{font-size:12.5px;font-weight:400;color:var(--tx-muted)}
.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort .ja-kopf{max-width:72ch;margin:0;font-size:18px;line-height:26px;font-weight:650;letter-spacing:-.01em;color:var(--tinte)}
.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort .ja-kopf:has(>.jz-reihe){max-width:none}
.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort .ja-kopf .jz-rest{max-width:72ch;font-size:14px;line-height:21px;letter-spacing:0}
.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort :is(.ja-bloecke,.jab-haupt .ja-bloecke){gap:20px;container-type:inline-size}
.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort .ja-block{gap:0}
.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort .ja-block-t{display:flex;align-items:baseline;gap:6px;margin:0 0 4px;padding:0;border:0;font-size:12.5px;line-height:18px;font-weight:600;letter-spacing:0;text-transform:none;color:var(--tx-muted)}
.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort .ja-block-t .ja-zahl.ja-zahl{display:inline;min-width:0;height:auto;padding:0;border:0;border-radius:0;background:none;font-size:12.5px;line-height:18px;font-weight:600;color:var(--tx-muted)}
.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort .ja-block-t .ja-zahl.ja-zahl::before{content:none}
.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort .ja-block .ja-satz .ja-satz-w{color:var(--tx-muted)}
.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort .ja-block .ja-satz{max-width:none;margin:0;padding:9px 0;border-top:1px solid var(--linie-weich);font-size:14px;line-height:21px;font-weight:400;color:var(--tinte)}
.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort .ja-block :is(.ja-karten,.ja-namen){max-height:none;overflow:visible;padding:0;-webkit-mask-image:none;mask-image:none}
.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort .ja-block .ja-karten{display:block;margin:0}
.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort .ja-block .ja-karte{display:grid;grid-template-columns:minmax(0,1fr);gap:2px 16px;min-height:0;padding:9px 0;border:0;border-top:1px solid var(--linie-weich);border-radius:0;background:none;box-shadow:none}
.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort .ja-block .ja-karte-kopf{display:flex;align-items:baseline;gap:4px 16px}
.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort .ja-block .ja-karte-kopf .ja-name{display:block;font-size:14px;line-height:21px;font-weight:600;color:var(--tinte);overflow:visible}
.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort .ja-block .ja-karte-kopf .ja-pille{flex:0 0 auto;max-width:50%;min-width:0;padding:0;border:0;background:none;font-size:12.5px;line-height:18px;font-weight:500;letter-spacing:0;text-transform:none;color:var(--tx-muted);text-align:right}
.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort .ja-block .ja-karte>.ja-karte-z{margin:0;font-size:14px;line-height:21px;color:var(--tx-body)}
@container (min-width:44rem){
.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort .ja-block:not([data-block^="zwilling_"]) .ja-karte{grid-template-columns:minmax(0,18rem) minmax(0,1fr) auto;align-items:baseline}
.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort .ja-block:not([data-block^="zwilling_"]) .ja-karte-kopf{display:contents}
.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort .ja-block:not([data-block^="zwilling_"]) .ja-karte-kopf .ja-pille{grid-column:3;grid-row:1;max-width:16rem}
.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort .ja-block:not([data-block^="zwilling_"]) .ja-karte>.ja-karte-z{grid-column:2}}
.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort .ja-block .ja-namen{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,17rem),1fr));gap:4px 16px;padding-top:9px;border-top:1px solid var(--linie-weich)}
.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort .ja-block .ja-nam{min-height:0;padding:0;border:0;border-radius:0;background:none;font-size:14px;line-height:21px;font-weight:400;color:var(--tinte)}
.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort .ja-block>.ja-mehr{align-self:flex-start;border-top:0}
.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort .ja-quelle{margin:0;padding:0;font-size:12.5px;line-height:18px;font-weight:400;color:var(--tx-muted)}
.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort .ja-block>.ja-quelle{margin-top:4px}
.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort .ja-woher{display:flex;flex-wrap:wrap;align-items:center;gap:0 16px;margin:-8px 0 0}
.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort .ja-woher>*{margin:0;padding:0}
.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort .ja-woher :is(button,summary,a){font-size:12.5px;line-height:18px}
.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort .ja-woher>.ja-chip{min-height:32px;padding:0;border:0;border-radius:4px;background:none;box-shadow:none;font-size:12.5px;line-height:18px;font-weight:500;color:var(--akzent-tx);text-decoration:underline;text-underline-offset:3px}
.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort .ja-hinweise{gap:2px;max-width:none;padding:12px 0 0;border:0;border-top:1px solid var(--linie-weich);border-radius:0;background:none;box-shadow:none}
.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort .ja-hinweise .ja-hinweise-t{margin:0;font-size:12.5px;line-height:18px;font-weight:600;letter-spacing:0;text-transform:none;color:var(--tx-muted)}
.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort .ja-hinweise .ja-hinweis{max-width:72ch;margin:0;font-size:14px;line-height:21px;color:var(--tx-body)}
.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort .ja-rueck{gap:8px;margin:0;padding:0;border:0}
.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort .ja-rueck .ja-rueck-t{margin:0;font-size:15px;line-height:20px;font-weight:600}
.shell .ja.ja.ja.ja.ja .ja-chip:not(.ja-vst-chip,.ja-woher *){min-height:36px;padding:0 14px;border:1px solid var(--linie);border-radius:8px;background:var(--flaeche);box-shadow:none;font-size:14px;line-height:21px;font-weight:500;color:var(--tinte)}
.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort:not(.ja-art-praezisierung) .ja-rueck[data-anker="assistent.rueckfrage"] .ja-chips>.ja-chip:first-child{border-color:var(--rfa-nacht,var(--tinte));background:var(--rfa-nacht,var(--tinte));color:var(--rfa-nacht-tx,var(--flaeche))}
.shell .ja.ja.ja.ja.ja :is(.ja-antwort,section.jab) .ja-gesten{gap:8px;margin:4px 0 0;padding:0;border:0}
.shell .ja.ja.ja.ja.ja :is(.ja-antwort,section.jab,.ja-faden) .ja-btn.ja-btn{min-height:40px;padding:0 16px;border:1px solid var(--linie);border-radius:8px;background:var(--flaeche);box-shadow:none;font-size:14px;line-height:21px;font-weight:600;color:var(--tinte)}
.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort .ja-gesten>.ja-btn.ja-btn:first-child:not(:disabled),.shell .ja.ja.ja.ja.ja section.jab.jab .ja-btn.ja-btn-stark:not(:disabled){border-color:var(--rfa-nacht,var(--tinte));background:var(--rfa-nacht,var(--tinte));color:var(--rfa-nacht-tx,var(--flaeche))}
.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort.ja-hat-loesung .ja-rueck :is(.ja-btn.ja-btn-stark,.ja-chip):first-child:not(:disabled){border-color:var(--rfa-nacht,var(--tinte));background:var(--rfa-nacht,var(--tinte));color:var(--rfa-nacht-tx,var(--flaeche))}
.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort.ja-hat-loesung .ja-gesten>.ja-btn.ja-btn:first-child:not(:disabled){border-color:var(--linie);background:var(--flaeche);color:var(--tinte)}
.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort .ja-ers{display:flex;flex-direction:column;padding:4px 0}
.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort .ja-ers>b{font-weight:600;color:var(--tinte)}
.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort .ja-ers-k{display:block;font-size:12.5px;line-height:18px;color:var(--tx-muted)}
.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort .ja-ers+.ja-ers-k{padding-top:4px}
@media (min-width:761px){
.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort.ja-hat-loesung:not(.jab),.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort.ja-hat-loesung .jab-seite{display:flex;flex-flow:row wrap}
.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort.ja-hat-loesung:not(.jab)>*,.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort.ja-hat-loesung .jab-seite>*{flex:0 0 100%;min-width:0}
.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort.ja-hat-loesung:not(.jab)>:is(.ja-rueck,.ja-gesten),.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort.ja-hat-loesung .jab-seite>:is(.ja-rueck,.ja-gesten){flex:0 0 auto;width:auto;margin:0}}
.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort.ja-hat-loesung .ja-rueck>:is(.loes,.loes-ganz){margin:0}
@media (min-width:761px){.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort.ja-hat-loesung :is(.ja-rueck,.ja-gesten){align-self:flex-start}}
@media (max-width:760px){.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort.ja-hat-loesung .loes-haupt>button{flex:1 1 100%}}
@media (max-width:760px){.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort.ja-hat-loesung :is(.ja-rueck,.ja-gesten) :is(.ja-btn.ja-btn,.ja-chip){min-height:44px}}
.shell .ja.ja.ja.ja.ja section.jab.jab{display:flex;flex-direction:column;gap:12px}
.shell .ja.ja.ja.ja.ja section.jab.jab .jab-t{margin:0;font-size:18px;line-height:26px;font-weight:650;letter-spacing:-.01em;color:var(--tinte)}
.shell .ja.ja.ja.ja.ja section.jab.jab .jab-sub{margin:0;padding:0;font-size:12.5px;line-height:18px;font-weight:600;letter-spacing:0;text-transform:none;color:var(--tx-muted)}
.shell .ja.ja.ja.ja.ja section.jab.jab dl{display:block;margin:8px 0 0;padding:0;border:0;border-radius:0;background:none}
.shell .ja.ja.ja.ja.ja section.jab.jab dl>div{align-items:baseline;gap:2px 16px;padding:9px 0;border-top:1px solid var(--linie-weich)}
.shell .ja.ja.ja.ja.ja section.jab.jab dl :is(dt,dd){margin:0;font-size:14px;line-height:21px;font-weight:400}
.shell .ja.ja.ja.ja.ja section.jab.jab dl dt{color:var(--tx-muted)}
.shell .ja.ja.ja.ja.ja section.jab.jab dl dd{color:var(--tinte)}
.shell .ja.ja.ja.ja.ja section.jab.jab [data-anker="assistent.befehl.pruefungen"]{display:flex;flex-direction:column;gap:2px;margin:0;padding:9px 0 0;border-top:1px solid var(--linie-weich);list-style:none;font-size:14px;line-height:21px;color:var(--tx-body)}
.shell .ja.ja.ja.ja.ja section.jab.jab [data-pruefung]{position:relative;padding-left:16px}
.shell .ja.ja.ja.ja.ja section.jab.jab [data-pruefung]::before{content:"";position:absolute;left:0;top:7px;width:7px;height:7px;border-radius:50%;color:var(--tx-muted);background:currentColor}
.shell .ja.ja.ja.ja.ja section.jab.jab [data-pruefung][data-stand=ok]::before{background:var(--st-ok)}
.shell .ja.ja.ja.ja.ja section.jab.jab [data-pruefung][data-stand=warn]::before{background:var(--st-warn)}
.shell .ja.ja.ja.ja.ja section.jab.jab [data-pruefung]:is([data-stand=gefahr],[data-stand=blockiert])::before{background:var(--st-gefahr)}
.shell .ja.ja.ja.ja.ja section.jab.jab :is(.jab-vorschau,.jab-bericht,.jab-fehlt){display:block;margin:-8px 0 0;padding:0 0 0 20px;font-size:14px;line-height:21px;color:var(--tinte)}
.shell .ja.ja.ja.ja.ja section.jab.jab :is(.jab-vorschau,.jab-bericht,.jab-fehlt) li{padding:2px 0}
.shell .ja.ja.ja.ja.ja section.jab.jab :is(.jab-vorschau,.jab-bericht) li::marker{font-weight:400;color:var(--tx-muted)}
.shell .ja.ja.ja.ja.ja .jar{align-items:center;gap:4px 8px;margin:0;padding:0;border:0;font-size:12.5px;line-height:18px;color:var(--tx-muted)}
.shell .ja.ja.ja.ja.ja .jar .jar-f{font-size:12.5px;font-weight:400;color:var(--tx-muted)}
.shell .ja.ja.ja.ja.ja .jar .jar-btn{min-width:44px;min-height:32px;padding:0 12px;border:1px solid var(--linie-weich);border-radius:8px;background:none;font-size:12.5px;font-weight:500}
.shell .ja.ja.ja.ja.ja .jar .jar-kz{display:flex;flex-flow:row nowrap;white-space:nowrap;align-items:baseline;justify-content:flex-end;gap:0 6px;margin-left:auto;text-align:right}
.shell .ja.ja.ja.ja.ja .jar .jar-kz em{font-style:normal;font-size:12.5px;line-height:18px;color:var(--tx-muted)}
.shell .ja.ja.ja.ja.ja .jar .jar-kz .jar-kz-z{font-size:15px;font-weight:600;color:var(--tinte)}
@media (pointer:coarse),(max-width:640px){
.shell .ja.ja.ja.ja.ja :is(.ja-chip,.ja-btn.ja-btn,.jar .jar-btn,.ja-woher>.ja-chip,.ja-vst-chip,.ja-frage .ja-ic):is(*){min-height:var(--tap,44px)}
.shell .ja.ja.ja.ja.ja .ja-frage .ja-ic{width:44px;height:44px;min-width:44px}
.shell .ja.ja.ja.ja.ja.ja-gross :is(.ja-antwort.ja-antwort,section.jab.jab){padding:12px 16px 16px}
.jz-reihe{gap:4px}.jz-reihe .kpi.jz.jz+.jz::before{content:none}.jz-reihe .kpi.jz.jz.jz{flex:1 0 100%;flex-flow:row wrap;justify-content:flex-start;align-items:baseline;gap:0 8px;text-align:left}}
.shell .ja.ja.ja.ja.ja .ja-antwort.ja-antwort.jab .jab-seite .ja-hinweise:first-child{padding-top:4px;border-top:0}
/* L'écran entier : plus de carte autour des cartes. */
.shell .ja.ja.ja.ja.ja.ja-gross{padding:0;border:0;border-radius:0;background:none;box-shadow:none;overflow:visible}
.shell .ja.ja.ja.ja.ja.ja-gross>*{margin-inline:0}
.shell .ja.ja.ja.ja.ja.ja-gross .ja-buehne{padding-block:4px 16px;padding-left:0;border:0;border-radius:0;background:none;overflow:visible;gap:12px}
.shell .ja.ja.ja.ja.ja.ja-gross .ja-buehne::before{content:none}
.shell .ja.ja.ja.ja.ja.ja-gross .ja-buehne .ja-marke-gross{width:40px;height:40px;border-radius:8px;box-shadow:none;font-size:15px}
.shell .ja.ja.ja.ja.ja.ja-gross .ja-buehne .ja-titel{font-size:22px;line-height:28px;font-weight:650;letter-spacing:-.01em}
.shell .ja.ja.ja.ja.ja.ja-gross .ja-buehne .ja-beruf{margin:0;font-size:14px;line-height:21px;font-weight:400}
.shell .ja.ja.ja.ja.ja.ja-gross .ja-briefing{display:block;margin:4px 0 0;font-size:12.5px;line-height:18px;font-weight:600;color:var(--tx-muted)}
.shell .ja.ja.ja.ja.ja.ja-gross .ja-briefing:is(::before,::after){content:none}
.shell .ja.ja.ja.ja.ja.ja-gross .ja-fuss{padding:8px 0 0;background:none;font-size:12.5px;line-height:18px}
@media (min-width:1024px){
.shell .ja.ja.ja.ja.ja.ja-gross>[data-anker="assistent.ki-schalter"]{top:4px;right:0}
.shell .ja.ja.ja.ja.ja.ja-gross .ja-eingabe{padding:12px 72px 12px 0;background:var(--grund)}}
.shell .ja.ja.ja.ja.ja.ja-gross .jah.jah{padding-top:4px}
.shell .ja.ja.ja.ja.ja.ja-gross .jah.jah>.jah-teil.jah-teil{gap:12px;padding:16px 20px;border:1px solid var(--linie-weich);border-radius:12px;box-shadow:none}
.shell .ja.ja.ja.ja.ja.ja-gross .jah.jah .jah-h{font-size:15px;line-height:20px;font-weight:600;letter-spacing:0}
.shell .ja.ja.ja.ja.ja.ja-gross .jah.jah>.jah-teil>.jah-h::before{content:none}
.shell .ja.ja.ja.ja.ja.ja-gross .jah.jah .zn{display:block;margin:0;padding:0;border:0;border-radius:0;background:none;box-shadow:none}
.shell .ja.ja.ja.ja.ja.ja-gross .jah.jah .zn>.zn-satz{margin:0 0 8px;font-size:14px;line-height:21px;color:var(--tx-muted)}
.shell .ja.ja.ja.ja.ja.ja-gross .jah.jah .zn .zn-liste{display:block;margin:0;padding:0}
.shell .ja.ja.ja.ja.ja.ja-gross .jah.jah .zn .zn-zeile{margin:0;padding:8px 0 8px 12px;border:0;border-top:1px solid var(--linie-weich);border-radius:0;background:none;box-shadow:none}
.shell .ja.ja.ja.ja.ja.ja-gross .jah.jah .zn .zn-zeile strong{font-size:14px;line-height:21px;font-weight:600}
.shell .ja.ja.ja.ja.ja.ja-gross .jah.jah .zn .zn-zeile small,.shell .ja.ja.ja.ja.ja.ja-gross .jah.jah .zn .zn-zeile small b{font-size:12.5px;line-height:18px}
.shell .ja.ja.ja.ja.ja.ja-gross .jah.jah .zn .zn-zeile :is(strong,small){white-space:normal;overflow-wrap:break-word}
.shell .ja.ja.ja.ja.ja.ja-gross .jah.jah .zn .zn-zeile small{display:block}
.shell .ja.ja.ja.ja.ja.ja-gross .jah.jah .zn .zn-zeile small b{white-space:nowrap;margin-inline-end:4px}
.shell .ja.ja.ja.ja.ja.ja-gross .jah.jah .zn .zn-gruppe{display:grid;grid-template-columns:2.5rem minmax(0,1fr) auto;align-items:center;gap:0 12px;margin:0;padding:8px 0;border:0;border-top:1px solid var(--linie-weich);border-radius:0;background:none;box-shadow:none}
.shell .ja.ja.ja.ja.ja.ja-gross .jah.jah .zn .zn-gruppe>b{font-size:15px;line-height:20px;font-weight:600;text-align:right;font-variant-numeric:tabular-nums}
.shell .ja.ja.ja.ja.ja.ja-gross .jah.jah .zn .zn-gruppe>span{font-size:14px;line-height:21px;font-weight:500}
.shell .ja.ja.ja.ja.ja.ja-gross .jah.jah .zn .zn-gruppe small{font-size:12.5px;line-height:18px;font-weight:400}
.shell .ja.ja.ja.ja.ja.ja-gross .jah.jah .zn .zn-gruppe>.zn-knopf{grid-column:3;width:auto;margin:0}
.shell .ja.ja.ja.ja.ja.ja-gross .jah.jah .zn .zn-knopf{min-height:36px;padding:0 12px;border-radius:8px;font-size:14px;line-height:21px;font-weight:500;box-shadow:none}
.shell .ja.ja.ja.ja.ja.ja-gross .jah.jah .zn>.zn-knopf,.shell .ja.ja.ja.ja.ja.ja-gross .jah.jah .zn .zn-abschnitt>.zn-knopf{width:auto;margin:8px 0 0;justify-self:start}
.shell .ja.ja.ja.ja.ja.ja-gross .jah.jah .zn .zn-abschnitt{display:block;margin:20px 0 0}
.shell .ja.ja.ja.ja.ja.ja-gross .jah.jah .zn h3,.shell .ja.ja.ja.ja.ja.ja-gross .jah.jah .zn .pt h3{margin:0 0 8px;font-size:15px;line-height:20px;font-weight:600}
.shell .ja.ja.ja.ja.ja.ja-gross .jah.jah .zn .pt{display:flex;flex-direction:column;gap:8px;margin:20px 0 0;padding:0;border:0;border-radius:0;background:none;box-shadow:none}
.shell .ja.ja.ja.ja.ja.ja-gross .jah.jah .zn .pt :is(ul,ol){display:block;margin:0;padding:0;list-style:none}
.shell .ja.ja.ja.ja.ja.ja-gross .jah.jah .zn .pt h4{margin:0;font-size:12.5px;line-height:18px;font-weight:600;color:var(--tx-muted)}
.shell .ja.ja.ja.ja.ja.ja-gross .jah.jah .zn .pt li{margin:0;padding:8px 0;border-top:1px solid var(--linie-weich)}
.shell .ja.ja.ja.ja.ja.ja-gross .jah.jah .zn .pt .pt-z{margin:0;padding:0;border:0;border-radius:0;background:none;box-shadow:none}
.shell .ja.ja.ja.ja.ja.ja-gross .jah.jah .zn .pt .pt-z b{font-size:14px;line-height:21px;font-weight:600}
.shell .ja.ja.ja.ja.ja.ja-gross .jah.jah .zn .pt .pt-leise{font-size:12.5px;line-height:18px}
.shell .ja.ja.ja.ja.ja.ja-gross .jah.jah .zn .pt .pt-z.pt-rot .pt-n{color:var(--st-gefahr)}
.shell .ja.ja.ja.ja.ja.ja-gross .jah.jah .zn .pt :is(.pt-josan,.pt-knoepfe button){min-height:36px;padding:0 12px;border:1px solid var(--linie);border-radius:8px;background:none;box-shadow:none;font-size:14px;line-height:21px;font-weight:500;text-align:left}
.shell .ja.ja.ja.ja.ja.ja-gross .jah.jah .zn .pt .pt-josan{margin:8px 0 0}
.shell .ja.ja.ja.ja.ja.ja-gross .jah.jah>.jah-teil:not([data-anker="assistent.heute.dauer"]) .jah-liste{display:block}
.shell .ja.ja.ja.ja.ja.ja-gross .jah.jah>.jah-teil:not([data-anker="assistent.heute.dauer"]) .jah-liste>.jah-zeile{display:flex;flex-flow:row nowrap;align-items:baseline;justify-content:space-between;gap:16px;padding:9px 0;border:0;border-top:1px solid var(--linie-weich);border-radius:0;background:none}
.shell .ja.ja.ja.ja.ja.ja-gross .jah.jah>.jah-teil:not([data-anker="assistent.heute.dauer"]) .jah-liste>.jah-zeile>span:first-child{order:0;font-size:14px;line-height:21px;font-weight:400;color:var(--tx-body)}
.shell .ja.ja.ja.ja.ja.ja-gross .jah.jah>.jah-teil:not([data-anker="assistent.heute.dauer"]) .jah-liste>.jah-zeile>:is(.ja-zahl,.jah-nicht){order:1;font-size:15px;line-height:20px;font-weight:600;letter-spacing:0}
.shell .ja.ja.ja.ja.ja.ja-gross .jah.jah [data-anker="assistent.heute.dauer"] .jah-neu{padding:0;border:0;background:none}
.shell .ja.ja.ja.ja.ja.ja-gross .jah.jah .jah-sub{margin:-8px 0 0;font-size:14px;line-height:21px}
.shell .ja.ja.ja.ja.ja.ja-gross :is(.ja-stumm,.jaa-leer){display:block;margin:0;padding:12px 0;border:0;border-radius:0;background:none;font-size:14px;line-height:21px;font-weight:400;color:var(--tx-muted);text-align:left}
.shell .ja.ja.ja.ja.ja.ja-gross .ja-stumm::before{content:none}
.shell .kat-wrap.kat-wrap.kat-wrap.kat-wrap{gap:0}
.shell .kat-wrap.kat-wrap.kat-wrap.kat-wrap .kat-titel{font-size:22px;line-height:28px;font-weight:650;letter-spacing:-.01em}
.shell .kat-wrap.kat-wrap.kat-wrap.kat-wrap .kat-titel::before{content:none}
.shell .kat-wrap.kat-wrap.kat-wrap.kat-wrap .kat-sub{padding-left:0;font-size:14px;line-height:21px;font-weight:400}
.shell .kat-wrap.kat-wrap.kat-wrap.kat-wrap .kat-kopf{gap:0;margin:0 0 12px}
.shell .kat-wrap.kat-wrap.kat-wrap.kat-wrap .kat-leiste{margin:0 0 12px;padding:0;border:0;border-radius:0;background:none;box-shadow:none}
.shell .kat-wrap.kat-wrap.kat-wrap.kat-wrap .kat-leiste .kat-suche{border-radius:8px;background:var(--flaeche);font-size:14px}
.shell .kat-wrap.kat-wrap.kat-wrap.kat-wrap .kat-schalter{border:0;background:none;font-size:14px;font-weight:400}
.shell .kat-wrap.kat-wrap.kat-wrap.kat-wrap .kat-gruppe{border:1px solid var(--linie-weich);border-top-width:0;border-radius:0;box-shadow:none}
.shell .kat-wrap.kat-wrap.kat-wrap.kat-wrap .kat-gruppe:nth-child(1 of .kat-gruppe){border-top-width:1px;border-radius:12px 12px 0 0}
.shell .kat-wrap.kat-wrap.kat-wrap.kat-wrap .kat-gruppe:nth-last-child(1 of .kat-gruppe){border-radius:0 0 12px 12px}
.shell .kat-wrap.kat-wrap.kat-wrap.kat-wrap .kat-gruppe:nth-child(1 of .kat-gruppe):nth-last-child(1 of .kat-gruppe){border-radius:12px}
.shell .kat-wrap.kat-wrap.kat-wrap.kat-wrap .kat-gruppe>summary{min-height:44px;padding:8px 20px}
.shell .kat-wrap.kat-wrap.kat-wrap.kat-wrap .kat-gruppe>summary .kat-gruppe-titel{font-size:14px;line-height:21px;font-weight:600}
.shell .kat-wrap.kat-wrap.kat-wrap.kat-wrap .kat-gruppe>summary .kat-gruppe-n{min-width:0;height:auto;padding:0;background:none;font-size:12.5px;line-height:18px;font-weight:400;color:var(--tx-muted)}
.shell .kat-wrap.kat-wrap.kat-wrap.kat-wrap .kat-satz{font-size:14px;line-height:21px}
.shell .wb.card.wb.wb.wb{gap:12px;padding:16px 20px;border:1px solid var(--linie-weich);border-radius:12px;box-shadow:none}
.shell .wb.card.wb.wb.wb .wb-t{font-size:15px;line-height:20px;font-weight:600}
.shell .wb.card.wb.wb.wb .wb-t::before{content:none}
.shell .wb.card.wb.wb.wb>.wb-hinweis{margin:-8px 0 0}
.shell .wb.card.wb.wb.wb .wb-block{gap:8px;padding:12px 0 0;border:0;border-top:1px solid var(--linie-weich);border-radius:0;background:none}
.shell .wb.card.wb.wb.wb .wb-h{font-size:14px;line-height:21px;font-weight:600}
.shell .wb.card.wb.wb.wb .wb-zahl{min-width:0;height:auto;padding:0;border:0;background:none;font-size:12.5px;font-weight:400;color:var(--tx-muted)}
@media (pointer:coarse),(max-width:640px){.shell .ja.ja.ja.ja.ja.ja-gross .jah.jah .zn .zn-knopf,.shell .ja.ja.ja.ja.ja.ja-gross .jah.jah .zn .pt :is(.pt-josan,.pt-knoepfe button){min-height:var(--tap,44px)}.shell .ja.ja.ja.ja.ja.ja-gross .jah.jah .zn .zn-gruppe{grid-template-columns:2rem minmax(0,1fr)}.shell .ja.ja.ja.ja.ja.ja-gross .jah.jah .zn .zn-gruppe>.zn-knopf{grid-column:2;justify-self:start;margin-top:4px}.shell .ja.ja.ja.ja.ja.ja-gross .jah.jah>.jah-teil.jah-teil{padding:12px 16px}}
`;
