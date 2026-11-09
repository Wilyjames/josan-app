// APRÈS-A 09.11 : le lieu porté par une sous-classe préréglée, pour que le montage garde sa forme épinglée
// (<Rueckfall fallback={alter}>, ma-cablage-tank-held ④). `wo` en prop reste lu (et l'emporte s'il est donné).
import Rueckfall from "./Rueckfall.jsx";
export function rueckfallFuer(wo) { return class extends Rueckfall { ort() { return this.props.wo || wo; } }; }
