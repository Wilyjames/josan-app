// MA-1 (23.12.2026) : les lignes entières de MaHeute.jsx changées par ce lot (un seul « Vor Ort », « Treffpunkt » une fois, pas de
// « Alles unterschrieben » sans document) et celles que SRV1 a changées dans les fichiers de Team (refus vorab, 15930535216).
// Référence exacte : toute AUTRE ligne changée doit toujours porter la clé du lot dossier-audit.
export const MA1_HEUTE_ZEILEN = Object.freeze([
  "        {schicht.funktion || sakra || anr ? <span><Ic n=\"site\" />{[funktionSatz(schicht.funktion), schicht.binSakra && /Sakra/.test(funktionSatz(schicht.funktion)) ? \"\" : sakra, anr ? `${tt(\"Auftrag\")} A-${String(anr).replace(/^A-?/, \"\")}` : \"\"].filter(Boolean).join(\" · \")}</span> : null}",
  "  const wocheKarte = q && !(ungewiss && !V.woche) ? <WocheKarte tage={V.woche || (naechsteWoche ? wocheMoSo(q.data, name, morgen, meId).map((t) => ({ ...t, heute: false })) : wocheMoSo(q.data, name, zeit, meId))}",
  "  const antwortFehlt = !!s0 && !V.heute && antwortenUngelesen(), held = antwortFehlt ? <>{heldKern}<AntwortenFehlen />{stand}</> : v2TerrainHeld(stand ? <>{heldKern}{stand}</> : heldKern, { q, name, meId, zeit, onPlan, nurLesen, antraege: antraegeH, bestaetigung: MA_BESTAETIGUNG });   // V2-TERRAIN (18.12) : concept:v2_ecran_terrain_1217 — AN : « Was sich für dich geändert hat » sous l'en-tête ; AUS : `held` lui-même",
  "    : ungewiss && !V.heute ? <PlanFehlt meId={meId} jetzt={zeit} /> : <HeldFrei jetzt={zeit} naechste={naechste} onPlan={onPlan}",
  "  const fgText = V.fgText || (fgS ? (fgS.abgesagt && !fgS.binFahrer ? `${tt(\"Fahrgemeinschaft\")}: ${tt(\"abgesagt\")}` : fgS.binFahrer ? tt(\"Fahrgemeinschaft: du fährst\") : `${tt(\"Fahrgemeinschaft\")}: ${(fgS.fg.fahrer && fgS.fg.fahrer.name) || \"—\"} ${tt(\"fährt\")}`) : s0 && !V.heute && (fgQ.isError || fgQ.failureCount > 0 || leseFehlerFuer([\"state:fahrgemeinschaften\"])) ? `${tt(\"Fahrgemeinschaft\")}: ${tt(\"nicht geladen\")}` : \"\");",
  "  const { liste: roh, erledigt, gelesen } = V.aufgaben || A, alle = Array.isArray(roh) && !V.aufgaben && antwortenUngelesen() ? roh.filter((z) => !(z && (z.id === \"bestaetigen\" || z.id === \"weitere\"))) : roh;",
  "  if (nurLesen || (phase === \"nach\" && !schicht.vortag)) return null; if (praesenzUnklar(anwesen, schicht.startIso, jetzt instanceof Date && !isNaN(jetzt) ? jetzt : new Date())) return <PraesenzFehlt />;",
  "import { isoDay } from \"../../lib/dates.js\"; import { heuteAntraegeLesen } from \"./heuteAntraege.js\"; import { buildAbsences, isAbsent } from \"../../lib/woche.js\"; import { krankHeld, mitEigenerKrankmeldung } from \"./krankHeute1223.jsx\";   // A2-ma-15 · Z5 23.12",   // Z5 23.12 : ma:krank_heute_1223
  "  /* AUDIT2-1113 A2-ma-15 : un jour d'absence ACCORDÉE (Urlaub, Krank — buildAbsences, la même table que le Plan « abwesend »), */ /* Heute ne montre pas la Schicht (ni « Ich bin vor Ort », ni PSA « vor Beginn »). Liste illisible : rien n'est retiré. */ const [antraegeH, setAntraegeH] = useState(null); useEffect(() => { let ok = true; heuteAntraegeLesen().then((l) => { if (ok) setAntraegeH(Array.isArray(l) ? l : null); }, () => {}); return () => { ok = false; }; }, [daten, q && q.antraege]); const absH = useMemo(() => (antraegeH ? buildAbsences(mitEigenerKrankmeldung(antraegeH, meId, name)) : null), [antraegeH, meId, name]); const gerechnet = useMemo(() => (daten ? heuteSchichten(daten, name, meId, new Date(minute * 60000)).filter((s) => !(absH && s.dd && isAbsent(absH, name, s.dd))) : []), [daten, name, meId, minute, absH]);",   // Z5 23.12 : ma:krank_heute_1223
  "  const krankKern = nurLesen ? null : krankHeld(antraegeH, meId, name, zeit), heldKern = krankKern ? krankKern : s0",   // Z5 23.12 : ma:krank_heute_1223
  "  const weitere = <WeitereSchichtenKarte liste={ohneHomonymSchichten(weitereSchichten(mappeH, ms), q && q.data, name, meId)} />;",   // Z5 24.12 : Schicht d'un jour d'absence
  "import { fahrgemeinschaftenRepository } from \"../fahrgemeinschaft/repository.js\"; import { useMitHandfahrten } from \"../fahrgemeinschaft/handfahrtenHeute1223.js\";",   // Z5 23.12 : fahrgemeinschaft:handfahrten_heute_1223
  "  const [fgAlle, fgAlleGelesen] = useMitHandfahrten(fgQ.data), fgS = s0 ? fgDerSchicht(fgAlle, { maId: meId, name, datum: isoDay(s0.dd instanceof Date && !isNaN(s0.dd) ? s0.dd : zeit), baustelle: s0.baustelle }) : null;",   // Z5 23.12 : fahrgemeinschaft:handfahrten_heute_1223
  "  const stand = maEinfachAn() && !nurLesen ? <DeinStandKette q={q} name={name} zeit={zeit} lage={lage} zurUnterschrift={zurUnterschrift} aushaenge={aushaengeListe} fgListe={fgQ.isSuccess && fgAlleGelesen ? fgAlle || [] : undefined} jetzt={jetztZeile} nurLesen={nurLesen} offen={{ liste, gelesen }} /> : null;   // HF5 bis (13.12) : sa chaîne (concept ch. 6) + la seule prochaine action ; `offen` (planspiel:ville_terrain_1222) : la même liste que « Noch offen », lue seulement clé AN",   // Z5 23.12 : fahrgemeinschaft:handfahrten_heute_1223
  "import { isoDay } from \"../../lib/dates.js\"; import { heuteAntraegeLesen } from \"./heuteAntraege.js\"; import { buildAbsences, isAbsent } from \"../../lib/woche.js\"; import { krankHeld, mitEigenerKrankmeldung } from \"./krankHeute1223.jsx\"; import { mappeOhneAbwesenheit } from \"../maHeute/ohneAbwesenheit.js\";   // A2-ma-15 · Z5 23.12",   // Z5 23.12 : ma:krank_heute_1223
  "  /* AUDIT2-1113 A2-ma-15 : un jour d'absence ACCORDÉE (Urlaub, Krank — buildAbsences, la même table que le Plan « abwesend »), */ /* Heute ne montre pas la Schicht (ni « Ich bin vor Ort », ni PSA « vor Beginn »). Liste illisible : rien n'est retiré. */ const [antraegeH, setAntraegeH] = useState(null); useEffect(() => { let ok = true; heuteAntraegeLesen().then((l) => { if (ok) setAntraegeH(Array.isArray(l) ? l : null); }, () => {}); return () => { ok = false; }; }, [daten, q && q.antraege]); const absH = useMemo(() => (antraegeH ? buildAbsences(mitEigenerKrankmeldung(antraegeH, meId, name)) : null), [antraegeH, meId, name]); const mappeH = useMemo(() => mappeOhneAbwesenheit(q && q.mappe, absH, name), [q, absH, name]); const gerechnet = useMemo(() => (daten ? heuteSchichten(daten, name, meId, new Date(minute * 60000)).filter((s) => !(absH && s.dd && isAbsent(absH, name, s.dd))) : []), [daten, name, meId, minute, absH]);",   // Z5 23.12 : ma:krank_heute_1223
  "  const krankKern = nurLesen ? null : krankHeld(antraegeH, meId, name, zeit), heldKern = krankKern ? krankKern : s0",   // Z5 23.12 : ma:krank_heute_1223
  "  const quellen = { basis, ist: (q && q.ist) || null, me: q && q.me, name, sd: daten ? daten.stammdaten || null : null, zusatzFuer, verf: q && q.verf, psaq: q && q.psaq, anwesen: q && q.anwesen, heute, mappe: mappeH, abwesend: absH, istSakra: q && q.istSakra,",   // Z5 23.12 : ma:zeiten_nach_schicht_1223
  "import { treffpunktTeile, treffpunktRoute, treffpunktOhneWort } from \"../../lib/treffpunkt.js\";",
  "import { checkinAusfuehren } from \"../maHeute/checkin.js\"; import { tagesStand, anwesenZeile, anwesenMerken } from \"../maHeute/tagesStand.js\"; import FeierabendHeute from \"./FeierabendHeute.jsx\"; import { StatusHaken, StatusWort } from \"../antraege/components/StatusOffen.jsx\"; import { praesenzUnklar } from \"../maHeute/praesenzUngelesen.js\"; import { PraesenzFehlt } from \"./PraesenzFehlt.jsx\"; import { leseFehlerFuer } from \"../../lib/leseFehler.js\"; import { vorOrtZuFrueh } from \"../maHeute/vorOrtAb.js\"; import { AntwortenFehlen, PlanFehlt } from \"./PlanFehlt.jsx\"; import { antwortenUngelesen } from \"../../lib/antwortenUngelesen.js\"; import { useLetzterPlan } from \"./letzterPlan.js\"; import { funktionSatz } from \"../maDesign2/plan/infoZeilen.js\"; import { useFreiUngewiss } from \"./nichtGeladenStand.js\";   // MA-1 23.12",
  "  const frueh = tagFehler ? null : vorOrtZuFrueh(schicht.startIso, jetzt instanceof Date && !isNaN(jetzt) ? jetzt : new Date()); return frueh ? <span className=\"mx-btn here\" data-anker=\"heute.checkin.frueh\" role=\"status\">{tt(frueh.text)}</span> : <button type=\"button\" className=\"mx-btn gold\" data-anker=\"heute.checkin\" disabled={!!tagFehler || sa.laedt}",
  "function CheckinKnopf({ me, schicht, nurLesen, toast, phase, jetzt = null, anwesen = null }) {",
  "  } const st = tagesStand({ anw: anwesenZeile(anwesen, { id: schicht.id, name: (me && me.name) || \"\", maId: (me && me.id) || \"\" }) }); if (st && st.st !== \"unterwegs\") return <span className=\"mx-btn here\" data-anker=\"heute.checkin.plan\" role=\"status\"><StatusHaken schichtRef={schicht.ref} status={st.st} ok={<Ic n=\"check\" />} />{tt(st.st === \"feierabend\" ? \"Feierabend\" : \"Vor Ort seit\")} {uhr(st.ts)}<StatusWort schichtRef={schicht.ref} status={st.st} /></span>;   /* MA-1 (23.12) : « Vor Ort » ou « Feierabend » dit au Plan vaut ici aussi — Heute ne redemande pas « Ich bin vor Ort ». */",
  "export function HeldSchicht({ schicht, jetzt, me, nurLesen = false, toast = null, zuUnterschrift = null, zuWartet = 0, onUnterschrift = null, onFahrgemeinschaft = null, onChat = null, fgText = \"\", anr = \"\", anwesen = null, mutiereAnwesen = null, wochen = [] }) {",
  "        {tp && tp.text ? <span><Ic n=\"pin\" />{tt(\"Treffpunkt\")}: {treffpunktOhneWort(tp.text)}</span> : null}",
  "        {ph.phase !== \"nach\" || schicht.vortag ? <CheckinKnopf me={me} schicht={schicht} nurLesen={nurLesen} toast={toast} phase={ph.phase} jetzt={jetzt} anwesen={anwesen} /> : null}<FeierabendHeute me={me} schicht={schicht} phase={ph.phase} nurLesen={nurLesen} toast={toast} anwesen={anwesen} mutiereAnwesen={mutiereAnwesen} wochen={wochen} />",
  "  useLetzterPlan({ data: q && q.data, name, meId, nurLesen: !!(q && q.nurLesen) || !!V.heute }); const daten = q ? q.data : null, ungewiss = useFreiUngewiss(daten && daten.weeks, jetzt instanceof Date && !isNaN(jetzt) ? jetzt : undefined); useEffect(() => { anwesenMerken(meId, q && q.anwesen); }, [meId, q]);",
  "    ? <HeldSchicht schicht={s0} jetzt={zeit} me={q.me} nurLesen={nurLesen} toast={q.toast} anwesen={q.anwesen} mutiereAnwesen={q.mutiereAnwesen} wochen={(q.data && q.data.weeks) || []} zuUnterschrift={zurUnterschrift && zurUnterschrift.gemessen && zurUnterschrift.liste.length ? zuListe.length : null /* MA-1 : aucun document → on ne dit pas « Alles unterschrieben » */} zuWartet={zuWartetN}",
  "  const n = tage.reduce((s, t) => s + t.schichten.filter((x) => x.zaehlt !== false).length, 0); const ohneId = tage.some((t) => t && t.ohneId === true);   // R-MA1 (ma:sicht_nur_ich_1219) : semaine non attribuable",
  "  if (ci && (tagesStand({ anw: anwesenZeile(anwesen, { id: schicht.id, name: (me && me.name) || \"\", maId: (me && me.id) || \"\" }), checkin: ci }) || {}).st !== \"feierabend\") {",
  // josan:zwilling_eins_1223 : la carte « Morgen », juste sous la Schicht
  "  onPlan = null, onDokument = null, onNichtErhalten = null, onAushaenge = null, onAbweichung = null, onJosan = null, josanHinweis = null, neuInTeam = null, kw = \"\", vorgabe = null, unterwegs = null, lageKarte = null, lage = null, abend = null }) {",
  "  /* josan:zwilling_eins_1223 : « Morgen » dès 16 h, sous la Schicht ; AUS : null */ const morgenKarte = abend ? abend({ gelesen: !!gelesen && Array.isArray(alle), anzahl: Array.isArray(alle) ? alle.length : null }) : null; const held = v2TerrainHeld(stand || morgenKarte ? <>{heldKern}{morgenKarte}{stand}</> : heldKern, { q, name, meId, zeit, onPlan, nurLesen, antraege: antraegeH, bestaetigung: MA_BESTAETIGUNG });   // V2-TERRAIN (18.12) : concept:v2_ecran_terrain_1217 — AN : « Was sich für dich geändert hat » sous l'en-tête ; AUS : `held` lui-même"
]);
export const SRV1_TEAM_ZEILEN = Object.freeze([
  "  const statusVon = useFadenStatus(aktiv.konvId, { aus: !aktiv.konvId || !konv.list.length, stand: konv.list.length });   // B.ma2 t-1 ; SRV1 (23.12) : un fil sans message n'existe pas encore au serveur (403) et n'a ni Status, ni Umfrage, ni Termin : rien n'est demandé",
  "  const um = useUmfragen(aktiv.konvId, { aus: !aktiv.konvId || !konv.list.length, stand: konv.list.length, ichName: name, nurLesen,   // MJ-V2",
  "  const ter = useTermine(aktiv.konvId, { aus: !aktiv.konvId || !konv.list.length, stand: konv.list.length, ichName: name, nurLesen,   // MJ-V3"
]);
/** Les mêmes ajouts en paires exactes [aujourd'hui, avant] (la dernière : la première forme, trois lignes, de de35fc94cb9) :
 *  ma-optionen-1219 ramène MaHeute.jsx à son texte d'avant ce lot ; un autre mot → l'écart reste. */
