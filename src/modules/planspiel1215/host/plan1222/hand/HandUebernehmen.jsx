// ============================================================
//  PLAN 1222 · HAND — LA CARTE « ÜBERNEHMEN » : la liste (qui, quoi, réversible) → Ja → ce qui est fait → Rückgängig.
//  Aucune règle ici : tout vient de ./index.js. Annonces lues à voix haute (aria-live), rien ne bouge (prefers-reduced-motion).
// ============================================================
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { Blatt, Teil, Knopf, Gesten, Zustand, Laden, Fehler } from "../design/Bauteile.jsx";
import { handPlan, handAusfuehren, handZurueck, handSchonFertig, handNachziehen, kannZurueck, STAND } from "./index.js";
import { echtePorten } from "./porten.js";
import { handStilSetzen } from "./stil.js"; import "./handRuhig1224.css";
import { villeFristenAn } from "../ville-fristen/schalter.js"; import { wasGeht, accordSatz } from "../ville-fristen/accord.js"; import AccordTeil from "../ville-fristen/AccordTeil.jsx";   // VILLE-FRISTEN 22.12 (planspiel:ville_fristen_1222 ; AUS : la carte d'avant)
import { lehreAus, messungJetzt } from "./tagebuch.js";
import { tagebuchNeu } from "./tagebuchNeu.js";
import { datumLesen } from "./gestenForm.js";

const S = STAND;
const STAND_WORT = Object.freeze({ [S.bereit]: ["neutral", "bereit"], [S.veraltet]: ["spaet", "hat sich geändert"], [S.ohneRecht]: ["blockiert", "kein Recht"], [S.fehlt]: ["spaet", "Angabe fehlt"],
  [S.schirm]: ["spaet", "nur im Schirm"], [S.nichtGelesen]: ["ungelesen", "nicht gelesen"], [S.gesperrt]: ["blockiert", "geht so nicht"], [S.unbekannt]: ["ungelesen", "unbekannt"], [S.laeuft]: ["neutral", "läuft …"],
  [S.erledigt]: ["ok", "erledigt"], [S.teil]: ["spaet", "nur zum Teil"], [S.wartet]: ["spaet", "wartet auf Netz"], [S.unklar]: ["spaet", "nicht bestätigt"], [S.fehler]: ["blockiert", "nicht gegangen"], [S.ausgelassen]: ["neutral", "nicht gemacht"], [S.zurueck]: ["neutral", "zurückgenommen"] });
const uhr = (iso) => { const d = new Date(iso); return Number.isNaN(d.getTime()) ? "nicht gelesen" : `${d.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric" })}, ${d.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" })}`; };

function Schirm({ schirm, porten }) {
  const [nein, setNein] = useState(false);
  if (!schirm || !schirm.ziel) return null;
  const auf = () => { const f = porten.fenster(); const r = f && typeof f.ziel === "function" ? f.ziel(schirm.ziel) : false; if (r === false) setNein(true); };
  return <span className="hd-schirm"><Knopf onClick={auf}>Schirm „{schirm.name}“ öffnen</Knopf>{nein ? <span role="status">Dieser Schirm ist für dein Profil nicht offen.</span> : null}</span>;
}

/** Une Aufgabe sans date : elle se saisit ici, puis la liste est relue. */
function Frist({ laeuft, onDatum }) {
  const id = useId(), [t, setT] = useState(""), [nein, setNein] = useState(false);
  const ok = () => { const d = datumLesen(t); if (d) onDatum(d); else setNein(true); };
  return <div className="hd-form" data-hand-frist=""><div className="hd-feld"><label htmlFor={id}>Bis wann?</label>
    <input id={id} type="text" inputMode="numeric" autoComplete="off" placeholder="TT.MM.JJJJ" aria-required="true" aria-invalid={nein || undefined} value={t} onChange={(e) => { setNein(false); setT(e.target.value); }} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); ok(); } }} /></div>
    {nein ? <p className="hd-grund" role="alert">Bitte ein Datum angeben: TT.MM.JJJJ.</p> : null}
    <Gesten><Knopf gesperrt={laeuft ? "Läuft gerade" : ""} onClick={ok}>Datum eintragen</Knopf></Gesten></div>;
}

