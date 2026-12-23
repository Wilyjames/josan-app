// LE SALUT DE LA LAGE — ordre du Chef, 23.12.2026 : « la salutation doit être imposante … il faut que l'app soit très accueillante ».
// Le nom en très grand, une phrase qui accueille, le jour. À droite, la voie ferrée court vers le ciel de l'heure :
// le soleil se lève (Guten Morgen), il est haut (Guten Tag), il se couche (Guten Abend), la lune veille (Schöne Nacht).
// RENDU PUR : rien n'est lu ni écrit. Les couleurs : lage-neu.css.
import { useId } from "react";
import { tt } from "../../../i18n.js";
import { GRUSS, grussFuer, vorname } from "../../../lib/assistent/lesart.js";
import { startKw } from "../../../lib/smart/startseite.js";

const SATZ = { nacht: "Danke für deinen Einsatz heute Nacht.", morgen: "Auf einen guten Tag.", tag: "Weiterhin einen guten Tag.", abend: "Danke für deinen Einsatz heute." };
const TAGE = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"], zwei = (n) => String(n).padStart(2, "0");
/** L'heure du salut, avec les mêmes limites que ses mots : nacht, morgen, tag, abend. */
const grussZeit = (d) => Object.keys(GRUSS).find((k) => GRUSS[k] === grussFuer(d)) || "tag";
/** « Mittwoch, 23.12.2026 ». */
const grussTag = (d) => (isNaN(d) ? "" : `${tt(TAGE[d.getDay()])}, ${zwei(d.getDate())}.${zwei(d.getMonth() + 1)}.${d.getFullYear()}`);

// La voie : le point de fuite est au milieu de l'horizon ; les traverses se rapprochent en s'éloignant.
const HX = 372, HY = 150, UNTEN = 260, tiefe = (s) => HY + (UNTEN - HY) * s, links = (s) => HX - 3 - 168 * s, rechts = (s) => HX + 3 + 168 * s;
const SCHWELLEN = Array.from({ length: 13 }, (_, i) => ((i + 1.4) / 14) ** 2.1).map((s) => ({ y: tiefe(s), a: links(s) - 5 - 26 * s, b: rechts(s) + 5 + 26 * s, d: .5 + 6.5 * s }));
// Les mâts de la caténaire, du plus loin au plus près.
const MASTE = [.05, .15, .36].map((s) => { const x = rechts(s) + 10 + 58 * s, y = tiefe(s), h = 16 + 230 * s; return { x, y, h, arm: 6 + 74 * s, d: .8 + 3.4 * s }; });
const DRAHT = `M${HX} ${HY - 7}L${MASTE.map((m) => `${m.x - m.arm} ${m.y - m.h * .9}`).join("L")}`;
const STERNE = [[206, 52, 8], [268, 96, 5], [300, 28, 6], [476, 30, 5], [552, 52, 8], [604, 104, 5]];

