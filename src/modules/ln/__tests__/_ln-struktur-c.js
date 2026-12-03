// ============================================================
//  M9 (03.12) LN-STRUKTUR C — l'aide des bancs qui figent LnManagementView EN TEXTE (md5, nombre de lignes).
//  C ajoute la nouvelle structure SOUS la clé ln:struktur_1203 : chaque ajout à la vue est une garde `strukturAn` (ou
//  l'import, ou la ligne qui la calcule). lmvVorC(vue) retire ces ajouts, paire par paire, EXACTEMENT : la vue d'avant C,
//  à l'octet. Une paire qui ne se trouve pas une fois et une seule lève — un banc ne s'affaiblit jamais en silence.
//  Le banc ln-struktur-c fige le md5 du résultat (= la vue livrée par A) et vérifie que chaque ajout porte la garde.
//  Généré depuis le diff de la vue (A → C) ; à régénérer si C change la vue.
// ============================================================
/** [la vue avec C, la vue d'avant C] — dans l'ordre de la vue. */
export const PAARE_C = Object.freeze([
 [
  "\nimport { lnStrukturAn, segAn, LN_ZONE_START, zoneVonSeg, zoneStartSeg, LN_ZONEN, LN_NEU_LABEL, kopfZahlen, zuPruefenFile } from \"../lnStruktur.js\"; import LnStrukturKopf, { LnStrukturReiter } from \"./LnStrukturKopf.jsx\"; import LnStrukturSicht, { KontaktZu } from \"./LnStrukturSicht.jsx\";   /* M9 (03.12) LN-STRUKTUR C : la nouvelle structure, sous ln:struktur_1203 (AUS : rien de ceci ne se rend) */",
  ""
 ],
 [
  "\n  if (lnStrukturAn()) return <KontaktZu tel={tel} mail={mail} href={{ tel: telHref, mail: mailHref }} />;   // LN-STRUKTUR C : sous AN, le contact replié",
  ""
 ],
 [
  "\n  const strukturAn = lnStrukturAn(); const [strukturStart, setStrukturStart] = useState(strukturAn); if (strukturStart) { setStrukturStart(false); if (!(lnZiel && (lnZiel.key || lnZiel.unteransicht))) setSeg(LN_ZONE_START); } else if (strukturAn && segAn(seg) !== seg) setSeg(segAn(seg));   // LN-STRUKTUR C : sous AN, on entre sur « Zu prüfen » ; un onglet d'hier (lien, cloche, recherche) mène à son sous-onglet (segAn) ; AUS : rien",
  ""
 ],
 [
  "n ? { bereiche: strukturAn ? LN_ZONEN : ordreAn ? LN_ORDRE_GRUPPEN : LN_BEREICHE, aktiv: strukturAn ? zoneVonSeg(seg) : ordreAn ? grup",
  "n ? { bereiche: ordreAn ? LN_ORDRE_GRUPPEN : LN_BEREICHE, aktiv: ordreAn ? grup"
 ],
 [
  "\n  const strukturDa = (x) => (x !== \"dossier\" || !!dossier) && (x !== \"klassisch\" || !!klassisch); const strukturFile = strukturAn ? zuPruefenFile({ liste: mgmt.liste || [], maAnfragen: ar.maAnfragen }) : null; const strukturZahlen = strukturAn ? kopfZahlen({ bilanz, boxBilanz, rgBilanz, pruefenAnzahl: strukturFile.anzahl }) : null;   // LN-STRUKTUR C : la file (un document une fois) et les quatre chiffres ; AUS : rien n'est calculé",
  ""
 ],
 [
  "mt > order) */} {strukturAn ? <LnStrukturKopf wocheTag={week && week.tag} zahlen={strukturZahlen} laedt={!!mgmt.zaehlerLaedt} onZone={(z) => setSeg(zoneStartSeg(z, strukturDa))} onAnmahnen={() => mgmt.anmahnen()} /> : <LnKopf wocheTag={week && week.tag} bilanz={bilanz} boxBilanz={boxBilanz} zuPruefen={arZp.hier} onSchritt={setSeg} onAnmahnen={() => mgmt.anmahnen()} laedt={!!mgmt.zaehlerLaedt} mitRe={kopfAn} />}",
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
  "BandAn ? null : strukturAn ? <LnBereiche aktiv={zoneVonSeg(seg)} gruppen={LN_ZONEN} erster={zoneStartSeg} onWahl={setSeg} reiterLabel={{ ...LN_REITER_LABEL, ...LN_NEU_LABEL }} da={strukturDa} zahlen={{ pruefen: strukturZahlen.pruefen, fehlend: strukturZahlen.fehlend, abrechnung: strukturZahlen.abrechnung }} /> : <LnBereiche aktiv={ordreAn ? gruppeVon(seg) : bereichVon(seg)} gruppen={ordreAn ? LN_ORDRE_GRUPPEN : undefined} erster={ordreAn ? ersterOrdreReiter : undefined} onWahl={setSeg} reiterLabel={LN_REITER_LABEL} da={(s) => (s !== \"dossier\" || !!dossier) && (s !== \"klassisch\" || !!klassisch)} zahlen={(ordreAn ? ordreZahlen : bereichZahlen)({ zuPruefen: arZp.hier, ohneLn: boxBilanz.ohneLn || 0, rechnungen: (rgBilanz.vorschlag || 0) + (rgBilanz.manuell || 0), tankbelege: tankbelege.filter((b) => !b.zugeordnet).length })} />} {strukturAn ? <LnStrukturReiter seg={seg} setSeg={setSeg} da={strukturDa} reiterRef={reiterRef} badge={{ ar: arZp.hier, rechnung: (rgBilanz.vorschlag || 0) + (rgBilanz.manuell || 0), tankbelege: tankbelege.filter((b) => !b.zugeordnet).length }} extra={{ ar: arZp.andere > 0 ? <span className=\"fns\" data-anker=\"ln-ar-andere-wochen\"> +{arZp.andere} {tt(\"in anderen Wochen\")}</span> : null }} /> : <div className=",
  "BandAn ? null : <LnBereiche aktiv={ordreAn ? gruppeVon(seg) : bereichVon(seg)} gruppen={ordreAn ? LN_ORDRE_GRUPPEN : undefined} erster={ordreAn ? ersterOrdreReiter : undefined} onWahl={setSeg} reiterLabel={LN_REITER_LABEL} da={(s) => (s !== \"dossier\" || !!dossier) && (s !== \"klassisch\" || !!klassisch)} zahlen={(ordreAn ? ordreZahlen : bereichZahlen)({ zuPruefen: arZp.hier, ohneLn: boxBilanz.ohneLn || 0, rechnungen: (rgBilanz.vorschlag || 0) + (rgBilanz.manuell || 0), tankbelege: tankbelege.filter((b) => !b.zugeordnet).length })} />} <div className="
 ],
 [
  "      </div>} {/* ---------- K1-AUSGABE-RUECKGABE : Ausgabe ↔ Rückgabe, je Baustelle, nach KW ---------- */} {seg === \"ar\" && <Sec premium n=\"⇄\" t={`Leistungsnachweise · Ausgabe · Eingang · Bearbeitung · Zuordnung · ${week.tag}`} anker=\"ln.ausgabe-rueckgabe\" rf=\"rf-ln-ausgabe-rueckgabe\" sub=\"Vier Menüs: was an die Mitarbeiter ausgegeben ist (vorbereitet in der App oder Papier), was zurückgekommen ist, die Bearbeitung (zu prüfen, angenommen, abgelehnt) und die Zuordnung zum Leistungszeitraum. Jede Zeile öffnet ihre Dateien und klappt alle Werkzeuge der Box auf.\"> {/* 02.11.2026 · LN-Zentrale (LnZentrale.jsx) : die Werkzeuge sind BoxCard und EintragCard dieses Schirms, unverändert. */} <LnZentrale boxen={boxen} lnState={lnState} nav={arNav} onKw={arOnKw} onOeffnen={(id, name) => ansicht.oeffnen(id, name)} boxKarte={(box) => BoxCard(box)} schichtKarten={(box) => (mgmt.liste || []).filter((e) => e.bi === box.bi && ([\"eingereicht\", \"abgelehnt\"].includes(e.lnStatus) || (e.lnStatus === \"akzeptiert\" && lnRecAkzeptiert(e.rec)))).map((e) => EintragCard(e))} /> <details className=\"ln-done\" style={{ marginTop: 12 }}><summary className=\"fns\">{tt(\"Wochenübersicht Ausgabe ↔ Rückgabe (alle Baustellen, nach KW)\")}</summary> <AusgabeRueckgabe nav={arNav} onKw={arOnKw} ausgabe={ar.ausgabe} rueckgabe={ar.rueckgabe} einheit={[\"Nachweis\", \"Nachweise\"]} worte={lnArWorte(arNav.filter)} status={LN_AR_STAND} /> </details> </Sec>}\n      {strukturAn && <LnStrukturSicht seg={seg} wocheTag={week.tag} file={strukturFile} liste={mgmt.liste || []} arbeit={arbeit} boxArbeit={boxArbeit} boxen={boxen} boxBilanz={boxBilanz} karte={(e) => EintragCard(e)} boxKarte={(box) => BoxCard(box)} fokusKey={fokusKey}   /* LN-STRUKTUR C : les quatre sous-onglets neufs (pruefen, fehlend, re, entscheidungen) — les mêmes cartes et panneaux qu'hier, rangés */\n        anfragen={(liste) => <MaAnfragen nav={arNav} anfragen={liste} titel=\"Neue LN von Mitarbeitern\" einheit={[\"Nachweis\", \"Nachweise\"]} leer=\"Kein neuer Leistungsnachweis von Mitarbeitern offen.\" />}\n        zurueck={(lnDossiers.fehler || (zurueck && zurueck.length > 0)) ? <Sec n=\"↩\" t=\"Zurückgemeldete Leistungsnachweise\" anker=\"ln.zurueckgemeldet\" sub=\"Vom Empfänger unterschrieben und zurückgegeben. Öffnen, prüfen und annehmen oder eine Korrektur anfordern.\">{lnDossiers.fehler ? <div className=\"k2-empty\" data-anker=\"ln.zurueckgemeldet.refus\"><span>{lnDossiers.fehler}</span></div> : <LnNachweisListe dossiers={zurueck} anker=\"ln.zurueckgemeldet\" />}</Sec> : null} zurueckDossiers={zurueck}\n        klaerungen={klaerNachzuegler.length > 0 ? { n: klaerNachzuegler.length, knoten: klaerNachzuegler.map((e) => EintragCard(e)) } : null}\n        pruefHilfe={<LnPruefPanel liste={mgmt.liste || []} alleWochen={mgmt.alleWochenListe || mgmt.liste || []} />}\n        postfach={(aus) => <LnPostfach data={data} week={week} stammdaten={data && data.stammdaten} mutiereStammdaten={props.mutiereStammdaten} lnState={props.lnState != null ? props.lnState : null} drole={drole} akteur={akteur} schreibRechte={(data && data.stammdaten && data.stammdaten.schreibrechte) || null} toast={toast} sichtAnfang=\"eingang\" ausschliessenDateien={aus} />}\n        andereWochen={fehltAndereWochen.length > 0 ? <div className=\"warn-gross\" role=\"alert\"><LinienIcon name=\"alert\" size={16} className=\"warn-ic\" /> {fehltAndereWochen.length} {tt(\"Schicht(en) ohne LN in ANDEREN Wochen — sie warnen weiter beim Mitarbeiter, auch wenn diese Woche vollständig ist.\")}<div className=\"hint\" style={{ marginTop: 4 }}>{[...new Set(fehltAndereWochen.map((x) => x.weekTag))].slice(0, 6).join(\" · \")}</div></div> : null}\n        planLuecken={<LnPlanLuecken data={data} />}\n        menage={menageSichtbar(drole, (data.stammdaten && data.stammdaten.schreibrechte) || null) ? <LnMenagePanel akteur={akteur} toast={toast} /> : null} />}",
  "      </div> {/* ---------- K1-AUSGABE-RUECKGABE : Ausgabe ↔ Rückgabe, je Baustelle, nach KW ---------- */} {seg === \"ar\" && <Sec premium n=\"⇄\" t={`Leistungsnachweise · Ausgabe · Eingang · Bearbeitung · Zuordnung · ${week.tag}`} anker=\"ln.ausgabe-rueckgabe\" rf=\"rf-ln-ausgabe-rueckgabe\" sub=\"Vier Menüs: was an die Mitarbeiter ausgegeben ist (vorbereitet in der App oder Papier), was zurückgekommen ist, die Bearbeitung (zu prüfen, angenommen, abgelehnt) und die Zuordnung zum Leistungszeitraum. Jede Zeile öffnet ihre Dateien und klappt alle Werkzeuge der Box auf.\"> {/* 02.11.2026 · LN-Zentrale (LnZentrale.jsx) : die Werkzeuge sind BoxCard und EintragCard dieses Schirms, unverändert. */} <LnZentrale boxen={boxen} lnState={lnState} nav={arNav} onKw={arOnKw} onOeffnen={(id, name) => ansicht.oeffnen(id, name)} boxKarte={(box) => BoxCard(box)} schichtKarten={(box) => (mgmt.liste || []).filter((e) => e.bi === box.bi && ([\"eingereicht\", \"abgelehnt\"].includes(e.lnStatus) || (e.lnStatus === \"akzeptiert\" && lnRecAkzeptiert(e.rec)))).map((e) => EintragCard(e))} /> <details className=\"ln-done\" style={{ marginTop: 12 }}><summary className=\"fns\">{tt(\"Wochenübersicht Ausgabe ↔ Rückgabe (alle Baustellen, nach KW)\")}</summary> <AusgabeRueckgabe nav={arNav} onKw={arOnKw} ausgabe={ar.ausgabe} rueckgabe={ar.rueckgabe} einheit={[\"Nachweis\", \"Nachweise\"]} worte={lnArWorte(arNav.filter)} status={LN_AR_STAND} /> </details> </Sec>}"
 ]
]);
/** La vue d'avant C, à l'octet. */
export function lmvVorC(vue) {
  let s = vue;
  for (const [jetzt, vorher] of PAARE_C) {
    const n = s.split(jetzt).length - 1;
    if (n !== 1) throw new Error(`LN-STRUKTUR C : paire trouvée ${n} fois : ${jetzt.slice(0, 80)}`);
    s = s.replace(jetzt, () => vorher);
  }
  return s;
}
