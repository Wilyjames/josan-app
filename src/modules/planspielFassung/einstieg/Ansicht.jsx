// La vue « planspielfassung » de la coque : le cadre de l'hôte, chargé à la demande. Elle a son adresse et son entrée
// d'historique : « retour » ramène à l'écran d'où l'on vient, sans entrée de plus.
import { FassungHost } from "../host/tor.jsx";

export default function FassungAnsicht({ profil }) {
  return <FassungHost profil={profil} verlauf={false} onZu={() => window.history.back()} />;
}
