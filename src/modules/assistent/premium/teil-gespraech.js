// ============================================================
//  AP-B (13.12.2026) — JOSAN-ASSISTENT PREMIUM, PART B : Unterhaltung, Aufträge, Favoriten.
//  Clé josan:assistent_premium_1213 (fiche docs/schalter, part A). Monté par Stil.jsx (part A), qui pose
//  body[data-ap="1213"] quand la clé est « an » ; clé éteinte : aucune règle ne s'applique, l'écran d'hier.
//  AUCUNE COULEUR NOUVELLE : seulement les jetons de l'app (--tinte, --flaeche, --grund, --linie*, --akzent*,
//  --tx-*, --st-*, --rfa-nacht), clair et sombre par eux. Tailles : --fs-* ; espaces et rayons : --sp-*, --r-*.
//  Aucun px hors des traits de 1px. Le modèle : les cartes Zwilling premium (zwillingRegler/premium/stil.js).
//  Seulement des sélecteurs sur les classes et ancres existantes : aucun JSX nouveau.
// ============================================================
const P = 'body[data-ap="1213"] .ja.ja-gross';

const CSS = [
  // ---------- LE FIL (Unterhaltung) ----------
  `${P} .ja-faden{gap:var(--sp-5);padding:var(--sp-2) 0 var(--sp-4)}`,
  `${P} .ja-wechsel{gap:var(--sp-3)}`,
  // le libellé « Das Wichtigste für heute » : une marque centrée entre deux filets
  `${P} .ja-briefing{display:flex;align-items:center;gap:var(--sp-3);align-self:stretch;margin:0;font-size:var(--fs-xs);font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--akzent-tx)}`,
  `${P} .ja-briefing::before,${P} .ja-briefing::after{content:"";flex:1 1 0;height:1px;background:var(--linie-weich)}`,
  // la question : la bulle bleu nuit, nette, l'étoile ronde et calme
  `${P} .ja-frage{align-self:flex-end;max-width:min(72%,40rem);gap:var(--sp-3);padding:var(--sp-3) var(--sp-2) var(--sp-3) var(--sp-4);border-radius:var(--r-l) var(--r-l) var(--sp-1) var(--r-l);background:var(--rfa-nacht,var(--tinte));color:var(--rfa-nacht-tx,var(--flaeche));box-shadow:var(--sh-2)}`,
  `${P} .ja-frage-t{font-size:var(--fs-md);font-weight:600;line-height:1.45;color:inherit;overflow-wrap:anywhere}`,
  `${P} .ja-frage .ja-ic{width:calc(var(--sp-6) + var(--sp-1));height:calc(var(--sp-6) + var(--sp-1));min-width:0;min-height:0;border-radius:var(--r-voll);background:color-mix(in srgb,currentColor 12%,transparent);color:inherit;font-size:var(--fs-md)}`,
  `${P} .ja-frage .ja-ic.ja-ic-an{background:var(--akzent);color:var(--rfa-auf-gold,var(--tinte))}`,
  // la réponse : la carte Zwilling (bord doux, rayon large, ombre posée), une en-tête sobre
  `${P} .ja-antwort{gap:var(--sp-4);padding:var(--sp-5);border:1px solid var(--linie-weich);border-radius:var(--r-l);background:var(--flaeche);box-shadow:var(--sh-2)}`,
  `${P} .ja-antwort-kopf{gap:var(--sp-2);padding-bottom:var(--sp-3);border-bottom:1px solid var(--linie-weich)}`,
  `${P} .ja-antwort-kopf .ja-marke{width:calc(var(--sp-5) + var(--sp-1));height:calc(var(--sp-5) + var(--sp-1));border-radius:var(--r-voll);font-size:var(--fs-xs)}`,
  `${P} .ja-antwort-kopf .ja-wer{font-size:var(--fs-sm);font-weight:700;color:var(--tinte)}`,
  `${P} .ja-antwort-kopf .ja-zeit{font-size:var(--fs-sm);color:var(--tx-muted);font-variant-numeric:tabular-nums}`,
  `${P} .ja-antwort .ja-kopf{margin:0;font-size:var(--fs-xl);font-weight:750;line-height:1.35;letter-spacing:-.01em;color:var(--tinte);overflow-wrap:anywhere}`,
  `${P} .ja-antwort .ja-bloecke{display:flex;flex-direction:column;gap:var(--sp-4)}`,
  `${P} .ja-antwort .ja-block{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0}`,
  `${P} .ja-antwort .ja-block-t{display:flex;align-items:center;gap:var(--sp-2);margin:0;font-size:var(--fs-xs);font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--akzent-tx)}`,
  `${P} .ja-antwort .ja-block-t .ja-zahl{display:inline-flex;align-items:center;justify-content:center;min-width:calc(var(--sp-5) - var(--sp-1));padding:0 var(--sp-2);border-radius:var(--r-voll);background:var(--grund);color:var(--tinte);font-size:var(--fs-xs);font-weight:800;letter-spacing:0;font-variant-numeric:tabular-nums}`,
  `${P} .ja-antwort .ja-block-t .ja-zahl::before{content:none}`,
  `${P} .ja-antwort .ja-karten{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,15rem),1fr));gap:var(--sp-2);margin:0;padding:0;list-style:none}`,
  `${P} .ja-antwort .ja-karte{display:flex;flex-direction:column;gap:var(--sp-1);min-width:0;padding:var(--sp-3) var(--sp-4);border:1px solid var(--linie-weich);border-radius:var(--r-m);background:var(--grund)}`,
  `${P} .ja-antwort .ja-karte-kopf{display:flex;align-items:baseline;justify-content:space-between;gap:var(--sp-2);min-width:0}`,
  `${P} .ja-antwort .ja-name{font-size:var(--fs-md);font-weight:700;color:var(--tinte);overflow-wrap:anywhere;min-width:0}`,
  `${P} .ja-antwort .ja-pille{flex:none;min-width:min-content;font-size:var(--fs-xs);font-weight:700;letter-spacing:.06em;color:var(--tx-muted);font-variant-numeric:tabular-nums}`,
  `${P} .ja-antwort .ja-karte-z{font-size:var(--fs-sm);line-height:1.45;color:var(--tx-muted);overflow-wrap:anywhere}`, `${P} .ja-block[data-block^="zwilling_"] .ja-karten{grid-template-columns:minmax(0,1fr)}${P} .ja-block[data-block^="zwilling_"] .ja-karte-z{white-space:pre-line;max-width:72ch}`,   // EIN KOPF (S7-EINS, josan:zwilling_eins_1223) : un Weg par ligne ; clé éteinte, ces blocs n'existent pas
  `${P} .ja-antwort .ja-namen{display:flex;flex-wrap:wrap;gap:var(--sp-2);margin:0;padding:0;list-style:none}`,
  `${P} .ja-antwort .ja-nam{padding:var(--sp-1) var(--sp-3);border:1px solid var(--linie-weich);border-radius:var(--r-voll);background:var(--grund);font-size:var(--fs-sm);font-weight:600;color:var(--tinte)}`,
  `${P} .ja-antwort .ja-satz{margin:0;font-size:var(--fs-md);line-height:1.55;color:var(--tx-body);overflow-wrap:anywhere}`,
  `${P} .ja-antwort .ja-quelle{font-size:var(--fs-xs);color:var(--tx-muted)}`,
  `${P} .ja-antwort .ja-hinweise{display:flex;flex-direction:column;gap:var(--sp-1);margin:0;padding:var(--sp-3) var(--sp-4);border:1px solid var(--linie-weich);border-left:1px solid var(--akzent);border-radius:var(--r-m);background:color-mix(in oklab,var(--akzent) 6%,var(--flaeche))}`,
  `${P} .ja-antwort .jab-seite .ja-hinweise{max-width:none}`,
  `${P} .ja-antwort .ja-hinweise-t{margin:0;font-size:var(--fs-xs);font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--akzent-tx)}`,
  `${P} .ja-antwort .ja-hinweis{margin:0;font-size:var(--fs-sm);line-height:1.5;color:var(--tx-body)}`,
  `${P} .ja-antwort .ja-verstanden{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2)}`,
  `${P} .ja-antwort .ja-verstanden .ja-chips{display:flex;flex-direction:row;flex-wrap:wrap;gap:var(--sp-2);min-width:0}`,
  `${P} .ja-antwort .ja-verstanden+.ja-rueck{padding-top:0;border-top:0}`,
  `${P} .ja-antwort .ja-rueck-t{margin:0;font-size:var(--fs-lg);font-weight:700;line-height:1.4;color:var(--tinte)}`,
  `${P} .ja-antwort .ja-gesten{display:flex;flex-wrap:wrap;gap:var(--sp-2)}`,
  `${P} .ja-antwort .ja-btn{border-radius:var(--r-voll);padding:0 var(--sp-4);font-weight:650}`,
  `${P} .ja-ergebnis{margin:0;padding:var(--sp-3) var(--sp-4);border:1px solid var(--linie-weich);border-radius:var(--r-m);background:var(--grund);font-size:var(--fs-sm);color:var(--tx-body)}`,
  `${P} .ja-ergebnis:empty{display:none}`,
  // AntwortDimensionen (Aus Erfahrung · Verbunden) : sous la carte, alignée sur elle
  `${P} .ja-dimensionen{padding:0 var(--sp-2)}`,
  `${P} .ja-dimensionen .ja-erfahrung{border-left:1px solid var(--akzent)}`,
  // le retour « War das hilfreich? » : une ligne calme sous la carte, deux pastilles, l'indicateur à droite
  `${P} .jar{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2) var(--sp-3);margin:calc(var(--sp-1) * -1) 0 0;padding:0 var(--sp-2);font-size:var(--fs-sm);color:var(--tx-muted)}`,
  `${P} .jar-f{font-size:var(--fs-sm);font-weight:600;color:var(--tx-muted)}`,
  `${P} .jar-btn{min-width:calc(var(--sp-7) + var(--sp-2));padding:0 var(--sp-4);border:1px solid var(--linie);border-radius:var(--r-voll);background:var(--flaeche);color:var(--tinte);font-size:var(--fs-sm);font-weight:650}`,
  `${P} .jar-btn.jar-btn-an{border-color:var(--akzent);background:var(--akzent-weich);color:var(--akzent-tx)}`,
  `${P} .jar-dank{font-style:normal;font-size:var(--fs-sm);font-weight:600;color:var(--st-ok)}`,
  `${P} .jar-kz{display:flex;flex-direction:column;align-items:flex-end;gap:0;margin-left:auto;text-align:right}`,
  `${P} .jar-kz em{font-style:normal}`,
  `${P} .jar-kz-z{font-size:var(--fs-xl);font-weight:800;color:var(--tinte);font-variant-numeric:tabular-nums}`,
  `${P} .jar-kz-q{font-size:var(--fs-xs);color:var(--tx-muted)}`,
  // le fil vide : une carte d'accueil posée, pas une phrase perdue
  `${P} .ja-start{align-items:flex-start;gap:var(--sp-2);padding:var(--sp-6) var(--sp-5);border:1px dashed var(--linie);border-radius:var(--r-l);background:var(--grund)}`,
  `${P} .ja-start-t{margin:0;max-width:52ch;font-size:var(--fs-xl);font-weight:650;line-height:1.45;color:var(--tinte)}`,
  // les réponses d'un relais qui reviennent
  `${P} .ja-relais-zurueck{display:flex;flex-direction:column;gap:var(--sp-2);padding:var(--sp-3) var(--sp-4);border:1px solid var(--linie-weich);border-radius:var(--r-m);background:var(--flaeche)}`,

  // ---------- L'ORDRE DANS LE FIL (AuftragKarte) ----------
  `${P} section.jab{display:flex;flex-direction:column;gap:var(--sp-3);padding:var(--sp-5);border:1px solid var(--linie-weich);border-radius:var(--r-l);background:var(--flaeche);box-shadow:var(--sh-2)}`,
  `${P} section.jab .jab-t{margin:0;font-size:var(--fs-xl);font-weight:750;line-height:1.3;color:var(--tinte);overflow-wrap:anywhere}`,
  `${P} section.jab .jab-sub{margin:var(--sp-1) 0 0;font-size:var(--fs-xs);font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--akzent-tx)}`,
  `${P} section.jab dl{padding:var(--sp-3) var(--sp-4);border:1px solid var(--linie-weich);border-radius:var(--r-m);background:var(--grund)}`,
  `${P} section.jab .jab-vorschau,${P} section.jab .jab-bericht,${P} section.jab .jab-fehlt{display:flex;flex-direction:column;gap:var(--sp-2);margin:0;padding:0 0 0 var(--sp-5);font-size:var(--fs-md);line-height:1.5;color:var(--tx-body)}`,
  `${P} section.jab .jab-vorschau li::marker,${P} section.jab .jab-bericht li::marker{color:var(--akzent-tx);font-weight:800}`,
  `${P} section.jab [data-anker="assistent.befehl.pruefungen"]{display:flex;flex-direction:column;gap:var(--sp-1);margin:var(--sp-2) 0 0;padding:0;list-style:none;font-size:var(--fs-sm);color:var(--tx-body)}`,
  `${P} section.jab [data-pruefung]{position:relative;padding-left:var(--sp-4)}`,
  `${P} section.jab [data-pruefung]::before{content:"";position:absolute;left:0;top:.5em;width:var(--sp-2);height:var(--sp-2);border-radius:var(--r-voll);background:var(--tx-muted)}`,
  `${P} section.jab [data-pruefung][data-stand=ok]::before{background:var(--st-ok)}`,
  `${P} section.jab [data-pruefung][data-stand=warn]::before{background:var(--st-warn)}`,
  `${P} section.jab [data-pruefung][data-stand=gefahr]::before,${P} section.jab [data-pruefung][data-stand=blockiert]::before{background:var(--st-gefahr)}`,
  `${P} section.jab .ja-gesten{display:flex;flex-wrap:wrap;gap:var(--sp-2);padding-top:var(--sp-3);border-top:1px solid var(--linie-weich)}`,
  `${P} section.jab .ja-btn{border-radius:var(--r-voll);padding:0 var(--sp-5);font-weight:700}`,
  `${P} section.jab .jab-zurueck{display:flex;flex-direction:column;gap:var(--sp-2);padding:var(--sp-3) var(--sp-4);border:1px dashed var(--linie);border-radius:var(--r-m)}`,

  // ---------- AUFTRÄGE ----------
  `${P} .jaa{gap:var(--sp-4);width:100%;max-width:64rem;padding:var(--sp-2) 0 var(--sp-7)}`,
  `${P} .jaa-kopf{align-items:center;gap:var(--sp-3)}`,
  `${P} .jaa-t{font-size:var(--fs-2xl);font-weight:750;letter-spacing:-.015em;color:var(--tinte)}`,
  `${P} .jaa-z{display:inline-flex;align-items:center;justify-content:center;min-width:calc(var(--sp-6) - var(--sp-1));height:calc(var(--sp-5) + var(--sp-1));padding:0 var(--sp-2);border-radius:var(--r-voll);background:var(--grund);border:1px solid var(--linie-weich);color:var(--tinte);font-size:var(--fs-sm);font-weight:800;font-variant-numeric:tabular-nums}`,
  `${P} .jaa-z::before{content:none}`,
  `${P} .jaa-wartet{margin:0;padding:var(--sp-3) var(--sp-4);border:1px solid color-mix(in oklab,var(--st-warn) 35%,var(--linie-weich));border-radius:var(--r-m);background:var(--st-warn-fl);color:var(--st-warn);font-size:var(--fs-sm);font-weight:700;align-self:stretch;max-width:none}`,
  `${P} .jaa-solde>.jaa-p:not(.jaa-p-stand){color:var(--tx-muted)}`,
  `${P} .jaa-leer{margin:0;padding:var(--sp-6) var(--sp-5);border:1px dashed var(--linie);border-radius:var(--r-l);background:var(--grund);font-size:var(--fs-md);font-weight:600;color:var(--tx-muted);text-align:center}`,
  // la liste : un seul cadre, des lignes séparées par un filet (zp-liste)
  `${P} .jaa-liste{gap:0;max-height:none;overflow:visible;border:1px solid var(--linie-weich);border-radius:var(--r-l);background:var(--flaeche);box-shadow:var(--sh-1)}`,
  `${P} .jaa-zeile{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:var(--sp-1) var(--sp-4);margin:0;padding:var(--sp-4) var(--sp-5) var(--sp-4) calc(var(--sp-5) + var(--sp-3));border:0;border-top:1px solid var(--linie-weich);border-radius:0;background:transparent;position:relative;opacity:1}`,
  `${P} .jaa-zeile:first-child{border-top:0}`,
  // le statut par FORME et couleur : un point plein (offen), un point vert (erledigt), un point creux (verworfen), un carré rouge (gescheitert)
  `${P} .jaa-zeile::before{content:"";position:absolute;left:var(--sp-5);top:calc(var(--sp-4) + .45em);width:var(--sp-2);height:var(--sp-2);border-radius:var(--r-voll);background:var(--akzent)}`,
  `${P} .jaa-zeile[data-stand=erledigt]::before{background:var(--st-ok)}`,
  `${P} .jaa-zeile[data-stand=verworfen]::before{background:transparent;border:1px solid var(--tx-muted)}`,
  `${P} .jaa-zeile[data-stand=gescheitert]::before{border-radius:0;background:var(--st-gefahr)}`,
  `${P} .jaa-zeile-t{grid-column:1;grid-row:1;font-size:var(--fs-lg);font-weight:700;line-height:1.35;color:var(--tinte);overflow-wrap:anywhere}`,
  `${P} .jaa-solde .jaa-zeile-t{color:var(--tx-body);font-weight:600}`,
  `${P} .jaa-zeile>.jaa-p:not(.jaa-p-stand){grid-column:1;grid-row:2;justify-self:start;padding:0;background:none;font-size:var(--fs-xs);font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--akzent-tx)}`,
  `${P} .jaa-p-stand{grid-column:2;grid-row:1;justify-self:end;align-self:center;padding:var(--sp-1) var(--sp-3);border-radius:var(--r-voll);background:var(--grund);color:var(--tx-body);font-size:var(--fs-sm);font-weight:700;letter-spacing:0;text-transform:none;white-space:nowrap}`,
  `${P} .jaa-zeile[data-stand=offen] .jaa-p-stand{background:var(--akzent-weich);color:var(--akzent-tx)}`,
  `${P} .jaa-zeile[data-stand=erledigt] .jaa-p-stand{background:var(--st-ok-fl);color:var(--st-ok)}`,
  `${P} .jaa-zeile[data-stand=gescheitert] .jaa-p-stand{background:var(--st-gefahr-fl);color:var(--st-gefahr)}`,
  `${P} .jaa-zeile[data-stand=verworfen] .jaa-p-stand{background:transparent;border:1px dashed var(--linie);color:var(--tx-muted)}`,
  `${P} .jaa-wer,${P} .jaa-zeit{grid-row:3;font-size:var(--fs-sm);color:var(--tx-muted);font-variant-numeric:tabular-nums;overflow-wrap:anywhere}`,
  `${P} .jaa-wer{grid-column:1}`,
  `${P} .jaa-zeit{grid-column:2;justify-self:end;white-space:nowrap}`,
  `${P} .jaa-grund{grid-column:1/-1;grid-row:4;margin-top:var(--sp-1);padding:var(--sp-2) var(--sp-3);border-radius:var(--r-s);background:var(--grund);font-style:normal;font-size:var(--fs-sm);line-height:1.45;color:var(--tx-body);overflow-wrap:anywhere}`,
  `${P} .jaa-zeile[data-stand=gescheitert] .jaa-grund{background:var(--st-gefahr-fl);color:var(--st-gefahr)}`,
  `${P} .jaa-akt{grid-column:1/-1;grid-row:5;display:flex;flex-wrap:wrap;gap:var(--sp-2);margin-top:var(--sp-2)}`,
  `${P} .jaa-btn{min-height:var(--tap);padding:0 var(--sp-5);border:1px solid var(--linie);border-radius:var(--r-voll);background:var(--flaeche);color:var(--tinte);font-size:var(--fs-sm);font-weight:700}`,
  `${P} .jaa-btn.jaa-btn-stark{border-color:var(--tinte);background:var(--tinte);color:var(--flaeche)}`,

  // ---------- VORBEREITUNGEN (Heute, sous smart.dauerauftrag_server) ----------
  `${P} [data-anker="assistent.dauer.server"]{display:flex;flex-direction:column;gap:var(--sp-3)}`,
  `${P} [data-anker="assistent.dauer.server"] .jah-h{margin:0;font-size:var(--fs-xs);font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--akzent-tx)}`,
  `${P} [data-anker="assistent.dauer.server"] .ja-stumm{padding:var(--sp-4) var(--sp-5);border:1px dashed var(--linie);border-radius:var(--r-m);background:var(--grund);font-size:var(--fs-md);color:var(--tx-muted)}`,
  `${P} [data-anker="assistent.dauer.server-wartet"]{display:flex;flex-direction:column;gap:0;margin:0;padding:0;list-style:none;max-height:none;border:1px solid var(--linie-weich);border-radius:var(--r-l);background:var(--flaeche)}`,
  `${P} [data-anker="assistent.dauer.server-wartet"] .jah-zeile{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2) var(--sp-3);padding:var(--sp-4) var(--sp-5);border:0;border-top:1px solid var(--linie-weich)}`,
  `${P} [data-anker="assistent.dauer.server-wartet"] .jah-zeile:first-child{border-top:0}`,
  `${P} [data-anker="assistent.dauer.server-wartet"] .jah-satz{flex:1 1 16rem;min-width:0;font-size:var(--fs-md);font-weight:650;color:var(--tinte);overflow-wrap:anywhere}`,
  `${P} [data-anker="assistent.dauer.server"] .ja-btn{border-radius:var(--r-voll);padding:0 var(--sp-4);font-weight:700}`,

  // ---------- FAVORITEN ----------
  `${P} [data-anker="assistent.favoriten"]{gap:0;width:100%;max-width:64rem;box-sizing:border-box;margin:var(--sp-2) 0 var(--sp-7);padding:0;border:1px solid var(--linie-weich);border-radius:var(--r-l);background:var(--flaeche);box-shadow:var(--sh-1);overflow:clip}`,
  `${P} [data-anker="assistent.favoriten"],${P} .jaa-liste,${P} [data-anker="assistent.dauer.server-wartet"]{max-height:none;overflow-y:visible;padding-bottom:0;-webkit-mask-image:none;mask-image:none}`,
  `${P} [data-anker="assistent.favoriten"] .ja-zeile{gap:var(--sp-3);padding:0 var(--sp-3) 0 var(--sp-5);border-bottom:0;border-top:1px solid var(--linie-weich)}`,
  `${P} [data-anker="assistent.favoriten"] .ja-zeile:first-child{border-top:0}`,
  `${P} [data-anker="assistent.favoriten"] .ja-zeile:hover{background:var(--grund)}`,
  `${P} [data-anker="assistent.favoriten"] .ja-zeile-t{padding:var(--sp-4) 0;font-size:var(--fs-lg);font-weight:650;color:var(--tinte);overflow-wrap:anywhere}`,
  `${P} [data-anker="assistent.favoriten"] .ja-ic.ja-ic-an{flex:none;width:var(--tap);height:var(--tap);min-width:var(--tap);border-radius:var(--r-voll);background:var(--akzent-weich);color:var(--akzent-tx)}`,
  `${P} [data-anker="assistent.favoriten"]:has(>.ja-stumm){border:0;background:transparent;box-shadow:none}`,
  `${P} [data-anker="assistent.favoriten"] .ja-stumm{margin:0;padding:var(--sp-6) var(--sp-5);border:1px dashed var(--linie);border-radius:var(--r-m);background:var(--grund);font-size:var(--fs-md);font-weight:600;color:var(--tx-muted);text-align:center}`,

  // ---------- TÉLÉPHONE ----------
  `@media (max-width:37.5rem){${P} .ja-frage{max-width:92%}${P} .ja-antwort,${P} section.jab{padding:var(--sp-4);border-radius:var(--r-m)}${P} .ja-antwort .ja-kopf{font-size:var(--fs-lg)}${P} .ja-start{padding:var(--sp-5) var(--sp-4)}${P} .ja-start-t{font-size:var(--fs-lg)}${P} .jaa-zeile{padding:var(--sp-4) var(--sp-4) var(--sp-4) calc(var(--sp-4) + var(--sp-3))}${P} .jaa-zeile::before{left:var(--sp-4)}${P} .jaa-akt{flex-wrap:nowrap}${P} .jaa-btn{flex:1 1 50%;padding:0 var(--sp-3)}${P} .jar-kz{flex:1 1 100%;align-items:flex-start;margin-left:0;text-align:left}${P} [data-anker="assistent.favoriten"] .ja-zeile{padding-left:var(--sp-4)}}`,
].join("\n");

export default CSS;