function Pas({ s, weg, onWeg, onZurueck, porten, vorher, laeuft, accord, onDatum }) {
  const [zu, wort] = weg ? ["neutral", "weggelassen"] : accord && vorher && s.stand === S.bereit && s.accord === "neu" && !accord.ja.includes(s.id) ? ["spaet", "braucht neues Ja"] : STAND_WORT[s.stand] || ["ungelesen", s.stand];
  const offenerSchirm = [S.schirm, S.gesperrt, S.ohneRecht, S.fehler, S.unklar].includes(s.stand);
  return (
    <li className="hd-pas" data-hand-pas={s.art} data-stand={s.stand}>
      <div className="hd-pas-kopf"><strong>{s.titel}</strong><Zustand zustand={zu} wort={wort} /></div>
      {s.satz && s.satz !== s.titel ? <p>{s.satz}</p> : null}
      {s.betroffen.length ? <p className="hd-neben">Betroffen: {s.betroffen.join(", ")}</p> : null}
      {s.grund ? <p className="hd-grund">{s.grund}</p> : null}
      {vorher && onDatum && s.stand === S.fehlt && (s.fehlt || []).join() === "deadline" ? <Frist laeuft={laeuft} onDatum={(d) => onDatum(s.id, d)} /> : null}
      {accord ? <AccordTeil s={s} weg={weg} accord={accord} vorher={vorher} laeuft={laeuft} porten={porten} /> : null}
      {(vorher && s.stand === S.bereit) || kannZurueck(s) || ([S.erledigt, S.teil].includes(s.stand) && !kannZurueck(s) && s.zurueck.satz) ? <p className="hd-neben">{s.zurueck.satz}</p> : null}
      {(vorher && s.stand === S.bereit && onWeg) || (!vorher && kannZurueck(s)) || offenerSchirm ? <Gesten>
        {vorher && s.stand === S.bereit && onWeg ? <Knopf aria-pressed={weg} gesperrt={laeuft ? "Läuft gerade" : ""} onClick={() => onWeg(s.id)}>{weg ? "Doch mitnehmen" : "Weglassen"}</Knopf> : null}
        {!vorher && kannZurueck(s) ? <Knopf gesperrt={laeuft ? "Läuft gerade" : ""} onClick={() => onZurueck([s.id])}>Rückgängig</Knopf> : null}
        {offenerSchirm ? <Schirm schirm={s.schirm} porten={porten} /> : null}
      </Gesten> : null}
    </li>
  );
}

