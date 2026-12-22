// ============================================================
//  PLANSPIEL · PLAN 1222 · SIMKERN — LA MÊME LIGNE SOUS CHAQUE PLAN PROPOSÉ (Ziel suchen, neuer Auftrag A/B …) : la vérification
//  finale commune (pruefen.js), calculée après le rendu, avec les droits du lecteur. N'écrit rien.
//  NeuPruefzeile : une commande de l'écran A/B n'a ni heure ni fonctions ; on les demande ici, rien n'est supposé.
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { appStand } from "../../../../v2/anschluss/appStand.js";
import { aktuellerLeser } from "../../../../v2/anschluss/sicht.js";
import { eingangAusApp } from "./eingang.js";
import { endpruefung, funktionenVon, pruefungFuer } from "./pruefen.js";

export default function Pruefzeile({ vorschlag, neu = false, stand = undefined, eingang = eingangAusApp, leser = aktuellerLeser }) {
  const [fertig, setFertig] = useState(null), schluessel = JSON.stringify(vorschlag || null), r = fertig && fertig.schluessel === schluessel && fertig.stand === stand ? fertig.x : undefined;
  useEffect(() => {
    let lebt = true;
    const t = setTimeout(() => { let x; try { x = pruefungFuer(endpruefung(eingang(stand === undefined ? {} : { stand }), JSON.parse(schluessel)), leser()); } catch (e) { console.error(e); x = { fehler: true }; } if (lebt) setFertig({ schluessel, stand, x }); }, 0);
    return () => { lebt = false; clearTimeout(t); };
  }, [schluessel, stand, eingang, leser]);
  if (r === undefined) return <p role="status">Prüfung über die ganze Firma …</p>;
  return <Pruefung r={r} neu={neu} />;
}
export function Pruefung({ r, neu = false }) {
  if (!r) return null;
  if (r.fehler) return <p>Die Prüfung über die ganze Firma lässt sich gerade nicht rechnen.</p>;
  if (!r.je.length && !neu) return null;   // ce plan ne change rien au Wochenplan : rien à vérifier
  return <div data-endpruefung={r.stand}>
    <p>Prüfung über die ganze Firma: <strong>{r.wort}</strong>. {r.satz}</p>
    {r.je.some((x) => x.schichtId) ? <details><summary style={{ minHeight: "2.75rem", display: "flex", alignItems: "center", cursor: "pointer" }}>Warum? {r.je.length} {r.je.length === 1 ? "Schicht" : "Schichten"} ansehen</summary>
      <ul>{r.je.map((x, i) => <li key={x.schichtId || i}>{[x.baustelle, x.wann].filter(Boolean).join(", ")}: {STAND[x.stand]}. {x.hindernis || ""}{x.bedingungen.length ? ` Zu klären: ${x.bedingungen.join("; ")}.` : ""}</li>)}</ul></details> : null}
  </div>;
}
const STAND = { keine: "geht so nicht", angabe: "Angabe fehlt", abgebrochen: "Suche abgebrochen", vorbehalt: "möglich unter Vorbehalt", moeglich: "möglich" };

const MITTE = { alignItems: "center" };
const JA_NEIN = [["fahrzeug", "Fahrzeug"], ["naechte", "Unterkunft"]];
/** Sous une variante « neuer Auftrag » : heure et fonctions demandées, puis la même vérification. `modell` : teamEcran1219/modell.js. */
export function NeuPruefzeile({ modell, name = "", stand = undefined, ...rest }) {
  const [uhr, setUhr] = useState({ von: "", bis: "" }), [zahl, setZahl] = useState({}), [noetig, setNoetig] = useState({});
  const s = stand === undefined ? appStand() : stand, team = modell.wahl.filter((p) => p.gewaehlt).map((p) => p.id);
  const funktionen = useMemo(() => funktionenVon(s && s.weeks), [s]);
  if (!team.length) return null;
  const ab = modell.fest || modell.anreise, tage = ab ? Array.from({ length: modell.tageNoetig }, (_, i) => new Date(Date.parse(`${ab}T00:00:00Z`) + i * 86400000).toISOString().slice(0, 10)) : [];
  const posten = Object.entries(zahl).filter(([, n]) => n > 0).map(([funktion, anzahl]) => ({ funktion: funktion.split(" ")[0], anzahl }));
  const v = { neu: [{ baustelle: `Neuer Auftrag ${name}`.trim(), tage, von: uhr.von, bis: uhr.bis, posten, personIds: team, ...noetig }] };
  const plus = (f, n) => setZahl((z) => ({ ...z, [f]: Math.max(0, Math.min(20, (z[f] || 0) + n)) }));
  return <div data-neu-pruefung={name}>
    <div className="pkk-knoepfe" style={MITTE}><label>Beginn <input type="time" value={uhr.von} onChange={(e) => setUhr((u) => ({ ...u, von: e.target.value }))} /></label><label>Ende <input type="time" value={uhr.bis} onChange={(e) => setUhr((u) => ({ ...u, bis: e.target.value }))} /></label></div>
    {funktionen.map((f) => <div key={f} className="pkk-knoepfe" style={MITTE}><span>{f}: <b>{zahl[f] || 0}</b></span><button type="button" aria-label={`${f} weniger`} disabled={!zahl[f]} onClick={() => plus(f, -1)}>−</button><button type="button" aria-label={`${f} mehr`} onClick={() => plus(f, 1)}>+</button></div>)}
    {JA_NEIN.map(([k, wort]) => <div key={k} className="pkk-knoepfe" style={MITTE}><span>{wort}</span>{[[true, "nötig"], [false, "nicht nötig"]].map(([w, t]) => <button key={t} type="button" aria-pressed={noetig[k] === w} onClick={() => setNoetig((n) => ({ ...n, [k]: n[k] === w ? undefined : w }))}>{t}</button>)}</div>)}
    <Pruefzeile vorschlag={v} neu stand={stand} {...rest} />
  </div>;
}
