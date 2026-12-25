// 25.12.2026 · MA-TELEFON (netz:letzter_stand_1225, AUS) — LISTE FERMÉE de ce que le hotfix « réseau faible » change dans KommTeam.jsx,
// pour les bancs qui figent ce fichier. `vorNetz` rend le fichier d'avant ; un écart absent ou double lève.
const LISTE = [
 [
  "return mit(async () => { if (wartenKann()) { const g0 = gOffen && gOffen.id === gId ? gOffen : null, w = await kanalWarten.sendenOderWarten({ id: stabileId(gSendeId.current, [gId, t, !!best, zitat && zitat.id, !!dringend], neueGruppenNachrichtId), art: \"gruppe\", gruppe: gId, text: t, bestaetigung: (!!best && darfBestaetigungVerlangen(g0)) || null, zitat: zitat && zitat.id ? zitat.id : null, dringend: (gruppeDringendOk(g0) && !!dringend) || null, am: new Date().toISOString() }, { frist: wartenMs }); if (w && w.wartet) { gSendeId.current.id = null; return; } } else await gruppenServer.senden(gId, stabileId(",
  "return mit(async () => { await gruppenServer.senden(gId, stabileId("
 ],
 [
  "if (r.gesendet) { if (geb) setGebEntw(null); else alleId.current.id = null; if (!(r.antwort && r.antwort.wartet)) await alleLaden(); }",
  "if (r.gesendet) { if (geb) setGebEntw(null); else alleId.current.id = null; await alleLaden(); }"
 ],
 [
  "const alleTuer = (id, inhalt, o) => (wartenKann() && !nurLesen && !datei ? kanalWarten.sendenOderWarten({ id, art: \"alle\", inhalt, text: inhalt.text, am: new Date().toISOString() }, { frist: wartenMs }) : kommServer.alleSenden(id, inhalt, o)), server = { alleSenden: (id, tx) => alleTuer(id, { ...alleInhalt(tx, wie)",
  "const server = { alleSenden: (id, tx) => kommServer.alleSenden(id, { ...alleInhalt(tx, wie)"
 ],
 [
  "else if (wartenKann()) { const inhalt = dispoGruppeRepository.inhalt(meinIch, eingabe), w = await kanalWarten.sendenOderWarten({ id: stabileId(gruppeId.current, eingabe, neueId), art: \"team\", inhalt, text: inhalt.text || inhalt.titel || \"\", am: new Date().toISOString() }, { frist: wartenMs }); if (w && w.wartet) { gruppeId.current.id = null; return; } } else await dispoGruppeRepository.senden(meinIch, stabileId(gruppeId.current, eingabe, neueId), eingabe);",
  "else await dispoGruppeRepository.senden(meinIch, stabileId(gruppeId.current, eingabe, neueId), eingabe);"
 ],
 [
  "  /* 25.12 (netz:letzter_stand_1225) : was auf dem Gerät wartet, unten im Faden ; unter dem Namen steht, von wann er ist */ const standArt = cur === FIX.team ? FADEN.team : cur === FIX.alle ? FADEN.alle : gId ? FADEN.gruppe(gId) : \"\"; if (standArt && letzterStandAn() && !nurLesen) { const w = wartendeEintraege(wartend, { art: standArt, da: eintraege, ich, jetzt }); if (w.length) eintraege = [...eintraege, ...w]; const vom = standVom(standArt), fehltNoch = cur === FIX.team ? teamUnklar : cur === FIX.alle ? alleUnklar : !gOffen; if (vom) untertitel = tt(\"Stand\") + \" \" + standZeit(vom, jetzt).replace(/^heute, /, \"\") + \" · \" + tt(\"kein Netz\"); else if (fehltNoch) untertitel = tt(\"Nachrichten werden geladen …\"); } if (nurLesen && !sperre) sperre = tt(\"Nur-Ansicht: hier wird nichts geschrieben.\");",
  "  if (nurLesen && !sperre) sperre = tt(\"Nur-Ansicht: hier wird nichts geschrieben.\");"
 ],
 [
  "if (!gruppe.bereit && !teamUnklar) sperre",
  "if (!gruppe.bereit) sperre"
 ],
 [
  "  const gOeffnen = useCallback((id) => { if (!nurLesen) gruppenServer.zitate(id).then((karte) => setGZit({ g: id, karte: karte || null }), () => setGZit(null)); return gruppeZeigen(id).then((r) => { if (gIdRef.current === id) setGOffen(r || false); }, (e) => { if (gIdRef.current === id) setGOffen((alt) => (letzterStandAn() && nichtsGehoert(e) ? (alt && alt.id === id ? alt : null) : false)); }); }, [nurLesen]);   // 11.11 (Audit K2) : die Antwort einer ANDEREN Gruppe überschreibt die offene nicht mehr",
  "  const gOeffnen = useCallback((id) => { if (!nurLesen) gruppenServer.zitate(id).then((karte) => setGZit({ g: id, karte: karte || null }), () => setGZit(null)); return gruppenServer.lesen(id).then((r) => { if (gIdRef.current === id) setGOffen(r || false); }, () => { if (gIdRef.current === id) setGOffen(false); }); }, [nurLesen]);   // 11.11 (Audit K2) : die Antwort einer ANDEREN Gruppe überschreibt die offene nicht mehr"
 ],
 [
  "  const alleUnklar = letzterStandAn() && !nurLesen && alleAntwort === undefined, alleZ = alleUnklar ? { ...alleKanalZustand(null), mitglied: true, darfLesen: true, darfSchreiben: true } : alleKanalZustand(alleAntwort, { nurLesen });   // 25.12 : ohne Antwort kein Schloss, der Server urteilt beim Senden",
  "  const alleZ = alleKanalZustand(alleAntwort, { nurLesen });"
 ],
 [
  "alleLesenBehalten(alleZeigen, setAlleAntwort)",
  "alleLesenBehalten(() => teamServer.alleLesen(null), setAlleAntwort)"
 ],
 [
  "  useStandTakt(); const gruppeRoh = useDispoGruppe(), teamUnklar = letzterStandAn() && !nurLesen && gruppeUnklar(), gruppe0 = useMemo(() => (teamUnklar ? { ...gruppeRoh, unklar: true } : gruppeRoh), [gruppeRoh, teamUnklar]);",
  "  const gruppe0 = useDispoGruppe();"
 ],
 [
  "gruppenZeigen().then((r) => setGStand(r || null), (e) => setGStand((alt) => (letzterStandAn() && nichtsGehoert(e) ? alt : null)))",
  "gruppenServer.meine().then((r) => setGStand(r || null), () => setGStand(null))"
 ],
 [
  "{m.wartet ? <span role=\"status\" data-anker=\"team.wartet\">{m.wartetFehler ? tt(\"Nicht gesendet\") + \": \" + tt(m.wartetFehler) + \" \" : tt(\"wartet auf Netz\") + \" · \"}</span> : null}{m.wartetFehler ? <button type=\"button\" style={{ border: 0, background: \"none\", color: \"inherit\", fontFamily: \"inherit\", fontSize: \"inherit\", textDecoration: \"underline\", minHeight: 44 }} onClick={() => kanalWarten.verwerfen(m.id)}>{tt(\"Entfernen\")}</button> : uhr(m.ts)}{mein && m.stand && <Tick stand={m.stand} />}</span>",
  "{uhr(m.ts)}{mein && m.stand && <Tick stand={m.stand} />}</span>"
 ],
 [
  " import { alleZeigen, gruppenZeigen, gruppeZeigen, FADEN } from \"../../chat/letzterFaden1225.js\"; import { letzterStandAn, nichtsGehoert, standVom, standZeit } from \"../../../lib/letzterStand1225.js\"; import { useNachlesen, useStandTakt } from \"../../../lib/letzterStandHook1225.js\"; import { kanalWarten } from \"../../chat/kanalWarten.js\"; import { useWartende } from \"../../../lib/wartelisteHook.js\"; import { wartendeEintraege, wartenKann, wartenMs } from \"./kommWarten1225.js\"; import { josanVomKopf } from \"./josanKopf.js\";",
  " import { josanVomKopf } from \"./josanKopf.js\";"
 ],
 [
  "gruppeLaden, gruppeUnklar } from \"../gruppeSpeicher.js\";",
  "gruppeLaden } from \"../gruppeSpeicher.js\";"
 ],
 [
  "  useEffect(() => { if (gId) gOeffnen(gId); }, [gId, gOeffnen]); /* 25.12 (netz:letzter_stand_1225) : Netz zurück oder späte Antwort → nur diese Fäden neu ; was auf dem Gerät wartet, steht im Faden */ const nachlesen = (a) => { if (a.has(FADEN.team) && meinIch.email) gruppeLaden(meinIch, dispoProfiles).catch(() => {}); if (a.has(FADEN.alle)) alleLaden(); if (a.has(FADEN.gruppen)) gLaden(); if (gId && a.has(FADEN.gruppe(gId))) gOeffnen(gId); }; useNachlesen(nachlesen); const wartend = useWartende(kanalWarten, () => { if (letzterStandAn()) nachlesen(new Set([FADEN.team, FADEN.alle, ...(gId ? [FADEN.gruppe(gId)] : [])])); });",
  "  useEffect(() => { if (gId) gOeffnen(gId); }, [gId, gOeffnen]);"
 ]
];
export const vorNetz = (pfad, text) => (pfad.endsWith("/KommTeam.jsx") ? LISTE.reduce((t, [neu, alt]) => { if (t.split(neu).length !== 2) throw new Error("NON PROUVÉ : KommTeam.jsx : " + neu.slice(0, 80)); return t.replace(neu, () => alt); }, text) : text);
/** Dieselben Paare, für Listen, die sie so lesen. */
export const netzPaare = LISTE.map(([neu, alt]) => [neu, alt]);
