// ============================================================
//  30.10.2026 · K3-W1F-2 — Audit 2026-10-30, Bereich 04.
//  Les morceaux NEUFS du profil du Mitarbeiter, hors de `legacy/App.jsx`
//  (qui ne grandit pas d'une ligne) :
//    04-1 : « Meine Dokumente » — ce que la Verwaltung a déposé pour lui ;
//    04-7 : un compte sans fiche garde son mot de passe et apprend quoi faire ;
//    04-9 : « Änderung melden » pour les champs que la Verwaltung tient.
//  Les briques visuelles (`Sec`, `Empty`) viennent de l'hôte : même apparence.
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { tt } from "../i18n.js";
import { meineDokumente, dokumenteAnzeigen } from "../modules/verwaltung/meineDokumente.js";
import { passwortFehlerText, AENDERUNG_VORLAGE, antragVorlageSetzen } from "./profilHilfen.js";

const Kasten = ({ children }) => <div className="sec">{children}</div>;
const Leer = ({ children }) => <div className="empty">{children}</div>;

/** 04-1 — la liste de ses documents, avec « ansehen » quand un fichier existe. */
export function MeineDokumente({ meId, verwaltung = null, onAnsehen, onGeladen = null, Sec = null, Empty = Leer }) {
  const [vomServer, setVomServer] = useState(undefined);
  useEffect(() => {
    if (!meId) return undefined;
    let lebt = true;
    meineDokumente().then((r) => { if (lebt) setVomServer(r); }).catch(() => { if (lebt) setVomServer(null); });
    return () => { lebt = false; };
  }, [meId]);
  const liste = useMemo(() => (vomServer === undefined ? null : dokumenteAnzeigen(vomServer, verwaltung, meId)), [vomServer, verwaltung, meId]);
  useEffect(() => { if (onGeladen && liste) onGeladen(liste); }, [liste, onGeladen]);
  const inhalt = liste === null ? <Empty>{tt("Wird geladen …")}</Empty>
    : !liste.length ? <Empty>{tt("Noch keine Dokumente von der Verwaltung hinterlegt.")}</Empty>
      : liste.map((d) => (
        <div key={d.id} className="drow" data-testid="meine-dokumente-zeile">
          <span className="b w150">{d.name}</span>
          <span className="mono">{d.ablauf ? `${tt("gültig bis")} ${d.ablauf}` : (d.ausgestellt || "")}</span>
          {d.fileId
            ? <button className="linkbtn" onClick={() => onAnsehen && onAnsehen(d.fileId, d.fname || d.name)}>👁 {tt("ansehen")}</button>
            : <span className="hint">{tt("ohne Datei")}</span>}
        </div>));
  if (Sec) return <Sec n="📁" t="MEINE DOKUMENTE" sub="Von der Verwaltung für dich hinterlegt — nur du und die Verwaltung sehen sie.">{inhalt}</Sec>;
  return <Kasten>{inhalt}</Kasten>;
}

/** 04-9 — ouvre le sonstiger Antrag, déjà adressé, pour un champ que le
 *  Mitarbeiter ne peut pas changer lui-même. */
export function AenderungMeldenKnopf({ onOeffnen, gesperrt = {} }) {
  if (typeof onOeffnen !== "function") return null;
  return (<div className="hint" style={{ marginTop: 8 }}>
    {tt("Name, Bankverbindung, Steuerklasse, Meldeadresse oder Führerschein führt die Verwaltung.")}{" "}
    <button type="button" className="linkbtn" data-testid="profil-aenderung-melden" {...gesperrt}
      onClick={() => { antragVorlageSetzen(AENDERUNG_VORLAGE); onOeffnen(); }}>{tt("Änderung melden")}</button>
  </div>);
}

/** 04-7 — le compte n'est relié à aucune fiche : il garde le changement de
 *  mot de passe, et la phrase lui dit à qui s'adresser. */
