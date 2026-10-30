// ============================================================
//  07.10.2026 — LA MAPPE DIT QUELLE CONSIGNE A CHANGÉ.
//
//  Concept SMART, table des rôles, mot pour mot : « Sakra : consigne modifiée
//  depuis sa dernière consultation ». Le Schwarzes Brett du Mitarbeiter le
//  disait déjà (« Geändert am … », reconfirmation demandée), mais seulement à
//  qui allait l'ouvrir ; la Mappe, que la Sakra lit avant sa vacation, n'en
//  disait rien.
//
//  CE QUE CE BLOC FAIT, ET RIEN DE PLUS. Il lit les deux magasins du Brett par
//  LEURS clés de cache (`ANSCHLAEGE_QK`, `LESUNGEN_QK`), pose la question à
//  `aushaengeZuBestaetigen` (logic.js) et nomme chaque avis avec sa raison.
//  Il ne confirme rien : confirmer est une signature (n°302), et elle se donne
//  dans le Brett, sur le texte entier. Le bouton y mène (`onGehZu`), et ne se
//  rend pas sans porte.
//
//  IL SE TAIT quand tout est confirmé (rien à apprendre) et quand rien n'a été
//  lu (la section ne fabrique pas un « tout va bien »). Hors d'une app — un
//  banc de rendu sans fournisseur de requêtes — il ne lit rien et ne rend rien.
// ============================================================
import { createContext, useContext } from "react";
import * as RQ from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { anschlaegeRepository, ANSCHLAEGE_QK, LESUNGEN_QK } from "../repository.js";
import { aushaengeZuBestaetigen } from "../logic.js";

/** Le bloc tel qu'il se dessine, à partir de la lecture déjà faite. Exporté
 *  pour le banc de rendu, qui n'a pas de fournisseur de requêtes. */
export function MappeAushaengeListe({ offen = null, onGehZu = null }) {
  if (!Array.isArray(offen) || !offen.length) return null;
  const geaendert = offen.filter((a) => a.grund === "geaendert").length;
  return (
    <section className="sm-zu card" data-anker="sakra-mappe-aushaenge">
      <h3 className="sm-zu-t">{tt("Aushänge zu bestätigen")}
        <span className="sm-chip" data-anker="sakra-mappe-aushaenge-anzahl">{offen.length}</span></h3>
      {geaendert
        ? <p className="sm-leer" data-anker="sakra-mappe-aushaenge-geaendert">
          {tt("Eine Anweisung hat sich seit deiner letzten Bestätigung geändert.")}</p>
        : null}
      <ul className="sm-liste">
        {offen.map((a) => (
          <li key={a.id} data-anker="sakra-mappe-aushang" data-aushang={a.id} data-grund={a.grund}>
            <span className="sm-zu-kopf"><b>{a.titel || tt("Aushang")}</b></span>
            {" · "}
            <span>{tt(a.grund === "geaendert" ? "geändert seit deiner Bestätigung" : "noch nicht bestätigt")}</span>
          </li>))}
      </ul>
      {typeof onGehZu === "function"
        ? <button type="button" className="btn-ghost" data-anker="sakra-mappe-aushaenge-oeffnen"
          title={tt("Im Schwarzen Brett lesen und bestätigen")}
          onClick={() => onGehZu({ tab: "chat" })}>{tt("Lesen und bestätigen")}</button>
        : null}
    </section>
  );
}

function MappeAushaengeGelesen({ leser, onGehZu }) {
  const storeQ = RQ.useQuery({ meta: { lesefehler: "Aushänge" }, queryKey: ANSCHLAEGE_QK, queryFn: () => anschlaegeRepository.list() });
  const lesQ = RQ.useQuery({ meta: { lesefehler: "Aushang-Lesungen" }, queryKey: LESUNGEN_QK, queryFn: () => anschlaegeRepository.lesungen() });
  const offen = aushaengeZuBestaetigen(
    storeQ.isSuccess ? storeQ.data : null, lesQ.isSuccess ? (lesQ.data || {}) : null, leser);
  return <MappeAushaengeListe offen={offen} onGehZu={onGehZu} />;
}

// Le contexte du fournisseur de requêtes, lu SANS import nommé : une doublure
// de banc qui ne l'exporte pas ne fait pas tomber le rendu, elle le tait.
const LEER = createContext(undefined);
const kontextDesFournisseurs = (() => {
  try { return RQ.QueryClientContext || LEER; } catch { return LEER; }
})();

/** `leser` : { id, name, istSakra } — la personne de la Mappe. */
export default function MappeAushaenge({ leser = null, onGehZu = null }) {
  // Hors d'une app (banc de rendu sans fournisseur), il n'y a pas de client :
  // le bloc ne lit rien et ne rend rien.
  const qc = useContext(kontextDesFournisseurs);
  if (!qc || !leser || !(leser.id || leser.name)) return null;
  return <MappeAushaengeGelesen leser={leser} onGehZu={onGehZu} />;
}
