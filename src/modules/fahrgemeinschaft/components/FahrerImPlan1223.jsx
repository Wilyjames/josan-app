// Z5 (23.12.2026, fahrgemeinschaft:fahrer_abwesend_1223, AUS) — dans le Plan du passager, « Fahrzeug: <conducteur absent> » restait.
// Le passager ne lit pas les absences des autres : la seule source est SA cloche (« Fahrer fällt aus »), retirée si le conducteur revient.
import { tt } from "../../../i18n.js";
import { useNotifications } from "../../notifications/hooks.js";
import { fahrerAbwesendAn, fahrerFehltLaut } from "../fahrerAbwesend1223.js";

function Gelesen({ me, datum, fahrer, children }) {
  const n = useNotifications({ art: "ma", id: (me && me.id) || null });
  if (!fahrerFehltLaut(n.list, datum, fahrer)) return children;
  return <b data-anker="ma-plan-fahrer-faellt-aus">{tt("Fahrer fällt aus, neuer Fahrer folgt")}</b>;
}
/** `children` : ce que le Plan montre aujourd'hui ; `fahrer` : les noms des conducteurs de la Schicht. */
export default function FahrerImPlan({ me, datum, fahrer = [], children }) {
  return fahrerAbwesendAn() && me && me.id && fahrer.length ? <Gelesen me={me} datum={datum} fahrer={fahrer}>{children}</Gelesen> : children;
}
