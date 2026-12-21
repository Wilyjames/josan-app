// 08.11.2026 · KOMM-DESIGN-3 — les petites pièces de la maquette partagées par KommTeam et ses rubriques.
import { createElement, useEffect, useState } from "react"; import { createPortal } from "react-dom"; import { tt } from "../../../i18n.js"; import { verweisAufloesen, verweisOeffnen } from "../logic.js";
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
  /* KOMM-12 (ordre de Proprietaire : photo de profil de groupe) : la photo remplace le pictogramme ; sans photo, rien ne change. */
  if (z.art === "grp" && z.bild) return <span className={"av grp km-av-foto " + cls} style={{ "--ab": z.farbe, backgroundImage: "url(" + z.bild + ")" }} role="img" aria-label={tt(z.titel || "Gruppe")} />;
  if (z.art === "grp") return <span className={"av grp " + cls} style={{ "--ab": z.farbe }}><Ic n={z.ikone} /></span>;
  if (z.foto) return <PersonAv foto={z.foto} ab={z.farbe} ini={z.ini} cls={cls} label={z.titel} />;
  return <span className={"av " + cls} style={{ "--ab": z.farbe }}>{z.ini}</span>;
}
/** HOTFIX 10.11 (Proprietaire : la photo du profil de l'app doit paraître dans Team) : le rond d'une personne — sa photo si elle
 *  en a une (teamFotos.js), sinon ses initiales sur sa couleur, comme avant. */
export function PersonAv({ foto = null, ab, ini, cls = "", label = "" }) {
  if (foto) return <span className={"av km-av-foto " + cls} style={{ "--ab": ab, backgroundImage: "url(" + foto + ")" }} role="img" aria-label={tt(label || "Profilfoto")} />;
  return <span className={"av " + cls} style={{ "--ab": ab }}>{ini}</span>;
}
/** FIX-TEAM 09.11 (ordre de Proprietaire, relayé par A) : un service = un rond de SA couleur et son pictogramme blanc (src/lib/abteilungIkonen.js), jamais d'initiales. */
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
/** 09.11 KOMM-12 (Proprietaire : « même le Postfach doit être mieux intégré… l'ancien système doit disparaître de Team ») : l'en-tête
 *  d'un fil Postfach ou Baustelle est CELUI de Team (.chead : retour, avatar, nom, gestes à droite) ; celui de DispoFaden est masqué. */
export function TeamFadenKopf({ anker, av, titel, unter = "", archiviert = false, onZurueck, children = null }) {
  return <header className="chead km-fk" data-anker={anker}>
    <button className="ib back" type="button" aria-label={tt("Zurück")} onClick={onZurueck}><Ic n="back" /></button>
    <span className="who">{av}<span className="km-min0"><b>{titel}</b>{unter ? <small>{unter}</small> : null}</span></span>
    {archiviert && <span className="km-fk-chip">{tt("archiviert")}</span>}
    {children}
  </header>;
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
/** P3 P101 part 1 (14.11.2026) — « Für alle entfernen » : la DIRECTION retire le message d'un AUTRE.
 *  Le motif est FACULTATIF (le serveur l'accepte nul) et borné à 500 signes : il va au JOURNAL
 *  (team.alle.entfernt), jamais à l'écran d'un lecteur. Le texte reste en base, plus aucun lecteur
 *  ne le rend. Derrière l'interrupteur chat:alle_entfernen_leitung ; règle et bornes dans
 *  chat/alleEntfernen.js, fiche docs/schalter/chat-alle-entfernen-leitung.md. */
export function LeitungEntfernen({ busy = false, onOk, max = 500 }) {
  const [auf, setAuf] = useState(false); const [grund, setGrund] = useState("");
  if (!auf) return <button type="button" className="mi" disabled={busy} title={busy ? tt("Wird gespeichert …") : ""} onClick={() => setAuf(true)} data-anker="team.alle-entfernen"><Ic n="trash" />{tt("Für alle entfernen")}</button>;
  const zuLang = grund.trim().length > max;
  return <form className="km-ruecknahme" onSubmit={(e) => { e.preventDefault(); if (!zuLang) onOk(grund.trim()); }}>
    <input value={grund} onChange={(e) => setGrund(e.target.value)} maxLength={max + 1} placeholder={tt("Grund (optional)")} aria-label={tt("Grund des Entfernens (optional)")} data-anker="team.alle-entfernen.grund" autoFocus />
    <button type="submit" className="mi" disabled={busy || zuLang} title={zuLang ? tt("Grund zu lang (höchstens 500 Zeichen)") : ""} data-anker="team.alle-entfernen.ok">{tt("Entfernen")}</button></form>;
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

