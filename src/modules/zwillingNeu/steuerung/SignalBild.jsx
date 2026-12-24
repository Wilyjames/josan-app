// LE SIGNAL DE LA STEUERUNG — un petit signal de chemin de fer à côté de l'état (ordres du Chef, 24.12.2026 : 00:05 « css premium », 00:31 « plus
// raffiné, moins gros, moins grand ») : l'aile levée = il travaille, l'aile à plat = tout est arrêté, deux ailes = une partie est arrêtée, pas de
// lumière = pas lu. RENDU PUR, dessiné pour sa taille (132 × 88) ; couleurs : steuerung.css.
import { useId } from "react";

const HX = 44, HY = 60, UNTEN = 86;   // le point de fuite, l'horizon, le bord bas
const SCHWELLEN = [.16, .34, .58, .88].map((s) => ({ y: HY + (UNTEN - HY) * s, a: HX - 2 - 27 * s, b: HX + 2 + 27 * s, d: .5 + s }));
const MX = 100, FUSS = 80, LICHT = 38;
/** Une aile, son pivot en (0,0), tendue vers la droite. */
const Fluegel = ({ hoehe, klasse }) => (
  <g transform={`translate(${MX} ${hoehe})`}><g className={`zst-fluegel ${klasse || ""}`}>
    <path className="zst-f-bild" d="M-5 -2.4H20.4A4.2 4.2 0 1 1 20.4 2.4H-5z" />
  </g><circle className="zst-f-achse" r="1.5" /></g>);

/** `zustand` : fahrt | halt | teil | ungelesen */
export default function SignalBild({ zustand = "ungelesen" }) {
  const id = `zs${useId().replace(/[^a-z0-9]/gi, "")}`;
  return (
    <svg className="zst-signal" viewBox="0 0 132 88" aria-hidden="true" focusable="false" data-zustand={zustand}>
      <defs>
        <radialGradient id={`${id}g`}><stop offset="0" className="zst-s-licht" stopOpacity=".42" /><stop offset=".5" className="zst-s-licht" stopOpacity=".12" /><stop offset="1" className="zst-s-licht" stopOpacity="0" /></radialGradient>
        <linearGradient id={`${id}l`} x1="0" x2="132" y1="0" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" className="zst-s-gold" stopOpacity="0" /><stop offset=".3" className="zst-s-gold" stopOpacity=".7" /><stop offset=".8" className="zst-s-gold" stopOpacity=".7" /><stop offset="1" className="zst-s-gold" stopOpacity="0" /></linearGradient>
      </defs>
      <path className="zst-s-horizont" stroke={`url(#${id}l)`} d={`M0 ${HY}H132`} />
      <g className="zst-s-schwellen">{SCHWELLEN.map((s) => <path key={s.y} d={`M${s.a} ${s.y}H${s.b}`} strokeWidth={s.d} />)}</g>
      <path className="zst-s-schiene" d={`M${HX - .8} ${HY}L${HX - 26} ${UNTEN}M${HX + .8} ${HY}L${HX + 26} ${UNTEN}`} />
      <circle className="zst-s-schein" cx={MX - 7} cy={LICHT} r="26" fill={`url(#${id}g)`} />
      <path className="zst-s-mast" d={`M${MX} 27V${FUSS}M${MX - 5} ${FUSS}h10M${MX} ${LICHT}h-5`} />
      <circle className="zst-s-lampe" cx={MX - 7} cy={LICHT} r="3" />
      {zustand === "teil" ? <Fluegel hoehe={50} klasse="zst-f2" /> : null}
      <Fluegel hoehe={29} />
    </svg>
  );
}
