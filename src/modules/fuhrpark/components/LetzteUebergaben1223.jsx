// ressourcen:info_1223 — km-Stand, Tank und Mängel aus dem letzten Protokoll, je Fahrzeug. Chef, 23.12, 23:05 : ganz unten auf der Seite, zu ; die Karten der Fahrzeuge bleiben, wie sie sind.
import { tt } from "../../../i18n.js";
import GanzUnten from "../../gemeinsam/GanzUnten.jsx";
import { letzteUebergabeText } from "../letzteUebergabe1223.js";

export default function LetzteUebergaben({ fahrzeuge = [], protokolle }) {
  const l = fahrzeuge.map((f) => ({ f, text: letzteUebergabeText(protokolle, f.id) })).filter((x) => x.text);
  if (!l.length) return null;
  const ohne = l.filter((x) => x.text.startsWith("Noch kein")).length;
  return (
    <GanzUnten anker="fp.letzte-uebergaben" titel="Letzte Übergabe je Fahrzeug" satz={`${l.length - ohne} von ${l.length} Fahrzeugen haben ein Übergabe-Protokoll.`}>
      {l.map(({ f, text }) => <div key={f.id} className="kf-item-g" data-anker="fp.fahrzeug-letzte-uebergabe"><b>{f.kennzeichen || f.name}</b> · {tt(text)}</div>)}
    </GanzUnten>);
}
