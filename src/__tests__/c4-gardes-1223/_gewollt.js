import { MA_KNOEPFE_PAARE } from "../../modules/ma-design/__tests__/_ma1-1223-zeilen.js";
import { KOPFWOCHE_KF } from "../c2-parcours-1222/_komplemente.js";
// C4-GARDES (23.12.2026, c4/app-gardes-1223) — LISTE FERMÉE des lignes changées EXPRÈS par les lots de « app entière », dans des fichiers que des
// bancs d'autres lots comparent ligne à ligne à une version ancienne. [lignes d'aujourd'hui, lignes d'avant (production h96i, 7bed6130f5b)], entières,
// mot pour mot. `vorGewollt` rend le fichier d'avant ces lots ; une ligne absente ou trouvée deux fois lève : NON PROUVÉ. Tout autre écart reste rouge.
export const GEWOLLT = Object.freeze({
  // A6 (24.12) : kraftstoff:teil_rueckforderung_1224 (AUS), les cas passent par faelleHeute
  "src/modules/kraftstoff/components/KraftstoffLeitstand.jsx": [
    [["import { tankbelegeLeitstand, belegFehlt, auszahlungenOhneBeleg } from \"../logic.js\"; import { faelleHeute } from \"../teilRueckforderung1224.js\"; import { nichtDurchgefuehrtAn, nichtDurchgefuehrtLeser } from \"../nichtDurchgefuehrt1224.js\"; import { kfDesignAttr } from \"../kfDesign1211.js\"; import \"../kf-design-1211.css\";   // HOTFIX 11.12 kraftstoff:design_1211 (AUS : aucun attribut, rien ne change)"],
      ["import { tankbelegeLeitstand, rueckzahlungsFaelle, belegFehlt, auszahlungenOhneBeleg } from \"../logic.js\"; import { kfDesignAttr } from \"../kfDesign1211.js\"; import \"../kf-design-1211.css\";   // HOTFIX 11.12 kraftstoff:design_1211 (AUS : aucun attribut, rien ne change)"]],
    [["  // 24.12 (kraftstoff:nicht_durchgefuehrt_lesen_1224, AUS) : une seule lecture du constat, partagée avec les Fragen.","  // AN et lecture tombée : ni chiffre ni « alles sauber », l'écran dit « nicht gelesen ».","  const durchfuehrungNicht = nichtDurchgefuehrtLeser(durchQ.data);","  const durchNichtGelesen = nichtDurchgefuehrtAn() && durchFehlt;",""],
      ["  const durchfuehrungNicht = ({ tag, bi, d, pi, name }) => {","    const wk = (durchQ.data || {})[`${tag}_${name}`];","    const rec = wk && wk.schichten && wk.schichten[`b${bi}:t${d}:p${pi}`];","    return !!(rec && rec.status === \"nicht_durchgefuehrt\");","  };"]],
    [["  const rueckFaelle = faelleHeute({ anfragen: lt.anfragen, weeks, rueckzahlungen: lt.rueckzahlungen, durchfuehrungNicht });   // BA-05 E-01 : lu une fois, pour le compteur et le Postfach"],
      ["  const rueckFaelle = rueckzahlungsFaelle({ anfragen: lt.anfragen, weeks, rueckzahlungen: lt.rueckzahlungen, durchfuehrungNicht });   // BA-05 E-01 : lu une fois, pour le compteur et le Postfach"]],
    [["    <div className=\"kf-lt\" data-kf-zentrale=\"ja\" data-kf-gruppe={bereichVonSeg(KF_BEREICHE, seg, \"eingang\")} {...kfDesignAttr()}>{enteteModellAn() ? null : <><ModulKopf anker=\"kraftstoff\" ueber={tt(\"Kraftstoff\")} titel=\"Kraftstoff\" satz={lt.gelesen === false ? \"—\" : leitstandKopfSatz({ offen, belege: zuPruefen + fehlt, zuordnung: offeneZuordnung, rueck: rueckOffen }, tt)} kennzahl={{ wert: lt.gelesen === false ? \"—\" : offen + zuPruefen + fehlt + offeneZuordnung + rueckOffen, label: \"offen\" }} aktionen={[offen > 0 && { text: `${offen} ${tt(offen === 1 ? \"Anfrage prüfen\" : \"Anfragen prüfen\")} →`, onClick: () => setSeg(\"anfragen\"), anker: \"kraftstoff.kopf-anfragen\" }, (zuPruefen + fehlt) > 0 && { text: tt(\"Belege prüfen\"), art: \"ghost\", onClick: () => setSeg(\"belege\"), anker: \"kraftstoff.kopf-belege\" }, rueckOffen > 0 && { text: tt(\"Rückzahlungen\"), art: \"ghost\", onClick: () => setSeg(\"rueck\"), anker: \"kraftstoff.kopf-rueck\" }]} {...(kfLeer ? { satz: tt(lt.fehler ? \"Kraftstoff-Anfragen nicht gelesen\" : \"Wird geladen …\"), kennzahl: { wert: \"—\", label: \"offen\" } } : durchNichtGelesen ? { satz: tt(DURCH_UNGELESEN), kennzahl: { wert: \"—\", label: \"offen\" } } : {})} /><ModulBereiche anker=\"kraftstoff\" bereiche={KF_BEREICHE} aktiv={bereichVonSeg(KF_BEREICHE, seg, \"eingang\")} zahlen={lt.gelesen === false ? {} : { eingang: offen, belege: durchNichtGelesen ? null : zuPruefen + fehlt + offeneZuordnung + rueckOffen }} da={(x) => x !== \"zuordnung\" || kannZuordnen} onWahl={setSeg} reiterLabel={KF_REITER_LABEL} /></>}{kfLeer ? null : <>{lt.fehler && <LeseFehlerHinweis fehler onErneut={lt.erneut} />}</>}<SucheKopf modulId=\"kraftstoff\" quellen={suchQuellen} views={[\"fuel\"]} view=\"fuel\" beimZiel={(z) => { if (z && z.extra && z.extra.seg) setSeg(z.extra.seg); }} label={tt(\"Kraftstoff durchsuchen\")} platzhalter={tt(\"Mitarbeiter, Baustelle, Kennzeichen oder Status suchen\")} kurz={tt(\"Kraftstoff durchsuchen\")} /><KraftstoffZwillingPanel drole={drole} anfragen={lt.anfragen} transaktionen={lt.transaktionen} fahrzeuge={fahrzeuge} weeks={weeks} mitarbeiter={mitarbeiter} preisEurL={preisEurL} zuLexoffice={lxTab ? () => setSeg(\"lexoffice\") : null} lexofficeZahl={lxTab ? lxZahl : null} />"],
      ["    <div className=\"kf-lt\" data-kf-zentrale=\"ja\" data-kf-gruppe={bereichVonSeg(KF_BEREICHE, seg, \"eingang\")} {...kfDesignAttr()}>{enteteModellAn() ? null : <><ModulKopf anker=\"kraftstoff\" ueber={tt(\"Kraftstoff\")} titel=\"Kraftstoff\" satz={lt.gelesen === false ? \"—\" : leitstandKopfSatz({ offen, belege: zuPruefen + fehlt, zuordnung: offeneZuordnung, rueck: rueckOffen }, tt)} kennzahl={{ wert: lt.gelesen === false ? \"—\" : offen + zuPruefen + fehlt + offeneZuordnung + rueckOffen, label: \"offen\" }} aktionen={[offen > 0 && { text: `${offen} ${tt(offen === 1 ? \"Anfrage prüfen\" : \"Anfragen prüfen\")} →`, onClick: () => setSeg(\"anfragen\"), anker: \"kraftstoff.kopf-anfragen\" }, (zuPruefen + fehlt) > 0 && { text: tt(\"Belege prüfen\"), art: \"ghost\", onClick: () => setSeg(\"belege\"), anker: \"kraftstoff.kopf-belege\" }, rueckOffen > 0 && { text: tt(\"Rückzahlungen\"), art: \"ghost\", onClick: () => setSeg(\"rueck\"), anker: \"kraftstoff.kopf-rueck\" }]} {...(kfLeer ? { satz: tt(lt.fehler ? \"Kraftstoff-Anfragen nicht gelesen\" : \"Wird geladen …\"), kennzahl: { wert: \"—\", label: \"offen\" } } : {})} /><ModulBereiche anker=\"kraftstoff\" bereiche={KF_BEREICHE} aktiv={bereichVonSeg(KF_BEREICHE, seg, \"eingang\")} zahlen={lt.gelesen === false ? {} : { eingang: offen, belege: zuPruefen + fehlt + offeneZuordnung + rueckOffen }} da={(x) => x !== \"zuordnung\" || kannZuordnen} onWahl={setSeg} reiterLabel={KF_REITER_LABEL} /></>}{kfLeer ? null : <>{lt.fehler && <LeseFehlerHinweis fehler onErneut={lt.erneut} />}</>}<SucheKopf modulId=\"kraftstoff\" quellen={suchQuellen} views={[\"fuel\"]} view=\"fuel\" beimZiel={(z) => { if (z && z.extra && z.extra.seg) setSeg(z.extra.seg); }} label={tt(\"Kraftstoff durchsuchen\")} platzhalter={tt(\"Mitarbeiter, Baustelle, Kennzeichen oder Status suchen\")} kurz={tt(\"Kraftstoff durchsuchen\")} /><KraftstoffZwillingPanel drole={drole} anfragen={lt.anfragen} transaktionen={lt.transaktionen} fahrzeuge={fahrzeuge} weeks={weeks} mitarbeiter={mitarbeiter} preisEurL={preisEurL} zuLexoffice={lxTab ? () => setSeg(\"lexoffice\") : null} lexofficeZahl={lxTab ? lxZahl : null} />"]],
    [["        drole={drole} durchfuehrungNicht={durchfuehrungNicht} nichtGelesen={durchNichtGelesen}"],
      ["        drole={drole} durchfuehrungNicht={durchfuehrungNicht}"]],
  ],
  // A6 (24.12) : kraftstoff:teil_rueckforderung_1224 (AUS) et le mois exact de la retenue
  "src/modules/kraftstoff/components/LeitstandRueckzahlungen.jsx": [
    [["import { dateLabel, monthLabel } from \"../../../lib/dates.js\";"],
      ["import { dateLabel } from \"../../../lib/dates.js\";"]],
    [["import { belegdifferenzFaelle, darfFehlendesGeldBuchen, anfrageZeitpunkt } from \"../logic.js\"; import { faelleHeute } from \"../teilRueckforderung1224.js\";"],
      ["import { rueckzahlungsFaelle, belegdifferenzFaelle, darfFehlendesGeldBuchen, anfrageZeitpunkt } from \"../logic.js\";"]],
    [["  durchfuehrungNicht, nichtGelesen = false, wer = \"\", schreibRechte = null }) {"],
      ["  durchfuehrungNicht, wer = \"\", schreibRechte = null }) {"]],
    [["  const [busy, setBusy] = useState(null);   const durchUngelesen = keinFalschesGruenAn() && ((st) => !!st && !(st.status === \"success\" && !leseFehlerFuer(DURCH_KEY)) && (st.status === \"error\" || st.status === \"success\"))(queryClient.getQueryState(DURCH_QK)) || nichtGelesen;   // fix:kein_falsches_gruen_1219 : la lecture du Leitstand (même cache, aucun hook) ; AUS : rien n'est lu, rien ne change"],
      ["  const [busy, setBusy] = useState(null);   const durchUngelesen = keinFalschesGruenAn() && ((st) => !!st && !(st.status === \"success\" && !leseFehlerFuer(DURCH_KEY)) && (st.status === \"error\" || st.status === \"success\"))(queryClient.getQueryState(DURCH_QK));   // fix:kein_falsches_gruen_1219 : la lecture du Leitstand (même cache, aucun hook) ; AUS : rien n'est lu, rien ne change"]],
    [["    () => faelleHeute({ anfragen: lt.anfragen, weeks, rueckzahlungen: lt.rueckzahlungen, durchfuehrungNicht }),"],
      ["    () => rueckzahlungsFaelle({ anfragen: lt.anfragen, weeks, rueckzahlungen: lt.rueckzahlungen, durchfuehrungNicht }),"]],
    [["        maName: f.anfrage.name || f.anfrage.maId, betrag: f.betrag, grund: tt(f.grundLabel), ...(f.teil ? { fahrten: f.teil.fahrten } : {}) });"],
      ["        maName: f.anfrage.name || f.anfrage.maId, betrag: f.betrag, grund: tt(f.grundLabel) });"]],
    [["    if (busy) return; let stattdessen = false;"],
      ["    if (busy) return;"]],
    [["    try { const q = await lt.rueckzahlungErledigen({ id: r.id, art, mitLohn });","      toast && toast(\"✓ \" + (mitLohn ? `${tt(\"Wird vom Lohn abgezogen\")} · ${monthLabel(q && q.lohnMonat)}` : tt(\"Rückzahlung verbucht\")));","    } catch (e) { toast && toast(tt(e.message), \"err\"); if (e.code === \"LOHN_FREIGEGEBEN\" && darfFehlendesGeldBuchen(drole, schreibRechte)) stattdessen = true; }","    finally { gib(r.id); } if (stattdessen) await alsFehlend(r);   // der andere Weg, mit seiner eigenen Frage (Grund Pflicht)"],
      ["    try { await lt.rueckzahlungErledigen({ id: r.id, art, mitLohn });","      toast && toast(\"✓ \" + tt(mitLohn ? \"Im Lohn dieses Monats abgezogen\" : \"Rückzahlung verbucht\"));","    } catch (e) { toast && toast(tt(e.message), \"err\"); }","    finally { gib(r.id); }"]],
    [["                  <span className=\"kf-chip orange\">{tt(f.grundLabel)}</span>{f.teil && <span className=\"kf-chip grau\">{f.teil.text}</span>}"],
      ["                  <span className=\"kf-chip orange\">{tt(f.grundLabel)}</span>"]],
    [["                    onClick={() => anfordern(f)}>↩ {tt(\"Rückzahlung anfordern\")}</button>}{!(f.teil && f.teil.weitere) && <AusnahmeKnopf lt={lt} drole={drole} busy={busy} nimm={nimm} gib={gib} toast={toast} schluessel={f.anfrage.id} anfrageId={f.anfrage.id} maName={f.anfrage.name || f.anfrage.maId} betrag={f.betrag} forderungGrund={tt(f.grundLabel)} fahrten={f.teil ? f.teil.fahrten : null} />}"],
      ["                    onClick={() => anfordern(f)}>↩ {tt(\"Rückzahlung anfordern\")}</button>}<AusnahmeKnopf lt={lt} drole={drole} busy={busy} nimm={nimm} gib={gib} toast={toast} schluessel={f.anfrage.id} anfrageId={f.anfrage.id} maName={f.anfrage.name || f.anfrage.maId} betrag={f.betrag} forderungGrund={tt(f.grundLabel)} />"]],
  ],
  // Leitwerk (24.12) : la page demande elle-même la semaine (WocheLesen, sous fix:v2_wochenplan_selbst_1221)
  "src/modules/tagesbericht/components/TagesberichteTeam.jsx": [
    // Z1 25.12 (Chef : « Tout doit être remis comme c'était avant ») : les Abläufe ouverts à leur place, les blocs neufs après la page (ablauf-tafel-1225.test.jsx)
    [["import { nachPlanspielAn } from \"../../zwillingNeu/ablaeufe/schalter.js\"; import AblaufTafel from \"./AblaufTafel.jsx\"; const AblaeufeNachPlanspiel = faul(() => import(\"../../zwillingNeu/ablaeufe/AblaeufeHost.jsx\")); /* Z4 (23.12), clé zwilling:nach_planspiel_1223 */ const AblaufVerwaltung = faul(() => import(\"./AblaufVerwaltung.jsx\")); export const ablaufVorladen = () => AblaufVerwaltung.vorladen(); const ablaufVorlauf = () => { ablaufVorladen().catch(() => {}); };   // échec : le clic passe par faul (Grenze, rechargement)   // Z1 Q11 (13.12) : l'onglet « Abläufe » (clé tagesbericht:ablauf, jamais la première vue : Cockpit) dans SON morceau — plus de la moitié du Tagesbericht (réseau, régleur, simulations) ; chargé au premier clic sur l'onglet, aucun préchargement ; même écran une fois chargé ; `ablaufVorladen` : survol/focus de l'onglet (intention, jamais au démarrage) et bancs de rendu synchrone"],
      ["import { nachPlanspielAn } from \"../../zwillingNeu/ablaeufe/schalter.js\"; const AblaeufeNachPlanspiel = faul(() => import(\"../../zwillingNeu/ablaeufe/AblaeufeHost.jsx\")); /* Z4 (23.12), clé zwilling:nach_planspiel_1223 */ const AblaufVerwaltung = faul(() => import(\"./AblaufVerwaltung.jsx\")); export const ablaufVorladen = () => AblaufVerwaltung.vorladen(); const ablaufVorlauf = () => { ablaufVorladen().catch(() => {}); };   // échec : le clic passe par faul (Grenze, rechargement)   // Z1 Q11 (13.12) : l'onglet « Abläufe » (clé tagesbericht:ablauf, jamais la première vue : Cockpit) dans SON morceau — plus de la moitié du Tagesbericht (réseau, régleur, simulations) ; chargé au premier clic sur l'onglet, aucun préchargement ; même écran une fois chargé ; `ablaufVorladen` : survol/focus de l'onglet (intention, jamais au démarrage) et bancs de rendu synchrone"]],
    [["      {reiter === \"cockpit\" ? <WocheLesen /> : null}{reiter === \"cockpit\" ? <UebersichtLage fehlerHeute={heuteR.fehler || null} heute={heute} heuteDaten={heuteDaten} gesehen={gesehen} gesamt={gesamt} periode={p.label} gesten={premiumGesten} /> : null}"],
      ["      {reiter === \"cockpit\" ? <><WocheLesen /><V2Modi /></> : null}{reiter === \"cockpit\" ? <UebersichtLage fehlerHeute={heuteR.fehler || null} heute={heute} heuteDaten={heuteDaten} gesehen={gesehen} gesamt={gesamt} periode={p.label} gesten={premiumGesten} /> : null}"]],
    [["      {reiter === \"ablauf\" ? <LageAus lage={ablaufLage(lagen.ablauf)} /> : null}"],
      ["      {reiter === \"ablauf\" && !nachPlanspielAn() ? <LageAus lage={ablaufLage(lagen.ablauf)} /> : null}"]],
    [["          <CockpitKacheln heute={heute} onVertretung={() => waehlen(\"vertretung\")} onStamm={() => { setSignaleOffen(true); waehlen(\"stamm\"); }} vorratWelt={vorratWelt} drole={drole} /><V2Modi />{/* 25.12 (Chef) : ce qu'une clé ajoute vient après la page d'avant ; au-dessus, il poussait la semaine, « Heute » et les Kennzahlen 1 300 px plus bas */}</> : null}"],
      ["          <CockpitKacheln heute={heute} onVertretung={() => waehlen(\"vertretung\")} onStamm={() => { setSignaleOffen(true); waehlen(\"stamm\"); }} vorratWelt={vorratWelt} drole={drole} /></> : null}"]],
    [["        {reiter === \"ablauf\" ? <AblaufTafel neu={nachPlanspielAn() ? <AblaeufeNachPlanspiel heute={heute} onVertretung={() => waehlen(\"vertretung\")} /> : null}><AblaufVerwaltung heute={heute} {...(ablaufProps || {})} onLage={melden.ablauf} /></AblaufTafel> : null}"],
      ["        {reiter === \"ablauf\" ? nachPlanspielAn() ? <AblaeufeNachPlanspiel heute={heute} onVertretung={() => waehlen(\"vertretung\")} weiteres={() => <AblaufVerwaltung heute={heute} {...(ablaufProps || {})} onLage={melden.ablauf} />} /> : <AblaufVerwaltung heute={heute} {...(ablaufProps || {})} onLage={melden.ablauf} /> : null}"]],
    [["        {reiter === \"ablauf\" && <AblaufTafel neu={nachPlanspielAn() ? <AblaeufeNachPlanspiel heute={heute} onVertretung={() => waehlen(\"vertretung\")} /> : null}><AblaufVerwaltung heute={heute} /></AblaufTafel>}"],
      ["        {reiter === \"ablauf\" && (nachPlanspielAn() ? <AblaeufeNachPlanspiel heute={heute} onVertretung={() => waehlen(\"vertretung\")} weiteres={() => <AblaufVerwaltung heute={heute} />} /> : <AblaufVerwaltung heute={heute} />)}"]],
    [["import UebersichtLage, { LageAus, StammLage } from \"./DigZwLage.jsx\";   import { V2Modi } from \"../../v2/ansicht/zwilling/V2Zwilling.jsx\"; import { WocheLesen } from \"../ruhigeSignale1223.jsx\";   /* LOT D-2 (fenêtre P) : concept:v2_ecran_modi_1218 — AUS : rien */"],
      ["import UebersichtLage, { LageAus, StammLage } from \"./DigZwLage.jsx\";   import { V2Modi } from \"../../v2/ansicht/zwilling/V2Zwilling.jsx\";   /* LOT D-2 (fenêtre P) : concept:v2_ecran_modi_1218 — AUS : rien */"]],
    [["      {reiter === \"cockpit\" ? <><WocheLesen /><V2Modi /></> : null}{reiter === \"cockpit\" ? <UebersichtLage fehlerHeute={heuteR.fehler || null} heute={heute} heuteDaten={heuteDaten} gesehen={gesehen} gesamt={gesamt} periode={p.label} gesten={premiumGesten} /> : null}"],
      ["      {reiter === \"cockpit\" ? <V2Modi /> : null}{reiter === \"cockpit\" ? <UebersichtLage fehlerHeute={heuteR.fehler || null} heute={heute} heuteDaten={heuteDaten} gesehen={gesehen} gesamt={gesamt} periode={p.label} gesten={premiumGesten} /> : null}"]],
  ],
  // MA-TELEFON (23.12, ordre du Chef 19:40) : ma:platz_1223, l'information descend
  "src/modules/ma-design/MaHeute.jsx": [
    ...MA_KNOEPFE_PAARE.map(([neu, alt]) => [[neu], [alt]]),   // MA-TELEFON (24.12, ordre du Chef 23:08) : le bouton de chaque chose qui attend
    [["  const breit = useBreit(), platz = !breit && maPlatzAn(), [standUnten, setStandUnten] = useState(null), [nachOffen, setNachOffen] = useState(null);   // ma:platz_1223 : l'information en bas"],
      ["  const breit = useBreit();"]],
    [["  const stand = maEinfachAn() && !nurLesen ? <DeinStandKette q={q} name={name} zeit={zeit} lage={lage} zurUnterschrift={zurUnterschrift} aushaenge={aushaengeListe} fgListe={fgQ.isSuccess && fgAlleGelesen ? fgAlle || [] : undefined} jetzt={jetztZeile} nurLesen={nurLesen} offen={{ liste, gelesen }} platz={platz} unten={standUnten} danach={nachOffen} /> : null;   // HF5 bis (13.12) : sa chaîne (concept ch. 6) + la seule prochaine action ; `offen` (planspiel:ville_terrain_1222) : la même liste que « Noch offen », lue seulement clé AN"],
      ["  const stand = maEinfachAn() && !nurLesen ? <DeinStandKette q={q} name={name} zeit={zeit} lage={lage} zurUnterschrift={zurUnterschrift} aushaenge={aushaengeListe} fgListe={fgQ.isSuccess && fgAlleGelesen ? fgAlle || [] : undefined} jetzt={jetztZeile} nurLesen={nurLesen} offen={{ liste, gelesen }} /> : null;   // HF5 bis (13.12) : sa chaîne (concept ch. 6) + la seule prochaine action ; `offen` (planspiel:ville_terrain_1222) : la même liste que « Noch offen », lue seulement clé AN"]],
    // josan:zwilling_eins_1223 (« Morgen » dès 16 h, AUS : null), « nicht gelesen » d'A3 et ma:platz_1223, sur la même ligne
    [["  /* josan:zwilling_eins_1223 : « Morgen » dès 16 h, juste après « Noch offen » (MA-1 24.12, l'ordre du 22.12. en haut) ; AUS : null */ const morgenKarte = abend ? abend({ gelesen: !!gelesen && Array.isArray(alle), anzahl: Array.isArray(alle) ? alle.length : null }) : null; const antwortFehlt = !!s0 && !V.heute && antwortenUngelesen(), held = antwortFehlt ? <>{heldKern}<AntwortenFehlen />{stand}</> : v2TerrainHeld(stand || krankT.darunter ? <>{heldKern}{krankT.darunter}{stand}</> : heldKern, { q, name, meId, zeit, onPlan, nurLesen, antraege: antraegeH, bestaetigung: MA_BESTAETIGUNG, platz });   // V2-TERRAIN (18.12) : concept:v2_ecran_terrain_1217 — AN : « Was sich für dich geändert hat » sous l'en-tête ; AUS : `held` lui-même"],
      ["  const antwortFehlt = !!s0 && !V.heute && antwortenUngelesen(), held = antwortFehlt ? <>{heldKern}<AntwortenFehlen />{stand}</> : v2TerrainHeld(stand ? <>{heldKern}{stand}</> : heldKern, { q, name, meId, zeit, onPlan, nurLesen, antraege: antraegeH, bestaetigung: MA_BESTAETIGUNG });   // V2-TERRAIN (18.12) : concept:v2_ecran_terrain_1217 — AN : « Was sich für dich geändert hat » sous l'en-tête ; AUS : `held` lui-même"]],
    [["  const leiseKern = ((onAbweichung || q) && !nurLesen) || onJosan ? <div className=\"mx-quiet\">"],
      ["  const leise = ((onAbweichung || q) && !nurLesen) || onJosan ? <div className=\"mx-quiet\">"]],
    [["    {onJosan ? <button type=\"button\" data-anker=\"heute.josan\" onClick={onJosan}><Ic n=\"spark\" />{tt(\"Frag Wily\")}</button> : null}</div> : null, leise = platz ? <><div ref={setStandUnten} data-anker=\"heute.stand-unten\" />{leiseKern}</> : leiseKern;"],
      ["    {onJosan ? <button type=\"button\" data-anker=\"heute.josan\" onClick={onJosan}><Ic n=\"spark\" />{tt(\"Frag Josan\")}</button> : null}</div> : null;"]],
    [["import { maPlatzAn } from \"../../lib/maPlatz1223.js\"; import { DeinStandKette, maEinfachAn } from \"../maHeute/components/DeinStand.jsx\"; import { v2TerrainHeld } from \"../v2/ansicht/terrain/V2TerrainMa.jsx\"; import { useBestaetigung as useBestaetigungA59 } from \"../bestaetigung/hooks.js\"; import { alleSchichtenVon as alleSchichtenVonA59, selbstAntwortErlaubt as selbstAntwortErlaubtA59 } from \"../bestaetigung/logic.js\"; const MA_BESTAETIGUNG = Object.freeze({ useBestaetigung: useBestaetigungA59, alleSchichtenVon: alleSchichtenVonA59, selbstAntwortErlaubt: selbstAntwortErlaubtA59 });   /* A59 (19.12) : la porte de la confirmation passée à V2 (V2 n'importe plus bestaetigung/logic|hooks) */   // V2-TERRAIN (18.12) : import STATIQUE, aucun chunk neuf ; AUS : rien rendu, rien lu"],
      ["import { DeinStandKette, maEinfachAn } from \"../maHeute/components/DeinStand.jsx\"; import { v2TerrainHeld } from \"../v2/ansicht/terrain/V2TerrainMa.jsx\"; import { useBestaetigung as useBestaetigungA59 } from \"../bestaetigung/hooks.js\"; import { alleSchichtenVon as alleSchichtenVonA59, selbstAntwortErlaubt as selbstAntwortErlaubtA59 } from \"../bestaetigung/logic.js\"; const MA_BESTAETIGUNG = Object.freeze({ useBestaetigung: useBestaetigungA59, alleSchichtenVon: alleSchichtenVonA59, selbstAntwortErlaubt: selbstAntwortErlaubtA59 });   /* A59 (19.12) : la porte de la confirmation passée à V2 (V2 n'importe plus bestaetigung/logic|hooks) */   // V2-TERRAIN (18.12) : import STATIQUE, aucun chunk neuf ; AUS : rien rendu, rien lu"]],
    // MA-1 (24.12) : la place de « Als Nächstes » et de « Morgen », juste après « Noch offen » (l'ordre du 22.12. en haut)
    [["    leerText=\"Nichts offen : Schichten bestätigt, nichts zu unterschreiben, alle Nachweise da.\" /><GespraechTerminHeuteKarte nurLesen={nurLesen} jetzt={zeit} />{stand ? <div ref={setNachOffen} data-anker=\"heute.nach-offen\" style={{ display: \"contents\" }} /> : null}{morgenKarte}</>;"],
      ["    leerText=\"Nichts offen : Schichten bestätigt, nichts zu unterschreiben, alle Nachweise da.\" /><GespraechTerminHeuteKarte nurLesen={nurLesen} jetzt={zeit} /></>;"]],
  ],
  // A5 lot 2 (9563903711d) : les conversations privées dans « Neu im Team »
  "src/modules/maHeute/components/NeuInTeamQuellen.jsx": [
    [["import { neuInTeamGemischt, teamUngelesenSumme } from \"../logic.js\"; import { useTeamRest } from \"../teamRest.js\"; import { usePrivatFaeden } from \"../../chat/privatFaeden.js\";"],
      ["import { neuInTeamGemischt, teamUngelesenSumme } from \"../logic.js\"; import { useTeamRest } from \"../teamRest.js\";"]],
    [["export default function NeuInTeamQuellen({ data, name, me, msgs = [], dispoUngelesen = 0, onTeam, nurLesen = false }) {"],
      ["export default function NeuInTeamQuellen({ data, name, me, msgs = [], dispoUngelesen = 0, onTeam }) {"]],
    [["  const abt = useMeineAbteilungsFaeden(name, michId, 0); const rest = useTeamRest(); const privat = usePrivatFaeden(baustellen, name, michId, { aus: !!nurLesen }).liste;   // nuit 1121 : 0 sous AUS", "  const liste = neuInTeamGemischt({ dispoMsgs: msgs, maId: michId || \"\", michId, name, abteilungen: abt, privat,"],
      ["  const abt = useMeineAbteilungsFaeden(name, michId, 0); const rest = useTeamRest();   // nuit 1121 : 0 sous AUS", "  const liste = neuInTeamGemischt({ dispoMsgs: msgs, maId: michId || \"\", michId, name, abteilungen: abt,"]],
    [["  return <NeuInTeam eintraege={liste} ungelesen={teamUngelesenSumme({ dispo: dispoUngelesen, schichten: unread, privat, abteilungen: abt, rest })} onTeam={onTeam} {...(keinFalschesGruenAn() && qs.some((q) => q && q.isError) ? { nichtGelesen: true } : {})} />;"],
      ["  return <NeuInTeam eintraege={liste} ungelesen={teamUngelesenSumme({ dispo: dispoUngelesen, schichten: unread, abteilungen: abt, rest })} onTeam={onTeam} {...(keinFalschesGruenAn() && qs.some((q) => q && q.isError) ? { nichtGelesen: true } : {})} />;"]],
  ],
  // A5 lot 2 (9563903711d) : les conversations privées, tous les fils comptés, « Im Team lesen » ouvre le fil
  "src/modules/ma-design/neuInTeamDaten.js": [
    [["import { neuInTeamGemischt, teamUngelesenSumme } from \"../maHeute/logic.js\"; import { useTeamRest } from \"../maHeute/teamRest.js\"; import { usePrivatFaeden } from \"../chat/privatFaeden.js\"; import { dossierAuditAn, dossierAuditGefallen } from \"../../lib/dossierAudit1219.js\";"],
      ["import { neuInTeamGemischt, teamUngelesenSumme } from \"../maHeute/logic.js\"; import { useTeamRest } from \"../maHeute/teamRest.js\"; import { dossierAuditAn, dossierAuditGefallen } from \"../../lib/dossierAudit1219.js\";"]],
    [["  const unread = useSchichtUnread((baustellen || []).map((b) => b.id), michId);   // A5 : TOUS ses fils, comme la pastille Team (H5) — avec six fils, la carte disait « alles gelesen » sous une pastille rouge", "  const abt = useMeineAbteilungsFaeden(name, michId, 0); const rest = useTeamRest(); const privat = usePrivatFaeden(baustellen, name, michId, { aus: !q || !!q.nurLesen }).liste; const fadenFehler = dossierAuditGefallen(offen.map((b) => \"chat:konv:\" + b.id + \"*\"));   // nuit 1121 : 0 sous AUS · fix:dossier_audit_1219 : un fil tombé passe par sGet (repli { messages: [] }, jamais isError), le registre des Lesefehler le sait ; AUS : aucune clé suivie"],
      ["  const unread = useSchichtUnread(offen.map((b) => b.id), michId);", "  const abt = useMeineAbteilungsFaeden(name, michId, 0); const rest = useTeamRest(); const fadenFehler = dossierAuditGefallen(offen.map((b) => \"chat:konv:\" + b.id + \"*\"));   // nuit 1121 : 0 sous AUS · fix:dossier_audit_1219 : un fil tombé passe par sGet (repli { messages: [] }, jamais isError), le registre des Lesefehler le sait ; AUS : aucune clé suivie"]],
    [["  const eintraege = neuInTeamGemischt({ dispoMsgs: q.msgs || [], maId: michId || \"\", michId, name, abteilungen: abt, privat, jetzt: new Date(),"],
      ["  const eintraege = neuInTeamGemischt({ dispoMsgs: q.msgs || [], maId: michId || \"\", michId, name, abteilungen: abt, jetzt: new Date(),"]],
    [["  return { eintraege, ungelesen: teamUngelesenSumme({ dispo: q.teamUngelesen || 0, schichten: unread, privat, abteilungen: abt, rest }),", "    ...(q.onTeamFaden ? { onFaden: (e) => { const z = (e && e.ziel) || {}; q.onTeamFaden(z.konvId ? { konvId: z.konvId, von: z.von } : { dispo: true }); } } : {}),   // A5 : « Im Team lesen » ouvre CE fil"],
      ["  return { eintraege, ungelesen: teamUngelesenSumme({ dispo: q.teamUngelesen || 0, schichten: unread, abteilungen: abt, rest }),"]],
  ],
  // A5 (9983052f36e) : dans une conversation neuve la bulle part avant l'Umfrage, le Termin ou la voix ; l'objet posé se relit tout de suite ; A2 lot 10 (fd2eb1a30bb), clé éteinte : la Baustelle du jour
  // 23.12 (h97b) C2-JAHRESWECHSEL : le bandeau discret sans suite, sous les feuilles (z-index)
  "src/modules/einsatzsteuerung/planWirkung/PlanWirkungBand.jsx": [
    // ZWILLING-SMART-2 (24.12, T2 lot 9, clé zwilling:folgen_vor_geste_1224, AUS : FolgenImBand rend null) : la phrase du Zwilling dans le bandeau, trois lignes
    [["import { wirkungRechnen, stundenText } from \"./wirkungRechnen.js\"; import { FolgenImBand } from \"../../zwillingFolgen/FolgenTor.jsx\";   /* T2 (24.12) : la phrase du Zwilling dans CE bandeau, clé zwilling:folgen_vor_geste_1224 (AUS : rien) */"],
      ["import { wirkungRechnen, stundenText } from \"./wirkungRechnen.js\";"]],
    [["  const aktuell = nochAktuell(stand); if (ohneFolgen({ stand, w, projekte, nichtGelesen: projekte === PROJEKTE_NICHT_GELESEN })) return <PlanWirkungStill css={CSS} aktuell={aktuell && !weg} geaendert={!aktuell} zurueck={() => { setWeg(true); planWirkungRueckgaengig(stand); }} mehr={<FolgenImBand stand={stand} />} />;"],
      ["  const aktuell = nochAktuell(stand); if (ohneFolgen({ stand, w, projekte, nichtGelesen: projekte === PROJEKTE_NICHT_GELESEN })) return <PlanWirkungStill css={CSS} aktuell={aktuell && !weg} geaendert={!aktuell} zurueck={() => { setWeg(true); planWirkungRueckgaengig(stand); }} />;"]],
    [["      <FolgenImBand stand={stand} /><ul className=\"pwb-kurz\" aria-hidden=\"true\">"],
      ["      <ul className=\"pwb-kurz\" aria-hidden=\"true\">"]],
    [["import { keinFalschesGruenAn } from \"../../../lib/keinFalschesGruen1219.js\"; import { tt } from \"../../../i18n.js\"; import { dossierAuditAn } from \"../../../lib/dossierAudit1219.js\"; import { ohneFolgen } from \"./ohneFolgen.js\"; import { PlanWirkungStill } from \"./PlanWirkungStill.jsx\";"],
      ["import { keinFalschesGruenAn } from \"../../../lib/keinFalschesGruen1219.js\"; import { tt } from \"../../../i18n.js\"; import { dossierAuditAn } from \"../../../lib/dossierAudit1219.js\";"]],
    [["  const aktuell = nochAktuell(stand); if (ohneFolgen({ stand, w, projekte, nichtGelesen: projekte === PROJEKTE_NICHT_GELESEN })) return <PlanWirkungStill css={CSS} aktuell={aktuell && !weg} geaendert={!aktuell} zurueck={() => { setWeg(true); planWirkungRueckgaengig(stand); }} />;"],
      ["  const aktuell = nochAktuell(stand);"]],
  ],
  "src/modules/chat/components/MaChatSchichten.jsx": [
    // 23.12 (h97b) f141f9e30a0 : des noms pour le lecteur d'écran
    [["                    <button aria-label={tt(\"Bearbeiten\")} className=\"linkbtn\" data-anker={\"ma-chat.nachricht-bearbeiten.\" + m.id} title={tt(\"Bearbeiten\")}"],
      ["                    <button className=\"linkbtn\" data-anker={\"ma-chat.nachricht-bearbeiten.\" + m.id} title={tt(\"Bearbeiten\")}"]],
    [["                    <button aria-label={tt(\"Löschen\")} className=\"linkbtn\" data-anker={\"ma-chat.nachricht-zurueckziehen.\" + m.id} title={tt(\"Löschen\")}"],
      ["                    <button className=\"linkbtn\" data-anker={\"ma-chat.nachricht-zurueckziehen.\" + m.id} title={tt(\"Löschen\")}"]],
    [["          <button aria-label={tt(\"Anträge & Belege\")} className=\"linkbtn no-print\" data-anker=\"ma-chat.antraege\" aria-expanded={blatt}"],
      ["          <button className=\"linkbtn no-print\" data-anker=\"ma-chat.antraege\" aria-expanded={blatt}"]],
    [["        <button aria-label={vollbild ? tt(\"Vollbild verlassen\") : tt(\"Vollbild\")} className=\"linkbtn no-print\" data-anker=\"ma-chat.vollbild\" aria-pressed={vollbild}"],
      ["        <button className=\"linkbtn no-print\" data-anker=\"ma-chat.vollbild\" aria-pressed={vollbild}"]],
    [["import { UmfrageKarte, UmfrageErstellen } from \"./ChatUmfrage.jsx\"; import { useUmfragen } from \"../useUmfragen.js\"; import { neueUmfrageId, umfrageText } from \"../umfragen.js\"; import { mitFaden } from \"../fadenZuerst.js\";"],
      ["import { UmfrageKarte, UmfrageErstellen } from \"./ChatUmfrage.jsx\"; import { useUmfragen } from \"../useUmfragen.js\"; import { neueUmfrageId, umfrageText } from \"../umfragen.js\";"]],
    [["      <MaEinreichen tt={tt} nurLesen={nurLesen} plan={{ data, name, maId: michId || \"\" }} onWahl={oeffneEinreichen}"],
      ["      <MaEinreichen tt={tt} nurLesen={nurLesen} onWahl={oeffneEinreichen}"]],
    [["  const [objekte, setObjekte] = useState(0);   // A5 (23.12) : +1 après chaque objet posé — la carte se relit tout de suite, pas 30 s plus tard", "  const um = useUmfragen(aktiv.konvId, { aus: !aktiv.konvId || !konv.list.length, stand: konv.list.length + objekte, ichName: name, nurLesen,   // MJ-V2"],
      ["  const um = useUmfragen(aktiv.konvId, { aus: !aktiv.konvId || !konv.list.length, stand: konv.list.length, ichName: name, nurLesen,   // MJ-V2"]],
    [["  const ter = useTermine(aktiv.konvId, { aus: !aktiv.konvId || !konv.list.length, stand: konv.list.length + objekte, ichName: name, nurLesen,   // MJ-V3"],
      ["  const ter = useTermine(aktiv.konvId, { aus: !aktiv.konvId || !konv.list.length, stand: konv.list.length, ichName: name, nurLesen,   // MJ-V3"]],
    [["    // A5 (23.12) : dans une conversation neuve, la bulle d'abord — le serveur refuse l'objet d'un fil qui n'existe pas (fadenZuerst.js).", "    const r = await mitFaden(aktiv.konvId, { anlegen: () => um.anlegen(id, wert), senden: () => konv.senden({ text: umfrageText(wert.frage, wert.optionen), umfrageId: id,"],
      ["    await um.anlegen(id, wert);", "    const r = await konv.senden({ text: umfrageText(wert.frage), umfrageId: id,"]],
    [["      sendeSchluessel: \"umfrage:\" + id }, { nurLesen }) });"],
      ["      sendeSchluessel: \"umfrage:\" + id }, { nurLesen });"]],
    [["    umfrageIdRef.current = null; setUmfrageNeu(false); setUmfrageFehlerText(\"\"); setObjekte((n) => n + 1);"],
      ["    umfrageIdRef.current = null; setUmfrageNeu(false); setUmfrageFehlerText(\"\");"]],
    [["    const ablegen = async () => { try { await spracheRepository.ablegen(aktiv.konvId, id, { blob: e.blob, mime: e.mime, dauerMs, welle }); }"],
      ["    try { await spracheRepository.ablegen(aktiv.konvId, id, { blob: e.blob, mime: e.mime, dauerMs, welle }); }"]],
    [["    } };", "    const r = await mitFaden(aktiv.konvId, { anlegen: ablegen, senden: () => konv.senden({ text: spracheText(dauerMs), sprache: { id, dauerMs, welle },"],
      ["    }", "    const r = await konv.senden({ text: spracheText(dauerMs), sprache: { id, dauerMs, welle },"]],
    [["      sendeSchluessel: \"sprache:\" + id }, { nurLesen }) });"],
      ["      sendeSchluessel: \"sprache:\" + id }, { nurLesen });"]],
    [["    const r = await mitFaden(aktiv.konvId, { anlegen: () => ter.anlegen(id, wert), senden: () => konv.senden({ text: terminText(wert.titel, wert.beginn), terminId: id,"],
      ["    await ter.anlegen(id, wert);", "    const r = await konv.senden({ text: terminText(wert.titel, wert.beginn), terminId: id,"]],
    [["      sendeSchluessel: \"termin:\" + id }, { nurLesen }) });"],
      ["      sendeSchluessel: \"termin:\" + id }, { nurLesen });"]],
    [["    terminIdRef.current = null; setTerminNeu(false); setUmfrageFehlerText(\"\"); setObjekte((n) => n + 1);"],
      ["    terminIdRef.current = null; setTerminNeu(false); setUmfrageFehlerText(\"\");"]],
    // SRV1 (15930535216, déjà en production) : rien demandé au serveur pour un fil sans message ; défait APRÈS les lignes d'A5 ci-dessus
    [["  const statusVon = useFadenStatus(aktiv.konvId, { aus: !aktiv.konvId || !konv.list.length, stand: konv.list.length });   // B.ma2 t-1 ; SRV1 (23.12) : un fil sans message n'existe pas encore au serveur (403) et n'a ni Status, ni Umfrage, ni Termin : rien n'est demandé"],
      ["  const statusVon = useFadenStatus(aktiv.konvId, { aus: !aktiv.konvId, stand: konv.list.length });   // B.ma2 t-1"]],
    [["  const um = useUmfragen(aktiv.konvId, { aus: !aktiv.konvId || !konv.list.length, stand: konv.list.length, ichName: name, nurLesen,   // MJ-V2"],
      ["  const um = useUmfragen(aktiv.konvId, { aus: !aktiv.konvId, stand: konv.list.length, ichName: name, nurLesen,   // MJ-V2"]],
    [["  const ter = useTermine(aktiv.konvId, { aus: !aktiv.konvId || !konv.list.length, stand: konv.list.length, ichName: name, nurLesen,   // MJ-V3"],
      ["  const ter = useTermine(aktiv.konvId, { aus: !aktiv.konvId, stand: konv.list.length, ichName: name, nurLesen,   // MJ-V3"]],
  ],
  // A5 (9983052f36e) : on vote et on dit oui dans le fil de tous les jours
  "src/modules/maTeamB1/TeamFil.jsx": [
    [["//  DÉCIDÉ : CRÉER une Umfrage ou un Termin, Korrektur/Zurückziehen et la feuille « Anträge & Belege » restent dans"],
      ["//  DÉCIDÉ : Umfrage, Termin, Sprachnachricht, Korrektur/Zurückziehen et la feuille « Anträge & Belege » restent dans"]],
    [["import \"./team-sprache.css\";", "// A5 (23.12) : la carte d'une Umfrage / d'un Termin se touche ICI — avant, la bulle ne montrait que « 📊 Umfrage: … », sans réponse à toucher", "// (il fallait deviner « Alle Funktionen »). Mêmes cartes, mêmes crochets que ChatFil ; créer reste dans « Alle Funktionen ».", "import { UmfrageKarte } from \"../chat/components/ChatUmfrage.jsx\"; import { useUmfragen } from \"../chat/useUmfragen.js\";", "import { TerminKarte } from \"../chat/components/ChatTermin.jsx\"; import { useTermine } from \"../chat/useTermine.js\";"],
      ["import \"./team-sprache.css\";"]],
    [["  && a.um === b.um && a.ter === b.ter && a.rk.aus === b.rk.aus && a.rk.gesten === b.rk.gesten && a.rk.waehlen === b.rk.waehlen"],
      ["  && a.rk.aus === b.rk.aus && a.rk.gesten === b.rk.gesten && a.rk.waehlen === b.rk.waehlen"]],
    [["const TeamFilNachricht = memo(function TeamFilNachricht({ m, mine, zu, rk, tt, onOpen, um = null, ter = null, gesten = null, onKarte = null, kvKey }) {"],
      ["const TeamFilNachricht = memo(function TeamFilNachricht({ m, mine, zu, rk, tt, onOpen }) {"]],
    [["        <span className=\"mx-txt\">{m.sprache && m.sprache.id ? <SpracheInhalt m={m} tt={tt} /> : m.zurueckgezogen ? tt(\"Gelöscht\")", "          : um ? <UmfrageKarte um={um} tt={tt} gesperrt={zu} onWaehlen={gesten.waehlen} onSchliessen={gesten.schliessen} />", "          : ter ? <TerminKarte termin={ter} tt={tt} gesperrt={zu} onZusagen={gesten.zusagen} onAbsagen={gesten.absagen} /> : <NachrichtText text={m.text} tt={tt} />}</span>{!zu && onKarte && !um && !ter && (m.umfrageId || m.terminId) ? <button type=\"button\" className=\"mx-btn line sm\" data-anker=\"ma-team-b1.karte-antworten\" onClick={onKarte}>{tt(m.umfrageId ? \"Abstimmen\" : \"Zusagen\")}</button> : null}"],
      ["        <span className=\"mx-txt\">{m.sprache && m.sprache.id ? <SpracheInhalt m={m} tt={tt} /> : m.zurueckgezogen ? tt(\"Gelöscht\") : <NachrichtText text={m.text} tt={tt} />}</span>"]],
    [["  const anzahl = konv.list.length; const spr = activeLocale();", "  // A5 : lues seulement si le fil porte une Umfrage / un Termin (sinon aucune requête) ; un refus se dit sous le fil", "  const objektFehler = (e) => setHinweis(\"fehler:\" + (e && e.code === \"42501\" ? \"Dafür fehlt die Berechtigung.\" : \"Das hat nicht geklappt — bitte erneut versuchen.\"));", "  const um = useUmfragen(aktiv.konvId, { aus: !konv.list.some((m) => m.umfrageId), stand: anzahl, ichName: name, nurLesen, onFehler: objektFehler });", "  const ter = useTermine(aktiv.konvId, { aus: !konv.list.some((m) => m.terminId), stand: anzahl, ichName: name, nurLesen, onFehler: objektFehler });", "  const gesten = { waehlen: um.waehlen, schliessen: um.schliessen, zusagen: ter.zusagen, absagen: ter.absagen };"],
      ["  const anzahl = konv.list.length; const spr = activeLocale();"]],
    [["          return <TeamFilNachricht key={m.id} m={m} mine={mine} zu={gesperrt || !!m.zurueckgezogen} rk={rk} tt={tt} spr={spr} onOpen={setVorschau}", "            um={m.umfrageId ? um.von(m.umfrageId) : null} ter={m.terminId ? ter.von(m.terminId) : null} gesten={gesten} onKarte={onVoll} kvKey={\"chat:konv:\" + aktiv.konvId} />;"],
      ["          return <TeamFilNachricht key={m.id} m={m} mine={mine} zu={gesperrt || !!m.zurueckgezogen} rk={rk} tt={tt} spr={spr} onOpen={setVorschau} />;"]],
  ],
  // A5 lot 9 (69db723a635) : la cloche à l'Einsatzleitung ; lot 12 (01c36446730) : une cloche se ferme quand son affaire est réglée. Clés éteintes
  "src/modules/maTeamB1/DispoFaden.jsx": [
    [["    const absage = (absageZurueckAn() || erledigtSiebenAn()) && istAbsageNachricht(m); const merk = {};"],
      ["    const absage = absageZurueckAn() && istAbsageNachricht(m); const merk = {};"]],
    [["import { dispoNachricht, alsGelesen, themaAbteilung, quittungFaellig, darfAendern, bearbeiten, loeschen, aendernGeste, GESPEICHERT_OFFLINE, offline, dispoSenden, fadenGlockenOffen, glockenLesen } from \"./dispoFaden.js\"; import { erledigtSiebenAn, problemGlockeWeg } from \"../notifications/erledigtSieben1223.js\"; import { maNachrichtLaeuten, maNachrichtWeg } from \"../notifications/maNachrichtGlocke.js\";"],
      ["import { dispoNachricht, alsGelesen, themaAbteilung, quittungFaellig, darfAendern, bearbeiten, loeschen, aendernGeste, GESPEICHERT_OFFLINE, offline, dispoSenden, fadenGlockenOffen, glockenLesen } from \"./dispoFaden.js\";"]],
    [["    await dispoSenden({ n, setMsgs, sperre: sendet, nachher: () => {", "      maNachrichtLaeuten(n);   // A5 : cloche à l'Einsatzleitung (glocke:ma_nachricht_buero_1223, AUS : rien)"],
      ["    await dispoSenden({ n, setMsgs, sperre: sendet, nachher: () => {"]],
    [["    if (r.ok && zitat && zitat.id === m.id) setZitat(null);   // mod-mateam 3 : on ne répond pas à un message qu'on vient de supprimer", "    if (r.ok) { maNachrichtWeg([m]); problemGlockeWeg(m); }"],
      ["    if (r.ok && zitat && zitat.id === m.id) setZitat(null);   // mod-mateam 3 : on ne répond pas à un message qu'on vient de supprimer"]],
  ],
  // A3 lots 2 et 4 (7bbb85cc5de, 0e2e1334ea1) : motifs réservés, heure des check-ins
  "src/modules/antraege/components/SonstigeAntraegeBereich.jsx": [
    // une durée se dit en mots (« 45 Minuten »), plus « +45′ »
    [["  ANTRAG_TYP, typInfo, statusInfo, zustaendigFuer, antraegeFuer, kannBearbeiten, sichtbarTyp, puenktlichkeitInfo, dauerWort,"],
      ["  ANTRAG_TYP, typInfo, statusInfo, zustaendigFuer, antraegeFuer, kannBearbeiten, sichtbarTyp, puenktlichkeitInfo,"]],
    [["                    <span className={\"kf-chip \" + pi.farbe}>{tt(pi.label)}{c.minuten > 0 ? ` · ${dauerWort(c.minuten)}` : \"\"}</span></div>"],
      ["                    <span className={\"kf-chip \" + pi.farbe}>{tt(pi.label)}{c.minuten > 0 ? ` +${c.minuten}′` : \"\"}</span></div>"]],
    [["import { dateLabel, berlinZeit } from \"../../../lib/dates.js\"; import { useTauschAutoUmsetzen } from \"../../autopilotPlanung/tauschAuto.js\";   // AUTO-PLAN lot 2 (14.12) : autopilot:plan_1214 + zwilling:autopilot_1214 (AUS : rien)"],
      ["import { dateLabel } from \"../../../lib/dates.js\"; import { useTauschAutoUmsetzen } from \"../../autopilotPlanung/tauschAuto.js\";   // AUTO-PLAN lot 2 (14.12) : autopilot:plan_1214 + zwilling:autopilot_1214 (AUS : rien)"]],
    [["const tagLbl = (iso) => (iso ? dateLabel(new Date(iso)) : \"—\"); const zeitLbl = (iso) => (iso ? berlinZeit(iso) : \"—\");   // A3 23.12 : un check-in est une HEURE (de Berlin), pas un jour"],
      ["const tagLbl = (iso) => (iso ? dateLabel(new Date(iso)) : \"—\");"]],
    [["    let f; try { f = await getFile(a.dateiId); } catch (e) { return toast && toast(tt((e && e.message) || \"Datei konnte nicht geladen werden\"), \"err\"); }", "    if (!f) { setDateiGeprueft(true); return toast && toast(tt(\"Datei nicht gefunden — Entscheidung ohne Dokument möglich\"), \"warn\"); }   // A3-PERSONAL 23.12 : comme l'AU (App.jsx openAU), une pièce perdue ne bloque plus la décision pour toujours"],
      ["    const f = await getFile(a.dateiId);", "    if (!f) return toast && toast(tt(\"Datei nicht gefunden\"), \"err\");"]],
    [["                <div className=\"kf-item-z\"><span>🕒 {zeitLbl(zeit)}</span></div>"],
      ["                <div className=\"kf-item-z\"><span>🕒 {tagLbl(zeit)}</span></div>"]],
    [["                  <div className=\"kf-item-z\"><span>🕒 {zeitLbl(c.am)}</span>"],
      ["                  <div className=\"kf-item-z\"><span>🕒 {tagLbl(c.am)}</span>"]],
    [["                      ↩ {zeitLbl(k.amAlt)} → {zeitLbl(k.amNeu)} — {k.grund}"],
      ["                      ↩ {tagLbl(k.amAlt)} → {tagLbl(k.amNeu)} — {k.grund}"]],
  ],
  // A4 (5c8c391b2d1) : la voiture attribuée pour une période se dit
  "src/modules/fuhrpark/components/FahrzeugAkte.jsx": [
    // MA-1 (24.12, ordre de COORD4 : les petits Verlauf) : lecture tombée → « Erneut laden », et seulement les nouvelles lignes, toutes les 30 s
    [["    {alle && alle.unvollstaendig && !gefallen && <p className=\"hint\">{tt(\"Journal unvollständig — Quelle nur teilweise gelesen.\")}</p>}"],
      ["    {alle && alle.unvollstaendig && <p className=\"hint\">{tt(\"Journal unvollständig — Quelle nur teilweise gelesen.\")}</p>}"]],
    [["import { useQuery, useQueryClient } from \"@tanstack/react-query\";"],
      ["import { useQuery } from \"@tanstack/react-query\";"]],
    [["import { verlaufListe } from \"../../../lib/verlauf.js\"; import { VerlaufFrisch, dazu, istGefallen } from \"../../verlauf/frisch.js\"; import { LeseFehlerHinweis } from \"../../../components/LeseFehler.jsx\";"],
      ["import { verlaufListe } from \"../../../lib/verlauf.js\";"]],
    [["  const alle = q.data, qc = useQueryClient(), gefallen = q.isError || istGefallen(alle);"],
      ["  const alle = q.data;"]],
    [["    {q.isError && <p className=\"hint\">{tt(\"nicht gemessen\")}</p>}", "    {gefallen && <LeseFehlerHinweis fehler className=\"hint\" text={tt(\"Journal unvollständig — es konnte nicht gelesen werden.\")} onErneut={q.refetch} />}", "    <VerlaufFrisch domaene=\"fuhrpark\" liste={alle} gefallen={gefallen} bereit={!q.isFetching} neuLesen={q.refetch} mehr={(z) => qc.setQueryData([\"eventlog\", \"fuhrpark\"], (l) => dazu(l || [], z))} />"],
      ["    {q.isError && <p className=\"hint\">{tt(\"nicht gemessen\")}</p>}"]],
    [["import { berlinTag, heuteIso } from \"../../../lib/dates.js\";"],
      ["import { berlinTag } from \"../../../lib/dates.js\";"]],
    [["import { fahrtenJeFahrzeug, fahrzeugNutzungssperre, fahrzeugWarnung, befristetZugeordnet } from \"../logic.js\";"],
      ["import { fahrtenJeFahrzeug, fahrzeugNutzungssperre, fahrzeugWarnung } from \"../logic.js\";"]],
    [["  const oeffne = (x) => setOffen(x); const befristet = befristetZugeordnet(fp.zuordnungen, f, heuteIso());   // A4 23.12"],
      ["  const oeffne = (x) => setOffen(x);"]],
    [["        <div className=\"fz-akte-kachel\"><span>{tt(\"Fahrer laut Fuhrpark\")}</span><b>{f.mitarbeiterId ? maName(f.mitarbeiterId) || \"—\" : befristet ? tt(\"kein fester Fahrer\") : tt(\"frei\")}</b>{befristet && <small>{tt(\"bis\")} {datumDe(befristet.bis)}: {befristet.name || maName(befristet.maId) || tt(\"eine Person\")}</small>}</div>"],
      ["        <div className=\"fz-akte-kachel\"><span>{tt(\"Fahrer laut Fuhrpark\")}</span><b>{f.mitarbeiterId ? maName(f.mitarbeiterId) || \"—\" : tt(\"frei\")}</b></div>"]],
  ],
});

