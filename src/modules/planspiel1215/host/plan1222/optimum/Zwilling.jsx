// ============================================================
//  PLANSPIEL · PLAN 1222 · OPTIMUM — « Der Zwilling schlägt vor » : en tête du pied du lieu « Der Zwilling » (KonzeptInverse1221.jsx),
//  clé planspiel:plan_konzept_1222 AN seulement. Quatre parties : la meilleure combinaison (cherchée seule), ce qui devient rouge
//  aujourd'hui, « was müsste passieren, damit … », où cela casse. Calcul sur une COPIE ; seul « Übernehmen » écrit, par la main
//  commune (hand/). Droits : comme le Wochenplan V2 (anschluss/sicht.js) : sans eux, rien n'est calculé ni montré.
// ============================================================
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { eingangAusApp } from "../simkern/eingang.js";
import { aktuellerLeser, verweigertText } from "../../../../v2/anschluss/sicht.js";
import { wocheLesen, personenDerWoche } from "../../../../v2/ansicht/szenarienEcht/modell.js";
import { Knopf, Gesten, Zustand } from "../design/Bauteile.jsx";
import { designSetzen } from "../design/stil.js";
import { segmentWort, stundenText } from "../simkern/worte.js";
import { vorschlagen, heuteLesen, zieleVon, umkehrenFuer, schwachLauf, allesSichtbar, punktName, ersatzText, fahrerVon } from "./zwillingModell.js";
import { stadtHalten, stadtLeeren, stadtZeigen } from "../../krisenStadt1221.js";
import { INVERSE_ORT } from "../../konzeptInverse1221.js";

const HandUebernehmen = lazy(() => import("../hand/HandUebernehmen.jsx"));
const CSS = `
.opz{display:flex;flex-direction:column;gap:.75rem}
.opz .pki-teil{display:grid;gap:.5rem}
.opz .opz-gross{font-size:var(--fs-lg,1rem);font-weight:650;color:var(--tinte,#F2F7FA)}
.opz ul.opz-weg{list-style:none;padding:0;display:grid;gap:.5rem}
.opz ul.opz-weg li{padding-top:.5rem;border-top:1px solid var(--ps-rand,#1D3549);overflow-wrap:anywhere}
.opz ul.opz-weg li:first-child{border-top:0;padding-top:0}
.ps1215 .opz .psd-gesten{display:flex;flex-wrap:wrap;gap:.5rem}
.ps1215 .opz .psd-knopf{min-height:2.75rem;padding:.25rem 1rem;border:1px solid var(--psd-rand,var(--ps-rand,#1D3549));border-radius:.5rem;font-size:var(--fs-md,.875rem);text-align:left}
.ps1215 .opz .psd-knopf[aria-pressed=true]{border-color:var(--psd-wahl,#5BC0EB);font-weight:650}
.opz .opz-kopf{display:flex;flex-wrap:wrap;gap:.25rem .75rem;justify-content:space-between}
`;
const ROLLE = { einsatzleiter: "Einsatzleitung", teamleiter: "Teamleitung", fuhrpark: "Fuhrpark", unterkunft: "Unterkunft", verwaltung: "Verwaltung", qm: "Qualität", projektmanager: "Projektleitung", lnb: "Leistungsnachweise", fahrgemeinschaft: "Fahrgemeinschaft", chefin: "Geschäftsführung" };
const rolle = (r) => ROLLE[r] || "Einsatzleitung";
const uhr = (m) => segmentWort({ von: m, bis: m }).replace(/–\d{2}:\d{2} Uhr$/, " Uhr");
const KURZ = 4;

function Weg({ zeilen, name }) {
  const [alle, setAlle] = useState(false), l = alle ? zeilen : zeilen.slice(0, KURZ);
  if (!zeilen.length) return null;
  return <><ul className="opz-weg" aria-label={name}>{l.map((z, i) => <li key={z.key || i}>{z.inhalt}</li>)}</ul>
    {zeilen.length > KURZ ? <Gesten><Knopf aria-expanded={alle} onClick={() => setAlle(!alle)}>{alle ? "Weniger zeigen" : `Alle ${zeilen.length} zeigen`}</Knopf></Gesten> : null}</>;
}
/** Les confirmations des équipes, par la porte de lecture de l'app ; pas lues → null (aucune équipe ne bouge, et c'est dit). */
async function zusagenAusApp() {
  try { const { sGet } = await import("../../../../../lib/storage.js"), [conf, conf2] = await Promise.all([sGet("state:conf", null), sGet("state:conf2", null)]); return conf2 ? { conf, conf2 } : null; } catch (e) { console.warn("[optimum] Bestätigungen", e && e.message); return null; }
}
const GRENZE = { personenMax: [[null, "beliebig viele"], [0, "keine"], [1, "1"], [2, "2"]], bettenMax: [[null, "beliebig viele"], [0, "keine"], [2, "2"], [5, "5"]] };
const NichtGelesen = ({ l }) => (l && l.length ? <p data-nicht-gelesen="">nicht gelesen: {l.join(", ")}</p> : null);

