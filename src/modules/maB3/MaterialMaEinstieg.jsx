// Montage Material (App.jsx) : MaterialMa remplace l'ancien écran ; `Alt` = MaterialMaBereich, passé par App.jsx (mêmes props).
// Un lien profond QR (openId) ou un plantage au rendu garde l'ancien écran (repli).
import { useState } from "react"; import MaterialMa from "./MaterialMa.jsx"; /* AUDIT2-1113 A2-ma-06 : l'ancien écran CONSOMME le lien (onOpenConsumed → openId null) dans la microtâche qui ouvre la fiche ; */ /* basculer alors vers MaterialMa démontait l'ancien écran et la fiche ouverte disparaissait. Une fois entré par un lien profond, */ /* on reste sur l'ancien écran tant que l'onglet Material est monté (même arbre, la fiche reste ouverte). */
import { rueckfallFuer } from "./rueckfallFuer.js";
const Rueckfall = rueckfallFuer("material");   // le plantage remonte comme « Rueckfall:material » (client_fehler)

export default function MaterialMaEinstieg(props) {
  const { Alt, onTeam, ...alt } = props;
const [tief, setTief] = useState(!!props.openId); if (props.openId && !tief) setTief(true);   /* un lien profond arrivé onglet déjà ouvert : même règle */   const alter = <Alt {...alt} />;
  if (props.openId || tief) return alter;
  return (
    <Rueckfall fallback={alter}>
      <MaterialMa maName={props.maName} maId={props.maId} weeks={props.weeks} toast={props.toast} nurLesen={props.nurLesen}
        updateWeek={props.updateWeek} onTeam={onTeam} />
    </Rueckfall>
  );
}
