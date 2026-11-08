// Montage Tank (App.jsx, MaAntraege) : l'onglet Tank (ohneZurueck) reçoit l'écran palette TankMa ;
// la section « Anträge » garde KraftstoffBereich. Même props que KraftstoffBereich ; repli sur lui si TankMa plante.
import KraftstoffBereich from "../kraftstoff/components/KraftstoffBereich.jsx";
import TankMa from "./TankMa.jsx";
import Rueckfall from "./Rueckfall.jsx";

export default function KraftstoffEinstieg(props) {
  const { onTeam, ...alt } = props;
  const alter = <KraftstoffBereich {...alt} />;
  if (!props.ohneZurueck) return alter;
  return (
    <Rueckfall fallback={alter}>
      <TankMa me={props.me} name={props.name} sd={props.sd} toast={props.toast} nurLesen={props.nurLesen} onTeam={onTeam} />
    </Rueckfall>
  );
}