/** Train 48 (25.12.), des morceaux de ligne, retirés AVANT les lignes ci-dessus ; chacun seulement s'il est là exactement une fois, sinon l'écart reste rouge.
 *  Kraftstoff (d118abb4281, ordre du Chef) : la semaine du haut vaut dans chaque onglet ; Fuhrpark (9966d0f9fc2) : « ohne Kennzeichen », plus jamais « undefined ». */
const ZUG48 = Object.freeze({
  "src/modules/kraftstoff/components/KraftstoffLeitstand.jsx": KOPFWOCHE_KF,
  "src/modules/kraftstoff/components/LeitstandRueckzahlungen.jsx": [
    ["import KopfWocheZeile from \"./KopfWocheZeile.jsx\"; ", ""],
    ["({ wochenFilter = null, lt,", "({ lt,"],
    ["  // 25.12.2026 (Chef) : die Woche im Kopf ordnet die vier Listen ; die Zahlen in den Titeln zählen weiter alles.\n  const nurWoche = (liste, datum) => (wochenFilter ? wochenFilter.nur(liste, datum) : liste);\n  const zeigen = { faelle: nurWoche(faelle, (f) => anfrageZeitpunkt(f.anfrage)), differenzen: nurWoche(differenzen, (d) => anfrageZeitpunkt(d.anfrage)),\n    offene: nurWoche(offene, (r) => r.createdAt), erledigt: nurWoche(erledigt, (r) => r.erledigtAm || r.createdAt) };\n  const summe = (o) => o.faelle.length + o.differenzen.length + o.offene.length + o.erledigt.length;\n\n", ""],
    ["      <KopfWocheZeile filter={wochenFilter} n={summe(zeigen)} von={summe({ faelle, differenzen, offene, erledigt })} />\n", ""],
    ["{zeigen.faelle.map(", "{faelle.map("],
    ["{zeigen.differenzen.map(", "{differenzen.map("],
    ["{zeigen.offene.map(", "{offene.map("],
    ["{zeigen.erledigt.map(", "{erledigt.map("],
    // A4 (2bc0e14b788, 73a9b6eb849, 25.12.) : die Folge und die beste Lösung vor jeder Geste ; FolgenTor zeigt sie nur, es ändert keinen Betrag
    ["import FolgenTor from \"../../zwillingFolgen/FolgenTor.jsx\"; import { folgeFuer } from \"../../zwillingFolgen/folge.js\";   // A4 25.12 : die Folge vor jeder Geste\n", ""],
    [" folgen: folgeFuer(\"kf_fehlt\", { a: { id: r.anfrageId || r.id, maId: r.maId, name: r.maName }, betrag: r.betrag }),", ""],
    ["{darfRevidieren && <FolgenTor geste=\"haus\" folge={folgeFuer(\"kf_zurueck\", { a: { id: f.anfrage.id, maId: f.anfrage.maId, name: f.anfrage.name }, betrag: f.betrag })} />}", ""],
    ["                <FolgenTor geste=\"haus\" folge={folgeFuer(\"kf_rueck\", { a: { id: r.anfrageId || r.id, maId: r.maId, name: r.maName }, betrag: r.betrag })} />\n", ""],
  ],
  "src/modules/fuhrpark/components/FahrzeugAkte.jsx": [
    ["${[f.kennzeichen || tt(\"ohne Kennzeichen\"), f.name].filter(Boolean).join(\" · \")}`}", "${f.kennzeichen}${f.name ? \" · \" + f.name : \"\"}`}"],
  ],
});

/** Le fichier `pfad` (texte `txt`) sans les lignes voulues de la liste. Un fichier hors de la liste revient tel quel. */
export function vorGewollt(pfad, txt) {
  for (const [neu, alt] of ZUG48[pfad] || []) if (txt.split(neu).length === 2) txt = txt.replace(neu, () => alt);
  let s = "\n" + txt + "\n";
  for (const [neu, alt] of GEWOLLT[pfad] || []) {
    const n = "\n" + neu.join("\n") + "\n", x = s.split(n);
    if (x.length !== 2) throw new Error(`NON PROUVÉ : ${pfad} : ligne voulue trouvée ${x.length - 1} fois : ${neu[0].slice(0, 80)}`);
    s = x.join("\n" + alt.join("\n") + "\n");
  }
  return s.slice(1, -1);
}
