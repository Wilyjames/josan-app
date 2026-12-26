// S5-LAGE · 23.12.2026 — la Lage dans l'ordre du Chef (19:40) : ses mots exacts dans App.jsx, à retirer AVANT ceux de LAGE_APP. Clé josan:zwilling_eins_1223 AUS : `lageAlt()` = l'écran d'hier.
import { LAGE_JSX_WAHR } from "./_wahr.js";
export const LAGE_APP_PLATZ = Object.freeze([
  Object.freeze([";const lageAlt=(teil=null)=><div data-anker={teil===\"rest\"?\"lage.tor-rest\":\"lage.tor\"}><LageSchirm ohneTag={lageNeu} teil={teil} drole={drole", ";const lageAlt=()=><div data-anker=\"lage.tor\"><LageSchirm ohneTag={lageNeu} drole={drole"]),
  Object.freeze(["):null}/>{teil!==\"oben\"&&<CockpitMetier drole={", "):null}/><CockpitMetier drole={"]),
  Object.freeze([":undefined)}/>}</div>;return", ":undefined)}/></div>;return"]),
]);
export const LEITSTAND_PLATZ = Object.freeze([
  Object.freeze([" offenStart = null, teil = null, zuerst = null }) {", " offenStart = null }) {"]),
  Object.freeze(["  if (!daten) return <Huelle>{zuerst ? <KetteZuerst da={zuerst} heute={heute} zeitraumStart={zeitraumStart} sonst={<Skelett zeilen={5} />} /> : <Skelett zeilen={5} />}</Huelle>;", "  if (!daten) return <Huelle><Skelett zeilen={5} /></Huelle>;"]),   // zuerst1223.js : ce qui est lu, d'abord
  Object.freeze([" import { KetteZuerst } from \"./KetteZuerst.jsx\";", ""]),
  Object.freeze(["  const schonOben = teil === \"rest\" /* la Kette, ses tuiles et le choix de la semaine sont en haut de la Lage ; les deux morceaux montrent la même semaine (zeitraumLage.js) */; const bedRuhig =", "  const bedRuhig ="]),
  Object.freeze(["      {teil === \"oben\" ? null : <><Held auge={", "      <Held auge={"]),
  // 26.12 (A4, COORD) : le choix de la semaine est en haut de la Lage (WochenWahl.jsx) ; zeitraumLage.js tient la semaine des deux morceaux
  Object.freeze([" }} />}</>}{teil === \"oben\" ? <WochenWahl zeitraum={zeitraum} heute={heute} daten={daten} kette={kette} setzen={(k) => { setZeitraum(k); setOffen(null); }} /> : null}{kopf && !schonOben ? <KetteKopf ", " }} />{kopf ? <KetteKopf "]),
  Object.freeze(["const [zeitraum, setZeitraum] = useZeitraumLage(teil, () => zeitraumHotfix(zeitraumStart, heute));", "const [zeitraum, setZeitraum] = useState(() => zeitraumHotfix(zeitraumStart, heute));"]),
  Object.freeze(["import WocheNachspielen from \"../q2/WocheNachspielen.jsx\"; import { useZeitraumLage } from \"./zeitraumLage.js\"; import WochenWahl from \"./WochenWahl.jsx\";", "import WocheNachspielen from \"../q2/WocheNachspielen.jsx\";"]),
  Object.freeze(["        chips={teil ? null : q6An() ? <Zeitregler", "        chips={q6An() ? <Zeitregler"]),
  Object.freeze(["/>} />{teil ? null : <WocheNachspielen zeitraum", "/>} /><WocheNachspielen zeitraum"]),
  Object.freeze(["      {schonOben ? null : <ul className=", "      <ul className="]),
  Object.freeze(["} {...(teil ? kachelGeste(kachelWorte(k)) : kachelWorte(k))} ton={", "} {...kachelWorte(k)} ton={"]),
  Object.freeze(["  </ul>}{teil === \"oben\" ? null : <EntlastenFalte id=\"", "  </ul><EntlastenFalte id=\""]),
  Object.freeze(["null}</EntlastenFalte>}</Huelle>", "null}</EntlastenFalte></Huelle>"]),
  Object.freeze(["/premium/kachelHf1214.jsx\"; import { kachelGeste } from \"./kachelGeste1223.js\"; import {", "/premium/kachelHf1214.jsx\"; import {"]),
]);
/** 24.12 (c4/h98-gelesen-3) : avant la première lecture, ni « nichts an » ni « 0 » Dossier. */
const GELESEN_3 = Object.freeze([
  Object.freeze(["import { LUECKE_TEXT, leerSatz, zahlOderStrich } from \"../../../lib/planUngelesen.js\";", "import { leerSatz } from \"../../../lib/planUngelesen.js\";"]),
  Object.freeze(["{tt(l.unvollstaendig ? LUECKE_TEXT : \"Für diesen Horizont steht nichts an.\")}", "{tt(\"Für diesen Horizont steht nichts an.\")}"]),
  Object.freeze(["{zahlOderStrich(dossiers.zahlen[k], [\"state:dossiers\"])}", "{dossiers.zahlen[k]}"]),
]);
/** Z0 (24.12, COORD4) — « Wird gezählt » autour des nombres pas finis (zahlFertig.js) : à défaire en premier. */
export const LAGE_JSX_ZAHL = Object.freeze([
  Object.freeze(["{spaeterFaelle(k && k.vertagt)}", ""]), Object.freeze(["import { spaeterFaelle, zeilenFaelle }", "import { zeilenFaelle }"]),   // S5 24.12 : « · 2 auf später »
  Object.freeze([" import { Gezaehlt } from \"../../zwillingNeu/kern/zahlFertig.js\";", ""]),
  Object.freeze(["{\" \"}<Gezaehlt>{zuTun", "{\" \"}{zuTun"]),
  Object.freeze(["tt(\"Alles im grünen Bereich.\")}</Gezaehlt>", "tt(\"Alles im grünen Bereich.\")}"]),
  Object.freeze(["aufgaben.zahl\"><Gezaehlt>{offen ? zeilenFaelle(wieOben ? wieOben.zeilen : kompassZahl(k), offen) : zahlOderStrich(offen)}</Gezaehlt></span>", "aufgaben.zahl\">{offen ? zeilenFaelle(kompassZahl(k), offen) : zahlOderStrich(offen)}</span>"]),
  Object.freeze(["<Gezaehlt kurz><span", "<span"]),
  Object.freeze(["}</span></Gezaehlt> : null}", "}</span> : null}"]),
]);
export const LAGE_JSX_S5 = Object.freeze([
  // A6 26.12 : le nouveau bloc dit tout ce que disait « Die sieben Dimensionen » ; l'ancien cède sa place seulement là (LageNeuDa, alt-bleibt.test.jsx)
  Object.freeze([" LageNeuDa,", ""]),
  Object.freeze([" neuDa = useContext(LageNeuDa),", ""]),
  Object.freeze([" neuDa={neuDa}", ""]),
  Object.freeze([", neuDa = false", ""]),
  Object.freeze(["{neuDa ? null : <section className=\"lage-dimensionen\"", "<section className=\"lage-dimensionen\""]),
  Object.freeze(["      </section>}\n\n      {bilanz ?", "      </section>\n\n      {bilanz ?"]),
  // A1 24.12 : « 14 Baustellen » étaient 14 Kästen de 5 Baustellen ; un seul nombre d'Anträge sur la page
  Object.freeze(["<Stat zahl={orteZahl(h.baustellen)} wort={orteZahl(h.baustellen) === 1 ? \"Baustelle\" : \"Baustellen\"}", "<Stat zahl={h.baustellen.length} wort={h.baustellen.length === 1 ? \"Baustelle\" : \"Baustellen\"}"]),
  Object.freeze(["{tt(h.baustellen.length - MAX === 1 ? \"weiterer Einsatz\" : \"weitere Einsätze\")}", "{tt(h.baustellen.length - MAX === 1 ? \"weitere Baustelle\" : \"weitere Baustellen\")}"]),
  Object.freeze(["<b>{orteZahl(heute.baustellen)}</b> {tt(orteZahl(heute.baustellen) === 1 ? \"Baustelle\" : \"Baustellen\")}.", "<b>{heute.baustellen.length}</b> {tt(heute.baustellen.length === 1 ? \"Baustelle\" : \"Baustellen\")}."]),
  Object.freeze(["darf drole={drole} onGehZu={onGehZu} /> : null, zeilen) : heuteBueroDazu(", "darf drole={drole} onGehZu={onGehZu} /> : null) : heuteBueroDazu("]),
  Object.freeze(["heute={berlinTag(zeit)} darf onGehZu={onGehZu} /> : null, zeilen)}{/* Z1 étape 3", "heute={berlinTag(zeit)} darf onGehZu={onGehZu} /> : null)}{/* Z1 étape 3"]),
  Object.freeze(["import { orteZahl } from \"../../../lib/smart/startTag.js\"; import { ERSATZ_STELLE, fallTuer, kettenOeffner, sacheVon } from \"../fallOeffnen1224.js\"; ", "import { ERSATZ_STELLE, fallTuer, kettenOeffner, sacheVon } from \"../fallOeffnen1224.js\"; "]),
  Object.freeze(["const namen = a ? [a.baustelle, sacheVon(a), a.tag", "const namen = a ? [a.baustelle, a.tag"]),
  Object.freeze(["new Set([e.baustelle, sacheVon(e), e.tag", "new Set([e.baustelle, e.tag"]),
  // A1 24.12 (josan:zwilling_eins_1223) : la porte de chaque ligne va au cas nommé (modules/smart/fallOeffnen1224.js)
  Object.freeze(["onGehZu({ view: z.view, anker: z.id === \"ersatz\" && zwillingEinsAn() ? ERSATZ_STELLE : null, ...reiterZu(z.view, \"ln_fehlt\") })", "onGehZu({ view: z.view, anker: null, ...reiterZu(z.view, \"ln_fehlt\") })"]),
  Object.freeze(["() => onGehZu({ view: a.aktion.view, anker: a.aktion.anker || null, ...reiterZu(a.aktion.view, a.regel), fall: a }) : null;\n  const namen", "() => onGehZu({ view: a.aktion.view, anker: a.aktion.anker || null, ...reiterZu(a.aktion.view, a.regel) }) : null;\n  const namen"]),
  Object.freeze(["(a) => onGehZu({ view: a.aktion.view, anker: a.aktion.anker || null, ...reiterZu(a.aktion.view, a.regel), fall: a })", "(a) => onGehZu({ view: a.aktion.view, anker: a.aktion.anker || null, ...reiterZu(a.aktion.view, a.regel) })"]),
  Object.freeze(["...reiterZu(v, a && a.regel), fall: a })", "...reiterZu(v, a && a.regel) })"]),
  Object.freeze(["  const zeit = jetzt ? new Date(jetzt) : new Date(); onGehZu = fallTuer(onGehZu, drole, berlinTag(zeit), () => (l.kompass && l.kompass.aufgaben) || []);   // A1 24.12 : une ligne qui nomme un cas ouvre CE cas (semaine, Kasten, personne)\n  const k =", "  const zeit = jetzt ? new Date(jetzt) : new Date();\n  const k ="]),
  Object.freeze(["import { ERSATZ_STELLE, fallTuer, kettenOeffner, sacheVon } from \"../fallOeffnen1224.js\"; import { lageSichtErlaubt, baustelleZiel } from \"../lageTuer.js\";", "import { lageSichtErlaubt, baustelleZiel } from \"../lageTuer.js\";"]),
  Object.freeze(["ziel={((l.dimensionen || []).find((d) => d.id === \"kette\") || {}).ziel || null} oeffner={kettenOeffner(drole)}", "ziel={((l.dimensionen || []).find((d) => d.id === \"kette\") || {}).ziel || null}"]),
  // A1 24.12 (antraege:krank_zuerst_1224, AUS : la même liste) : « Ersatz suchen » en premier dans « Jetzt erledigen »
  Object.freeze([" import { ersatzZuerst } from \"../../../lib/smart/startTag.js\";", ""]),
  Object.freeze(["ersatzZuerst(erledigenEhrlich(erledigen), ersatz)", "erledigenEhrlich(erledigen)"]),
  Object.freeze(["erledigen = null, ersatz = null,", "erledigen = null,"]),
  ...LAGE_JSX_ZAHL, ...GELESEN_3, ...LAGE_JSX_WAHR,
  // 25.12 (JUMEAU-2) : le titre dit de qui sont les Aufgaben quand on regarde un autre profil
  Object.freeze(["{tt(aufgabenTitel(fremd))}", "{tt(\"Deine Aufgaben\")}"]), Object.freeze(["import { useContext, useInsertionEffect, useState }", "import { useInsertionEffect, useState }"]),
  // 24.12 : le compteur dit les lignes et les cas, comme le Kompass (lib/entscheidungZeilen.js)
  Object.freeze([" import { kompassFaelle, kompassZahl } from \"../../../lib/entscheidungZeilen.js\"; import { aufgabenTitel, LageFremd, useGleicherBestand } from \"../lageBestand1224.js\"; import { zeilenFaelle } from \"../../../components/zeilenWorte.js\";", ""]),
  // 26.12 (A5) : la Lage dit quand elle est là (lib/nachDerLage.js) ; rien ne change à l'écran
  Object.freeze([" useLageSteht(!!(p.lage && p.lage.kompass && p.lage.kompass.gelesen) && !(leitstandAn() && (p.drole === \"chefin\" || p.drole === \"master\")));", ""]), Object.freeze([" import { useLageSteht } from \"../../../lib/nachDerLage.js\";", ""]),
  // 24.12 (3c470aeafbc) : la liste montre le même nombre que le haut de la page ; (7b947ecefd3) « · 2 auf später » à côté
  Object.freeze(["export default function Lage(p) { const k = p.lage && p.lage.kompass, fremd = useContext(LageFremd), wieOben = useGleicherBestand(kompassFaelle(k) ? { zeilen: kompassZahl(k), faelle: kompassFaelle(k) } : null); return <LageSchirm {...p} wieOben={wieOben} fremd={fremd} />; } function LageSchirm({ wieOben = null, fremd = false,", "export default function Lage({"]),
  Object.freeze(["const offen = wieOben ? wieOben.faelle : kompassFaelle(k);   // S5 (24.12) : des cas, comme la pastille ; le nombre de lignes est écrit à côté", "const offen = k && k.gelesen ? k.aufgaben.length : null;"]),
  Object.freeze(["nPlan + (offen || 0)", "nPlan + (k && k.gelesen ? k.aufgaben.length : 0)"]),
  Object.freeze([" ohneTag = false, teil = null, vorausblick = ", " ohneTag = false, vorausblick = "]),
  Object.freeze(["radar = useRadarLage(teil === \"oben\" ? null : drole, { laden", "radar = useRadarLage(drole, { laden"]),
  Object.freeze(["{ laden: relaisLaden, karte: teil === \"oben\" ? {} : null });", "{ laden: relaisLaden });"]),
  Object.freeze(["  const mitLeitstand = drole === \"chefin\" || drole === \"master\", raster = (heute || zeilen.length) ? <div className={\"sx-raster\" + (heute && zeilen.length ? \"\" : \" sx-raster-eins\")}>{heute ? <Heute h={heute} onPlan={planTuer} onGehZu={onGehZu} /> : null}{zeilen.length ? <Erledigen zeilen={zeilen} onGehZu={onGehZu} {...(wahr ? { ruhig } : {})} /> : null}</div> : null;\n  // Chef, 23.12., 19:40 (josan:zwilling_eins_1223) — `teil` null : l'écran d'hier, entier ; « oben » : la Kette der Stunde et ses tuiles, ou les tuiles du jour ; « rest » : tout le reste, dans « Mehr zur Lage »\n  if (teil === \"oben\") return <section className=\"lage start-seite sx\" data-anker=\"lage.schirm\">{mitLeitstand && leitstandAn() ? <Leitstand teil=\"oben\" faelle={k && k.gelesen ? k.aufgaben : null} heute={berlinTag(zeit)} darf drole={drole} onGehZu={onGehZu} /> : mitLeitstand && stundenKetteAn() ? <StundenKette faelle={k && k.gelesen ? k.aufgaben : null} heute={berlinTag(zeit)} darf onGehZu={onGehZu} /> : raster}</section>;\n  const obenSchon = teil === \"rest\" && !(mitLeitstand && (leitstandAn() || stundenKetteAn()));\n", ""]),
  Object.freeze(["\" data-anker={teil ? \"lage.rest\" : \"lage.schirm\"}>\n      {teil ? null : enteteVueAn(\"lage\")", "\" data-anker=\"lage.schirm\">\n      {enteteVueAn(\"lage\")"]),
  Object.freeze(["     {/* 24.12 : « Heute im Einsatz » et « Jetzt erledigen » : plus bas, à leur place du 22.12. */}\n      {teil ? heuteBueroDazu(drole, mitLeitstand && leitstandAn() ? <Leitstand teil=\"rest\" faelle={k && k.gelesen ? k.aufgaben : null} heute={berlinTag(zeit)} darf drole={drole} onGehZu={onGehZu} /> : null) : heuteBueroDazu(drole, (", "     {heuteBueroDazu(drole, ("]),
  Object.freeze(["     {obenSchon ? null : raster}", "     {(heute || zeilen.length) ? (\n        <div className={\"sx-raster\" + (heute && zeilen.length ? \"\" : \" sx-raster-eins\")}>\n          {heute ? <Heute h={heute} onPlan={planTuer} onGehZu={onGehZu} /> : null}\n          {zeilen.length ? <Erledigen zeilen={zeilen} onGehZu={onGehZu} {...(wahr ? { ruhig } : {})} /> : null}\n        </div>\n      ) : null}"]),
  // « Audit-Probe » (23.12, clé josan:zwilling_eins_1223) : son chemin est le Compliance-Radar de la Lage.
  Object.freeze(["import { auditProbeAn } from \"../auditProbeMenue.js\"; import { useRadarLage, radarLageLesen, radarRecht } from", "import { useRadarLage, radarLageLesen, radarRecht } from"]),
  Object.freeze(["{radar && auditProbeAn(drole) && onGehZu ? <button type=\"button\" className=\"jd-g\" data-anker=\"lage.radar.alle\" onClick={() => onGehZu({ view: \"auditprobe\", anker: null })}>{tt(\"Alle Audit-Proben\")}</button> : null}</EntlastenFalte></EntlastenGruppe></NachZahlen>", "</EntlastenFalte></EntlastenGruppe></NachZahlen>"]),
]);
/** Défait une liste ; une paire absente ou double : erreur. */
export const ohneS5 = (s, liste) => liste.reduce((t, [neu, alt]) => { const x = t.split(neu); if (x.length !== 2) throw new Error(`S5-LAGE : complément trouvé ${x.length - 1} fois : ${neu.slice(0, 80)}`); return x.join(alt); }, s);
