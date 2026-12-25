// TEAM IN DER STADT (JUMEAU-2, 25.12.2026, clé zwilling:team_1225, livrée AUS) : eine Person, ein Haus, eine Baustelle, ein Problem antippen → sein Faden geht NEBEN der Stadt auf. Es ist der echte Team-Schirm
// (dispoteam/components/TeamChat.jsx) : dieselben Türen, Rechte, Fotos, Lesezeichen. Die Stadt bleibt stehen und läuft weiter.
// Er steht genau in der rechten Spalte der Seite, im Nachtkleid der Stadt ; ihr Kopf bleibt frei. Am Telefon ein Blatt auf zwei Dritteln, die Stadt darüber ; « Zur Stadt » schließt es.
import { Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { faul } from "../../../components/FaulerBildschirm.jsx";
import { tt } from "../../../i18n.js";
import { KANAL, VERSION } from "../../../lib/zwilling/loesen/vertrag.js";
import { wochenFaeden } from "../../chat/logic.js";
import { stadtFensterDa, stadtFrageAbo, stadtFrageStellen } from "../../wilyPlattform1224/stadtFrage.js";
import { dispoKontenLesen } from "../../dispoteam/kontenLeser.js";
import { vonDerSeite } from "../geste/vertrag.js";
import { darfPlanspiel } from "../rechte/planspielRechte.js";
import { gespraechOeffnen } from "./gespraech.js";
import { schmalStellen } from "./schmal.js";
import { briefStand, dabei, ortLesen, stadtIn } from "./stand.js";
import { GANZ, kollegen, zielZuFaden } from "./ziel.js";
import "./team.css";
const TeamChat = faul(() => import("../../dispoteam/components/TeamChat.jsx"), { still: true });
export const OEFFNEN = "team-oeffnen", STAND = "team-stand", ZEIGEN = "team-zeigen", NEBEN = 720;   // ab dieser Breite steht er daneben
const DARF = () => darfPlanspiel("lesen");

/** Ein Auftrag an Wily, mit dem, worum es hier geht : sein Fenster geht über der Stadt auf und fragt dort nach dem Ja. */
function AnWily({ worum, onWeg }) {
  const [t, setT] = useState(""), [satz, setSatz] = useState(""), feld = useRef(null); useEffect(() => { if (feld.current) feld.current.focus(); }, []);
  const los = (e) => { e.preventDefault(); const x = t.trim(); if (!x) return; if (stadtFrageStellen(worum ? `${x} (Es geht um: ${worum})` : x)) onWeg(); else setSatz(tt("Wily ist auf diesem Bildschirm nicht offen.")); };
  return <form className="ts-wily" onSubmit={los}><label className="ts-nur-ohr" htmlFor="ts-wily-feld">{tt("Auftrag an Wily")}</label><input id="ts-wily-feld" ref={feld} value={t} maxLength={500} onChange={(e) => setT(e.target.value)} placeholder={tt("Was soll Wily tun?")} autoComplete="off" /><button type="submit" disabled={!t.trim()} data-geste="team-stadt-wily-senden">{tt("Auftrag geben")}</button>{satz ? <p role="status">{satz}</p> : null}</form>;
}

export function TeamNeben({ ziel, team, onZu, quelle = null, onZeigen = null, oeffnen = gespraechOeffnen, kontenLesen = dispoKontenLesen }) {
  const huelle = useRef(null), [stand, setStand] = useState(null), [wily, setWily] = useState(false), breit = typeof window !== "undefined" && window.innerWidth > NEBEN, account = team.account || {}, wilyDa = useSyncExternalStore(stadtFrageAbo, stadtFensterDa, () => false);
  const [{ fest, wer }] = useState(() => ({ fest: ziel, wer: { mitarbeiter: (team.data && team.data.stammdaten && team.data.stammdaten.mitarbeiter) || [], faeden: team.week ? wochenFaeden(team.week) : [], ich: account.email || "", drole: team.drole || "" } }));   // der Faden steht fest, sobald er offen ist : eine neue Lesung wechselt ihn nicht ; ein anderes Ziel ist eine neue Spalte (key)
  const profile = useRef(team.dispoProfiles);
  useEffect(() => {
    let da = true; const setze = (r) => { if (da) setStand(r); };
    (async () => {
      let z = zielZuFaden(fest, wer);
      if (z.satz && fest && (fest.art === "person" || fest.art === "dienst")) { const { konten, grund } = await kontenLesen(); z = konten ? zielZuFaden(fest, { ...wer, profile: kollegen(konten, profile.current) }) : { satz: grund === "lokal" ? z.satz : "Die Konten sind gerade nicht gelesen. Bitte noch einmal.", titel: z.titel }; }
      if (z.problem) { const r = await oeffnen(z.problem); z = { dienste: z.problem.dienste, ...r, ...(r.fremd ? { statt: GANZ } : {}), titel: z.titel }; }
      setze(z);
    })();
    return () => { da = false; };
  }, [fest, wer, oeffnen, kontenLesen]);
  useLayoutEffect(() => {   // der Ort kommt aus der Seite ; er folgt ihr, wenn sich dort oder hier die Größe ändert
    const los = () => { const e = huelle.current; if (!e) return; const o = ortLesen(quelle, NEBEN); e.classList.toggle("ts-blatt", o.blatt); for (const [k, v] of [["--ts-l", o.links], ["--ts-o", o.oben], ["--ts-b", o.breite], ["--ts-h", o.hoehe]]) e.style.setProperty(k, v + "px"); };
    los(); window.addEventListener("resize", los); let b = null; try { b = new ResizeObserver(los); const { d } = stadtIn(quelle); for (const s of ["#seite", "#flaeche"]) { const e = d.querySelector(s); if (e) b.observe(e); } } catch { /* die Seite ist nicht lesbar : der feste Ort bleibt */ } return () => { window.removeEventListener("resize", los); if (b) b.disconnect(); };
  }, [quelle]);
  useLayoutEffect(() => { if (!huelle.current) return undefined; let weg = null; const los = () => { if (weg) weg(); const r = huelle.current; weg = r ? schmalStellen(r.clientWidth, r.clientHeight) : null; }; los(); const b = new MutationObserver((l) => { if (l.some((x) => [...x.addedNodes].some((n) => /^(STYLE|LINK)$/.test(n.nodeName)))) los(); }); b.observe(document.head, { childList: true }); window.addEventListener("resize", los); return () => { b.disconnect(); window.removeEventListener("resize", los); if (weg) weg(); }; }, []);
  useEffect(() => { const t = (e) => { if (e.key === "Escape" && !e.defaultPrevented && !document.querySelector("#komm-maquette :is([role=menu],[role=dialog],[role=listbox]):not([hidden]), .modal-bg [role=dialog]")) onZu(); }; window.addEventListener("keydown", t); return () => window.removeEventListener("keydown", t); }, [onZu]);
  const s = stand || {}, worum = s.titel || String((ziel && ziel.name) || "").slice(0, 120), problem = !!(ziel && ziel.art === "problem"), brief = String(s.faden || "").startsWith("dm:") ? s.faden.slice(3) : "", funktion = (m) => (m && m.funktion) || "", unter = !s.faden ? "" : problem ? dabei(s.dienste, breit) : brief ? briefStand(team.dispoMsgs, { email: wer.ich, drole: wer.drole, kontoId: account.id }, brief) : s.faden.startsWith("bs:") ? "Baustellen-Chat" : s.faden.startsWith("ma:") ? funktion(wer.mitarbeiter.find((m) => m && "ma:" + m.id === s.faden)) || "Mitarbeiter" : "";
  return createPortal(<section className="ts" data-theme="dark" ref={huelle} data-anker="team-stadt" aria-label={worum ? `${tt("Team")}: ${worum}` : tt("Team")}>
    <header className="ts-kopf"><button type="button" className="ts-zu" onClick={onZu} data-geste="team-stadt-zu">{breit ? tt("Schließen") : tt("Zur Stadt")}</button><b>{tt("Team")}</b>{wilyDa ? <button type="button" className="ts-an-wily" aria-expanded={wily} onClick={() => setWily((x) => !x)} data-geste="team-stadt-wily">{tt("Auftrag an Wily")}</button> : null}</header>
    {worum && worum !== "Team" ? <div className={"ts-sache" + (problem ? " ts-problem" : "")}><i aria-hidden="true" /><p><b>{worum}</b>{unter ? <small role="status">{tt(unter)}</small> : null}</p>{breit && onZeigen && ziel && (ziel.art !== "faden" || ziel.name) ? <button type="button" onClick={onZeigen} data-geste="team-stadt-zeigen">{tt("In der Stadt zeigen")}</button> : null}</div> : null}
    {wily && wilyDa ? <AnWily worum={worum} onWeg={() => setWily(false)} /> : null}
    {s.wahl ? <ul className="ts-wahl" aria-label={tt("Mit wem?")}>{s.wahl.map((w) => <li key={w.faden}><button type="button" onClick={() => setStand({ faden: w.faden, titel: w.name })} data-geste="team-stadt-wahl">{w.name}</button></li>)}</ul>
      : s.satz ? <div className="ts-satz"><p role="status">{tt(s.satz)}</p>{s.statt ? <button type="button" onClick={() => setStand({ faden: s.statt.faden, titel: s.titel })} data-geste="team-stadt-statt">{tt(s.statt.name)}</button> : null}</div>
      : s.faden ? <div className="ts-team"><Suspense fallback={<p className="ts-satz">{tt("Der Chat wird geladen …")}</p>}><TeamChat {...team} faden={s.faden} /></Suspense></div>
      : <p className="ts-satz" role="status">{tt("Der Chat wird geladen …")}</p>}
  </section>, document.body);
}

export default function TeamEmpfang({ team = null, fenster = window, darf = DARF }) {
  const [ziel, setZiel] = useState(null), lauf = useRef(0), seite = useRef(null);
  const sag = useCallback((offen, nr = "") => { try { if (seite.current) seite.current.postMessage({ kanal: KANAL, v: VERSION, art: STAND, nr, offen }, fenster.location.origin); } catch { /* die Seite ist weg */ } }, [fenster]);
  useEffect(() => {
    const hoeren = (e) => { const d = e.data; if (!d || d.kanal !== KANAL || d.art !== OEFFNEN || d.v !== VERSION || !vonDerSeite(e, fenster) || !darf()) return; seite.current = e.source; setZiel(d.ziel ? { n: ++lauf.current, was: d.ziel, aus: e.source } : null); sag(!!d.ziel, String(d.nr || "").slice(0, 80)); };
    fenster.addEventListener("message", hoeren); return () => fenster.removeEventListener("message", hoeren);
  }, [fenster, darf, sag]);
  const zu = useCallback(() => { setZiel(null); sag(false); }, [sag]);
  const zeigen = useCallback(() => { try { if (seite.current && ziel) seite.current.postMessage({ kanal: KANAL, v: VERSION, art: ZEIGEN, ziel: ziel.was }, fenster.location.origin); } catch { /* die Seite ist weg */ } }, [fenster, ziel]);
  const auf = !!ziel;   // am Telefon schließt « Zurück » die Spalte und lässt die Stadt stehen
  useEffect(() => {
    if (!auf || window.innerWidth > NEBEN) return undefined; const marke = `ts-${Date.now()}`, da = () => !!window.history.state && window.history.state.teamStadt === marke;
    try { window.history.pushState({ ...(window.history.state || {}), teamStadt: marke }, ""); } catch { return undefined; }
    const h = () => { if (!da()) zu(); }; window.addEventListener("popstate", h); return () => { window.removeEventListener("popstate", h); if (da()) window.history.back(); };
  }, [auf, zu]);
  return ziel && team ? <TeamNeben key={ziel.n} ziel={ziel.was} team={team} onZu={zu} quelle={ziel.aus} onZeigen={zeigen} /> : null;
}
