// Montage Tank (App.jsx, MaAntraege) : l'onglet Tank (ohneZurueck) reçoit l'écran palette TankMa ;
// la section « Anträge » garde l'ancien écran. `Alt` = KraftstoffBereich, passé par App.jsx (même props) :
// repli si TankMa plante au rendu.
import TankMa from "./TankMa.jsx";
import { rueckfallFuer } from "./rueckfallFuer.js";
const Rueckfall = rueckfallFuer("kraftstoff");   // le plantage remonte comme « Rueckfall:kraftstoff » (client_fehler)

export default function KraftstoffEinstieg(props) {
  const { Alt, onTeam, ...alt } = props;
  const alter = <Alt {...alt} />;
  if (!props.ohneZurueck) return alter;
  return (
    <Rueckfall fallback={alter}>
      <TankMa me={props.me} name={props.name} sd={props.sd} toast={props.toast} nurLesen={props.nurLesen} onTeam={onTeam}
        onZuSchichten={props.onZuSchichten} />
    </Rueckfall>
  );
}
