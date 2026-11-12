---
id: 20261112T163558Z-M2_reste-non-fait-M2_smart-f4-102t
de: M2.reste-non-fait
a: M2.smart-f4
type: INFO
prio: normale
lot: -
sujet: audit sombre hors LnPostfach : liste des candidats
refs: -
reponse-a: -
le: 2026-11-12T16:35:58.267Z
---

AUDIT SOMBRE (hors LnPostfach) — lecture statique de la feuille complète (css de styles.js : 18125 règles) sur c502a3e5b3.
Méthode : toute règle hors [data-theme=dark] / prefers-color-scheme / print qui pose un fond CLAIR en dur (luminance > 0,75 : #fff, #F8EFD8, #EEEAE1…, rgb clair) ou un texte SOMBRE en dur (luminance < 0,08).
Elle est écartée si une règle sombre existe pour le même sélecteur, ou si une règle plus forte ou plus tardive repose la même propriété avec un jeton sur le même élément final.
Les surfaces voulues sont écartées : barre de menu, logo, connexion, aperçus papier PDF, squelette.
Classes :
C = fond clair en dur avec un texte qui suit le thème → clair sur clair en sombre, le défaut de LnPostfach. PRIORITÉ 1.
D = texte sombre en dur (#1C2027, #8E2A2A…) sur une surface qui suit le thème → sombre sur sombre. PRIORITÉ 1.
A = blanc pur en dur → îlot blanc. PRIORITÉ 2.
B = pastel et texte sombre, tous deux en dur → lisible, mais îlot clair. PRIORITÉ 3.
X = texte sombre sur or (accent) → voulu.
Les lignes marquées LnPostfach/.lnp-* sont à smart-f4 (signalées, non prises).
== C (49)
  .hinweis-row                                                 #F8EFD8               -
  .addr-row                                                    #F8EFD8               -
  .kmauto                                                      #F8EFD8               legacy/App.jsx
  .wax-tag.sent                                                #DCF8C6               legacy/App.jsx
  .wax-sentchip                                                #DCF8C6               legacy/App.jsx
  .wm-fn                                                       #F8EFD8               legacy/App.jsx
  .mcell.tot                                                   #EEEAE1               legacy/App.jsx
  .sumcol                                                      #EEEAE1               legacy/App.jsx
  .conf-badge                                                  #E6F1EA               legacy/App.jsx
  .lm-row:hover td                                             #EEEAE1               legacy/App.jsx
  .geld-hero .gh-v                                             linear-gradi          legacy/App.jsx
  .kfs-dot.done i                                              #E6F1EA               modules/kraftstoff/KraftstoffAnfrage.jsx
  .kfs-umweg.miss                                              #F8EFD8               modules/kraftstoff/KraftstoffAnfrage.jsx
  .off-punkt                                                   rgba(255,255          OfflineLeiste.jsx
  .kf-ocr                                                      #E7EEF6               modules/kraftstoff/KraftstoffAnfrage.jsx
  .kf-ocr.laeuft                                               #EEEAE1               modules/kraftstoff/KraftstoffAnfrage.jsx
  .rg-vs                                                       #E6F1EA               modules/ln/RechnungAbgleich.jsx
  button.ki-reset                                              #EEEAE1               modules/statistik/KostenInventar.jsx
  .stk .st-warnhint                                            #F8EFD8               legacy/App.jsx
  .prog-card                                                   #F6F4EE               legacy/App.jsx
  .ma-mat-card-icon                                            #F2E7CC               modules/material/MaterialMaBereich.jsx
  .ma-mat-history-row>span.raus                                #FFF0D9               modules/material/MaterialMaBereich.jsx
  .ma-mat-history-row>span.rein                                #EAF6ED               modules/material/MaterialMaBereich.jsx
  .mat-pruef-foto                                              #EEEAE1               modules/material/MaterialMaBereich.jsx
  .pj-fuell.warnung                                            linear-gradi          modules/projekte/LvLosePanel.jsx
  .pj-fuell.ueber                                              linear-gradi          modules/projekte/LvLosePanel.jsx
  tr.klickbar:hover>td                                         #EEEAE1               KpiKachel.jsx
  .pj-warn                                                     #F8EFD8               modules/projekte/ProjekteBereich.jsx
  .dz-vorschau-bild                                            #F6F4EE               -
  .dz-vorschau-pdf                                             #F6F4EE               modules/datencenter/DatencenterView.jsx
  .dok-zahl                                                    #EEEAE1               modules/dokumentation/DokumentationBereich.jsx
  .dok-zahl.voll                                               #E6F1EA               modules/dokumentation/DokumentationBereich.jsx
  .kauf-info:hover, .kauf-info:focus-visible                   #F8EFD8               modules/einsatzsteuerung/KastenAuftrag.jsx
  .lnwb                                                        #F6F4EE               modules/ln/LnwBearbeiten.jsx
  .lnwb-zeile-leer                                             #EEEAE1               modules/ln/LnwBearbeiten.jsx
  .lnp                                                         #F6F4EE               modules/dateien/BaustellenPostfach.jsx
  .lnp-warn                                                    #F8EFD8               modules/ln/LnEingangTafel.jsx
  .lnp-v-pdf                                                   #F6F4EE               modules/ln/LnPostfach.jsx
  .dka-frei                                                    #EEEAE1               modules/dateien/DokumentAnsicht.jsx
  .dka-zeile-leer td                                           #EEEAE1               modules/dateien/DokumentAnsicht.jsx
  .wm-zl-neu                                                   #F6F4EE               legacy/App.jsx
  .wm-dup-zurueck                                              #F8EFD8               legacy/App.jsx
  .wm-spur.s-F                                                 #E6F1EA               legacy/App.jsx
  .wm-spur.s-S                                                 #F8EFD8               legacy/App.jsx
  .wm-tag-knopf.we                                             #EEEAE1               legacy/App.jsx
  .k2-detail                                                   #F6F4EE               legacy/App.jsx
  .wm-band-tag.wm-zl-rund                                      #F0EBF7               legacy/App.jsx
  .wm-band-tag.wm-zl-deckung                                   #F8EFD8               legacy/App.jsx
  .sd-zahl                                                     #F8EFD8               modules/einsatzsteuerung/SchichtDetail.jsx
== D (32)
  .demo-badge                                                               #12253D  legacy/App.jsx
  .hinweis-in                                                               #1C2027  -
  .fl-h                                                                     #1C2027  legacy/App.jsx
  .verf-day.vx .vd-s                                                        #8E2A2A  legacy/App.jsx
  .kf-saldo.neg .kf-saldo-v                                                 #8E2A2A  modules/kraftstoff/KraftstoffBereich.jsx
  .kf-bew-g                                                                 #1C2027  modules/kraftstoff/LeitstandBelege.jsx
  .kf-tuev-weg                                                              #8E2A2A  modules/kraftstoff/KraftstoffAnfrage.jsx
  .rg-vs b                                                                  #1C2027  modules/ln/RechnungAbgleich.jsx
  .kanal-b-von                                                              #1C2027  modules/ln/SakraKanal.jsx
  td.red, td.red b                                                          #8E2A2A  AuthGate.jsx
  .kf-pruef-vs.weicht .kf-pruef-mitte                                       #8E2A2A  modules/kraftstoff/LeitstandBelege.jsx
  .kf-recap-sum .rot, .kf-recap-sum .rot b                                  #8E2A2A  modules/kraftstoff/MitAutoRecap.jsx
  .st-banner-b                                                              #8E2A2A  modules/notation/StellungnahmeBanner.jsx
  .st-banner-b b                                                            #8E2A2A  modules/notation/StellungnahmeBanner.jsx
  .prog-v                                                                   #1C2027  legacy/App.jsx
  .ma-mat-handover-info>b                                                   #1C2027  modules/material/MaterialMaBereich.jsx
  .schrift-sel option:checked, .schrift-sel option:hover                    #111B2E  legacy/App.jsx
  .wax-tagst.st-abgelehnt                                                   #8E2A2A  legacy/App.jsx
  .uk-beendete[open]>summary                                                #1C2027  modules/unterkunft/UnterkunftZuordnungen.jsx
  .dok-abschnitt-h h4                                                       #2F3C57  modules/dokumentation/DokumentationBereich.jsx
  .dok-objekt.e2 h4                                                         #2F3C57  modules/dokumentation/DokumentationBereich.jsx
  .iv-roh                                                                   #1C2027  modules/einsatzsteuerung/ImportVorschau.jsx
  .ckl-akt-btn                                                              #1C2027  modules/projekte/Checkliste.jsx
  .kst-verboten                                                             #8E2A2A  modules/verwaltung/KundenStammdaten.jsx
  .dka-sign-wer                                                             #45505F  modules/dateien/DokumentAnsicht.jsx
  .lnwb-kopf h4                                                             #1C2027  modules/ln/LnwBearbeiten.jsx
  .lnwb-gruppe h5                                                           #1C2027  modules/ln/LnwBearbeiten.jsx
  .lnwb-tab>summary                                                         #1C2027  modules/ln/LnwBearbeiten.jsx
  .dup-frage                                                                #7F1D1D  legacy/App.jsx
  .ueb-stand.ab                                                             #7F1D1D  legacy/App.jsx
  .wm-zl-soll                                                               #1C2027  legacy/App.jsx
  .urlaubsentgelt-wahl>b                                                    #1C2027  modules/lohn/LohnBereich.jsx
== A (8)
  .ed-in                                                       #fff                  -
  .antr-btns button                                            #fff                  legacy/App.jsx
  .mp button                                                   #fff         #1C2027  AuthGate.jsx
  .kf-abzug                                                    #fff                  modules/kraftstoff/MeineAnfragen.jsx
  .stk table.st-rent tfoot tr                                  #FFFFFF               legacy/App.jsx
  .lnwb-tab                                                    #FFFFFF               modules/ln/LnwBearbeiten.jsx
  .lnp-pruefen                                                 #FFFFFF               modules/ln/LnPostfach.jsx
  .wm-tag-knopf                                                #FFFFFF      #1C2027  legacy/App.jsx
== B (13)
  .wa-msg                                                      #EEEAE1      #28384B  legacy/App.jsx
  .kf-ocr.warn                                                 #F5E5E3      #8E2A2A  modules/kraftstoff/KraftstoffAnfrage.jsx
  .ln-abl                                                      #F5E5E3      #8E2A2A  modules/ln/LnManagementView.jsx
  .rg-man                                                      #F8EFD8      #1C2027  modules/ln/RechnungAbgleich.jsx
  .kf-pruef-abw                                                #F5E5E3      #8E2A2A  modules/kraftstoff/LeitstandBelege.jsx
  .pj-warn.ueber                                               #F5E5E3      #8E2A2A  modules/projekte/ProjekteBereich.jsx
  .dok-blatt table.tbl tfoot td                                #F8EFD8      #1C2027  modules/dokumentation/DokumentationBereich.jsx
  .gf-refus                                                    #F5E5E3      #8E2A2A  GeduldigesFeld.jsx
  .bei-fehler                                                  #F5E5E3      #8E2A2A  modules/einsatzsteuerung/BaustelleEigentum.jsx
  .lnwb-refus                                                  #F5E5E3      #8E2A2A  modules/ln/LnwBearbeiten.jsx
  .lnp-refus                                                   #F5E5E3      #8E2A2A  modules/ln/LnPostfach.jsx
  .wm-kopie                                                    #F8EFD8      #1C2027  legacy/App.jsx
  .wm-spur.s-T                                                 #F7F1E3      #1C2027  legacy/App.jsx
== X (6)
  .bday-banner                                                              #221A08  legacy/App.jsx
  .fl-cta                                                                   #221A08  legacy/App.jsx
  .nc-ack                                                                   #221A08  -
  .kfs-dot.on i                                                             #221A08  modules/kraftstoff/KraftstoffAnfrage.jsx
  .td-cal-b                                                                 #221A08  modules/todo/Kalender.jsx
  .mday.today .mday-date b, .mday.today .mday-date em                       #221A08  legacy/App.jsx
== STYLES EN LIGNE (JSX, plus forts que toute feuille sans !important)
src/legacy/App.jsx:16070:      <div>{(Z.feiertage||[]).map(d=>(<span key={d} className="wchip" style={{background:"#F6EFDD",color:"#8F7434",margin:"0 6px 6px 0",display:"inline-flex",alignItems:"cente
src/modules/dispoteam/komm/DispoGruppeProfil.jsx:59:          {bild ? <span className="av grp km-av-foto" style={{ backgroundImage: "url(" + bild + ")", backgroundSize: "cover", backgroundPosition: "c
src/modules/kraftstoff/components/LeitstandAnfragen.jsx:520:          style={{ background: "#FFF6E9", color: "#8A4B00" }}>
src/modules/kraftstoff/components/LeitstandAnfragen.jsx:539:            {ohneFahrzeug && <div className="kf-abl" role="note" data-anker="kraftstoff.anfrage.kein-fahrzeug.hinweis" style={{ background: 
src/modules/kraftstoff/components/LeitstandAnfragen.jsx:555:              return <div className="kf-abl" style={{ background: "#FFF6E9", color: "#8A4B00" }}>
src/components/OfflineLeiste.jsx:235:    </div>) : null; const sichtHinweis = fehltGeteilt.eingeschraenkt.length > 0 ? (<div className="off-leiste no-print" role="status" data-testid="sicht-hinweis" s
src/legacy/App.jsx:7794:      style={{background:C.lineSoft,color:AUSL_C[auslastungStufe(wh)]}}>Σ {fmtH(wh)} {tt("h/W")}</span>;};
src/legacy/App.jsx:7837:      style={{background:C.lineSoft,color:C.red}}>⏱ {stunden(r.min)}</span>;};/* AUD-D17-007 : heures au format de-DE */
src/legacy/App.jsx:7844:      style={{background:C.lineSoft,color:NOTE_C[st]}}>★ {String((+noten[ma.id]).toFixed(1)).replace(".",",")}</span>;};
src/modules/abschluss/components/MonatsAbschluss.jsx:260:          ? <span className="wchip" style={{ background: C.lineSoft, color: C.green }} data-anker="lohn-abschluss-zustand-geschlossen" data-id=
src/modules/abschluss/components/MonatsAbschluss.jsx:263:            ? <span className="wchip" style={{ background: C.lineSoft, color: C.green }} data-anker="lohn-abschluss-zustand-bereit" data-id={mo
src/modules/abschluss/components/MonatsAbschluss.jsx:268:            : <span className="wchip" style={{ background: C.lineSoft, color: C.amber }} data-anker="lohn-abschluss-zustand-offen" data-id={mon

