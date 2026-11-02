// ============================================================
//  LE TOURNIQUET DE LA PHASE C — minuscule, synchrone, toujours monté.
//
//  POURQUOI DEUX FICHIERS ET PAS UN. `PhaseCSchirme.jsx` tire quatre écrans,
//  leur moteur PDF et `jspdf` : il doit être chargé À LA DEMANDE (les 95
//  morceaux du démarrage ont déjà coûté 5,4 Mo une fois à cette maison).
//  Mais l'abonnement à la porte, lui, doit exister AVANT le premier clic —
//  sinon le clic tombe dans le vide, et c'est le défaut le plus silencieux
//  qui soit.
//
//  Si le gros fichier portait l'abonnement, `App.jsx` devrait le monter en
//  permanence : il serait donc chargé au démarrage, et le squelette de
//  `faul` clignoterait dans la coquille à chaque ouverture de l'app, pour un
//  panneau que personne n'a demandé.
//
//  Ce fichier-ci ne contient donc QUE l'abonnement et la décision de monter.
//  Il n'importe rien de lourd. Tant que rien n'est ouvert il rend `null` —
//  pas un conteneur vide, pas un voile transparent : `null`.
// ============================================================
import { useEffect, useState } from "react";
import { faul } from "../../components/FaulerBildschirm.jsx";
import { phaseCHostSetzen } from "../../lib/phasec.js";
import { ortMelden } from "../../lib/navigation/ort.js";

const PhaseCSchirme = faul(() => import("./PhaseCSchirme.jsx"));

export default function PhaseCTor(props) {
  const [ziel, setZiel] = useState(null);

  // L'abonnement se pose au montage et se retire au démontage : la porte
  // rend elle-même la fonction de retrait, comme `frageHostSetzen`.
  useEffect(() => phaseCHostSetzen(setZiel), []);
  // Clause 407, lot N1 : l'écran ouvert ici (l'Akte) entre dans l'adresse de
  // la coque, qui l'écoute par `lib/navigation/ort.js`.
  useEffect(() => { ortMelden("phasec", ziel); }, [ziel]);
  useEffect(() => () => ortMelden("phasec", null), []);

  if (!ziel) return null;
  return <PhaseCSchirme {...props} ziel={ziel} />;
}
