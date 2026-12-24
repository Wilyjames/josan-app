// ============================================================
//  V2 · ÉCRANS · V2StadtSchicht.jsx — Mein Zwilling › Planspiel : la couche « Verdikte auf den Baustellen » (ALLUMÉE par
//  défaut, décision 2 de la coordination) et deux entrées « Was wäre, wenn? » : « Zwei Baustellen, ein Mitarbeiter »
//  (Dossier 17.2) et « Krise A · B · C » (maquette #stadt). Clé concept:v2_ecran_stadt_1217 (AUS : rien, aucun calcul).
//  La ville elle-même (planspiel.gen.js, généré) n'est pas touchée : la couche est posée par l'hôte (host/PlanspielTor.jsx,
//  ligne existante complétée) au-dessus de la scène ; elle prend la nuit du Planspiel par ses jetons (--flaeche, --tinte…).
//  Mêmes verdicts, mêmes ids que la Lage et le Wochenplan (A, B) et que la Krise (lit de C). Tout sur COPIE.
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../../i18n.js";
import { v2StadtAn, v2DossierAn, v2KriseAn } from "../schalter.js";
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { referenzVerdikte } from "../tranche172.js";
import { kriseBild } from "../krise.js";
import { V2Stil, NeuMarke, KopieBand, VerdiktChip, VerdiktBlock } from "../Teile.jsx"; import { ArbeitsstandMarke } from "../ArbeitsstandMarke.jsx";   /* C2-AUDIT-04-05 : concept 5.5 (concept:v2_audit_04_05_1219 ; AUS : rien) */
import { V2Dossier } from "../V2Dossier.jsx"; import { kopieGesperrt } from "../../anschluss/OhneKopie.jsx";
import { V2Krise } from "../V2Krise.jsx";
import { ohneIdNullAn } from "../ohneIdNull.js"; /* K-BANCS-PROD-T5 R3-bis (concept:v2_ohne_id_null_1219 ; AUS : à l'octet) */

function Inhalt() {
  const [an, setAn] = useState(true);
  const [auf, setAuf] = useState(null);
  const [frage, setFrage] = useState(null);
  const verdikte = useMemo(() => {
    const ab = referenzVerdikte();
    const b = kriseBild().bett;
    return [...ab, ...(b ? [{ ...b, tag: "Nacht 15./16.12.", team: "Bett" }] : [])];
  }, []);
  const v = verdikte.find((x) => x.id === auf) || null;
  const fragen = [
    ...(v2DossierAn() ? [{ key: "dossier", titel: "Zwei Baustellen, ein Mitarbeiter", satz: "A und B brauchen zur selben Zeit dieselbe Person. Auf einer Kopie durchspielen." }] : []),
    ...(v2KriseAn() ? [{ key: "krise", titel: "Krise A · B · C", satz: "Zwei SI fehlen, Fahrzeug in der Werkstatt, ein Bett fehlt, neue Anfrage C." }] : []),
  ];
  return (
    <section className="v2e" aria-label={tt("Verdikte auf den Baustellen")} data-anker="v2.stadt" style={{ marginBottom: "1rem" }}>
      <V2Stil />
      <div className="v2e-karte v2e-neu">
        <NeuMarke />
        <div className="v2e-reihe" style={{ justifyContent: "space-between" }}>
          <div className="v2e-stapel" style={{ gap: ".25rem" }}>
            <p className="v2e-ueber">{tt("Digitaler Zwilling · Baustellen A · B · C (erfunden)")}</p>
            <h3>{tt("Verdikte dieser Woche")}</h3>
          </div>
          <button type="button" className="v2e-knopf" data-klein="" aria-pressed={an} data-geste="v2-stadt-schicht" onClick={() => { setAn(!an); setAuf(null); }}>
            {tt(an ? "Verdikte auf den Baustellen: an" : "Verdikte auf den Baustellen: aus")}
          </button>
        </div>
        {an ? <>
          <div className="v2e-reihe" data-v2-schicht="">
            {verdikte.map((x) => <VerdiktChip key={x.id} v={x} vor={`${x.baustelle} · `} onClick={() => setAuf(auf === x.id ? null : x.id)} offen={auf === x.id} />)}
          </div>
          {v ? <VerdiktBlock v={v} titel={`${tt("Baustelle")} ${v.baustelle} · ${v.tag} · ${tt(v.team)}`} /> : <p className="v2e-leise">{ohneIdNullAn() ? tt("Tippe ein Verdikt an: Grund und Quellen.") : tt("Tippe ein Verdikt an: Grund, Quellen, und dieselbe Kennung wie in der Lage.")}</p>}
          <KopieBand /><ArbeitsstandMarke stand="kopie" />
        </> : null}
        {fragen.length ? (
          <div className="v2e-stapel" data-v2-wenn="">
            <p className="v2e-ueber">{tt("Was wäre, wenn?")}</p>
            {fragen.map((f) => (
              <div key={f.key} className="v2e-block">
                <b>{tt(f.titel)}</b>
                <p className="v2e-leise">{tt(f.satz)}</p>
                <div className="v2e-reihe"><button type="button" className="v2e-knopf" data-klein="" aria-expanded={frage === f.key} data-geste={`v2-wenn-${f.key}`} onClick={() => setFrage(frage === f.key ? null : f.key)}>{tt(frage === f.key ? "Schließen" : "Durchspielen")}</button></div>
              </div>
            ))}
          </div>
        ) : null}
      </div>
      {frage === "dossier" ? <V2Dossier zu={() => setFrage(null)} /> : null}
      {frage === "krise" ? <V2Krise /> : null}
    </section>
  );
}

/** AUDIT PLANSPIEL 18.12 · H7 : la couche montre les Baustellen A · B · C INVENTÉES (et « Krise A · B · C ») ; sous la clé
 *  planspiel:ohne_maquette_1218 (AN) elle se retire : la ville ne montre que le réel (quartiers V2, lesen/quartiere.js). AUS : comme hier. */
export const OHNE_MAQUETTE_SCHALTER = "planspiel:ohne_maquette_1218";
const ohneMaquette = () => { try { return schalterAn(OHNE_MAQUETTE_SCHALTER) === true; } catch { return false; } };

/** Posée par l'hôte au-dessus de la ville. Clé AUS : null, rien n'est calculé. */
export function V2StadtSchicht() {
  if (!v2StadtAn() || ohneMaquette() || kopieGesperrt()) return null;   /* HOTFIX7 : Krise A · B · C n'existe que sur la copie */
  return <Inhalt />;
}
