// B1-r3 · le CONTENEUR entier (TeamMaB1, navigation réelle) pour le banc du vrai tap (werkzeug/tap-team.cjs).
// Props minimales ; window.__b1 = { nurLesen } posé par le banc. Aucune écriture : les gestes testés ne font que naviguer.
import TeamMaB1 from "../TeamMaB1.jsx";
export default function V() {
  const o = (typeof window !== "undefined" && window.__b1) || {};
  const me = { id: o.mid || "dorian-hellmann", name: o.name || "Dorian Hellmann" };
  return <TeamMaB1 data={{}} name={me.name} me={me} msgs={[]} setMsgs={() => {}} toast={() => {}} nurLesen={!!o.nurLesen}
    viewAs={o.nurLesen ? { id: me.id } : null} einreichen={(z) => { window.__b1Ziel = z; }} onMitteilungen={() => { window.__b1Bell = 1; }} />;
}