function Himmel({ zeit, id }) {
  const nacht = zeit === "nacht", hoch = nacht ? 74 : zeit === "tag" ? 70 : HY + 4, r = nacht ? 27 : zeit === "tag" ? 38 : 66;
  return (
    <svg className="lgn-himmel" viewBox="0 0 640 260" preserveAspectRatio="xMaxYMax meet" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={`${id}g`} cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform={`translate(${HX} ${HY}) scale(262 ${HY - 2})`}><stop offset="0" className="lgn-h-schein" /><stop offset="1" className="lgn-h-rand" /></radialGradient>
        <linearGradient id={`${id}s`} x1="0" x2="0" y1={hoch - r} y2={hoch + r} gradientUnits="userSpaceOnUse"><stop offset="0" className="lgn-h-sonne1" /><stop offset="1" className="lgn-h-sonne2" /></linearGradient>
        <linearGradient id={`${id}l`} x1="40" x2="640" y1="0" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" className="lgn-h-linie lgn-h-aus" /><stop offset=".4" className="lgn-h-linie" /><stop offset="1" className="lgn-h-linie" /></linearGradient>
        <linearGradient id={`${id}v`} x1="0" x2="0" y1={HY} y2={UNTEN} gradientUnits="userSpaceOnUse"><stop offset="0" className="lgn-h-glanz" /><stop offset=".7" className="lgn-h-stahl" /></linearGradient>
        <clipPath id={`${id}c`}><rect x="0" y="0" width="640" height={nacht || zeit === "tag" ? 260 : HY} /></clipPath>
      </defs>
      <rect width="640" height={HY} fill={`url(#${id}g)`} />
      {nacht ? STERNE.map(([x, y, d]) => <path key={x} className="lgn-h-stern" d={`M${x} ${y - d}Q${x} ${y} ${x + d} ${y}Q${x} ${y} ${x} ${y + d}Q${x} ${y} ${x - d} ${y}Q${x} ${y} ${x} ${y - d}z`} />) : null}
      <g clipPath={`url(#${id}c)`}>
        {nacht ? <path className="lgn-h-gestirn" fill={`url(#${id}s)`} d={`M${HX + 8} ${hoch - 34}a34 34 0 1 0 28 44a27 27 0 0 1 -28 -44z`} />
          : <circle className="lgn-h-gestirn" cx={HX} cy={hoch} r={r} fill={`url(#${id}s)`} />}
      </g>
      <path className="lgn-h-huegel" d={`M40 ${HY}C130 ${HY - 16} 190 ${HY - 5} 250 ${HY - 11}S330 ${HY - 3} ${HX} ${HY}S470 ${HY - 15} 540 ${HY - 8}S610 ${HY - 14} 640 ${HY - 10}V${HY}z`} fill={`url(#${id}l)`} />
      <path className="lgn-h-horizont" d={`M40 ${HY}H640`} stroke={`url(#${id}l)`} />
      <g className="lgn-h-schwellen">{SCHWELLEN.map((s) => <path key={s.y} d={`M${s.a} ${s.y}H${s.b}`} strokeWidth={s.d} />)}</g>
      <g className="lgn-h-schienen" fill={`url(#${id}v)`}><path d={`M${HX - 3.4} ${HY}L${links(1) - 5} ${UNTEN}h11L${HX - 2.4} ${HY}z`} /><path d={`M${HX + 3.4} ${HY}L${rechts(1) + 5} ${UNTEN}h-11L${HX + 2.4} ${HY}z`} /></g>
      <path className="lgn-h-draht" d={DRAHT} />
      <g className="lgn-h-maste">{MASTE.map((m) => <path key={m.x} strokeWidth={m.d} d={`M${m.x} ${m.y}V${m.y - m.h}M${m.x} ${m.y - m.h * .9}h${-m.arm}M${m.x} ${m.y - m.h * .72}L${m.x - m.arm * .8} ${m.y - m.h * .9}`} />)}</g>
    </svg>
  );
}

export default function LageGruss({ jetzt, name = "" }) {
  const zeit = grussZeit(jetzt), vn = vorname(name), id = `lg${useId().replace(/[^a-z0-9]/gi, "")}`, tag = grussTag(jetzt), kw = startKw(jetzt);
  return (
    <header className="lgn-gruss" data-anker="lage.gruss" data-zeit={zeit}>
      <Himmel zeit={zeit} id={id} />
      <h2>{tt(grussFuer(jetzt))}{vn ? <>, <span>{vn}</span></> : null}</h2>
      <p className="lgn-gruss-satz"><span>{tt("Schön, dass du da bist.")}</span> <span>{tt(SATZ[zeit])}</span></p>
      {tag ? <p className="lgn-gruss-tag"><time dateTime={`${jetzt.getFullYear()}-${zwei(jetzt.getMonth() + 1)}-${zwei(jetzt.getDate())}`}>{tag}</time>{kw ? <b>{kw}</b> : null}</p> : null}
    </header>
  );
}