/** Ce qui remplace un point, jusqu'à quand on peut encore partir, et ce qui reste si le remplaçant tombe aussi. */
const Ersatz = ({ p, zeigen }) => <div data-ersatz="">
  {p.minutenVerloren && p.minutenGedeckt ? <p>{stundenText(p.minutenGedeckt)} bleiben gedeckt.</p> : null}
  {p.ersatzTexte.length ? <p>Ersatz: {p.ersatzTexte.join("; ")}.</p> : null}
  {p.letzteAbfahrt != null ? <p>Letzte Abfahrt für den Ersatz: {uhr(p.letzteAbfahrt)}.</p> : null}{p.ersatz.length && p.fahrtNichtGelesen ? <p>Fahrzeit nicht gelesen.</p> : null}
  {p.rueckfall ? <p>{p.rueckfall.text}</p> : null}
  {p.baustellen.length ? <Gesten><Knopf data-geste="optimum-punkt-karte" onClick={() => zeigen(p.baustellen)}>Auf der Karte zeigen</Knopf></Gesten> : null}</div>;

/** `nur` : seulement ces parties (« vorschlag », « heute », « umkehren », « schwach »), pour « Wenn? » ou un point de la ville ;
 *  `ziel` : le but posé d'avance, « woche », « naechte », « bau:<nom de la Baustelle> » ou « schicht:<weekTag|bloc|jour> » (un nom absent des buts : aucun n'est choisi). */
