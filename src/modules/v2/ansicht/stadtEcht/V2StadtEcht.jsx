// ============================================================
//  V2 · ÉCRANS · stadtEcht/V2StadtEcht.jsx (K-PS-STADT, compte 3, 21.12.2026, lot L15 P-V2-STADT) — Mein Zwilling › Planspiel,
//  sous la ville : la couche V2 sur la semaine RÉELLE (concept §7.5, §7.7, §7.9, §9.1, §9.2, §9.3, §9.4, §9.6, §17.2).
//  Clé planspiel:v2_stadt_echt_1221 (AUS : jamais chargée ; stadtHost.jsx fait ce qu'il faisait hier, à l'octet).
//  Aucune Baustelle inventée : ce fichier n'importe ni tranche172.referenzVerdikte, ni kriseWelt, ni V2Krise, ni V2Dossier
//  (qui montrent la copie A · B · C). Il monte les écrans RÉELS qui existent déjà :
//    · §7.5 : les verdicts de la semaine (anschluss/EchtAnsicht.jsx useV2Verdikte), « Grund und Quellen » au toucher ;
//    · §7.7, §17.2 : « Zwei Baustellen, ein Mitarbeiter » (EchtDossier : chaque personne planifiée deux fois au même moment) ;
//    · §9.1, §9.2, §9.3 : la crise sur la semaine réelle (EchtKrise : was fehlt, was das bedeutet, zwei Pläne, Rückfall) ;
//    · §7.9 : le Machbarkeitsnachweis (ressourcen/V2Nachweis.jsx : sur données réelles il dit lui-même « nicht gelesen ») ;
//    · §9.4, §9.6 : l'écran de 16:40 et la Belastungsprobe sur un dossier réel stocké (kriseEcht/KriseEcht1640.jsx, lecture seule).
//  Clé de LECTURE : concept:v2_echte_daten_1217. AUS → rien n'est lu ni calculé : chaque partie dit « nicht gelesen »
//  (jamais la copie). AN mais semaine pas encore déposée par le relais du Wochenplan → « nicht gelesen » aussi.
//  Lecture seule : aucun bouton n'écrit, n'envoie, ne réserve ni n'affecte.
// ============================================================
import { useState } from "react";
import { tt } from "../../../../i18n.js";
import { V2Stil, NeuMarke, VerdiktChip, VerdiktBlock } from "../Teile.jsx";
import { verdikteZaehlen } from "../tranche172.js";
import { v2EchteDatenAn } from "../../anschluss/schalter.js";
import { useV2Verdikte, EchtDossier, EchtKrise } from "../../anschluss/EchtAnsicht.jsx";
import { useAppStand, Verweigert } from "../../anschluss/QuellenBand.jsx";
import { useLeser } from "../../anschluss/leserHook.js";
import { V2Nachweis } from "../ressourcen/V2Nachweis.jsx";
import { KriseEcht1640, ECHTE_DIENSTE } from "../kriseEcht/KriseEcht1640.jsx";
import { DatumDe } from "./DatumDe.jsx";   /* point 4 (COORD3) : dates ISO des écrans repris → TT.MM.JJJJ, dans cette couche seulement */

export const NICHT_GELESEN = "nicht gelesen";
/** La « copie » donnée à useV2Verdikte : RIEN. Lecture AUS → null → « nicht gelesen », jamais A · B · C. */
const KEINE_KOPIE = () => null;

/** Pourquoi rien n'est montré (texte pour le Chef) ; null = la semaine réelle est lue. */
export function warumNichtGelesen({ echt, stand }) {
  if (!echt) return "Echte Daten: nicht gelesen (das Lesen der echten Daten ist aus).";
  if (stand == null) return "Diese Woche: nicht gelesen (sie kommt mit dem Wochenplan; einmal den Wochenplan öffnen).";
  return null;
}

const NichtGelesen = ({ text, teil }) => <p className="v2e-leise" data-v2-stadt-echt="" data-gelesen="nein" data-teil={teil}>{tt(text)}</p>;

/** Les parties du concept, une entrée « Was wäre, wenn? » chacune (mots du Chef). */
export const FRAGEN = Object.freeze([
  { key: "dossier", teile: "7.7 17.2", titel: "Zwei Baustellen, ein Mitarbeiter", satz: "Wer ist in dieser Woche zur selben Zeit auf zwei Baustellen eingeplant? Auf der echten Woche, nur lesen." },
  { key: "krise", teile: "9.1 9.2 9.3 7.9", titel: "Krise auf der echten Woche", satz: "Was fehlt, was es bedeutet, zwei Pläne und der Rückfall; darunter der Machbarkeitsnachweis." },
  { key: "1640", teile: "9.4 9.6", titel: "16:40 auf einem echten Entscheidungsdossier", satz: "Schon erreicht, offen, Rückzug jetzt; was passiert, wenn eine Annahme wegfällt." },
]);

