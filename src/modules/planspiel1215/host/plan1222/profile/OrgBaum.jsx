// PLANSPIEL · PLAN 1222 · profile/OrgBaum.jsx — le Rückstand par l'organisation (concept §4 et §13.2, exigence T5) : Unternehmen → Abteilung →
// Funktion → Ablauf → Schritt → Aufgabe, un étage à la fois. L'addition est celle de stunde/organisation.js, prouvée à la minute avant d'être montrée.
import { useState } from "react";
import { Teil, Liste, Zeile, Knopf, Gesten } from "../design/Bauteile.jsx";
import { std } from "../ville-chiffres/zeit.js";
import { minuten } from "../stunde/_vertrag.js";
import { organisationBaum, baumPruefen, vorgangAus } from "../stunde/organisation.js";
import { ablaeufeAus } from "../ablaeufe/daten.js";
import { FUNKTIONEN } from "./funktionen.js";

const ART = { abteilung: "Abteilung", funktion: "Funktion", ablauf: "Ablauf", schritt: "Schritt" };
const TIEFER = { abteilung: "Je Funktion oder Ablauf", funktion: "Je Ablauf", ablauf: "Je Schritt", schritt: "Je Aufgabe" };
/** L'arbre du moment ; null = état pas lu, { fehler } = une addition ne tombe pas juste (alors rien n'est montré comme juste). */
// eslint-disable-next-line react-refresh/only-export-components
export function baumVon(k, lesen = ablaeufeAus) {
  let p = null; try { p = lesen(k).punkte; } catch (e) { console.error(e); }
  const b = organisationBaum(k.stand, { vorgaenge: p ? p.map(vorgangAus) : null, funktionen: FUNKTIONEN });
  if (!b) return null;
  const f = baumPruefen(b); return f.length ? { fehler: f } : b;
}
export default function OrgBaum({ k, baum = baumVon(k) }) {
  const [pfad, setPfad] = useState([]);
  if (!baum) return null;
  if (baum.fehler) return <Teil titel="Je Abteilung"><p className="psd-satz">Die Aufteilung geht nicht auf. Deshalb steht hier keine Zahl.</p></Teil>;
  const weg = [baum]; for (const key of pfad) { const x = weg[weg.length - 1].kinder.find((y) => y.key === key); if (!x) break; weg.push(x); }   // une lecture neuve a pu retirer un étage : on reste au dernier qui existe
  const hier = weg[weg.length - 1], tief = weg.length - 1;
  return <Teil titel={tief ? TIEFER[hier.art] || "Darin" : "Je Abteilung"}>
    {tief ? <p className="psd-satz" data-org-weg="">{weg.slice(1).map((x) => x.label).join(" › ")}: {std(minuten(hier.stunden))}</p> : null}
    <Liste name="Organisation">{hier.kinder.map((x) => <Zeile key={x.key} data-org={x.key} data-org-art={x.art} zustand={x.art === "rest" ? "neutral" : "spaet"} name={x.label}
      neben={[ART[x.art], x.auchBetroffen && x.auchBetroffen.length ? `auch betroffen: ${x.auchBetroffen.join(", ")}` : null].filter(Boolean).join(" · ") || null} wert={std(minuten(x.stunden))}
      onClick={x.kinder.length ? () => setPfad([...weg.slice(1).map((y) => y.key), x.key]) : undefined} />)}</Liste>
    <p className="psd-quelle">Jede Stufe ergibt zusammen genau die Stufe darüber: {std(minuten(hier.stunden))}.</p>
    {tief ? <Gesten><Knopf data-org-zurueck="" onClick={() => setPfad(weg.slice(1, -1).map((y) => y.key))}>Eine Stufe zurück</Knopf></Gesten> : null}</Teil>;
}