/** props : signature dans _vertrag.js ; `porten` et `eingebettet` : bancs et HandGesten. */
export default function HandUebernehmen({ aktionen, titel = "Übernehmen", simuliertAm = null, erwartetStunden = null, weg: gewaehlt = null, onNeuRechnen = null, onFertig = null, onZu = null, porten: gegeben = null, eingebettet = false, zuWort = "Abbrechen", jaWort = "", accordAn = villeFristenAn(), tor = null, nachTor = null, schonFertig = false, nach = null, standUnten = false }) {   // nach : ce qui se lit APRÈS les pas, avant le Ja (GesteEmpfang : « noch offen ») ; standUnten : l'heure de lecture une seule fois, en bas
  const wegTitel = (gewaehlt && gewaehlt.titel) || "", wegGrund = (gewaehlt && gewaehlt.grund) || "";   // weg : { titel, grund } du chemin choisi, gardé au Verlauf
  const porten = useMemo(() => gegeben || echtePorten(), [gegeben]);
  const [liste, setListe] = useState(aktionen), [seit, setSeit] = useState(simuliertAm);
  const [plan, setPlan] = useState(null), [erg, setErg] = useState(null), [weg, setWeg] = useState([]), [laeuft, setLaeuft] = useState(false), [fehler, setFehler] = useState(""), [gesehen, setGesehen] = useState(false), [zugestimmt, setZugestimmt] = useState([]), [gelernt, setGelernt] = useState(null);
  const lauf = useRef(0), lebt = useRef(true), sperre = useRef(false);
  useEffect(() => { handStilSetzen(); lebt.current = true; return () => { lebt.current = false; }; }, []);
  const lesen = useCallback(async (akt, wann, nochmal = false) => {
    const nr = (lauf.current += 1);
    setPlan(null); setErg(null); setFehler(""); setWeg([]); setGesehen(false); setZugestimmt([]);
    try { const p = await handPlan(akt, { simuliertAm: wann, titel, weg: wegTitel || wegGrund ? { titel: wegTitel, grund: wegGrund } : null, erwartetStunden, porten, accord: accordAn, schonFertig: schonFertig || nochmal });
      const e = nochmal ? handSchonFertig(p) : null;   // tout est déjà en place : la décision le dit, sans un Ja pour rien
      if (e && !(tor && await tor())) { if (nachTor) nachTor(e); if (onFertig) onFertig(e); }
      if (lebt.current && nr === lauf.current) { setPlan(p); if (e) setErg(e); } }
    catch (e) { console.warn("[hand]", e); if (lebt.current && nr === lauf.current) setFehler("Die Liste konnte nicht gelesen werden."); }
  }, [porten, titel, wegTitel, wegGrund, erwartetStunden, accordAn, schonFertig]);   // eslint-disable-line react-hooks/exhaustive-deps -- tor, nachTor, onFertig : ceux du moment du clic
  const sig = JSON.stringify(aktionen || []);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- d'autres gestes : la carte se vide avant de relire, jamais l'ancienne liste sous le nouveau titre
  useEffect(() => { setListe(aktionen); setSeit(simuliertAm); lesen(aktionen, simuliertAm); }, [sig, simuliertAm, lesen]);   // eslint-disable-line react-hooks/exhaustive-deps
  // la mémoire : ce que les mêmes gestes ont donné avant ; pas lue → rien n'est affirmé, et la liste n'attend pas
  const lehre = gelernt && gelernt.sig === sig && gelernt.porten === porten ? gelernt.lehre : null;
  useEffect(() => { let da = true; if (porten.tagebuch) Promise.resolve().then(() => porten.tagebuch()).then((l) => { if (da) setGelernt({ sig, porten, lehre: lehreAus(l, (aktionen || []).map((a) => a && a.art), messungJetzt()) }); }, () => {}); return () => { da = false; }; }, [sig, porten]);   // eslint-disable-line react-hooks/exhaustive-deps
  const neuLesen = (akt = liste, nochmal = false) => { const ohneBasis = akt.map((a) => ({ ...a, basis: undefined })); setListe(ohneBasis); setSeit(null); return lesen(ohneBasis, null, nochmal); };
  const mitDatum = (id, deadline) => { const akt = plan.schritte.map((x) => (x.id === id ? { ...x.aktion, werte: { ...x.aktion.werte, deadline } } : x.aktion)); setListe(akt); return lesen(akt, seit); };
  const tun = async (f) => { if (sperre.current) return; sperre.current = true; setLaeuft(true); setFehler(""); try { await f(); } catch (e) { console.warn("[hand]", e); if (lebt.current) setFehler("Das hat nicht geklappt. Bitte den Stand neu lesen."); } finally { sperre.current = false; if (lebt.current) setLaeuft(false); } };
  const setzePas = (setter) => (s) => { if (lebt.current) setter((x) => (x ? { ...x, schritte: x.schritte.map((y) => (y.id === s.id ? s : y)) } : x)); };
  const frei = async () => { const n = tor ? await tor() : ""; if (n && lebt.current) setFehler(n); return !n; };   // tor : () => Promise<"" | phrase> ; le droit relu juste avant d'écrire (planspielFassung/rechte), absent : comme avant
  const mitEnde = async (f) => { let e = null; try { e = await f(); return e; } finally { if (nachTor) nachTor(e); } };   // nachTor(résultat | null) : ce que `tor` a réservé se referme, même après une panne
  const ja = () => tun(async () => { if (!(await frei())) return; const e = await mitEnde(() => handAusfuehren(plan, { ja: true, ohne: weg, zugestimmt, porten, accord: accordAn, onSchritt: setzePas(setPlan) })); if (e.stumm) { if (lebt.current) { setPlan(e.neuerPlan); setFehler(e.stumm); } return; } if (e.neuerPlan) { if (lebt.current) { setPlan(e.neuerPlan); setZugestimmt([]); setGesehen(true); } return; } if (lebt.current) setErg(e); tagebuchNeu(e.schritte.map((s) => s.art)); if (onFertig) onFertig(e); });
  const zurueck = (nur) => tun(async () => { if (!(await frei())) return; const e = await mitEnde(() => handZurueck(erg, { nur, porten, onSchritt: setzePas(setErg) })); if (lebt.current) setErg(e); tagebuchNeu(e.schritte.map((s) => s.art)); if (onFertig) onFertig(e); });

  // « wartet auf Netz » se referme tout seul quand le serveur l'a, preuve relue ; la feuille fermée entre-temps n'arrête pas la preuve (la décision ne reste pas « nur teilweise »)
  useEffect(() => {
    if (!erg || !erg.schritte.some((s) => s.stand === S.wartet)) return undefined;
    let halt = false;
    (async () => { while (!halt) {
      await new Promise((f) => { setTimeout(f, 3000); });
      if (halt || sperre.current) continue;
      const e = await handNachziehen(erg, { porten }).catch((x) => { console.warn("[hand] Nachziehen", x && x.message); return null; });
      if (!e || halt) continue;
      halt = true;
      if (nachTor && !(tor && await tor())) nachTor(e);
      if (lebt.current) setErg((x) => (x === erg ? e : x)); tagebuchNeu(e.schritte.map((s) => s.art)); if (onFertig) onFertig(e);
    } })();
    return () => { if (lebt.current) halt = true; };
  }, [erg, porten]);   // eslint-disable-line react-hooks/exhaustive-deps -- tor, nachTor, onFertig : ceux du résultat affiché

  const da = erg || plan, geht = accordAn && plan && !erg ? wasGeht(plan.schritte, { ohne: weg, zugestimmt }) : null, nimmt = geht ? geht.ids.size : plan && !erg ? plan.schritte.filter((s) => s.stand === S.bereit && !weg.includes(s.id)).length : 0;
  const offen = erg ? erg.schritte.filter((s) => ![S.erledigt, S.wartet, S.teil, S.zurueck].includes(s.stand)) : [];   // « nicht bestätigt » aussi : la relecture dit si c'est écrit
  const nochZurueck = erg ? erg.schritte.filter(kannZurueck).length : 0;
  const jetzt = laeuft && plan ? plan.schritte.filter((s) => !(s.stand === S.erledigt && !s.fertigAm) && ![S.schirm, S.gesperrt, S.ohneRecht, S.fehlt, S.nichtGelesen, S.unbekannt].includes(s.stand) && !weg.includes(s.id)).length : 0;
  const jaZu = laeuft ? "Läuft gerade" : plan && plan.veraltet ? "Erst neu rechnen" : !nimmt ? (accordAn && plan && plan.schritte.some((x) => x.stand === S.bereit && x.accord === "neu") ? "Erst dem geänderten Schritt zustimmen" : "Kein Schritt ist bereit") : "";
  const neuSatz = accordAn && plan && !erg ? accordSatz(plan.schritte.filter((s) => !weg.includes(s.id)), zugestimmt) : "";
  const accord = accordAn ? { ja: zugestimmt, runde: (plan && plan.runde) || 0, wartet: geht ? geht.wartet : new Map(), stimmen: (id) => setZugestimmt((z) => (z.includes(id) ? z.filter((x) => x !== id) : [...z, id])),
    ersetzen: (id, werte) => { const akt = plan.schritte.map((x) => (x.id === id ? { ...x.aktion, werte, basis: undefined } : { ...x.aktion, basis: x.lage })); setListe(akt); lesen(akt, seit); } } : null;
  const kopf = erg ? erg.satz : laeuft ? `${jetzt === 1 ? "Der Schritt wird" : `${jetzt} Schritte werden`} gerade gemacht …` : neuSatz ? `${neuSatz} Noch ist nichts passiert.` : plan ? (plan.veraltet ? "Der Stand hat sich geändert. So wird nichts übernommen." : plan.schonFertig && plan.schritte.every((s) => s.stand === S.erledigt) ? "Alles ist schon so eingetragen. Es gibt nichts zu tun." : !nimmt ? (accordAn ? "So kann nichts übernommen werden." : "So kann hier kein Schritt gemacht werden.") : `${nimmt} von ${plan.schritte.length} ${plan.schritte.length === 1 ? "Schritt" : "Schritten"} ${nimmt === 1 ? "wird" : "werden"} jetzt wirklich gemacht.`) : "";
  const fuss = da ? <Gesten>
    {!erg && !plan.veraltet && plan.schritte.some((s) => s.stand === S.nichtGelesen) ? <Knopf gesperrt={laeuft ? "Läuft gerade" : ""} onClick={() => neuLesen()}>Noch einmal prüfen</Knopf> : null}
    {!erg && plan.veraltet ? <Knopf art="haupt" onClick={() => (onNeuRechnen ? onNeuRechnen() : neuLesen())}>{onNeuRechnen ? "Neu rechnen" : "Mit dem Stand von jetzt prüfen"}</Knopf>
      : !erg && plan.basisFehlt && !gesehen ? <Knopf art="haupt" onClick={() => setGesehen(true)}>Liste geprüft</Knopf>
        : !erg && !(plan.schonFertig && plan.schritte.every((s) => s.stand === S.erledigt)) && (accordAn || nimmt || laeuft || weg.length) ? <Knopf art="haupt" gesperrt={jaZu} onClick={ja} data-hand-ja="">{laeuft ? "Läuft …" : jaWort ? jaWort : accordAn && !nimmt ? "Ja, übernehmen" : `Ja, ${nimmt === 1 ? "diesen Schritt" : `diese ${nimmt} Schritte`} übernehmen`}</Knopf> : null}
    {!erg && neuSatz && onNeuRechnen ? <Knopf gesperrt={laeuft ? "Läuft gerade" : ""} onClick={() => onNeuRechnen()}>Probe neu rechnen</Knopf> : null}
    {erg && nochZurueck > 1 ? <Knopf gesperrt={laeuft ? "Läuft gerade" : ""} onClick={() => zurueck(null)}>Alles rückgängig</Knopf> : null}
    {erg && offen.length && erg.stand !== "zurueck" ? <Knopf gesperrt={laeuft ? "Läuft gerade" : ""} onClick={() => neuLesen(offen.map((s) => s.aktion), true)}>Offene Schritte neu prüfen</Knopf> : null}
    {onZu ? <Knopf onClick={onZu}>{erg ? "Schließen" : zuWort}</Knopf> : null}
  </Gesten> : null;
  return (
    <Blatt titel={titel} unter={seit && !erg ? `Probe von ${uhr(seit)}` : plan && !erg && !standUnten ? `Stand von ${uhr(plan.gelesenAm)}` : ""} onZu={onZu && !eingebettet ? onZu : undefined} eingebettet={eingebettet} fuss={fuss}>
      <div data-hand={erg ? erg.stand : plan ? "liste" : "liest"} aria-busy={laeuft || !da ? "true" : undefined}>
        <p className="hd-satz" role="status" aria-live="polite">{kopf}</p>
        {fehler ? <Fehler titel={fehler}><Gesten><Knopf onClick={() => neuLesen()}>Neu lesen</Knopf></Gesten></Fehler> : !da ? <Laden>Der Stand wird gelesen …</Laden> : null}
        {lehre && !erg ? <p className="hd-neben" data-hand-lehre="">{lehre.satz}</p> : null}
        {plan && !erg && plan.basisFehlt ? <p className="hd-grund">Die Probe sagt nicht, auf welchem Stand sie beruht. Die Liste unten ist eben neu gelesen: bitte prüfen.</p> : null}
        {da ? <Teil><ol className="hd-liste">{da.schritte.map((s) => <Pas key={s.id} s={s} vorher={!erg} laeuft={laeuft} weg={!erg && weg.includes(s.id)} porten={porten} accord={accord} onZurueck={zurueck} onDatum={mitDatum}
          onWeg={da.schritte.length > 1 ? (id) => setWeg((w) => (w.includes(id) ? w.filter((x) => x !== id) : [...w, id])) : null} />)}</ol></Teil> : null}
        {!erg ? nach : null}
        {standUnten && plan && !erg && !seit ? <p className="hd-neben" data-hand-stand="">Stand von {uhr(plan.gelesenAm)}</p> : null}
      </div>
    </Blatt>
  );
}