export const MA1_HEUTE_PAARE = Object.freeze([
  // INFO-STANDARD : la fonction en toutes lettres
  [
    "import { checkinAusfuehren } from \"../maHeute/checkin.js\"; import { tagesStand, anwesenZeile, anwesenMerken } from \"../maHeute/tagesStand.js\"; import FeierabendHeute from \"./FeierabendHeute.jsx\"; import { StatusHaken, StatusWort } from \"../antraege/components/StatusOffen.jsx\"; import { praesenzUnklar } from \"../maHeute/praesenzUngelesen.js\"; import { PraesenzFehlt } from \"./PraesenzFehlt.jsx\"; import { leseFehlerFuer } from \"../../lib/leseFehler.js\"; import { vorOrtZuFrueh } from \"../maHeute/vorOrtAb.js\"; import { AntwortenFehlen, PlanFehlt } from \"./PlanFehlt.jsx\"; import { antwortenUngelesen } from \"../../lib/antwortenUngelesen.js\"; import { useLetzterPlan } from \"./letzterPlan.js\"; import { funktionSatz } from \"../maDesign2/plan/infoZeilen.js\"; import { useFreiUngewiss } from \"./nichtGeladenStand.js\";   // MA-1 23.12\n",
    "import { checkinAusfuehren } from \"../maHeute/checkin.js\"; import { tagesStand, anwesenZeile, anwesenMerken } from \"../maHeute/tagesStand.js\"; import FeierabendHeute from \"./FeierabendHeute.jsx\"; import { StatusHaken, StatusWort } from \"../antraege/components/StatusOffen.jsx\"; import { praesenzUnklar } from \"../maHeute/praesenzUngelesen.js\"; import { PraesenzFehlt } from \"./PraesenzFehlt.jsx\"; import { leseFehlerFuer } from \"../../lib/leseFehler.js\"; import { vorOrtZuFrueh } from \"../maHeute/vorOrtAb.js\"; import { AntwortenFehlen, PlanFehlt } from \"./PlanFehlt.jsx\"; import { antwortenUngelesen } from \"../../lib/antwortenUngelesen.js\"; import { useLetzterPlan } from \"./letzterPlan.js\"; import { useFreiUngewiss } from \"./nichtGeladenStand.js\";   // MA-1 23.12\n"
  ],
  [
    "        {schicht.funktion || sakra || anr ? <span><Ic n=\"site\" />{[funktionSatz(schicht.funktion), schicht.binSakra && /Sakra/.test(funktionSatz(schicht.funktion)) ? \"\" : sakra, anr ? `${tt(\"Auftrag\")} A-${String(anr).replace(/^A-?/, \"\")}` : \"\"].filter(Boolean).join(\" · \")}</span> : null}\n",
    "        {schicht.funktion || sakra || anr ? <span><Ic n=\"site\" />{[schicht.funktion, sakra, anr ? `A-${String(anr).replace(/^A-?/, \"\")}` : \"\"].filter(Boolean).join(\" · \")}</span> : null}\n"
  ],
  // tête du Mitarbeiter 9b95e052bd5 : plan, réponses, présence, Fahrgemeinschaft pas lus ; un ✓ seulement quand le serveur a le geste
  [
    "import { checkinAusfuehren } from \"../maHeute/checkin.js\"; import { tagesStand, anwesenZeile, anwesenMerken } from \"../maHeute/tagesStand.js\"; import FeierabendHeute from \"./FeierabendHeute.jsx\"; import { StatusHaken, StatusWort } from \"../antraege/components/StatusOffen.jsx\"; import { praesenzUnklar } from \"../maHeute/praesenzUngelesen.js\"; import { PraesenzFehlt } from \"./PraesenzFehlt.jsx\"; import { leseFehlerFuer } from \"../../lib/leseFehler.js\"; import { vorOrtZuFrueh } from \"../maHeute/vorOrtAb.js\"; import { AntwortenFehlen, PlanFehlt } from \"./PlanFehlt.jsx\"; import { antwortenUngelesen } from \"../../lib/antwortenUngelesen.js\"; import { useLetzterPlan } from \"./letzterPlan.js\"; import { useFreiUngewiss } from \"./nichtGeladenStand.js\";   // MA-1 23.12\n",
    "import { checkinAusfuehren } from \"../maHeute/checkin.js\"; import { tagesStand, anwesenZeile, anwesenMerken } from \"../maHeute/tagesStand.js\"; import FeierabendHeute from \"./FeierabendHeute.jsx\"; import { StatusHaken, StatusWort } from \"../antraege/components/StatusOffen.jsx\"; import { vorOrtZuFrueh } from \"../maHeute/vorOrtAb.js\";   // MA-1 23.12\n"
  ],
  [
    "  if (nurLesen || (phase === \"nach\" && !schicht.vortag)) return null; if (praesenzUnklar(anwesen, schicht.startIso, jetzt instanceof Date && !isNaN(jetzt) ? jetzt : new Date())) return <PraesenzFehlt />;\n",
    "  if (nurLesen || (phase === \"nach\" && !schicht.vortag)) return null;\n"
  ],
  [
    "  useLetzterPlan({ data: q && q.data, name, meId, nurLesen: !!(q && q.nurLesen) || !!V.heute }); const daten = q ? q.data : null, ungewiss = useFreiUngewiss(daten && daten.weeks, jetzt instanceof Date && !isNaN(jetzt) ? jetzt : undefined); useEffect(() => { anwesenMerken(meId, q && q.anwesen); }, [meId, q]);\n",
    "  const daten = q ? q.data : null; useEffect(() => { anwesenMerken(meId, q && q.anwesen); }, [meId, q]);\n"
  ],
  [
    "  const { liste: roh, erledigt, gelesen } = V.aufgaben || A, alle = Array.isArray(roh) && !V.aufgaben && antwortenUngelesen() ? roh.filter((z) => !(z && (z.id === \"bestaetigen\" || z.id === \"weitere\"))) : roh;\n",
    "  const { liste: alle, erledigt, gelesen } = V.aufgaben || A;\n"
  ],
  [
    "  const fgText = V.fgText || (fgS ? (fgS.abgesagt && !fgS.binFahrer ? `${tt(\"Fahrgemeinschaft\")}: ${tt(\"abgesagt\")}` : fgS.binFahrer ? tt(\"Fahrgemeinschaft: du fährst\") : `${tt(\"Fahrgemeinschaft\")}: ${(fgS.fg.fahrer && fgS.fg.fahrer.name) || \"—\"} ${tt(\"fährt\")}`) : s0 && !V.heute && (fgQ.isError || fgQ.failureCount > 0 || leseFehlerFuer([\"state:fahrgemeinschaften\"])) ? `${tt(\"Fahrgemeinschaft\")}: ${tt(\"nicht geladen\")}` : \"\");\n",
    "  const fgText = V.fgText || (fgS ? (fgS.abgesagt && !fgS.binFahrer ? `${tt(\"Fahrgemeinschaft\")}: ${tt(\"abgesagt\")}` : fgS.binFahrer ? tt(\"Fahrgemeinschaft: du fährst\") : `${tt(\"Fahrgemeinschaft\")}: ${(fgS.fg.fahrer && fgS.fg.fahrer.name) || \"—\"} ${tt(\"fährt\")}`) : \"\");\n"
  ],
  [
    "    : ungewiss && !V.heute ? <PlanFehlt meId={meId} jetzt={zeit} /> : <HeldFrei jetzt={zeit} naechste={naechste} onPlan={onPlan}\n",
    "    : <HeldFrei jetzt={zeit} naechste={naechste} onPlan={onPlan}\n"
  ],
  [
    "  const antwortFehlt = !!s0 && !V.heute && antwortenUngelesen(), held = antwortFehlt ? <>{heldKern}<AntwortenFehlen />{stand}</> : v2TerrainHeld(stand ? <>{heldKern}{stand}</> : heldKern, { q, name, meId, zeit, onPlan, nurLesen, antraege: antraegeH, bestaetigung: MA_BESTAETIGUNG });   // V2-TERRAIN (18.12) : concept:v2_ecran_terrain_1217 — AN : « Was sich für dich geändert hat » sous l'en-tête ; AUS : `held` lui-même\n",
    "  const held = v2TerrainHeld(stand ? <>{heldKern}{stand}</> : heldKern, { q, name, meId, zeit, onPlan, nurLesen, antraege: antraegeH, bestaetigung: MA_BESTAETIGUNG });   // V2-TERRAIN (18.12) : concept:v2_ecran_terrain_1217 — AN : « Was sich für dich geändert hat » sous l'en-tête ; AUS : `held` lui-même\n"
  ],
  [
    "  const wocheKarte = q && !(ungewiss && !V.woche) ? <WocheKarte tage={V.woche || (naechsteWoche ? wocheMoSo(q.data, name, morgen, meId).map((t) => ({ ...t, heute: false })) : wocheMoSo(q.data, name, zeit, meId))}\n",
    "  const wocheKarte = q ? <WocheKarte tage={V.woche || (naechsteWoche ? wocheMoSo(q.data, name, morgen, meId).map((t) => ({ ...t, heute: false })) : wocheMoSo(q.data, name, zeit, meId))}\n"
  ],
  ["import { fahrgemeinschaftenRepository } from \"../fahrgemeinschaft/repository.js\"; import { useMitHandfahrten } from \"../fahrgemeinschaft/handfahrtenHeute1223.js\";\n", "import { fahrgemeinschaftenRepository } from \"../fahrgemeinschaft/repository.js\";\n"],   // Z5 23.12 : fahrgemeinschaft:handfahrten_heute_1223
  ["  const [fgAlle, fgAlleGelesen] = useMitHandfahrten(fgQ.data), fgS = s0 ? fgDerSchicht(fgAlle, { maId: meId, name, datum: isoDay(s0.dd instanceof Date && !isNaN(s0.dd) ? s0.dd : zeit), baustelle: s0.baustelle }) : null;\n", "  const fgS = s0 ? fgDerSchicht(fgQ.data, { maId: meId, name, datum: isoDay(s0.dd instanceof Date && !isNaN(s0.dd) ? s0.dd : zeit), baustelle: s0.baustelle }) : null;\n"],   // Z5 23.12 : fahrgemeinschaft:handfahrten_heute_1223
  ["  const stand = maEinfachAn() && !nurLesen ? <DeinStandKette q={q} name={name} zeit={zeit} lage={lage} zurUnterschrift={zurUnterschrift} aushaenge={aushaengeListe} fgListe={fgQ.isSuccess && fgAlleGelesen ? fgAlle || [] : undefined} jetzt={jetztZeile} nurLesen={nurLesen} offen={{ liste, gelesen }} /> : null;   // HF5 bis (13.12) : sa chaîne (concept ch. 6) + la seule prochaine action ; `offen` (planspiel:ville_terrain_1222) : la même liste que « Noch offen », lue seulement clé AN\n", "  const stand = maEinfachAn() && !nurLesen ? <DeinStandKette q={q} name={name} zeit={zeit} lage={lage} zurUnterschrift={zurUnterschrift} aushaenge={aushaengeListe} fgListe={fgQ.isSuccess ? fgQ.data || [] : undefined} jetzt={jetztZeile} nurLesen={nurLesen} offen={{ liste, gelesen }} /> : null;   // HF5 bis (13.12) : sa chaîne (concept ch. 6) + la seule prochaine action ; `offen` (planspiel:ville_terrain_1222) : la même liste que « Noch offen », lue seulement clé AN\n"],   // Z5 23.12 : fahrgemeinschaft:handfahrten_heute_1223
  // D20 : un ✓ seulement quand le serveur a le geste
  [
    "import { checkinAusfuehren } from \"../maHeute/checkin.js\"; import { tagesStand, anwesenZeile, anwesenMerken } from \"../maHeute/tagesStand.js\"; import FeierabendHeute from \"./FeierabendHeute.jsx\"; import { StatusHaken, StatusWort } from \"../antraege/components/StatusOffen.jsx\"; import { vorOrtZuFrueh } from \"../maHeute/vorOrtAb.js\"; import { PlanFehlt } from \"./PlanFehlt.jsx\"; import { useLetzterPlan } from \"./letzterPlan.js\"; import { useFreiUngewiss } from \"./nichtGeladenStand.js\";   // MA-1 23.12\n",
    "import { checkinAusfuehren } from \"../maHeute/checkin.js\"; import { tagesStand, anwesenZeile, anwesenMerken } from \"../maHeute/tagesStand.js\"; import FeierabendHeute from \"./FeierabendHeute.jsx\"; import { vorOrtZuFrueh } from \"../maHeute/vorOrtAb.js\";   // MA-1 23.12\n"
  ],
  [
    "  } const st = tagesStand({ anw: anwesenZeile(anwesen, { id: schicht.id, name: (me && me.name) || \"\", maId: (me && me.id) || \"\" }) }); if (st && st.st !== \"unterwegs\") return <span className=\"mx-btn here\" data-anker=\"heute.checkin.plan\" role=\"status\"><StatusHaken schichtRef={schicht.ref} status={st.st} ok={<Ic n=\"check\" />} />{tt(st.st === \"feierabend\" ? \"Feierabend\" : \"Vor Ort seit\")} {uhr(st.ts)}<StatusWort schichtRef={schicht.ref} status={st.st} /></span>;   /* MA-1 (23.12) : « Vor Ort » ou « Feierabend » dit au Plan vaut ici aussi — Heute ne redemande pas « Ich bin vor Ort ». */\n",
    "  } const st = tagesStand({ anw: anwesenZeile(anwesen, { id: schicht.id, name: (me && me.name) || \"\", maId: (me && me.id) || \"\" }) }); if (st && st.st !== \"unterwegs\") return <span className=\"mx-btn here\" data-anker=\"heute.checkin.plan\" role=\"status\"><Ic n=\"check\" />{tt(st.st === \"feierabend\" ? \"Feierabend\" : \"Vor Ort seit\")} {uhr(st.ts)}</span>;   /* MA-1 (23.12) : « Vor Ort » ou « Feierabend » dit au Plan vaut ici aussi — Heute ne redemande pas « Ich bin vor Ort ». */\n"
  ],
  ["import { isoDay } from \"../../lib/dates.js\"; import { heuteAntraegeLesen } from \"./heuteAntraege.js\"; import { buildAbsences, isAbsent } from \"../../lib/woche.js\"; import { krankHeld, mitEigenerKrankmeldung } from \"./krankHeute1223.jsx\";   // A2-ma-15 · Z5 23.12\n", "import { isoDay } from \"../../lib/dates.js\"; import { heuteAntraegeLesen } from \"./heuteAntraege.js\"; import { buildAbsences, isAbsent } from \"../../lib/woche.js\";   // A2-ma-15\n"],   // Z5 23.12 : ma:krank_heute_1223
  ["  /* AUDIT2-1113 A2-ma-15 : un jour d'absence ACCORDÉE (Urlaub, Krank — buildAbsences, la même table que le Plan « abwesend »), */ /* Heute ne montre pas la Schicht (ni « Ich bin vor Ort », ni PSA « vor Beginn »). Liste illisible : rien n'est retiré. */ const [antraegeH, setAntraegeH] = useState(null); useEffect(() => { let ok = true; heuteAntraegeLesen().then((l) => { if (ok) setAntraegeH(Array.isArray(l) ? l : null); }, () => {}); return () => { ok = false; }; }, [daten, q && q.antraege]); const absH = useMemo(() => (antraegeH ? buildAbsences(mitEigenerKrankmeldung(antraegeH, meId, name)) : null), [antraegeH, meId, name]); const gerechnet = useMemo(() => (daten ? heuteSchichten(daten, name, meId, new Date(minute * 60000)).filter((s) => !(absH && s.dd && isAbsent(absH, name, s.dd))) : []), [daten, name, meId, minute, absH]);\n", "  /* AUDIT2-1113 A2-ma-15 : un jour d'absence ACCORDÉE (Urlaub, Krank — buildAbsences, la même table que le Plan « abwesend »), */ /* Heute ne montre pas la Schicht (ni « Ich bin vor Ort », ni PSA « vor Beginn »). Liste illisible : rien n'est retiré. */ const [antraegeH, setAntraegeH] = useState(null); useEffect(() => { let ok = true; heuteAntraegeLesen().then((l) => { if (ok) setAntraegeH(Array.isArray(l) ? l : null); }, () => {}); return () => { ok = false; }; }, [daten]); const absH = useMemo(() => (antraegeH ? buildAbsences(antraegeH) : null), [antraegeH]); const gerechnet = useMemo(() => (daten ? heuteSchichten(daten, name, meId, new Date(minute * 60000)).filter((s) => !(absH && s.dd && isAbsent(absH, name, s.dd))) : []), [daten, name, meId, minute, absH]);\n"],   // Z5 23.12 : ma:krank_heute_1223
  ["  const krankKern = nurLesen ? null : krankHeld(antraegeH, meId, name, zeit), heldKern = krankKern ? krankKern : s0\n", "  const heldKern = s0\n"],   // Z5 23.12 : ma:krank_heute_1223
  // « Vor Ort » à partir de 3 heures avant le début (COORD4)
  [
    "import { checkinAusfuehren } from \"../maHeute/checkin.js\"; import { tagesStand, anwesenZeile, anwesenMerken } from \"../maHeute/tagesStand.js\"; import FeierabendHeute from \"./FeierabendHeute.jsx\"; import { vorOrtZuFrueh } from \"../maHeute/vorOrtAb.js\";   // MA-1 23.12\n",
    "import { checkinAusfuehren } from \"../maHeute/checkin.js\"; import { tagesStand, anwesenZeile, anwesenMerken } from \"../maHeute/tagesStand.js\"; import FeierabendHeute from \"./FeierabendHeute.jsx\";   // MA-1 23.12\n"
  ],
  [
    "  const frueh = tagFehler ? null : vorOrtZuFrueh(schicht.startIso, jetzt instanceof Date && !isNaN(jetzt) ? jetzt : new Date()); return frueh ? <span className=\"mx-btn here\" data-anker=\"heute.checkin.frueh\" role=\"status\">{tt(frueh.text)}</span> : <button type=\"button\" className=\"mx-btn gold\" data-anker=\"heute.checkin\" disabled={!!tagFehler || sa.laedt}\n",
    "  return <button type=\"button\" className=\"mx-btn gold\" data-anker=\"heute.checkin\" disabled={!!tagFehler || sa.laedt}\n"
  ],
  // deuxième sha (Feierabend sur Heute) : d'abord ramenées à leur forme du premier, puis les paires d'avant
  [
    "import { checkinAusfuehren } from \"../maHeute/checkin.js\"; import { tagesStand, anwesenZeile, anwesenMerken } from \"../maHeute/tagesStand.js\"; import FeierabendHeute from \"./FeierabendHeute.jsx\";   // MA-1 23.12\n",
    "import { checkinAusfuehren } from \"../maHeute/checkin.js\"; import { tagesStand, anwesenZeile, anwesenMerken } from \"../maHeute/tagesStand.js\";   // MA-1 23.12\n"
  ],
  [
    "  if (ci && (tagesStand({ anw: anwesenZeile(anwesen, { id: schicht.id, name: (me && me.name) || \"\", maId: (me && me.id) || \"\" }), checkin: ci }) || {}).st !== \"feierabend\") {\n",
    "  if (ci) {\n"
  ],
  [
    "export function HeldSchicht({ schicht, jetzt, me, nurLesen = false, toast = null, zuUnterschrift = null, zuWartet = 0, onUnterschrift = null, onFahrgemeinschaft = null, onChat = null, fgText = \"\", anr = \"\", anwesen = null, mutiereAnwesen = null, wochen = [] }) {\n",
    "export function HeldSchicht({ schicht, jetzt, me, nurLesen = false, toast = null, zuUnterschrift = null, zuWartet = 0, onUnterschrift = null, onFahrgemeinschaft = null, onChat = null, fgText = \"\", anr = \"\", anwesen = null }) {\n"
  ],
  [
    "        {ph.phase !== \"nach\" || schicht.vortag ? <CheckinKnopf me={me} schicht={schicht} nurLesen={nurLesen} toast={toast} phase={ph.phase} jetzt={jetzt} anwesen={anwesen} /> : null}<FeierabendHeute me={me} schicht={schicht} phase={ph.phase} nurLesen={nurLesen} toast={toast} anwesen={anwesen} mutiereAnwesen={mutiereAnwesen} wochen={wochen} />\n",
    "        {ph.phase !== \"nach\" || schicht.vortag ? <CheckinKnopf me={me} schicht={schicht} nurLesen={nurLesen} toast={toast} phase={ph.phase} jetzt={jetzt} anwesen={anwesen} /> : null}\n"
  ],
  [
    "    ? <HeldSchicht schicht={s0} jetzt={zeit} me={q.me} nurLesen={nurLesen} toast={q.toast} anwesen={q.anwesen} mutiereAnwesen={q.mutiereAnwesen} wochen={(q.data && q.data.weeks) || []} zuUnterschrift={zurUnterschrift && zurUnterschrift.gemessen && zurUnterschrift.liste.length ? zuListe.length : null /* MA-1 : aucun document → on ne dit pas « Alles unterschrieben » */} zuWartet={zuWartetN}\n",
    "    ? <HeldSchicht schicht={s0} jetzt={zeit} me={q.me} nurLesen={nurLesen} toast={q.toast} anwesen={q.anwesen} zuUnterschrift={zurUnterschrift && zurUnterschrift.gemessen && zurUnterschrift.liste.length ? zuListe.length : null /* MA-1 : aucun document → on ne dit pas « Alles unterschrieben » */} zuWartet={zuWartetN}\n"
  ],
  ["  const quellen = { basis, ist: (q && q.ist) || null, me: q && q.me,", "  const quellen = { basis, me: q && q.me,"],   // Z5 23.12
  [
    "import { treffpunktTeile, treffpunktRoute, treffpunktOhneWort } from \"../../lib/treffpunkt.js\";\n",
    "import { treffpunktTeile, treffpunktRoute } from \"../../lib/treffpunkt.js\";\n"
  ],
  [
    "import { checkinAusfuehren } from \"../maHeute/checkin.js\"; import { tagesStand, anwesenZeile, anwesenMerken } from \"../maHeute/tagesStand.js\";   // MA-1 23.12\n",
    "import { checkinAusfuehren } from \"../maHeute/checkin.js\";\n"
  ],
  [
    "function CheckinKnopf({ me, schicht, nurLesen, toast, phase, jetzt = null, anwesen = null }) {\n",
    "function CheckinKnopf({ me, schicht, nurLesen, toast, phase, jetzt = null }) {\n"
  ],
  [
    "  } const st = tagesStand({ anw: anwesenZeile(anwesen, { id: schicht.id, name: (me && me.name) || \"\", maId: (me && me.id) || \"\" }) }); if (st && st.st !== \"unterwegs\") return <span className=\"mx-btn here\" data-anker=\"heute.checkin.plan\" role=\"status\"><Ic n=\"check\" />{tt(st.st === \"feierabend\" ? \"Feierabend\" : \"Vor Ort seit\")} {uhr(st.ts)}</span>;   /* MA-1 (23.12) : « Vor Ort » ou « Feierabend » dit au Plan vaut ici aussi — Heute ne redemande pas « Ich bin vor Ort ». */\n",
    "  }\n"
  ],
  [
    "export function HeldSchicht({ schicht, jetzt, me, nurLesen = false, toast = null, zuUnterschrift = null, zuWartet = 0, onUnterschrift = null, onFahrgemeinschaft = null, onChat = null, fgText = \"\", anr = \"\", anwesen = null }) {\n",
    "export function HeldSchicht({ schicht, jetzt, me, nurLesen = false, toast = null, zuUnterschrift = null, zuWartet = 0, onUnterschrift = null, onFahrgemeinschaft = null, onChat = null, fgText = \"\", anr = \"\" }) {\n"
  ],
  [
    "        {tp && tp.text ? <span><Ic n=\"pin\" />{tt(\"Treffpunkt\")}: {treffpunktOhneWort(tp.text)}</span> : null}\n",
    "        {tp && tp.text ? <span><Ic n=\"pin\" />{tt(\"Treffpunkt\")}: {tp.text}</span> : null}\n"
  ],
  [
    "        {ph.phase !== \"nach\" || schicht.vortag ? <CheckinKnopf me={me} schicht={schicht} nurLesen={nurLesen} toast={toast} phase={ph.phase} jetzt={jetzt} anwesen={anwesen} /> : null}\n",
    "        {ph.phase !== \"nach\" || schicht.vortag ? <CheckinKnopf me={me} schicht={schicht} nurLesen={nurLesen} toast={toast} phase={ph.phase} jetzt={jetzt} /> : null}\n"
  ],
  [
    "  useLetzterPlan({ data: q && q.data, name, meId, nurLesen: !!(q && q.nurLesen) || !!V.heute }); const daten = q ? q.data : null, ungewiss = useFreiUngewiss(daten && daten.weeks, jetzt instanceof Date && !isNaN(jetzt) ? jetzt : undefined); useEffect(() => { anwesenMerken(meId, q && q.anwesen); }, [meId, q]);\n",
    "  const daten = q ? q.data : null;\n"
  ],
  [
    "    ? <HeldSchicht schicht={s0} jetzt={zeit} me={q.me} nurLesen={nurLesen} toast={q.toast} anwesen={q.anwesen} zuUnterschrift={zurUnterschrift && zurUnterschrift.gemessen && zurUnterschrift.liste.length ? zuListe.length : null /* MA-1 : aucun document → on ne dit pas « Alles unterschrieben » */} zuWartet={zuWartetN}\n",
    "    ? <HeldSchicht schicht={s0} jetzt={zeit} me={q.me} nurLesen={nurLesen} toast={q.toast} zuUnterschrift={zurUnterschrift && zurUnterschrift.gemessen ? zuListe.length : null} zuWartet={zuWartetN}\n"
  ],
  [
    "  // MA-1 (23.12) : « Vor Ort » ou « Feierabend » dit au Plan vaut ici aussi — Heute ne redemande pas « Ich bin vor Ort ».\n  const st = tagesStand({ anw: anwesenZeile(anwesen, { id: schicht.id, name: (me && me.name) || \"\", maId: (me && me.id) || \"\" }) });\n  if (st && st.st !== \"unterwegs\") return <span className=\"mx-btn here\" data-anker=\"heute.checkin.plan\" role=\"status\"><Ic n=\"check\" />{tt(st.st === \"feierabend\" ? \"Feierabend\" : \"Vor Ort seit\")} {uhr(st.ts)}</span>;\n",
    ""
  ],
  [
    "  const n = tage.reduce((s, t) => s + t.schichten.filter((x) => x.zaehlt !== false).length, 0); const ohneId = tage.some((t) => t && t.ohneId === true);   // R-MA1 (ma:sicht_nur_ich_1219) : semaine non attribuable\n",
    "  const n = tage.reduce((s, t) => s + t.schichten.length, 0); const ohneId = tage.some((t) => t && t.ohneId === true);   // R-MA1 (ma:sicht_nur_ich_1219) : semaine non attribuable\n"
  ],
  // josan:zwilling_eins_1223 : la carte « Morgen », juste sous la Schicht
  [
    "  onPlan = null, onDokument = null, onNichtErhalten = null, onAushaenge = null, onAbweichung = null, onJosan = null, josanHinweis = null, neuInTeam = null, kw = \"\", vorgabe = null, unterwegs = null, lageKarte = null, lage = null, abend = null }) {\n",
    "  onPlan = null, onDokument = null, onNichtErhalten = null, onAushaenge = null, onAbweichung = null, onJosan = null, josanHinweis = null, neuInTeam = null, kw = \"\", vorgabe = null, unterwegs = null, lageKarte = null, lage = null }) {\n"
  ],
  [
    "  /* josan:zwilling_eins_1223 : « Morgen » dès 16 h, sous la Schicht ; AUS : null */ const morgenKarte = abend ? abend({ gelesen: !!gelesen && Array.isArray(alle), anzahl: Array.isArray(alle) ? alle.length : null }) : null; const held = v2TerrainHeld(stand || morgenKarte ? <>{heldKern}{morgenKarte}{stand}</> : heldKern, { q, name, meId, zeit, onPlan, nurLesen, antraege: antraegeH, bestaetigung: MA_BESTAETIGUNG });   // V2-TERRAIN (18.12) : concept:v2_ecran_terrain_1217 — AN : « Was sich für dich geändert hat » sous l'en-tête ; AUS : `held` lui-même\n",
    "  const held = v2TerrainHeld(stand ? <>{heldKern}{stand}</> : heldKern, { q, name, meId, zeit, onPlan, nurLesen, antraege: antraegeH, bestaetigung: MA_BESTAETIGUNG });   // V2-TERRAIN (18.12) : concept:v2_ecran_terrain_1217 — AN : « Was sich für dich geändert hat » sous l'en-tête ; AUS : `held` lui-même\n"
  ]
]);