/** La vue. `dienste` : les services de lecture du dossier (16:40) ; `offen` : l'entrée ouverte au départ (bancs). */
export function V2StadtEcht({ dienste = ECHTE_DIENSTE, offen = null } = {}) {
  const [an, setAn] = useState(true);
  const [auf, setAuf] = useState(null);
  const [frage, setFrage] = useState(offen);
  const echt = v2EchteDatenAn();
  const stand = useAppStand();
  const L = useLeser();   // droits : sans droit « plan », rien n'est montré (le texte du refus, comme la Lage)
  const roh = useV2Verdikte(KEINE_KOPIE);   // lecture AUS : null (copie = rien) ; AN : les verdicts réels (filtrés par les droits)
  const grund = warumNichtGelesen({ echt, stand });
  const verdikte = !grund && Array.isArray(roh) ? roh : null;
  const v = verdikte ? verdikte.find((x) => x.id === auf) || null : null;
  return (
    <section className="v2e" aria-label={tt("Verdikte auf den Baustellen")} data-anker="v2.stadt.echt" data-echt="" style={{ marginBottom: "1rem" }}>
      <V2Stil />
      <div className="v2e-karte v2e-neu">
        <NeuMarke />
        <div className="v2e-reihe" style={{ justifyContent: "space-between" }}>
          <div className="v2e-stapel" style={{ gap: ".25rem" }}>
            <p className="v2e-ueber">{tt("Digitaler Zwilling · echte Woche")}</p>
            <h3>{tt("Verdikte dieser Woche")}</h3>
          </div>
          <button type="button" className="v2e-knopf" data-klein="" aria-pressed={an} data-geste="v2-stadt-echt-schicht" onClick={() => { setAn(!an); setAuf(null); }}>
            {tt(an ? "Verdikte auf den Baustellen: an" : "Verdikte auf den Baustellen: aus")}
          </button>
        </div>
        {an ? (
          <DatumDe><div className="v2e-stapel" data-teil="7.5">
            {grund ? <NichtGelesen text={grund} teil="7.5" /> : !L.darf.plan ? <div data-gelesen="nein"><Verweigert L={L} /></div> : (
              <>
                <p className="v2e-leise" data-v2-stadt-echt="" data-gelesen="ja">{tt("Einsätze dieser Woche")}: {tt(!verdikte ? NICHT_GELESEN : verdikte.length ? verdikteZaehlen(verdikte) : "keine")}</p>
                {verdikte && verdikte.length ? (
                  <div className="v2e-reihe" data-v2-schicht="">
                    {verdikte.map((x) => <VerdiktChip key={x.id} v={x} vor={`${x.baustelle} · `} onClick={() => setAuf(auf === x.id ? null : x.id)} offen={auf === x.id} />)}
                  </div>
                ) : null}
                {v ? <VerdiktBlock v={v} titel={`${tt("Baustelle")} ${v.baustelle} · ${v.tag} · ${tt(v.team)}`} />
                  : verdikte && verdikte.length ? <p className="v2e-leise">{tt("Tippe ein Verdikt an: Grund und Quellen.")}</p> : null}
              </>
            )}
          </div></DatumDe>
        ) : null}
        <div className="v2e-stapel" data-v2-wenn="">
          <p className="v2e-ueber">{tt("Was wäre, wenn?")}</p>
          {FRAGEN.map((f) => (
            <div key={f.key} className="v2e-block" data-teil={f.teile}>
              <b>{tt(f.titel)}</b>
              <p className="v2e-leise">{tt(f.satz)}</p>
              <div className="v2e-reihe"><button type="button" className="v2e-knopf" data-klein="" aria-expanded={frage === f.key} data-geste={`v2-stadt-echt-${f.key}`} onClick={() => setFrage(frage === f.key ? null : f.key)}>{tt(frage === f.key ? "Schließen" : "Durchspielen")}</button></div>
            </div>
          ))}
        </div>
      </div>
      {frage === "dossier" ? (grund ? <div className="v2e-karte" data-anker="v2.stadt.echt.dossier"><NichtGelesen text={grund} teil="7.7 17.2" /></div> : <div data-anker="v2.stadt.echt.dossier" data-teil="7.7 17.2"><DatumDe><EchtDossier zu={() => setFrage(null)} /></DatumDe></div>) : null}
      {frage === "krise" ? (grund ? <div className="v2e-karte" data-anker="v2.stadt.echt.krise"><NichtGelesen text={grund} teil="9.1 9.2 9.3 7.9" /></div> : (
        <div data-anker="v2.stadt.echt.krise">
          <div data-teil="9.1 9.2 9.3"><DatumDe><EchtKrise /></DatumDe></div>
          <div data-teil="7.9"><DatumDe><V2Nachweis /></DatumDe></div>
        </div>
      )) : null}
      {frage === "1640" ? (!echt ? <div className="v2e-karte" data-anker="v2.stadt.echt.1640"><NichtGelesen text={warumNichtGelesen({ echt, stand: true })} teil="9.4 9.6" /></div>
        : <div data-anker="v2.stadt.echt.1640" data-teil="9.4 9.6"><DatumDe><KriseEcht1640 dienste={dienste} /></DatumDe></div>) : null}
    </section>
  );
}

export default V2StadtEcht;
