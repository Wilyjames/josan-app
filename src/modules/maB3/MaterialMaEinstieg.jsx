// Montage Material (App.jsx) : MaterialMa remplace MaterialMaBereich ; même props. Un lien profond QR (openId) ou
// un plantage au rendu garde l'écran d'avant (repli).
import MaterialMaBereich from "../material/components/MaterialMaBereich.jsx";
import MaterialMa from "./MaterialMa.jsx";
import Rueckfall from "./Rueckfall.jsx";

export default function MaterialMaEinstieg(props) {
  const { onTeam, ...alt } = props;
  const alter = <MaterialMaBereich {...alt} />;
  if (props.openId) return alter;
  return (
    <Rueckfall fallback={alter}>
      <MaterialMa maName={props.maName} maId={props.maId} weeks={props.weeks} toast={props.toast} nurLesen={props.nurLesen}
        updateWeek={props.updateWeek} onTeam={onTeam} />
    </Rueckfall>
  );
}
