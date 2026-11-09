// Montage Material (App.jsx) : MaterialMa remplace l'ancien écran ; `Alt` = MaterialMaBereich, passé par App.jsx (mêmes props).
// Un lien profond QR (openId) ou un plantage au rendu garde l'ancien écran (repli).
import MaterialMa from "./MaterialMa.jsx";
import { rueckfallFuer } from "./rueckfallFuer.js";
const Rueckfall = rueckfallFuer("material");   // le plantage remonte comme « Rueckfall:material » (client_fehler)

export default function MaterialMaEinstieg(props) {
  const { Alt, onTeam, ...alt } = props;
  const alter = <Alt {...alt} />;
  if (props.openId) return alter;
  return (
    <Rueckfall fallback={alter}>
      <MaterialMa maName={props.maName} maId={props.maId} weeks={props.weeks} toast={props.toast} nurLesen={props.nurLesen}
        updateWeek={props.updateWeek} onTeam={onTeam} />
    </Rueckfall>
  );
}
