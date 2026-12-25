// ============================================================
//  M9 (03.12) LN-STRUKTUR C — l'aide des bancs qui figent LnManagementView EN TEXTE (md5, nombre de lignes).
//  C ajoute la nouvelle structure SOUS la clé ln:struktur_1203 : chaque ajout à la vue (et, C-2, à BoxKarte : l'encart
//  « kompakt » de « Fehlend ») est une garde `strukturAn` / `kompakt` (ou l'import, ou la ligne qui la calcule).
//  lmvVorC(vue) / boxVorC(box) retirent ces ajouts, paire par paire, EXACTEMENT : les fichiers d'avant C, à l'octet.
//  Une paire qui ne se trouve pas une fois et une seule lève — un banc ne s'affaiblit jamais en silence.
//  Le banc ln-struktur-c fige le md5 des résultats (= les fichiers livrés par A) et vérifie que chaque ajout porte la garde.
//  Généré depuis le diff (A → C) ; à régénérer si C change ces fichiers.
// ============================================================
import { vorLn1208 } from "./_ln-offenbach-1208.js";   // M3-LN (08.12) : les deux lignes de ln:offenbach_signal_1208 retirées d'abord (exactes, _ln-offenbach-1208.js)
import { vorParcours } from "../../../__tests__/c2-parcours-1222/_komplemente.js";   // V2 §4.2 (concept:v2_parcours_1222, AUS) : ses ajouts exacts retirés avant de comparer
import { ONGLETS_VUE } from "./_ln-onglets-1225.js"; import { vorZielA2 } from "./_ln-ziel-a2-1223.js"; import { vorM13 } from "./_ln-format-m13.js";   // M13 format LN 04.12, décision M3
const ohne = (s, paare, wo) => {
  for (const [jetzt, vorher] of paare) {
    const n = s.split(jetzt).length - 1;
    if (n !== 1) throw new Error(`LN-STRUKTUR C (${wo}) : paire trouvée ${n} fois : ${jetzt.slice(0, 80)}`);
    s = s.replace(jetzt, () => vorher);
  }
  return s;
};
/** [la vue avec C, la vue d'avant C] — dans l'ordre de la vue. */
export const PAARE_C = Object.freeze([
 [
  "\nimport { lnStrukturAn, segAn, LN_ZONE_START, LN_SEGS_NEU, zoneVonSeg, LN_ZONEN, kopfZahlen, zuPruefenFile, tankbelegeTeilen, dossierInWoche } from \"../lnStruktur.js\"; import { eingangOffen, kwsVonDossier } from \"../eingangNavigation.js\"; import { kwVonIso } from \"../postfach.js\"; import { kwSchluessel as strukturKw } from \"../../gemeinsam/modulNavigation.js\"; import { berlinTag as strukturBerlinTag } from \"../../../lib/dates.js\"; import LnStrukturKopf, { LnStrukturReiter } from \"./LnStrukturKopf.jsx\"; import LnStrukturSicht, { KontaktZu } from \"./LnStrukturSicht.jsx\"; import { ErledigtHuelle } from \"./LnErledigt.jsx\";   /* M9 (03.12) LN-STRUKTUR C : la nouvelle structure, sous ln:struktur_1203 (AUS : rien de ceci ne se rend) */",
  ""
 ],
 [
  "\n  if (lnStrukturAn()) return <KontaktZu tel={tel} mail={mail} href={{ tel: telHref, mail: mailHref }} />;   // LN-STRUKTUR C : sous AN, le contact replié",
  ""
 ],
 [
  "\n  const strukturAn = lnStrukturAn(); const [strukturStart, setStrukturStart] = useState(strukturAn); const [strukturZahlenBand, setStrukturZahlenBand] = useState(null); if (strukturStart) { setStrukturStart(false); if (!(lnZiel && (lnZiel.key || lnZiel.unteransicht))) setSeg(LN_ZONE_START); } else if (strukturAn && segAn(seg) !== seg) setSeg(segAn(seg)); else if (!strukturAn && LN_SEGS_NEU.includes(seg)) setSeg(ordreAn ? LN_ORDRE_START : \"zeitraum\");   // LN-STRUKTUR C : sous AN, on entre sur « Zu prüfen » ; un onglet d'hier (lien, cloche, recherche) mène à son sous-onglet (segAn) ; AUS : rien",
  ""
 ],
 [
  "n ? { bereiche: strukturAn ? LN_ZONEN : ordreAn ? LN_ORDRE_GRUPPEN : LN_BEREICHE, aktiv: strukturAn ? zoneVonSeg(seg) : ordreAn ? gruppeVon(seg) : bereichVon(seg), onWahl: setSeg, da: (s) => (s !== \"dossier\" || !!dossier) && (s !== \"klassisch\" || !!klassisch), ...(strukturAn && strukturZahlenBand ? { zahlen: strukturZahlenBand } : {}) } : null);   /",
  "n ? { bereiche: ordreAn ? LN_ORDRE_GRUPPEN : LN_BEREICHE, aktiv: ordreAn ? gruppeVon(seg) : bereichVon(seg), onWahl: setSeg, da: (s) => (s !== \"dossier\" || !!dossier) && (s !== \"klassisch\" || !!klassisch) } : null);   /"
 ],
 [
  "\n  const strukturDa = (x) => (x !== \"dossier\" || !!dossier) && (x !== \"klassisch\" || !!klassisch); const strukturWocheKw = strukturAn && week && week.monday ? strukturKw(kwVonIso(strukturBerlinTag(week.monday))) : \"\"; const strukturFile = strukturAn ? zuPruefenFile({ liste: mgmt.liste || [], maAnfragen: ar.maAnfragen, dossiers: lnDossiers.lesung ? lnDossiers.lesung.dossiers : [], offen: (d) => eingangOffen(d) || (zurueck || []).includes(d), woche: week && week.tag, inWoche: (d) => dossierInWoche(kwsVonDossier(d), strukturWocheKw) }) : null; const strukturZahlen = strukturAn ? kopfZahlen({ bilanz, boxBilanz, rgBilanz, pruefenAnzahl: strukturFile.anzahl, pruefenVollstaendig: !!lnDossiers.lesung && !lnDossiers.fehler, reOffen: (mgmt.liste || []).filter((e) => (e.nachweisPflichtig ?? e.zaehlt) && e.needsRe && !e.needsLn).length, tankOffen: tankbelegeTeilen(tankbelege).aFaire }) : null; if (strukturAn && strukturZahlen) { const zb = mgmt.zaehlerLaedt ? null : { pruefen: strukturZahlen.pruefen, fehlend: strukturZahlen.fehlend, abrechnung: strukturZahlen.abrechnung };   /* revue C-3 ② : pendant le chargement, aucune pastille */ if (JSON.stringify(zb) !== JSON.stringify(strukturZahlenBand)) setStrukturZahlenBand(zb); }   /* C-3 : les compteurs « à faire » des onglets de la bande */   // LN-STRUKTUR C : la file (un document une fois) et les quatre chiffres ; AUS : rien n'est calculé",
  ""
 ],
 [
  "t BoxCard = (box, kompakt = false) => boxKarte(box, { CHIP, ContactActions, QuelleChip, aBis, aVon, alleSenden, alleStart, alleZiel, anrBis, anrImZeitraum, anrSenden, anrStart, anrVal, anrVon, anrZiel, ansicht, boxHatUpload, boxLaeuft, boxZielKey, boxZuGrund, boxZuordZiel, boxZuordnenSenden, boxZuordnenStart, boxen, darfEntscheidungZurueck, data, drole, lnState, lnUploadStart, mBis, mVon, mgmt, offeneAnfrage, setABis, setAVon, setAlleZiel, setAnrBis, setAnrImZeitraum, setAnrVal, setAnrVon, setAnrZiel, setBoxLaeuft, setBoxZielKey, setBoxZuordZiel, setDcBox, setMBis, setMVon, setZeitraumZiel, setZrZurueckGrund, setZrZurueckZiel, toast, wTage, zeigDateien, zeigLn, zeitraumManuellSenden, zeitraumManuellStart, zeitraumZiel, zrZurueckGrund, zrZurueckZiel, kompakt });",
  "t BoxCard = (box) => boxKarte(box, { CHIP, ContactActions, QuelleChip, aBis, aVon, alleSenden, alleStart, alleZiel, anrBis, anrImZeitraum, anrSenden, anrStart, anrVal, anrVon, anrZiel, ansicht, boxHatUpload, boxLaeuft, boxZielKey, boxZuGrund, boxZuordZiel, boxZuordnenSenden, boxZuordnenStart, boxen, darfEntscheidungZurueck, data, drole, lnState, lnUploadStart, mBis, mVon, mgmt, offeneAnfrage, setABis, setAVon, setAlleZiel, setAnrBis, setAnrImZeitraum, setAnrVal, setAnrVon, setAnrZiel, setBoxLaeuft, setBoxZielKey, setBoxZuordZiel, setDcBox, setMBis, setMVon, setZeitraumZiel, setZrZurueckGrund, setZrZurueckZiel, toast, wTage, zeigDateien, zeigLn, zeitraumManuellSenden, zeitraumManuellStart, zeitraumZiel, zrZurueckGrund, zrZurueckZiel });"
 ],
 [
  "mt > order) */} {strukturAn ? <LnStrukturKopf wocheTag={week && week.tag} zahlen={strukturZahlen} laedt={!!mgmt.zaehlerLaedt} seg={seg} onWahl={setSeg} da={strukturDa} band={lnBandAn} /> : <LnKopf wocheTag={week && week.tag} bilanz={bilanz} boxBilanz={boxBilanz} zuPruefen={arZp.hier} onSchritt={setSeg} onAnmahnen={() => mgmt.anmahnen()} laedt={!!mgmt.zaehlerLaedt} mitRe={kopfAn} />}",
  "mt > order) */} <LnKopf wocheTag={week && week.tag} bilanz={bilanz} boxBilanz={boxBilanz} zuPruefen={arZp.hier} onSchritt={setSeg} onAnmahnen={() => mgmt.anmahnen()} laedt={!!mgmt.zaehlerLaedt} mitRe={kopfAn} />"
 ],
 [
  "0 && !kopfAn && !strukturAn &&   /* LN-ORDRE W1",
  "0 && !kopfAn &&   /* LN-ORDRE W1"
 ],
 [
  "      {!strukturAn && fehltAndereWoche",
  "      {fehltAndereWoche"
 ],
 [
  "        </div>}{!strukturAn && <LnPlanLuecken data={data} />}",
  "        </div>}<LnPlanLuecken data={data} />"
 ],
 [
  "      {!strukturAn && <LnPruefPanel liste={mgmt.liste || []} alleWochen={mgmt.alleWochenListe || mgmt.liste || []} />}",
  "      <LnPruefPanel liste={mgmt.liste || []} alleWochen={mgmt.alleWochenListe || mgmt.liste || []} />"
 ],
 [
  "      {!strukturAn && (lnDossiers.fehl",
  "      {(lnDossiers.fehl"
 ],
 [
  "lle und KW. */} {!strukturAn && <MaAnfragen nav={arNav} anfragen={ar.maAnfragen} titel=\"Neue LN von Mitarbeitern\" einheit={[\"Nachweis\", \"Nachweise\"]} leer=\"Kein neuer Leistungsnachweis von Mitarbeitern offen.\" />}",
  "lle und KW. */} <MaAnfragen nav={arNav} anfragen={ar.maAnfragen} titel=\"Neue LN von Mitarbeitern\" einheit={[\"Nachweis\", \"Nachweise\"]} leer=\"Kein neuer Leistungsnachweis von Mitarbeitern offen.\" />"
 ],
 [
  "    {!kopfAn && !strukturAn && <div className=\"",
  "    {!kopfAn && <div className=\""
 ],
 [
  "BandAn ? null : strukturAn ? null /* C-3 : les zones sont la barre ModulBereiche de LnStrukturKopf */ : <LnBereiche aktiv={ordreAn ? gruppeVon(seg) : bereichVon(seg)} gruppen={ordreAn ? LN_ORDRE_GRUPPEN : undefined} erster={ordreAn ? ersterOrdreReiter : undefined} onWahl={setSeg} reiterLabel={LN_REITER_LABEL} da={(s) => (s !== \"dossier\" || !!dossier) && (s !== \"klassisch\" || !!klassisch)} zahlen={(ordreAn ? ordreZahlen : bereichZahlen)({ zuPruefen: arZp.hier, ohneLn: boxBilanz.ohneLn || 0, rechnungen: (rgBilanz.vorschlag || 0) + (rgBilanz.manuell || 0), tankbelege: tankbelege.filter((b) => !b.zugeordnet).length })} />} {strukturAn ? <LnStrukturReiter seg={seg} setSeg={setSeg} da={strukturDa} reiterRef={reiterRef} badge={{ ar: arZp.hier, rechnung: (rgBilanz.vorschlag || 0) + (rgBilanz.manuell || 0), tankbelege: tankbelegeTeilen(tankbelege).aFaire }} extra={{ ar: arZp.andere > 0 ? <span className=\"fns\" data-anker=\"ln-ar-andere-wochen\"> +{arZp.andere} {tt(\"in anderen Wochen\")}</span> : null }} hinweis={{ woche: mgmt.zaehlerLaedt ? \"\" : `${strukturZahlen.woche.komplett}/${strukturZahlen.woche.gesamt} ${tt(\"Tage komplett\")}` }} /> : <div className=",
  "BandAn ? null : <LnBereiche aktiv={ordreAn ? gruppeVon(seg) : bereichVon(seg)} gruppen={ordreAn ? LN_ORDRE_GRUPPEN : undefined} erster={ordreAn ? ersterOrdreReiter : undefined} onWahl={setSeg} reiterLabel={LN_REITER_LABEL} da={(s) => (s !== \"dossier\" || !!dossier) && (s !== \"klassisch\" || !!klassisch)} zahlen={(ordreAn ? ordreZahlen : bereichZahlen)({ zuPruefen: arZp.hier, ohneLn: boxBilanz.ohneLn || 0, rechnungen: (rgBilanz.vorschlag || 0) + (rgBilanz.manuell || 0), tankbelege: tankbelege.filter((b) => !b.zugeordnet).length })} />} <div className="
 ],
 [
  "      </div>} {/* ---------- K1-AUSGABE-RUECKGABE : Ausgabe ↔ Rückgabe, je Baustelle, nach KW ---------- */} {seg === \"ar\" && <Sec premium n=\"⇄\" t={`Leistungsnachweise · Ausgabe · Eingang · Bearbeitung · Zuordnung · ${week.tag}`} anker=\"ln.ausgabe-rueckgabe\" rf=\"rf-ln-ausgabe-rueckgabe\" sub=\"Vier Menüs: was an die Mitarbeiter ausgegeben ist (vorbereitet in der App oder Papier), was zurückgekommen ist, die Bearbeitung (zu prüfen, angenommen, abgelehnt) und die Zuordnung zum Leistungszeitraum. Jede Zeile öffnet ihre Dateien und klappt alle Werkzeuge der Box auf.\"> {/* 02.11.2026 · LN-Zentrale (LnZentrale.jsx) : die Werkzeuge sind BoxCard und EintragCard dieses Schirms, unverändert. */} <LnZentrale boxen={boxen} lnState={lnState} nav={arNav} onKw={arOnKw} onOeffnen={(id, name) => ansicht.oeffnen(id, name)} boxKarte={(box) => BoxCard(box)} schichtKarten={(box) => (mgmt.liste || []).filter((e) => e.bi === box.bi && ([\"eingereicht\", \"abgelehnt\"].includes(e.lnStatus) || (e.lnStatus === \"akzeptiert\" && lnRecAkzeptiert(e.rec)))).map((e) => EintragCard(e))} /> <details className=\"ln-done\" style={{ marginTop: 12 }}><summary className=\"fns\">{tt(\"Wochenübersicht Ausgabe ↔ Rückgabe (alle Baustellen, nach KW)\")}</summary> <AusgabeRueckgabe nav={arNav} onKw={arOnKw} ausgabe={ar.ausgabe} rueckgabe={ar.rueckgabe} einheit={[\"Nachweis\", \"Nachweise\"]} worte={lnArWorte(arNav.filter)} status={LN_AR_STAND} /> </details> </Sec>}\n      {strukturAn && <LnStrukturSicht seg={seg} wocheTag={week.tag} file={strukturFile} onAnmahnen={() => mgmt.anmahnen()} liste={mgmt.liste || []} arbeit={arbeit} boxArbeit={boxArbeit} boxen={boxen} boxBilanz={boxBilanz} karte={(e) => EintragCard(e)} boxKarte={(box) => BoxCard(box, true)} fokusKey={fokusKey}   /* LN-STRUKTUR C : les quatre sous-onglets neufs (pruefen, fehlend, re, entscheidungen) — les mêmes cartes et panneaux qu'hier, rangés */\n        anfragen={(liste) => <MaAnfragen nav={arNav} anfragen={liste} titel=\"Neue LN von Mitarbeitern\" einheit={[\"Nachweis\", \"Nachweise\"]} leer=\"Kein neuer Leistungsnachweis von Mitarbeitern offen.\" />}\n        zurueck={(liste) => <Sec n=\"↩\" t=\"Zurückgemeldete Leistungsnachweise\" anker=\"ln.zurueckgemeldet\" sub=\"Vom Empfänger unterschrieben und zurückgegeben. Öffnen, prüfen und annehmen oder eine Korrektur anfordern.\">{lnDossiers.fehler ? <div className=\"k2-empty\" data-anker=\"ln.zurueckgemeldet.refus\"><span>{lnDossiers.fehler}</span></div> : <LnNachweisListe dossiers={liste} anker=\"ln.zurueckgemeldet\" />}</Sec>} zurueckDossiers={zurueck} postfachGelesen={!!lnDossiers.lesung} postfachFehler={lnDossiers.fehler || \"\"} onSeg={setSeg}\n        klaerungen={klaerNachzuegler.length > 0 ? { n: klaerNachzuegler.length, knoten: klaerNachzuegler.map((e) => EintragCard(e)) } : null}\n        pruefHilfe={<LnPruefPanel liste={mgmt.liste || []} alleWochen={mgmt.alleWochenListe || mgmt.liste || []} />}\n        postfach={(aus) => <LnPostfach data={data} week={week} stammdaten={data && data.stammdaten} mutiereStammdaten={props.mutiereStammdaten} lnState={props.lnState != null ? props.lnState : null} drole={drole} akteur={akteur} schreibRechte={(data && data.stammdaten && data.stammdaten.schreibrechte) || null} toast={toast} sichtAnfang=\"eingang\" ausschliessenDateien={aus} />}\n        andereWochen={fehltAndereWochen.length > 0 ? <div className=\"warn-gross\" role=\"alert\"><LinienIcon name=\"alert\" size={16} className=\"warn-ic\" /> {fehltAndereWochen.length} {tt(\"Schicht(en) ohne LN in ANDEREN Wochen — sie warnen weiter beim Mitarbeiter, auch wenn diese Woche vollständig ist.\")}<div className=\"hint\" style={{ marginTop: 4 }}>{[...new Set(fehltAndereWochen.map((x) => x.weekTag))].slice(0, 6).join(\" · \")}</div></div> : null}\n        planUnvolln={<LnPlanLuecken data={data} />}\n        menage={menageSichtbar(drole, (data.stammdaten && data.stammdaten.schreibrechte) || null) ? <LnMenagePanel akteur={akteur} toast={toast} /> : null} />}",
  "      </div> {/* ---------- K1-AUSGABE-RUECKGABE : Ausgabe ↔ Rückgabe, je Baustelle, nach KW ---------- */} {seg === \"ar\" && <Sec premium n=\"⇄\" t={`Leistungsnachweise · Ausgabe · Eingang · Bearbeitung · Zuordnung · ${week.tag}`} anker=\"ln.ausgabe-rueckgabe\" rf=\"rf-ln-ausgabe-rueckgabe\" sub=\"Vier Menüs: was an die Mitarbeiter ausgegeben ist (vorbereitet in der App oder Papier), was zurückgekommen ist, die Bearbeitung (zu prüfen, angenommen, abgelehnt) und die Zuordnung zum Leistungszeitraum. Jede Zeile öffnet ihre Dateien und klappt alle Werkzeuge der Box auf.\"> {/* 02.11.2026 · LN-Zentrale (LnZentrale.jsx) : die Werkzeuge sind BoxCard und EintragCard dieses Schirms, unverändert. */} <LnZentrale boxen={boxen} lnState={lnState} nav={arNav} onKw={arOnKw} onOeffnen={(id, name) => ansicht.oeffnen(id, name)} boxKarte={(box) => BoxCard(box)} schichtKarten={(box) => (mgmt.liste || []).filter((e) => e.bi === box.bi && ([\"eingereicht\", \"abgelehnt\"].includes(e.lnStatus) || (e.lnStatus === \"akzeptiert\" && lnRecAkzeptiert(e.rec)))).map((e) => EintragCard(e))} /> <details className=\"ln-done\" style={{ marginTop: 12 }}><summary className=\"fns\">{tt(\"Wochenübersicht Ausgabe ↔ Rückgabe (alle Baustellen, nach KW)\")}</summary> <AusgabeRueckgabe nav={arNav} onKw={arOnKw} ausgabe={ar.ausgabe} rueckgabe={ar.rueckgabe} einheit={[\"Nachweis\", \"Nachweise\"]} worte={lnArWorte(arNav.filter)} status={LN_AR_STAND} /> </details> </Sec>}"
 ],
 [
  " !b.zugeordnet); const vorschlaegeOffen = lnStrukturAn() ? tankbelegeTeilen(tankbelege).vorschlaege : [];   // LN-STRUKTUR C-2 (M3 03.12) : un Vorschlag attend une décision — il est « à faire », pas erledigt\n  const proKasten = tankbelegeProKasten(lnStrukturAn() ? tankbelege.filter((b) => !vorschlaegeOffen.includes(b)) : tankbelege);",
  " !b.zugeordnet);\n  const proKasten = tankbelegeProKasten(tankbelege);"
 ],
 [
  "\n        {lnStrukturAn() && vorschlaegeOffen.map((b) => (<div key={b.belegId} className=\"drow\" data-anker=\"ln.struktur.tankbeleg-vorschlag\" data-ln-management-key={b.belegId}><span className=\"b w150\">⛽ {b.maName}</span><span>{eur(b.belegBetrag)}</span><span className=\"grow fns\">🛠 {kastenTitel(b.baustelleKey) || b.baustelle || \"\"}</span><span className=\"wchip amber\">⏳ {tt(\"Vorschlag — noch nicht freigegeben\")}</span><button className=\"linkbtn\" onClick={() => start(b)}>✎ {tt(\"ändern\")}</button>{darfFreigeben && <button className=\"linkbtn\" onClick={() => mgmt.tankbelegZuordnungFreigeben(b)} data-anker=\"ln.ln-management.tankbeleg-zuordnung-freigeben\">✓ {tt(\"freigeben\")}</button>}{darfFreigeben && <button className=\"linkbtn del\" onClick={() => mgmt.tankbelegZuordnungVerwerfen(b)} data-anker=\"ln.ln-management.tankbeleg-zuordnung-verwerfen\">✕ {tt(\"verwerfen\")}</button>}{PickPanel(b)}</div>))}",
  ""
 ],
 [
  "        <ErledigtHuelle n={tankbelege.length - offen.length - vorschlaegeOffen.length} anker=\"ln.struktur.erledigt-tankbelege\"><Sec n=\"🛠\" t={`Ta",
  "        <Sec n=\"🛠\" t={`Ta"
 ],
 [
  "        </Sec></ErledigtHuelle>}",
  "        </Sec>}"
 ]
]);
/** [BoxKarte avec C-2, BoxKarte d'avant C] */
export const PAARE_C_BOX = Object.freeze([
 [
  "d, zrZurueckZiel, kompakt } = ctx;",
  "d, zrZurueckZiel } = ctx;"
 ],
 [
  "        {/* M9 (03.12) LN-STRUKTUR C-2 — sous AN de ln:struktur_1203, dans « Fehlend » seulement (`kompakt`) : le même encart, rangé.\n            Une ligne « Vorschlag … [Akzeptieren] » ; visibles : anfordern / erinnern, hochladen ; les attributions secondaires\n            (manuell, auf alle Baustellen, nach A-Nummer, aus dem Datencenter) dans « Zuordnen … », dans leur ordre ; l'explication\n            et l'historique des remises dans « ⓘ ». Mêmes conditions, mêmes gestes, mêmes ancres que l'encart d'hier, juste dessous. */}\n        {box.needsLn && boxHatUpload(box) && kompakt &&\n          <div className=\"ln-panel ln-struktur-vorschlag\" style={{ borderColor: C.prim }} data-anker=\"ln.struktur.vorschlag\" data-id={box.key}>\n            <div className=\"ln-struktur-vorschlag-z\">\n              <span className=\"ln-panel-t\">🗓 {tt(\"Vorschlag\")}: <b>{zr}</b>{!einTag ? ` (${box.anzahlTage} ${tt(\"Tage\")})` : \"\"}</span>\n              {zeigLn && <button className=\"btn-mini green\" data-anker=\"lnb-box-akzeptieren\" data-id={box.key} title={((e) => (e ? `${tt(\"Akzeptiert diesen LN\")}: ${e.fname || tt(quelleMeta(e.quelle).label)}` : tt(\"Vorschlag akzeptieren\")))(lnEinreichungen(box, lnState)[0])}\n                disabled={boxLaeuft === box.key} aria-busy={boxLaeuft === box.key} onClick={() => { setBoxLaeuft(box.key); Promise.resolve(mgmt.boxAkzeptieren(box))\n                  .catch((err) => toast && toast(err.message, \"err\")).finally(() => setBoxLaeuft(null)); }}>{boxLaeuft === box.key ? `⏳ ${tt(\"Wird bestätigt …\")}` : `✓ ${tt(\"Akzeptieren\")}`}</button>}\n            </div>\n            {boxZuGrund(box) && <div className=\"fns\" data-anker=\"lnb-box-monat-zu\" data-id={box.key} style={{ color: lesbar(C.amber) }}>🔒 {tt(boxZuGrund(box))}</div>}\n            <div className=\"rowbtns no-print ln-struktur-weiter\">\n              <button className=\"btn-mini\" onClick={() => mgmt.lnAnfordern(box)}>\n                📨 {offeneAnfrage(box) ? tt(\"Erneut erinnern\") : tt(\"LN anfordern\")}</button>\n              {zeigDateien && <button className=\"linkbtn\" onClick={() => lnUploadStart(box)}>🗂 {tt(\"LN selbst hochladen\")}</button>}\n              <details className=\"ln-struktur-zuordnen\" data-anker=\"ln.struktur.zuordnen\">\n                <summary className=\"btn-mini\">{tt(\"Zuordnen …\")}</summary>\n                <div className=\"rowbtns\">\n                  {zeigDateien && <button className=\"btn-mini\" data-anker=\"lnb-box-manuell\" data-id={box.key} onClick={() => zeitraumManuellStart(box)}>🗓 {tt(\"Manuell zuordnen\")}</button>}\n                  {zeigLn && <button className=\"btn-mini\" data-anker=\"lnb-zeitraum-multi\" data-id={box.key} onClick={() => alleStart(box)}>🗓 {tt(\"Zeitraum auf alle Baustellen\")}</button>}\n                  {zeigLn && <button className=\"btn-mini\" onClick={() => anrStart(box)}>🔑 {tt(\"Nach A-Nummer\")}</button>}\n                  <button className=\"btn-mini\" onClick={() => setDcBox(box)}>\n                    🗄 {tt(\"Aus Datencenter zuordnen\")}</button>\n                </div>\n              </details>\n              <details className=\"ln-struktur-info-zu\" data-anker=\"ln.struktur.vorschlag-info\">\n                <summary aria-label={tt(\"Erklärung und Einreichungen\")} title={tt(\"Erklärung und Einreichungen\")}>ⓘ</summary>\n                <div className=\"fns\">{tt(\"Ein LN je Baustellenbox über den ganzen Zeitraum. Vorschlag akzeptieren, Zeitraum manuell anpassen — oder einen Leistungszeitraum auf ALLE Baustellen der Periode anwenden.\")}</div><LnEinreichungen box={box} lnState={lnState} onOeffnen={(id, name) => ansicht.oeffnen(id, name)} />\n              </details>\n            </div>\n          </div>}\n        {box.needsLn && boxHatUpload(box) && !kompakt &&",
  "        {box.needsLn && boxHatUpload(box) &&"
 ]
]);
// C4 (23.12.2026) : « Keine Woche vorhanden. » seulement si le plan est lu (planUngelesen.js). Paires exactes [aujourd'hui, avant].
const C4_NULL_1223 = [
  // 24.12.2026 (MA-1) : l'onglet Verlauf, une lecture tombée n'est pas « keine Aktionen » (ma1-kleine-verlaeufe-1224.test.jsx)
  [" import { VerlaufFrisch, dazu, istGefallen } from \"../../verlauf/frisch.js\"; import { queryClient } from \"../../../data/queryClient.js\"; import { LN_KEY }",
    " import { LN_KEY }"],
  ["getan (${istGefallen(verlauf) ? \"—\" : verlauf.length})`}",
    "getan (${verlauf.length})`}"],
  ["quelle={LN_KEY} fehler={istGefallen(verlauf)} onErneut={mgmt.verlaufNeuLesen}><div className=\"empty\">{tt(\"Noch keine Aktionen protokolliert.\")}</div></LeerOderFehlerSchalter>}<VerlaufFrisch domaene=\"ln\" liste={verlauf} gefallen={istGefallen(verlauf)} bereit={!mgmt.laedt} neuLesen={mgmt.verlaufNeuLesen} mehr={(z) => queryClient.setQueryData([\"eventlog\", \"ln\"], (l) => dazu(l || [], z))} />",
    "quelle={LN_KEY}><div className=\"empty\">{tt(\"Noch keine Aktionen protokolliert.\")}</div></LeerOderFehlerSchalter>}"],
  // 24.12.2026 (ordre du Chef) : l'heure du Wochenplan sur la carte, d'un geste (plan-abgleich-karte-1224.test.jsx)
  ["<PflichtListe plan={data} drole={drole} onZu", "<PflichtListe onZu"],
  // 24.12.2026 (ordre du Chef) : la carte des LN préparés des projets ; « → Wochenplan » ouvre la semaine du LN (projekt-ln-lnw-vorbereitung-1224.test.jsx)
  ["? (k, von) => props.goto(\"plan\", wocheIndexFuer(data.weeks, von, wi)) : undefined} stammdaten", "? () => props.goto(\"plan\", wi) : undefined} stammdaten"],
  ["import { pflichtListeAn, pflichtTypAn, wocheIndexFuer }", "import { pflichtListeAn, pflichtTypAn }"],
  // 24.12.2026 (ordre du Chef) : l'onglet « Vorbereitete LN der Projekte » (vorbereitete-ln-projekte-1224.test.jsx)
  ["tfach from \"./LnPostfach.jsx\"; import { useVorbereitetZahl } from \"../useVorbereitetZahl.js\"; import { lnPostfachDesign1212An } from \"../lnPostfachDesign1212.js\";",
    "tfach from \"./LnPostfach.jsx\";"],
  ["siers.lesung.dossiers) : null; const vorbereitetN = useVorbereitetZahl(lnDossiers.lesung, data && data.weeks);   // 24.12.2026 (Chef) : null = pas lu, ou le Postfach sans projets",
    "siers.lesung.dossiers) : null;"],
  ["t strukturDa = (x) => (x !== \"projekte\" || lnPostfachDesign1212An()) && (x !== \"dossier\" || !!dossier) && (x !",
    "t strukturDa = (x) => (x !== \"dossier\" || !!dossier) && (x !"],
  ["eiterRef={reiterRef} badge={{ projekte: vorbereitetN || 0, ar: arZp.hier, rechnung: (rgBi",
    "eiterRef={reiterRef} badge={{ ar: arZp.hier, rechnung: (rgBi"],
  ["ausschliessenDateien={aus} />} projekte={() => <LnPostfach data={data} week={week} stammdaten={data && data.stammdaten} mutiereStammdaten={props.mutiereStammdaten} lnState={props.lnState != null ? props.lnState : null} drole={drole} akteur={akteur} schreibRechte={(data && data.stammdaten && data.stammdaten.schreibrechte) || null} toast={toast} sichtAnfang=\"projekte\" nurProjekte />}",
    "ausschliessenDateien={aus} />}"],
];
/** La vue d'avant C, à l'octet. */
/** 23.12.2026 (C2-BAUSTELLE-GANZ) : la phrase nomme qui a envoyé le LN (pas toujours le Sakra) ; les mots d'avant, remis. */
export const vorPerson1223 = (s) => s.split("Der Haken wird auf der Baustelle gesetzt. Wer den Nachweis geschickt hat, wird benachrichtigt.").join("Der Haken wird auf der Baustelle gesetzt und der Sakra benachrichtigt.")
  .split("Wer den Nachweis geschickt hat, wird benachrichtigt und kann ihn korrigiert neu hochladen.").join("Der Sakra wird benachrichtigt und kann den Nachweis korrigiert neu hochladen.")
  .split("Notiz an die Person (was genau korrigieren?)").join("Notiz an den Sakra (was genau korrigieren?)");
