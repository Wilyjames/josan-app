// 26.12.2026 · A4 (COORD) : die Wahl der Woche oben in der Lage, bei der Kette, wie am 17.12. Dieselben zwei Teile wie im ganzen Leitstand :
// der Zeitraum und « Frühere Woche / Spätere Woche ». Sie gilt für die Kette, die Kacheln und alles Weitere darunter (zeitraumLage.js).
import { ZEITRAEUME } from "../leitstand/ausnahmen.js";
import { vorwocheZu } from "../../../lib/hotfixAnzeige1214.js";
import { q6An } from "../q6/schalter.js";
import { Zeitregler } from "../q6/Zeitregler.jsx";
import WocheNachspielen from "../q2/WocheNachspielen.jsx";
import { Filter } from "../premium/leitstandBausteine.jsx";

const CSS = ".zpl>.zls-wahl.zls-wahl{order:-9}.zls-wahl{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;min-width:0}.zls-wahl .zwn{margin:0}.zls-wahl .zwn:has(.zwn-vergleich){flex:1 1 100%}@media screen and (max-width:620px){.zls-wahl .zqz.zqz .zqz-heute.zqz-heute.zpl-knopf{padding-inline:7px}.zls-wahl .zqz{gap:4px}}";

export default function WochenWahl({ zeitraum, heute, daten, kette, setzen }) {
  const zu = vorwocheZu(zeitraum, heute);
  return (
    <div className="zls-wahl" data-anker="lage.woche-wahl">
      <style>{CSS}</style>
      {q6An() ? <Zeitregler wert={zeitraum} heute={heute} zu={zu} setzen={setzen} /> : <Filter label="Zeitraum" wert={zeitraum} setzen={setzen} optionen={ZEITRAEUME.map((z) => [z.key, z.label])} />}
      <WocheNachspielen zeitraum={zeitraum} heute={heute} daten={daten} kette={kette} zu={zu} waehlen={setzen} />
    </div>
  );
}