export function MaOhneAkte({ toast, nurLesen = false, passwortAendern, push = null, ui = null, setUi = null }) {
  const [p1, setP1] = useState(""); const [p2, setP2] = useState(""); const [busy, setBusy] = useState(false);
  const speichern = async () => {
    if (nurLesen) return;
    if (p1.length < 6) return toast(tt("Passwort: mindestens 6 Zeichen"), "warn");
    if (p1 !== p2) return toast(tt("Passwörter stimmen nicht überein"), "warn");
    setBusy(true);
    let error;
    try { ({ error } = await passwortAendern(p1)); } catch (e) { error = e; }
    setBusy(false);
    if (error) return toast(tt(passwortFehlerText(error)), "warn");
    setP1(""); setP2(""); toast(tt("Passwort geändert"));
  };
  return (<div data-testid="profil-ohne-akte">
    <Leer>{tt("Dein Konto ist noch keiner Mitarbeiter-Akte zugeordnet — bitte die Disposition informieren.")}</Leer>
    {typeof passwortAendern === "function" && <div className="sec"><div className="sec-b">
      <label className="lbl">{tt("Neues Passwort")}
        <input className="inp" type="password" autoComplete="new-password" value={p1} disabled={nurLesen} onChange={(e) => setP1(e.target.value)} /></label>
      <label className="lbl">{tt("Passwort wiederholen")}
        <input className="inp" type="password" autoComplete="new-password" value={p2} disabled={nurLesen} onChange={(e) => setP2(e.target.value)} /></label>
      <button className="btn-prim" style={{ width: "auto" }} disabled={busy || nurLesen} onClick={speichern}>{tt("Passwort ändern")}</button>
    </div></div>}
    {push && <div className="sec"><div className="sec-b">{push}</div></div>}
    {ui && typeof setUi === "function" && <div className="sec"><div className="sec-b">
      <button type="button" className="btn-ghost" style={{ width: "100%", justifyContent: "center" }} data-testid="profil-ohne-akte-thema"
        onClick={() => setUi({ ...ui, theme: ui.theme === "dunkel" ? "hell" : "dunkel" })}>
        {ui.theme === "dunkel" ? "☀️ " + tt("Auf hell umschalten") : "🌙 " + tt("Auf dunkel umschalten")}</button>
    </div></div>}
  </div>);
}

// ============================================================
//  04-15 (seconde moitié) — LE PROFIL EST LONG À 390 PX. Une ligne de
//  sprungmarken en tête ; elle retrouve la section par son TITRE affiché
//  (aucun attribut neuf posé sur les sections de l'hôte).
// ============================================================
export const PROFIL_ABSCHNITTE = [
  ["Daten", "MEINE DATEN"], ["Nachweise", "MEINE NACHWEISE"], ["Dokumente", "MEINE DOKUMENTE"],
  ["Verfügbarkeit", "MEINE VERFÜGBARKEIT"], ["Anzeige", "ANZEIGE"],
];
export function abschnittFinden(wurzel, titel, uebersetzen = tt) {
  if (!wurzel || typeof wurzel.querySelectorAll !== "function") return null;
  const ziele = [titel, uebersetzen(titel)].map((t) => String(t || "").toUpperCase()).filter(Boolean);
  for (const k of wurzel.querySelectorAll(".sec")) {
    const t = k.querySelector(".sec-t");
    const text = String((t && t.textContent) || "").toUpperCase().trim();
    if (ziele.some((z) => text.startsWith(z))) return k;
  }
  return null;
}
export function ProfilSprungmarken({ abschnitte = PROFIL_ABSCHNITTE }) {
  const springen = (e, titel) => {
    const wurzel = e.currentTarget.closest("div")?.parentElement || (typeof document !== "undefined" ? document : null);
    const ziel = abschnittFinden(wurzel, titel) || (typeof document !== "undefined" ? abschnittFinden(document, titel) : null);
    if (ziel && typeof ziel.scrollIntoView === "function") ziel.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  return (<nav className="no-print" data-testid="profil-sprungmarken" aria-label={tt("Abschnitte")}
    style={{ display: "flex", flexWrap: "wrap", gap: 6, margin: "0 0 10px" }}>
    {abschnitte.map(([wort, titel]) => (
      <button key={titel} type="button" className="linkbtn" style={{ minHeight: 44 }} onClick={(e) => springen(e, titel)}>{tt(wort)}</button>))}
  </nav>);
}