/** 24.12.2026 (ordre du Chef : la fiche d'un projet montre ses LN) : « Öffnen » y mène au LN dans l'onglet « Vorbereitete LN der Projekte ». */
export const PAARE_PROJEKT_LN_1224 = [
  [" const [pfZiel, setPfZiel] = useState(\"\");   // 24.12 : le LN demandé depuis la fiche d'un projet", ""],
  [" setPfZiel(z && z.extra && z.extra.dossier ? z.extra.dossier : \"\"); }}", " }}"],
  ["<LnPostfach key={\"projekte-\" + pfZiel} dossierAnfang={pfZiel} data", "<LnPostfach data"],
];
/** 25.12.2026 (ZWILLING-SMART-2) : le « Ja » dit ce qui reste ouvert après, sous zwilling:folgen_vor_geste_1224 (ln-danach-1225.test.js). */
export const PAARE_DANACH_1225 = [
  ["import { lnDanach } from \"../zwillingLn1225.js\"; import { folgenVorGesteAn } from \"../../zwillingFolgen/schalter.js\"; ", ""],
  [" folgenVorGesteAn() ? tt(lnDanach(mgmt.liste, e, true)) : \"\",\n      ].filter(Boolean).join", "\n      ].join"],
  [" folgenVorGesteAn() ? tt(lnDanach(mgmt.liste, e, false)) : \"\",", ""],
];
export const lmvVorC = (vue) => ohne(vorM13(vorLn1208(vorParcours("src/modules/ln/components/LnManagementView.jsx", vorPerson1223(vorZielA2(ohne(ohne(ohne(ohne(vue, PAARE_DANACH_1225, "Danach 1225"), ONGLETS_VUE, "Onglets 1225"), PAARE_PROJEKT_LN_1224, "Projekt-LN 1224"), C4_NULL_1223, "C4 1223")))))), PAARE_C, "vue");   // M13 format LN 04.12, décision M3 : le format de M13 défait d'abord (paires exactes, _ln-format-m13.js)
/** BoxKarte d'avant C, à l'octet. */
/** 23.12.2026 (C2-BAUSTELLE-GANZ) : un LN reçu, pas encore accepté, n'est pas « ohne LN ». */
export const PAARE_BAUSTELLE_1223 = [
  ["{box.needsLn && (box.lnStatus === \"eingereicht\" ? <span className=\"wchip amber\">{tt(\"LN noch nicht angenommen\")}</span> : <span className=\"wchip red\">{tt(\"ohne LN\")}</span>)}",
    "{box.needsLn && <span className=\"wchip red\">{tt(\"ohne LN\")}</span>}"],
  ["{box.needsLn && box.lnStatus !== \"eingereicht\" && <span", "{box.needsLn && <span"],
];
export const boxVorC = (box) => ohne(vorM13(ohne(box, PAARE_BAUSTELLE_1223, "BoxKarte")), PAARE_C_BOX, "BoxKarte");   // M13 format LN 04.12, décision M3 : idem
