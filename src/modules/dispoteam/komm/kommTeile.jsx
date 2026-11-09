// 08.11.2026 · KOMM-DESIGN-3 — les petites pièces de la maquette partagées par KommTeam et ses rubriques.
import { createElement, useEffect, useState } from "react"; import { createPortal } from "react-dom"; import { tt } from "../../../i18n.js"; import DateiVorschau from "../../../components/DateiVorschau.jsx"; import { getFile } from "../../../lib/files.js"; import { verweisAufloesen, verweisOeffnen } from "../logic.js";
import { IC, RIC } from "./kommIcons.js";

/** `ic(n, c)` de la maquette. */
export function Ic({ n, c = "" }) {
  return <svg className={"i " + c} viewBox="0 0 24 24" aria-hidden="true">{(IC[n] || []).map(([t, a], i) => createElement(t, { key: i, ...a }))}</svg>;
}
/** `ro(k)` du rail de la maquette. */
export function Ro({ n }) {
  return <svg className="ro" viewBox="0 0 24 24" aria-hidden="true">{(RIC[n] || []).map(([t, a], i) => createElement(t, { key: i, ...a }))}</svg>;
}
/** `pav` / `cav` de la maquette. */
export function Av({ z, cls = "" }) {
  if (z.art === "grp") return <span className={"av grp " + cls} style={{ "--ab": z.farbe }}><Ic n={z.ikone} /></span>;
  return <span className={"av " + cls} style={{ "--ab": z.farbe }}>{z.ini}</span>;
}
/** FIX-TEAM 09.11 (ordre de Wilfrid, relayé par A) : un service = un rond de SA couleur et son pictogramme blanc (src/lib/abteilungIkonen.js), jamais d'initiales. */
export function AbtAv({ ik, cls = "" }) {
  return <span className={"av km-abt " + cls} data-ikone={ik.motiv} style={{ "--ab": ik.farbe }}><svg className="i" viewBox="0 0 24 24" aria-hidden="true"><path d={ik.pfad} fill="currentColor" /></svg></span>;
}
/** Le fil d'un service ouvert dans Team (DispoFaden, gardé tel quel : DispoChatFaeden.jsx ne se touche pas, banc ma-chat-sprache-ui ⑥)
 *  porte un 💬 dans son en-tête : on y pose le rond du service, par portail, dans ce même emplacement (.sec-n). */
export function FadenKopfAv({ ik, wurzel }) {
  const [ziel, setZiel] = useState(null);
  useEffect(() => {
    const finde = () => { const w = document.querySelector(wurzel); const n = w && w.querySelector(".sec-h .sec-n"); setZiel((alt) => (alt === n ? alt : n || null)); };
    finde(); const w = document.querySelector(wurzel); if (!w || typeof MutationObserver !== "function") return undefined;
    const mo = new MutationObserver(finde); mo.observe(w, { childList: true, subtree: true }); return () => mo.disconnect();
  }, [wurzel]);
  return ziel ? createPortal(<AbtAv ik={ik} cls="sm km-abt-kopf" />, ziel) : null;
}
/** Audit de parité (A 09.11) : une pièce jointe REÇUE s'ouvre (l'ancien ChatAnhang + DateiVorschau) — la carte .doc devient un bouton. */
export function DokAnhang({ datei }) {
  const [offen, setOffen] = useState(null); const [fehlt, setFehlt] = useState(false);
  const auf = async () => { if (!datei.id) { setFehlt(true); return; } try { const f = await getFile(datei.id); if (f && f.data) setOffen({ ...f, name: f.name || datei.name }); else setFehlt(true); } catch { setFehlt(true); } };
  return <><button type="button" className="doc" onClick={auf} data-anker="team.anhang.oeffnen" aria-label={tt("Anhang öffnen") + ": " + datei.name} title={fehlt ? tt("Datei nicht gefunden") : tt("Anhang öffnen")}>
    <span className="fi">{datei.ext}</span><span><b>{datei.name}</b><small>{fehlt ? tt("Datei nicht gefunden") : datei.ext}</small></span><span className="dl"><Ic n="dl" /></span></button>
    {offen && <DateiVorschau file={offen} name={offen.name} onClose={() => setOffen(null)} />}</>;   // DateiVorschau pose lui-même son voile sur document.body (n°301)
}
/** Audit de parité (A 09.11) : « Zurücknehmen » d'un message à moi, AVEC un motif (dispoNachrichtenRepository.zuruecknehmen, comme
 *  l'ancien DispoTeamPanel : sans motif, le serveur refuse). Dans le menu du message. */
export function Ruecknahme({ busy = false, onOk }) {
  const [auf, setAuf] = useState(false); const [grund, setGrund] = useState("");
  if (!auf) return <button type="button" className="mi" disabled={busy} title={busy ? tt("Wird gespeichert …") : ""} onClick={() => setAuf(true)} data-anker="team.zuruecknehmen"><Ic n="x" />{tt("Zurücknehmen")}</button>;
  return <form className="km-ruecknahme" onSubmit={(e) => { e.preventDefault(); if (grund.trim()) onOk(grund.trim()); }}>
    <input value={grund} onChange={(e) => setGrund(e.target.value)} placeholder={tt("Grund der Rücknahme")} aria-label={tt("Grund der Rücknahme")} data-anker="team.zuruecknehmen.grund" autoFocus />
    <button type="submit" className="mi" disabled={busy || !grund.trim()} title={!grund.trim() ? tt("Grund der Rücknahme fehlt") : ""}>{tt("Zurücknehmen")}</button></form>;
}
/** Audit de parité (A 09.11, « Verweis ouvrable ») : la carte d'un Verweis OUVRE sa cible, comme l'ancien VerweisKarte
 *  (verweisAufloesen → verweisOeffnen, la même adresse que Retour) ; une cible disparue le dit. */
export function VerweisKnopf({ v, quellen = null, mitText = false }) {
  const r = verweisAufloesen(v, quellen || {}) || {}; const weg = r.da === false; const auf = () => { if (r.ziel) verweisOeffnen(r.ziel); };
  const titel = weg ? tt("Nicht mehr vorhanden") : !r.ziel ? tt("Kein Ziel zum Öffnen") : tt("Öffnen");
  if (mitText) return <div className="subl"><button type="button" className="km-verweis-link" onClick={auf} disabled={!r.ziel} title={titel} data-anker="team.verweis.oeffnen"><Ic n="site" />{v.label}</button></div>;
  return <button type="button" className="refcard" onClick={auf} disabled={!r.ziel} title={titel} data-anker="team.verweis.oeffnen"><Ic n="site" /><span><b>{v.label}</b><small>{weg ? tt("Nicht mehr vorhanden") : tt("Baustelle · in der Disposition öffnen")}</small></span><Ic n="back" /></button>;
}
/** `tick(st)` de la maquette : gesendet ✓ · zugestellt ✓✓ · gelesen ✓✓ (couleur). */
export function Tick({ stand }) {
  if (stand === "gelesen") return <span className="read"><Ic n="checks" /></span>;
  return <Ic n={stand === "zugestellt" ? "checks" : "check"} />;
}