export default function Zwilling({ eingang: gegeben = null, leser: leserIn = undefined, zurStadt = null, nur = null, ziel: startZiel = null, Uebernehmen = HandUebernehmen, zusagen = zusagenAusApp, warten = (f) => setTimeout(f, 30) }) {
  const lebt = useRef(true), lauf = useRef(0);
  const L = leserIn === undefined ? aktuellerLeser() : leserIn, darf = !!(L && L.darf && L.darf.plan);
  const [E, setE] = useState(null), [v, setV] = useState(null), [h, setH] = useState(null), [z, setZ] = useState(null), [u, setU] = useState(null), [s, setS] = useState(null), [wahl, setWahl] = useState(0), [hand, setHand] = useState(false), [mehr, setMehr] = useState(false), [fehler, setFehler] = useState(""), [grenze, setGrenze] = useState({ personenMax: null, bettenMax: null }), zus = useRef(null), [zu, setZu] = useState(false);
  const zeigt = (teil) => !nur || nur.includes(teil);
  const holen = () => (typeof gegeben === "function" ? gegeben() : gegeben || eingangAusApp());
  /** L'un après l'autre, pour que l'écran respire ; une réponse d'un calcul dépassé est jetée. */
  const rechnen = () => {
    const nr = (lauf.current += 1), e = holen(), gilt = () => lebt.current && nr === lauf.current;
    if (!allesSichtbar(e, L)) { setZu(true); return; }
    setE(e); setV(null); setH(null); setZ(null); setU(null); setS(null); setHand(false); setWahl(0); setFehler("");
    const schritte = [zeigt("vorschlag") && (() => setV(vorschlagen(e, { zusagen: zus.current }))), zeigt("heute") && (() => setH(heuteLesen(e))), zeigt("umkehren") && (() => {
      const schicht = startZiel && startZiel.startsWith("schicht:") ? startZiel.slice(8) : null, r = zieleVon(e, schicht), x = startZiel && r.gelesen ? r.ziele.find((y) => y.id === startZiel) : null;
      setZ(r); if (x) { setU({ ziel: x, laeuft: true }); schritte.push(() => setU({ ziel: x, fahrer: fahrerVon(e, x), r: umkehrenFuer(e, x, { zusagen: zus.current, ...grenze }) })); }
    })].filter(Boolean);
    const weiter = () => { if (!gilt()) return; const f = schritte.shift(); if (!f) return; try { f(); } catch (x) { console.warn("[optimum]", x); setFehler("Die Rechnung ist abgebrochen. Hier steht deshalb kein Ergebnis."); return; } warten(weiter); };
    Promise.resolve().then(zusagen).then((x) => { zus.current = x || null; }, () => { zus.current = null; }).then(() => warten(weiter));
  };
  useEffect(() => { lebt.current = true; designSetzen(); if (darf) warten(rechnen); return () => { lebt.current = false; }; }, [darf]);   // eslint-disable-line react-hooks/exhaustive-deps
  if (!darf) return <div className="pki-teil opz" data-optimum="recht"><h3>Der Zwilling schlägt vor</h3><p>{verweigertText(L)}</p></div>;

  if (zu) return <div className="pki-teil opz" data-optimum="teil"><h3>Der Zwilling schlägt vor</h3><p>Diese Rechnung gilt für die ganze Firma. Nicht alle Baustellen dieser Woche sind für dich sichtbar, deshalb steht hier kein Ergebnis.</p></div>;
  const o = v && v.gelesen ? v.optionen[wahl] : null;
  const fragen = (ziel, g = grenze, ohne = null) => { const nr = lauf.current; setGrenze(g); setU({ ziel, laeuft: true }); warten(() => { if (!lebt.current || nr !== lauf.current) return; try { setU({ ziel, ohne, fahrer: fahrerVon(E, ziel), r: umkehrenFuer(E, ziel, { zusagen: zus.current, ...g, ohne }) }); } catch (x) { console.warn("[optimum]", x); setU({ ziel, r: { gelesen: false, grund: "Diese Frage konnte nicht gerechnet werden." } }); } }); };
  const namenVon = () => { try { return new Map(personenDerWoche(wocheLesen(E.stand, { heute: E.heute, profil: L.profil, selbst: null })).map((p) => [p.schluessel, p.name])); } catch { return new Map(); } };   // sans nom : « Eine Person »
  const zeigen = (orte) => { if (!stadtHalten(orte, { ort: INVERSE_ORT, etikett: "Einzelpunkte · Probe", bauEtikett: "Einzelpunkt · Probe" })) return; setS((x) => ({ ...x, karte: 1 })); if (typeof zurStadt === "function") zurStadt(); setTimeout(() => stadtZeigen(), 300); };
  const brechen = () => {
    const nr = lauf.current, w = schwachLauf(E);
    if (!w.lauf) { setS({ grund: w.grund }); return; }
    const namen = namenVon();
    setS({ laeuft: true, fertig: 0, von: 0 });
    const schritt = () => {
      if (!lebt.current || nr !== lauf.current) return;
      let x; const ab = Date.now();
      try { do x = w.lauf.next(); while (!x.done && Date.now() - ab < 80); } catch (e) { console.warn("[optimum]", e); setS({ grund: "Die Prüfung ist abgebrochen. Hier steht deshalb kein Ergebnis." }); return; }
      if (!x.done) { setS({ laeuft: true, ...x.value }); warten(schritt); return; }
      const r = x.value, nenn = (id) => namen.get(id), mitNamen = (l) => l.map((p) => ({ ...p, name: punktName(p, w.welt, nenn), ersatzTexte: p.ersatz.map((y) => ersatzText(y, w.welt, nenn, E.stand)) }));
      setS({ r, zeilen: mitNamen(r.punkte), gedeckt: mitNamen(r.gedeckt), karte: r.baustellen.length ? stadtHalten(r.baustellen.map((b) => b.baustelle), { ort: INVERSE_ORT, etikett: "Einzelpunkte · Probe", bauEtikett: "Einzelpunkt · Probe" }) : 0 });
    };
    warten(schritt);
  };
  return (
    <div className="opz" data-optimum="an">
      <style>{CSS}</style>
      {zeigt("vorschlag") ? <div className="pki-teil" data-teil="vorschlag">
        <h3>Der Zwilling schlägt vor</h3>
        {fehler ? <p role="alert">{fehler}</p> : !v ? <p role="status">sucht die beste Kombination …</p> : !v.gelesen ? <p data-nicht-gelesen="">{v.grund}</p> : <>
          <p className="opz-gross" data-ueberblick="">{v.ueberblick}</p>
          {v.optionen.length > 1 ? <Gesten>{v.optionen.map((x, i) => <Knopf key={x.id} aria-pressed={i === wahl} onClick={() => { setWahl(i); setHand(false); }}>{i ? `Möglichkeit ${i + 1}` : v.grenze ? "Beste geprüfte Möglichkeit" : "Beste Möglichkeit"} · {x.stunden.gerettet}</Knopf>)}</Gesten> : null}
          {o ? <>
            <p><b>{o.titel}.</b> {o.satz}</p>
            {hand ? <Suspense fallback={<p role="status">Wird geladen …</p>}><Uebernehmen aktionen={o.aktionen} titel={o.titel} erwartetStunden={Math.round(o.minutenGerettet / 6) / 10} onNeuRechnen={rechnen} onZu={() => setHand(false)} /></Suspense>
              : <Gesten><Knopf art="haupt" data-geste="optimum-uebernehmen" gesperrt={o.aktionen.length ? "" : "Diese Schritte gehen nur von Hand"} onClick={() => setHand(true)}>Übernehmen</Knopf><Knopf aria-expanded={mehr} data-geste="optimum-mehr" onClick={() => setMehr(!mehr)}>{mehr ? "Einzelheiten zuklappen" : "Warum, wer, was noch"}</Knopf><Knopf onClick={rechnen}>Neu rechnen</Knopf></Gesten>}
            {mehr ? <>
            <ul>{o.warum.map((t) => <li key={t}>{t}</li>)}</ul>
            <Weg name="Schritte" zeilen={o.schritte.map((x) => ({ inhalt: <>{x.text}{x.zuBestaetigen.length ? <><br /><span>Noch zu bestätigen: {x.zuBestaetigen.join("; ")}</span></> : null}</> }))} />
            {o.effekte.length ? <><p><b>Was das woanders auslöst</b></p><Weg name="Wirkungen" zeilen={o.effekte.map((x) => ({ inhalt: `${rolle(x.profil)}: ${x.text}` }))} /></> : null}
            {o.handarbeit.length ? <><p><b>Das macht ein Mensch</b></p><Weg name="Von Hand" zeilen={o.handarbeit.map((x) => ({ inhalt: `${rolle(x.profil)}: ${x.text}` }))} /></> : null}
            </> : null}
          </> : <Gesten><Knopf onClick={rechnen}>Neu rechnen</Knopf></Gesten>}
          {v.grenze ? <p data-suchgrenze="">{v.grenze}</p> : null}
          <NichtGelesen l={v.nichtGelesen} />
        </>}
      </div> : null}

      {zeigt("heute") ? <div className="pki-teil" data-teil="heute">
        <h3>Was heute rot wird, wenn niemand handelt</h3>
        {!h ? <p role="status">{fehler ? "nicht gerechnet" : "rechnet …"}</p> : !h.gelesen ? <p data-nicht-gelesen="">{h.grund}</p> : <>
          {h.punkte.length ? <Weg name="Heute" zeilen={h.punkte.map((p) => ({ key: p.id, inhalt: <><span className="opz-kopf"><b>{p.rotText} · {p.titel}</b><Zustand zustand={p.schonRot ? "blockiert" : "spaet"} wort={p.schonRot ? "schon rot" : "wird rot"} /></span>
            {p.engagementIds.length === 1 && wo(E, p.engagementIds[0]) ? <span>{wo(E, p.engagementIds[0])}. </span> : null}<span>{p.text}</span>{p.geste ? <><br /><span><b>{rolle(p.geste.rolle)}:</b> {p.geste.text}{p.handelnText ? ` (${p.handelnText})` : ""}</span></> : null}</> }))} />
            : <p>Bis Mitternacht wird nach dem gelesenen Plan nichts rot.</p>}
          <NichtGelesen l={h.nichtGelesen} />
        </>}
      </div> : null}

      {zeigt("umkehren") ? <div className="pki-teil" data-teil="umkehren">
        <h3>Was müsste passieren, damit …</h3>
        {!z ? <p role="status">{fehler ? "nicht gerechnet" : "rechnet …"}</p> : !z.gelesen ? <p data-nicht-gelesen="">{z.grund}</p> : !z.ziele.length ? <p>{startZiel && startZiel.startsWith("schicht:") ? "Diese Schicht ist vorbei oder nicht in dieser Woche." : "In dieser Woche kommt keine Schicht mehr."}</p> : <>
          <Gesten>{z.ziele.slice(0, 7).map((x) => <Knopf key={x.id} data-ziel={x.id === "woche" ? "woche" : "bau"} aria-pressed={!!u && u.ziel.id === x.id} onClick={() => fragen(x)}>{x.titel}</Knopf>)}</Gesten>
          {u ? <>
            <div role="group" aria-label="Personen von außen"><p>Höchstens so viele Personen von außen</p><Gesten>{GRENZE.personenMax.map(([n, t]) => <Knopf key={t} aria-pressed={grenze.personenMax === n} onClick={() => fragen(u.ziel, { ...grenze, personenMax: n }, u.ohne || null)}>{t}</Knopf>)}</Gesten></div>
            <div role="group" aria-label="Zusätzliche Bettnächte"><p>Höchstens so viele zusätzliche Bettnächte</p><Gesten>{GRENZE.bettenMax.map(([n, t]) => <Knopf key={t} aria-pressed={grenze.bettenMax === n} onClick={() => fragen(u.ziel, { ...grenze, bettenMax: n }, u.ohne || null)}>{t}</Knopf>)}</Gesten></div>
            {u.fahrer && u.fahrer.length ? <div role="group" aria-label="Fahrer weglassen"><p>Und wenn jemand ausfällt, der fährt?</p><Gesten>{u.fahrer.slice(0, 7).map((id) => <Knopf key={id} data-ohne="" aria-pressed={u.ohne === id} onClick={() => fragen(u.ziel, grenze, u.ohne === id ? null : id)}>ohne {namenVon().get(id) || "diese Person"}</Knopf>)}</Gesten></div> : null}
          </> : null}
          {u && u.laeuft ? <p role="status">rechnet vom Ziel her …</p> : null}
          {u && u.r && !u.r.gelesen ? <p data-nicht-gelesen="">{u.r.grund}</p> : null}
          {u && u.r && u.r.gelesen ? <div data-umkehren={u.r.erreichbar}>
            <p className="opz-gross">{u.r.satz}</p>
            {u.r.probe ? <p>Das ist eine Probe: Die Person ist weiter eingeteilt.</p> : null}
            {u.r.entscheidenBis != null ? <p data-entscheiden=""><b>Spätestens entscheiden: {uhr(u.r.entscheidenBis)}.</b></p> : null}
            {u.r.grenzen.length ? <p data-grenzen="">{u.r.grenzen.map((x) => `Die Grenze reicht nicht: ${x.code === "BETTEN" ? "Bettnächte" : "Personen von außen"} erlaubt ${x.erlaubt}, nötig ${x.noetig}.`).join(" ")}</p> : null}
            {u.r.lockerung.length ? <><p><b>Was am meisten hilft, wenn man eine Bedingung lockert</b></p><Weg name="Lockerung" zeilen={u.r.lockerung.map((x) => ({ inhalt: `${x.text}${x.baustelle ? ` (${x.baustelle}, ${segmentWort(x.segment)})` : ""}: ${stundenText(x.minuten)} mehr gesichert` }))} /></> : null}
            <Weg name="Schritte zum Ziel" zeilen={u.r.schritte.map((x) => ({ inhalt: <><b>bis {uhr(x.bis)}</b> · {rolle(x.rolle)}: {x.text}. {x.baustelle}, {segmentWort(x.segment)}{x.sicher ? "" : " · noch zu bestätigen"}</> }))} />
            {u.r.uebernehmen ? (u.hand ? <Suspense fallback={<p role="status">Wird geladen …</p>}><Uebernehmen aktionen={u.r.uebernehmen.aktionen} titel={u.r.uebernehmen.titel} erwartetStunden={Math.round(u.r.uebernehmen.minuten / 6) / 10} onNeuRechnen={rechnen} onZu={() => setU({ ...u, hand: false })} /></Suspense>
              : <Gesten><Knopf art="haupt" data-geste="umkehren-uebernehmen" gesperrt={u.r.uebernehmen.aktionen.length ? "" : "Diese Schritte gehen nur von Hand"} onClick={() => setU({ ...u, hand: true })}>Übernehmen</Knopf></Gesten>) : null}
            {u.r.uebernehmen && u.r.uebernehmen.handarbeit.length ? <><p><b>Das macht ein Mensch</b></p><Weg name="Von Hand für das Ziel" zeilen={u.r.uebernehmen.handarbeit.map((x) => ({ inhalt: `${rolle(x.profil)}: ${x.text}` }))} /></> : null}
            {u.r.fehlt.length ? <><p><b>Das muss dazukommen</b></p><Weg name="Fehlt" zeilen={u.r.fehlt.map((x) => ({ inhalt: `${rolle(x.rolle)}: ${x.anzahl} × ${x.text}, für ${x.engagementIds.length} ${x.engagementIds.length === 1 ? "Schicht" : "Schichten"}` }))} /></> : null}
            {u.r.grenze ? <p data-suchgrenze="">{u.r.grenze}</p> : null}
            {u.r.zusagenGelesen ? null : <p data-nicht-gelesen="">nicht gelesen: Bestätigungen. Deshalb wird keine Schicht umgeplant.</p>}
            {grenze.personenMax != null || grenze.bettenMax != null ? <p>Die Grenze zählt Personen und Bettnächte. Preise sind hier nicht gelesen.</p> : null}
            {u.r.nicht.length ? <Weg name="Nicht erreichbar" zeilen={u.r.nicht.map((x) => ({ inhalt: `${x.baustelle}: ${x.gruende.map((g) => g.text).join(" ")}` }))} /> : null}
          </div> : null}
        </>}
      </div> : null}

      {zeigt("schwach") ? <div className="pki-teil" data-teil="schwach">
        <h3>Wo es reißt</h3>
        <p>Jede Person, jedes Fahrzeug und jede Unterkunft fällt einmal aus. Der Zwilling sucht jedes Mal den besten Ersatz.</p>
        {s && s.laeuft ? <p role="status">{s.fertig} von {s.von || "…"} geprüft</p> : <Gesten><Knopf data-geste="optimum-schwach" gesperrt={E ? "" : "Der Plan wird noch gelesen"} onClick={brechen}>{s ? "Neu prüfen" : "Schwachstellen suchen"}</Knopf>
          {s && s.karte ? <Knopf onClick={() => { if (typeof zurStadt === "function") zurStadt(); setTimeout(() => stadtZeigen(), 300); }}>Auf der Karte zeigen</Knopf> : null}
          {s && s.karte ? <Knopf onClick={() => { stadtLeeren(); setS({ ...s, karte: 0 }); }}>Markierung entfernen</Knopf> : null}</Gesten>}
        {s && s.grund ? <p data-nicht-gelesen="">{s.grund}</p> : null}
        {s && s.r ? <>
          <p className="opz-gross">{s.r.satz}</p>
          <Weg name="Schwachstellen" zeilen={s.zeilen.map((p) => ({ key: `${p.art}${p.id}`, inhalt: <><span className="opz-kopf"><b>{p.name}</b><Zustand zustand={p.einzelpunkt ? "blockiert" : "spaet"} wort={p.einzelpunkt ? `${stundenText(p.minutenVerloren)} verloren` : "nur mit Bestätigung"} /></span><span>{p.text} {p.baustellen.join(", ")}{p.grund ? `. ${p.grund}` : ""}</span><Ersatz p={p} zeigen={zeigen} /></> }))} />
          {s.gedeckt.length ? <><p><b>Das hält, auch wenn es ausfällt</b></p><Weg name="Gedeckt" zeilen={s.gedeckt.map((p) => ({ key: `${p.art}${p.id}`, inhalt: <><b>{p.name}</b><br /><span>{p.text} {p.baustellen.join(", ")}</span><Ersatz p={p} zeigen={zeigen} /></> }))} /></> : null}
          {s.r.vollstaendig ? null : <p>Nicht alles konnte geprüft werden.</p>}
          <NichtGelesen l={s.r.nichtGelesen} />
        </> : null}
      </div> : null}
    </div>
  );
}
/** La Baustelle d'une Schicht (« weekTag|block|tag ») : lue du plan, jamais devinée. */
function wo(E, id) {
  try { const [tag, b, d] = String(id).split("|"), w = E.stand.weeks.find((x) => x && x.tag === tag), k = w && w.blocks && w.blocks[Number(b)]; const t = k && (k.titles || k.t); return (Array.isArray(t) && String(t[Number(d)] || "").trim()) || ""; } catch { return ""; }
}
