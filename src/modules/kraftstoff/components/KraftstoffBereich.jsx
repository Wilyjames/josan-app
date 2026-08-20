// ============================================================
//  KraftstoffBereich — entrée « Kraftstoff » de l'onglet Anfragen
//  du Mitarbeiter (P3). Deux volets : Meine Anfragen (liste +
//  saldo + Belege) et Neue Anfrage (Stepper 5 étapes).
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import KraftstoffAnfrage from "./KraftstoffAnfrage.jsx";
import MeineAnfragen from "./MeineAnfragen.jsx";

//  `nurLesen` (n°303 · Wortlaut 162) — la vue empruntée REGARDE. « Meine
//  Anfragen » reste ouverte (② l'affichage reste : son solde, ses demandes,
//  ses Belege) ; le dépôt d'une NOUVELLE demande, lui, touche de l'argent au
//  nom du salarié — l'onglet devient inerte, avec le mot qui dit pourquoi.
export default function KraftstoffBereich({ me, name, sd, toast, onZurueck, onZuSchichten, nurLesen = false }) {
  const [seg, setSeg] = useState("liste");
  return (
    <div className="kf-bereich">
      <div className="kf-head no-print">
        {onZurueck && <button className="linkbtn" onClick={onZurueck}>‹ {tt("Zurück zu den Anträgen")}</button>}
      </div>
      <div className="seg2 wide no-print">
        <button className={seg === "liste" ? "on" : ""} onClick={() => setSeg("liste")}>⛽ {tt("Meine Anfragen")}</button>
        <button className={seg === "neu" ? "on" : ""} disabled={nurLesen}
          title={nurLesen ? tt("Nur-Ansicht — im Namen des Mitarbeiters wird hier nichts gespeichert.") : undefined}
          onClick={() => { if (nurLesen) return; setSeg("neu"); }}>+ {tt("Neue Anfrage")}</button>
      </div>
      {seg === "liste" || nurLesen
        ? <MeineAnfragen me={me} toast={toast} nurLesen={nurLesen} />
        : <KraftstoffAnfrage me={me} name={name} sd={sd} toast={toast} onFertig={() => setSeg("liste")}
            /* Bloc 17 : le chemin vers la confirmation. n°243 : il mène au PLAN,
               sur la semaine et la Schicht concernées — pas à la liste des
               demandes. Sans `onZuSchichten`, le bouton ne s'affiche plus :
               mieux vaut pas de chemin qu'un chemin qui ment. */
            onZurBestaetigung={onZuSchichten} /> }
    </div>
  );
}
