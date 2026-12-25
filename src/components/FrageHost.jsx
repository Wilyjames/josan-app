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
import { useEffect, useRef, useState } from "react";
import Bestaetigen from "./Bestaetigen.jsx";
import { frageHostSetzen } from "../lib/frage.js";
import { einmalAufloesen, warteschlangeOhne } from "./frageHostWarteschlange.js"; import { faul } from "./FaulerBildschirm.jsx";
const FolgenHaus = faul(() => import("../modules/zwillingFolgen/FolgenHaus.jsx"), { still: true });   // A4 25.12 : was die Geste auslöst, und die Lösung (zwillingFolgen/folge.js) ; ohne `folgen` : nichts geladen

export default function FrageHost() {
  const [liste, setListe] = useState([]);
  // BUGS-947 · S007-3 / S008-4 — LE NUMÉRO DE LA QUESTION, POUR SA `key`.
  // `lib/frage.js` ne donne pas d'identifiant à ses entrées : il rend
  // `{ ...optionen, aufloesen }`. Sans `key`, React REMONTE la question
  // suivante dans la MÊME instance de `Bestaetigen`, qui garde alors son
  // `freitext` et son `wortEingabe` en état : le texte tapé pour la première
  // question partait avec le « OK » de la seconde, et le mot de sécurité
  // déjà saisi laissait son bouton rouge ACTIF d'entrée de jeu quand les
  // deux questions demandaient le même mot. Le compteur est posé ici, à
  // l'arrivée, une fois pour chaque question — et jamais pendant un rendu.
  const nummer = useRef(0); const [schild, setSchild] = useState(false); const schildUhr = useRef(null); useEffect(() => () => clearTimeout(schildUhr.current), []);   // P009-06 : un voile transparent ~350 ms après la réponse avale le 2e tap d'un double tap (sinon il tombe sur l'onglet « Team » sous la feuille)

  useEffect(() => frageHostSetzen((eintrag) => {
    nummer.current += 1;
    const mitNummer = { ...eintrag, __nr: nummer.current };
    setListe((l) => [...l, mitNummer]);
  }), []);

  const aktuelle = liste[0];
  if (!aktuelle) return schild ? <div className="modal-bg frage-bg frage-schild" aria-hidden="true" data-anker="frage.schild" style={{ background: "transparent", backdropFilter: "none" }} /> : null;

  // L'hôte dit seulement CE QUI S'EST PASSÉ : oui/non, et le texte tapé.
  // La forme de la réponse ({ ok, text } ou booléen) est décidée par
  // `lib/frage.js`, qui définit le contrat — pas par le composant qui rend la
  // boîte. Sinon le même appel rendrait autre chose selon l'hôte monté.
  //
  // BUGS-947 · JOSAN-V2-F22 — DEUX GESTES COUP SUR COUP NE MANGENT PLUS LA
  // QUESTION SUIVANTE. `l.slice(1)` retirait la tête à CHAQUE appel : un
  // double clic sur « OK » appelait `antworten` deux fois avec la même
  // `aktuelle` (React n'a pas encore rendu) et retirait DEUX entrées — la
  // seconde question disparaissait sans être lue, et sa promesse n'était
  // jamais résolue. On retire donc par IDENTITÉ, et on ne répond qu'une
  // fois. La règle vit dans `frageHostWarteschlange.js` : ce dépôt n'a ni
  // jsdom ni testing-library, et une règle laissée ici serait injouable.
  const antworten = (ja, freitext) => {
    setListe((l) => warteschlangeOhne(l, aktuelle)); clearTimeout(schildUhr.current); setSchild(true); schildUhr.current = setTimeout(() => setSchild(false), 350);
    einmalAufloesen(aktuelle, ja, freitext);
  };

  return (
    <Bestaetigen
      key={aktuelle.__nr}
      titel={aktuelle.titel}
      text={aktuelle.text}
      details={aktuelle.details}
      okLabel={aktuelle.okLabel}
      abbrechenLabel={aktuelle.abbrechenLabel}
      gefahr={aktuelle.gefahr !== false}
      wort={aktuelle.wort || null}
      eingabe={aktuelle.eingabe || null}
      geheimnis={aktuelle.geheimnis || null} ic={aktuelle.ic || null}
      onOk={(freitext) => antworten(true, freitext)}
      onAbbrechen={() => antworten(false)} zurueckSchliesst
      folgen={aktuelle.folgen ? ({ ok, weg }) => <FolgenHaus folge={aktuelle.folgen} sofort onTun={(fo) => { Object.assign(aktuelle.folgen, { weg: fo.weg }); const r = ok(); if (r === false) Object.assign(aktuelle.folgen, { weg: null }); return r; }} onStatt={weg} /> : null}
    />
  );
}
