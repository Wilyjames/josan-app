// ============================================================
//  FrageHost — l'unique endroit où la boîte de la maison est rendue.
//
//  Monté une seule fois à la racine de l'app. Il s'abonne à `lib/frage.js`
//  et affiche les questions une par une, dans l'ordre où elles arrivent :
//  deux gestes destructeurs déclenchés coup sur coup ne doivent pas se
//  recouvrir, ni faire disparaître la première question sans réponse.
//
//  Fermer la boîte répond TOUJOURS quelque chose — `false` par défaut. Une
//  promesse qui n'est jamais résolue laisse l'appelant suspendu pour de bon ;
//  c'est le genre de blocage silencieux que ce test a passé sa journée à
//  débusquer ailleurs.
// ============================================================
import { useEffect, useState } from "react";
import Bestaetigen from "./Bestaetigen.jsx";
import { frageHostSetzen } from "../lib/frage.js";

export default function FrageHost() {
  const [liste, setListe] = useState([]);

  useEffect(() => frageHostSetzen((eintrag) => setListe((l) => [...l, eintrag])), []);

  const aktuelle = liste[0];
  if (!aktuelle) return null;

  // L'hôte dit seulement CE QUI S'EST PASSÉ : oui/non, et le texte tapé.
  // La forme de la réponse ({ ok, text } ou booléen) est décidée par
  // `lib/frage.js`, qui définit le contrat — pas par le composant qui rend la
  // boîte. Sinon le même appel rendrait autre chose selon l'hôte monté.
  const antworten = (ja, freitext) => {
    setListe((l) => l.slice(1));
    try { aktuelle.aufloesen(ja, freitext); } catch { /* l'appelant a disparu — rien à faire */ }
  };

  return (
    <Bestaetigen
      titel={aktuelle.titel}
      text={aktuelle.text}
      details={aktuelle.details}
      okLabel={aktuelle.okLabel}
      abbrechenLabel={aktuelle.abbrechenLabel}
      gefahr={aktuelle.gefahr !== false}
      wort={aktuelle.wort || null}
      eingabe={aktuelle.eingabe || null}
      geheimnis={aktuelle.geheimnis || null}
      onOk={(freitext) => antworten(true, freitext)}
      onAbbrechen={() => antworten(false)}
    />
  );
}
